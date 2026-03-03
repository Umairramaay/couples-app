-- Couples Date Planner — Final PostgreSQL 16 Schema (MVP)
-- Supports:
-- - Users can be in at most one couple
-- - Couples have max 2 members (DB-enforced)
-- - Solo mode + manual “share to couple” migration
-- - Wishlist items: private (user) or shared (couple)
-- - Planned dates: one active "planned" per owner (user or couple)

BEGIN;

-- For gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------
-- 1) Core
-- ----------------------------

CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT UNIQUE NOT NULL,
  name        TEXT,
  phone       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS couples (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status      TEXT NOT NULL DEFAULT 'active'
              CHECK (status IN ('active','paused','deleted')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS couple_members (
  couple_id   UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

  PRIMARY KEY (couple_id, user_id),

  -- A user can belong to at most one couple
  CONSTRAINT uq_user_one_couple UNIQUE (user_id)
);

-- Enforce "max 2 members per couple"
CREATE OR REPLACE FUNCTION enforce_max_two_members()
RETURNS trigger AS $$
BEGIN
  IF (SELECT COUNT(*) FROM couple_members WHERE couple_id = NEW.couple_id) >= 2 THEN
    RAISE EXCEPTION 'Couple % already has 2 members', NEW.couple_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_enforce_max_two_members ON couple_members;
CREATE TRIGGER trg_enforce_max_two_members
BEFORE INSERT ON couple_members
FOR EACH ROW
EXECUTE FUNCTION enforce_max_two_members();

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_couple_members_couple ON couple_members(couple_id);
CREATE INDEX IF NOT EXISTS idx_couple_members_user   ON couple_members(user_id);


-- ----------------------------
-- 2) Invite flow (pairing)
-- ----------------------------

CREATE TABLE IF NOT EXISTS couple_invites (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inviter_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invitee_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  status       TEXT NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','accepted','declined','canceled','expired')),

  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  responded_at TIMESTAMPTZ,

  CONSTRAINT ck_invite_not_self CHECK (inviter_id <> invitee_id)
);

-- Prevent duplicate pending invites per pair (directional).
-- If you also want to block reverse duplicates (B->A while A->B pending),
-- enforce in backend or add a normalized pair key.
CREATE UNIQUE INDEX IF NOT EXISTS uq_pending_invite_pair
ON couple_invites (inviter_id, invitee_id)
WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_invites_invitee_status ON couple_invites(invitee_id, status);
CREATE INDEX IF NOT EXISTS idx_invites_inviter_status ON couple_invites(inviter_id, status);


-- ----------------------------
-- 3) Shared + private wishlist
-- ----------------------------

CREATE TABLE IF NOT EXISTS wishlist_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Ownership scope
  scope         TEXT NOT NULL CHECK (scope IN ('user','couple')),
  user_id       UUID REFERENCES users(id)   ON DELETE CASCADE,
  couple_id     UUID REFERENCES couples(id) ON DELETE CASCADE,

  title         TEXT NOT NULL,
  description   TEXT,

  status        TEXT NOT NULL DEFAULT 'active'
                CHECK (status IN ('active','planned','archived')),

  -- Actor metadata
  created_by    UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

  -- Manual share audit (optional but recommended)
  shared_at      TIMESTAMPTZ,
  shared_by      UUID REFERENCES users(id) ON DELETE SET NULL,
  source_user_id UUID REFERENCES users(id) ON DELETE SET NULL,

  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Enforce exactly one owner based on scope
  CONSTRAINT ck_wishlist_owner CHECK (
    (scope = 'user'   AND user_id  IS NOT NULL AND couple_id IS NULL) OR
    (scope = 'couple' AND couple_id IS NOT NULL AND user_id  IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_wishlist_user
  ON wishlist_items(user_id)
  WHERE scope = 'user';

CREATE INDEX IF NOT EXISTS idx_wishlist_couple
  ON wishlist_items(couple_id)
  WHERE scope = 'couple';

CREATE INDEX IF NOT EXISTS idx_wishlist_status ON wishlist_items(status);


-- ----------------------------
-- 4) Planned dates ("Next Date")
-- ----------------------------

CREATE TABLE IF NOT EXISTS planned_dates (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  scope          TEXT NOT NULL CHECK (scope IN ('user','couple')),
  user_id        UUID REFERENCES users(id)   ON DELETE CASCADE,
  couple_id      UUID REFERENCES couples(id) ON DELETE CASCADE,

  scheduled_at   TIMESTAMPTZ,
  location       TEXT,
  note           TEXT,

  status         TEXT NOT NULL DEFAULT 'planned'
                 CHECK (status IN ('planned','completed','canceled')),

  wishlist_item_id UUID REFERENCES wishlist_items(id) ON DELETE SET NULL,

  created_by     UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

  -- Manual share audit (optional)
  shared_at      TIMESTAMPTZ,
  shared_by      UUID REFERENCES users(id) ON DELETE SET NULL,
  source_user_id UUID REFERENCES users(id) ON DELETE SET NULL,

  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT ck_planned_owner CHECK (
    (scope = 'user'   AND user_id  IS NOT NULL AND couple_id IS NULL) OR
    (scope = 'couple' AND couple_id IS NOT NULL AND user_id  IS NULL)
  )
);

-- Enforce one active "planned" per owner (this is your “Next Date” rule)
CREATE UNIQUE INDEX IF NOT EXISTS uq_one_planned_date_per_user
ON planned_dates(user_id)
WHERE scope='user' AND status='planned';

CREATE UNIQUE INDEX IF NOT EXISTS uq_one_planned_date_per_couple
ON planned_dates(couple_id)
WHERE scope='couple' AND status='planned';

CREATE INDEX IF NOT EXISTS idx_planned_dates_user
  ON planned_dates(user_id)
  WHERE scope='user';

CREATE INDEX IF NOT EXISTS idx_planned_dates_couple
  ON planned_dates(couple_id)
  WHERE scope='couple';

CREATE INDEX IF NOT EXISTS idx_planned_dates_status ON planned_dates(status);


-- ----------------------------
-- 5) updated_at triggers
-- ----------------------------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_set_updated_at_wishlist ON wishlist_items;
CREATE TRIGGER trg_set_updated_at_wishlist
BEFORE UPDATE ON wishlist_items
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_set_updated_at_planned_dates ON planned_dates;
CREATE TRIGGER trg_set_updated_at_planned_dates
BEFORE UPDATE ON planned_dates
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

COMMIT;
