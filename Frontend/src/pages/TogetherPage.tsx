import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { tokens } from '../styles/tokens';
import { useCurrentUser } from '../hooks/useAuth';
import { useCurrentCouple } from '../hooks/useCouple';
import { useWishlist, useCreateWishlistItem, useUpdateWishlistItem, useCreatePlannedDate } from '../hooks/usePlan';
import { usePlannedDates, useUpdatePlannedDate } from '../hooks/usePlan';
import { useToast } from '../context/ToastContext';

import { ScopeToggle } from '../components/ui/ScopeToggle';
import { SubTabs } from '../components/ui/SubTabs';
import { SectionHead } from '../components/ui/SectionHead';
import { Empty } from '../components/ui/Empty';
import { Btn } from '../components/ui/Btn';
import { WishCard } from '../components/WishCard';
import { DateCard } from '../components/DateCard';
import { PlanDateSheet } from '../components/PlanDateSheet';
import { InviteBanner } from '../components/InviteBanner';
import { ProfileDrawer } from '../components/ProfileDrawer';
import DiscoverTab from '../components/DiscoverTab';

import type { WishlistItem, PlannedDate, CreateWishlistRequest } from '../types/auth';

type Scope = 'user' | 'couple';
type Subtab = 'overview' | 'wishlist' | 'dates' | 'discover';


// ─── Overview tab ────────────────────────────────────────────
function OverviewTab({
  scope,
  setSubtab,
  wishlist,
  dates,
  onPlan,
  onPlanNew,
  onComplete,
  onCancel,
}: {
  scope: Scope;
  setSubtab: (t: Subtab) => void;
  wishlist: WishlistItem[];
  dates: PlannedDate[];
  onPlan: (item: WishlistItem) => void;
  onPlanNew: () => void;
  onComplete: (item: PlannedDate) => void;
  onCancel: (item: PlannedDate) => void;
}) {
  const upcoming = dates
    .filter((d) => d.scope === scope && d.status === 'planned')
    .sort((a, b) => {
      if (!a.scheduled_at && !b.scheduled_at) return 0;
      if (!a.scheduled_at) return 1;
      if (!b.scheduled_at) return -1;
      return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
    });
  const nextDate = upcoming[0];
  const activeWish = wishlist.filter((w) => w.scope === scope && w.status === 'active').slice(0, 3);

  const totalDates = dates.filter((d) => d.scope === scope && d.status === 'completed').length;
  const totalIdeas = wishlist.filter((w) => w.scope === scope).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {/* hero next date */}
      <div>
        <SectionHead
          title={nextDate ? (nextDate.wishlist_item?.title ?? 'Next date') : 'No adventures yet.'}
          as="h2"
          size="sm"
          action={
            <Btn variant="quiet" size="sm" icon="cal" onClick={onPlanNew}>
              Plan a date
            </Btn>
          }
        />
        {nextDate ? (
          <DateCard item={nextDate} variant="hero" onComplete={onComplete} onCancel={onCancel} />
        ) : (
          <Empty
            title="Nothing on the calendar."
            sub="Plan your next date to see it here."
            action={<Btn variant="primary" scope={scope} size="sm" icon="cal" onClick={onPlanNew}>Plan a date</Btn>}
          />
        )}
      </div>

      {/* wishlist preview */}
      <div>
        <SectionHead
          title="A few ideas"
          as="h3"
          size="sm"
          action={
            <button
              onClick={() => setSubtab('wishlist')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: tokens.sans,
                fontSize: 12,
                color: tokens.ink3,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              See all →
            </button>
          }
        />
        {activeWish.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activeWish.map((w) => (
              <WishCard key={w.id} item={w} compact onPlan={onPlan} />
            ))}
          </div>
        ) : (
          <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink3, padding: '8px 0' }}>
            No ideas yet.
          </div>
        )}
      </div>

      {/* stats row */}
      <div
        style={{
          borderTop: `1px solid ${tokens.ruleSoft}`,
          paddingTop: 20,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 32,
        }}
      >
        {[
          { label: 'Dates done', value: totalDates },
          { label: 'Ideas saved', value: totalIdeas },
        ].map(({ label, value }) => (
          <div key={label}>
            <div
              style={{
                fontFamily: tokens.serif,
                fontSize: 36,
                lineHeight: 1,
                fontWeight: 500,
                color: tokens.ink,
                fontVariantNumeric: 'oldstyle-nums',
              }}
            >
              {value}
            </div>
            <div style={{ fontFamily: tokens.sans, fontSize: 12, color: tokens.ink3, marginTop: 6 }}>
              {label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Wishlist tab ────────────────────────────────────────────
function WishlistTab({
  scope,
  wishlist,
  onPlan,
  onPromote,
  onArchive,
  onAddIdea,
  onDiscover,
}: {
  scope: Scope;
  wishlist: WishlistItem[];
  onPlan: (item: WishlistItem) => void;
  onPromote: (item: WishlistItem) => void;
  onArchive: (item: WishlistItem) => void;
  onAddIdea: () => void;
  onDiscover: () => void;
}) {
  const filtered = wishlist.filter((w) => w.scope === scope);
  const active = filtered.filter((w) => w.status === 'active');
  const planned = filtered.filter((w) => w.status === 'planned');
  const archived = filtered.filter((w) => w.status === 'archived');

  const subheadStyle: React.CSSProperties = {
    fontFamily: tokens.serif,
    fontSize: 18,
    fontWeight: 500,
    fontStyle: 'italic',
    color: tokens.ink2,
    margin: '0 0 12px 0',
    display: 'flex',
    alignItems: 'baseline',
    gap: 10,
  };
  const countStyle: React.CSSProperties = {
    fontFamily: tokens.sans,
    fontSize: 13,
    color: tokens.ink4,
    fontWeight: 400,
    fontStyle: 'normal',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <SectionHead
        title="Ideas, big and small"
        as="h1"
        size="lg"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="quiet" size="sm" onClick={onDiscover}>
              Discover Lisbon
            </Btn>
            <Btn variant="primary" scope={scope} size="sm" icon="plus" onClick={onAddIdea}>
              Add an idea
            </Btn>
          </div>
        }
      />

      {active.length > 0 && (
        <div>
          <h3 style={subheadStyle}>Active <span style={countStyle}>{active.length}</span></h3>
          <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))' }}>
            {active.map((w) => <WishCard key={w.id} item={w} onPlan={onPlan} onPromote={onPromote} onArchive={onArchive} />)}
          </div>
        </div>
      )}

      {planned.length > 0 && (
        <div>
          <h3 style={subheadStyle}>Already planned <span style={countStyle}>{planned.length}</span></h3>
          <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))' }}>
            {planned.map((w) => <WishCard key={w.id} item={w} />)}
          </div>
        </div>
      )}

      {archived.length > 0 && (
        <div>
          <h3 style={subheadStyle}>Archived <span style={countStyle}>{archived.length}</span></h3>
          <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))' }}>
            {archived.map((w) => <WishCard key={w.id} item={w} compact />)}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <Empty
          title="Nothing here yet."
          sub="Add an idea — a place, a thing to try, anything you'd want to do."
          action={<Btn variant="primary" scope={scope} size="sm" icon="plus" onClick={onAddIdea}>Add the first one</Btn>}
        />
      )}
    </div>
  );
}

// ─── Dates tab ───────────────────────────────────────────────
function DatesTab({
  scope,
  dates,
  onPlanNew,
  onComplete,
  onCancel,
  onDiscover,
}: {
  scope: Scope;
  dates: PlannedDate[];
  onPlanNew: () => void;
  onComplete: (item: PlannedDate) => void;
  onCancel: (item: PlannedDate) => void;
  onDiscover: () => void;
}) {
  const filtered = dates.filter((d) => d.scope === scope);
  const upcoming = filtered
    .filter((d) => d.status === 'planned')
    .sort((a, b) => {
      if (!a.scheduled_at) return 1;
      if (!b.scheduled_at) return -1;
      return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
    });
  const past = filtered.filter((d) => d.status === 'completed' || d.status === 'canceled');

  const subheadStyle: React.CSSProperties = {
    fontFamily: tokens.serif,
    fontSize: 18,
    fontWeight: 500,
    fontStyle: 'italic',
    color: tokens.ink2,
    margin: '0 0 12px 0',
    display: 'flex',
    alignItems: 'baseline',
    gap: 10,
  };
  const countStyle: React.CSSProperties = {
    fontFamily: tokens.sans,
    fontSize: 13,
    color: tokens.ink4,
    fontWeight: 400,
    fontStyle: 'normal',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <SectionHead
        title="Plans on the calendar"
        as="h1"
        size="lg"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="quiet" size="sm" onClick={onDiscover}>
              Discover Lisbon
            </Btn>
            <Btn variant="primary" scope={scope} size="sm" icon="cal" onClick={onPlanNew}>
              Plan a date
            </Btn>
          </div>
        }
      />

      {upcoming.length > 0 ? (
        <div>
          <h3 style={subheadStyle}>Upcoming <span style={countStyle}>{upcoming.length}</span></h3>
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))' }}>
            {upcoming.map((d) => (
              <DateCard key={d.id} item={d} onComplete={onComplete} onCancel={onCancel} />
            ))}
          </div>
        </div>
      ) : (
        <Empty
          title="Nothing on the calendar."
          sub="A coffee, a dinner, a surprise — it counts."
          action={<Btn variant="primary" scope={scope} size="sm" icon="cal" onClick={onPlanNew}>Plan a date</Btn>}
        />
      )}

      {past.length > 0 && (
        <div>
          <h3 style={subheadStyle}>Past <span style={countStyle}>{past.length}</span></h3>
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))' }}>
            {past.map((d) => <DateCard key={d.id} item={d} />)}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── AddIdeaSheet ────────────────────────────────────────────
function AddIdeaSheet({
  scope,
  coupleId,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  scope: Scope;
  coupleId?: number;
  onClose: () => void;
  onSubmit: (data: CreateWishlistRequest) => void;
  isSubmitting: boolean;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const borderColor = scope === 'user' ? tokens.personal : tokens.couple;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: tokens.surface,
          border: `1px solid ${tokens.ruleSoft}`,
          borderTop: `3px solid ${borderColor}`,
          borderRadius: 8,
          width: 'min(480px, 96vw)',
          padding: '24px 28px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{ fontFamily: tokens.serif, fontSize: 22, fontWeight: 500, color: tokens.ink, marginBottom: 16 }}>
          Add an idea
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            style={{
              width: '100%', background: tokens.paper, border: `1px solid ${tokens.ruleSoft}`,
              borderRadius: 6, padding: '8px 12px', color: tokens.ink,
              fontFamily: tokens.sans, fontSize: 14, outline: 'none', boxSizing: 'border-box',
            }}
          />
          <textarea
            placeholder="Description (optional)"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{
              width: '100%', background: tokens.paper, border: `1px solid ${tokens.ruleSoft}`,
              borderRadius: 6, padding: '8px 12px', color: tokens.ink,
              fontFamily: tokens.sans, fontSize: 14, outline: 'none', resize: 'none',
              lineHeight: 1.5, boxSizing: 'border-box',
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
          <Btn variant="ghost" size="sm" onClick={onClose}>Cancel</Btn>
          <Btn
            variant="primary" scope={scope} size="sm" icon="plus"
            disabled={!title.trim() || isSubmitting}
            onClick={() => {
              const data: CreateWishlistRequest = { scope, title, description: description || undefined, status: 'active' };
              if (scope === 'couple' && coupleId) data.couple = coupleId;
              onSubmit(data);
            }}
          >
            {isSubmitting ? 'Adding…' : 'Add idea'}
          </Btn>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────
export default function TogetherPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const subtab = (searchParams.get('tab') || 'overview') as Subtab;
  const scopeParam = (searchParams.get('scope') || 'couple') as Scope;

  const { data: user } = useCurrentUser();
  const { data: couple } = useCurrentCouple();
  const { addToast } = useToast();

  const isLinked = couple?.status === 'active';
  const scope: Scope = isLinked ? scopeParam : 'user';

  const { data: wishlistData, isLoading: loadingWish } = useWishlist();
  const { data: datesData, isLoading: loadingDates } = usePlannedDates();

  const { mutate: createWish, isPending: creatingWish } = useCreateWishlistItem();
  const { mutate: updateWish } = useUpdateWishlistItem();
  const { mutate: createDate, isPending: creatingDate } = useCreatePlannedDate();
  const { mutate: updateDate } = useUpdatePlannedDate();

  const wishlist = wishlistData?.results || [];
  const dates = datesData?.results || [];

  const [planFor, setPlanFor] = useState<WishlistItem | null>(null);
  const [planStandalone, setPlanStandalone] = useState(false);
  const [addIdeaOpen, setAddIdeaOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const setSubtab = (tab: Subtab) => setSearchParams({ tab, scope });
  const setScope = (s: Scope) => {
    if (!isLinked) return;
    setSearchParams({ tab: subtab, scope: s });
  };

  const wishCount = wishlist.filter((w) => w.scope === scope && w.status !== 'archived').length;
  const datesCount = dates.filter((d) => d.scope === scope && d.status === 'planned').length;

  const handlePromote = (item: WishlistItem) => {
    const partner = user && couple
      ? user.id === couple.user_a?.id ? couple.user_b : couple.user_a
      : null;
    updateWish(
      { id: item.id, data: { scope: 'couple', couple: couple?.id, user: null } },
      {
        onSuccess: () => addToast(`Shared with ${partner?.username || 'partner'}.`, 'success'),
        onError: () => addToast('Failed to share', 'error'),
      }
    );
  };

  const handleCreateDate = (data: any) => {
    createDate(data, {
      onSuccess: () => {
        addToast('Date planned!', 'success');
        setPlanFor(null);
        setPlanStandalone(false);
      },
      onError: () => addToast('Failed to plan date', 'error'),
    });
  };

  const handleComplete = (item: PlannedDate) => {
    updateDate(
      { id: item.id, data: { status: 'completed' } },
      { onSuccess: () => addToast('Date marked as done.', 'success') }
    );
  };

  const handleCancel = (item: PlannedDate) => {
    updateDate(
      { id: item.id, data: { status: 'canceled' } },
      { onSuccess: () => addToast('Date cancelled.', 'info') }
    );
  };

  const handleArchive = (item: WishlistItem) => {
    updateWish(
      { id: item.id, data: { status: 'archived' } },
      { onSuccess: () => addToast('Idea archived.', 'info') }
    );
  };

  const handleAddIdea = (data: CreateWishlistRequest) => {
    createWish(data, {
      onSuccess: () => {
        setAddIdeaOpen(false);
        addToast('Idea added.', 'success');
      },
      onError: () => addToast('Failed to add idea', 'error'),
    });
  };

  if (!user) return null;

  return (
    <div
      style={{
        background: tokens.paper,
        minHeight: '100%',
        padding: '32px 48px 80px',
        maxWidth: 1100,
        margin: '0 auto',
      }}
      className="together-page"
    >
      {/* invite banner */}
      {!isLinked && (
        <div style={{ marginBottom: 24 }}>
          <InviteBanner onInvite={() => setProfileOpen(true)} />
        </div>
      )}

      {/* page header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: tokens.serif,
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: -0.4,
            color: tokens.ink,
          }}
        >
          {scope === 'user' ? 'Personal' : 'Together'}
        </h1>
        <ScopeToggle
          value={scope}
          onChange={setScope}
          disabled={!isLinked}
        />
      </div>

      {/* subtabs */}
      <div style={{ marginBottom: 28 }}>
        <SubTabs
          value={subtab}
          onChange={(v) => setSubtab(v as Subtab)}
          items={[
            { v: 'overview',  label: 'Overview' },
            { v: 'wishlist',  label: 'Wishlist', count: wishCount },
            { v: 'dates',     label: 'Dates',    count: datesCount },
            { v: 'discover',  label: 'Discover' },
          ]}
        />
      </div>

      {/* body */}
      {subtab === 'overview' && (
        <OverviewTab
          scope={scope}
          setSubtab={setSubtab}
          wishlist={wishlist}
          dates={dates}
          onPlan={(item) => setPlanFor(item)}
          onPlanNew={() => setPlanStandalone(true)}
          onComplete={handleComplete}
          onCancel={handleCancel}
        />
      )}

      {subtab === 'wishlist' && !loadingWish && (
        <WishlistTab
          scope={scope}
          wishlist={wishlist}
          onPlan={(item) => setPlanFor(item)}
          onPromote={handlePromote}
          onArchive={handleArchive}
          onAddIdea={() => setAddIdeaOpen(true)}
          onDiscover={() => setSubtab('discover')}
        />
      )}

      {subtab === 'dates' && !loadingDates && (
        <DatesTab
          scope={scope}
          dates={dates}
          onPlanNew={() => setPlanStandalone(true)}
          onComplete={handleComplete}
          onCancel={handleCancel}
          onDiscover={() => setSubtab('discover')}
        />
      )}

      {subtab === 'discover' && (
        <DiscoverTab
          scope={scope}
          coupleId={couple?.id}
          userId={user?.id}
        />
      )}

      {/* modals */}
      {(planFor || planStandalone) && (
        <PlanDateSheet
          wishlistItem={planFor ?? undefined}
          wishlistItems={wishlist.filter((w) => w.scope === scope)}
          scope={scope}
          coupleId={couple?.id}
          onClose={() => { setPlanFor(null); setPlanStandalone(false); }}
          onSubmit={handleCreateDate}
          isSubmitting={creatingDate}
        />
      )}

      {addIdeaOpen && (
        <AddIdeaSheet
          scope={scope}
          coupleId={couple?.id}
          onClose={() => setAddIdeaOpen(false)}
          onSubmit={handleAddIdea}
          isSubmitting={creatingWish}
        />
      )}

      {profileOpen && <ProfileDrawer onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
