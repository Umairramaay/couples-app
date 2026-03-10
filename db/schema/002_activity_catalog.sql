CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE activity_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT UNIQUE NOT NULL,
  sort_order INT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE activity_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES activity_categories(id) ON DELETE RESTRICT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE(category_id, name)
);

CREATE TABLE activity_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT UNIQUE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE activity_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seed_id INT UNIQUE,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Lisbon',
  area TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES activity_categories(id) ON DELETE RESTRICT,
  activity_type_id UUID NOT NULL REFERENCES activity_types(id) ON DELETE RESTRICT,
  description_short TEXT,
  indoor_outdoor TEXT NOT NULL CHECK (indoor_outdoor IN ('indoor','outdoor','mixed')),
  time_of_day TEXT NOT NULL CHECK (time_of_day IN ('morning','afternoon','evening','flexible')),
  budget_level TEXT NOT NULL CHECK (budget_level IN ('low','medium','high','luxury')),
  booking_needed BOOLEAN NOT NULL,
  duration_bucket TEXT NOT NULL CHECK (duration_bucket IN ('1-2h','2-4h','half-day','full-day')),
  distance_bucket TEXT NOT NULL CHECK (distance_bucket IN ('lisbon-city','nearby','day-trip')),
  romance_level TEXT NOT NULL CHECK (romance_level IN ('low','medium','high')),
  energy_level TEXT NOT NULL CHECK (energy_level IN ('low','medium','high')),
  source_type TEXT NOT NULL CHECK (source_type IN ('curated','google_places','manual_research')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  provider_name TEXT,
  provider_external_id TEXT,
  provider_url TEXT,
  maps_url TEXT,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE activity_catalog_tags (
  activity_id UUID NOT NULL REFERENCES activity_catalog(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES activity_tags(id) ON DELETE RESTRICT,
  PRIMARY KEY (activity_id, tag_id)
);

CREATE INDEX idx_activity_catalog_category_id ON activity_catalog(category_id);
CREATE INDEX idx_activity_catalog_activity_type_id ON activity_catalog(activity_type_id);
CREATE INDEX idx_activity_catalog_area ON activity_catalog(area);
CREATE INDEX idx_activity_catalog_city ON activity_catalog(city);
CREATE INDEX idx_activity_catalog_is_active ON activity_catalog(is_active);
CREATE INDEX idx_activity_catalog_indoor_outdoor ON activity_catalog(indoor_outdoor);
CREATE INDEX idx_activity_catalog_time_of_day ON activity_catalog(time_of_day);
CREATE INDEX idx_activity_catalog_budget_level ON activity_catalog(budget_level);
CREATE INDEX idx_activity_catalog_distance_bucket ON activity_catalog(distance_bucket);

-- Optional triggers
CREATE OR REPLACE FUNCTION set_activity_catalog_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_activity_catalog_updated_at
BEFORE UPDATE ON activity_catalog
FOR EACH ROW
EXECUTE FUNCTION set_activity_catalog_updated_at();
