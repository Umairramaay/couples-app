import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCurrentUser } from '../hooks/useAuth';
import { useCurrentCouple, useInvitePartner, usePendingInvites, useAcceptInvite } from '../hooks/useCouple';
import {
  useWishlist,
  useCreateWishlistItem,
  useUpdateWishlistItem,
  usePlannedDates,
  useCreatePlannedDate,
  useUpdatePlannedDate,
} from '../hooks/usePlan';
import { useToast } from '../context/ToastContext';
import { colors, radii } from '../styles/tokens';
import ScopeChip from '../components/ui/ScopeChip';
import StatusChip from '../components/ui/StatusChip';
import Empty from '../components/ui/Empty';
import Btn from '../components/ui/Btn';
import type { WishlistItem, PlannedDate, CreateWishlistRequest } from '../types/auth';

type Scope = 'user' | 'couple';
type Subtab = 'overview' | 'wishlist' | 'dates';

// ─── Subtab bar ───────────────────────────────────────────────
function SubTabBar({
  value,
  onChange,
  tabs,
}: {
  value: Subtab;
  onChange: (t: Subtab) => void;
  tabs: { key: Subtab; label: string; count?: number }[];
}) {
  return (
    <View style={subTabStyles.row}>
      {tabs.map((t) => (
        <TouchableOpacity
          key={t.key}
          onPress={() => onChange(t.key)}
          style={[subTabStyles.tab, value === t.key && subTabStyles.activeTab]}
        >
          <Text style={[subTabStyles.label, value === t.key && subTabStyles.activeLabel]}>
            {t.label}
            {t.count !== undefined && t.count > 0 ? (
              <Text style={subTabStyles.count}> {t.count}</Text>
            ) : null}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const subTabStyles = StyleSheet.create({
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.rule },
  tab: { paddingVertical: 10, paddingHorizontal: 16, marginBottom: -1 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.couple },
  label: { fontSize: 14, color: colors.ink3, fontWeight: '500' },
  activeLabel: { color: colors.ink },
  count: { fontSize: 12, color: colors.ink4 },
});

// ─── Scope toggle ─────────────────────────────────────────────
function ScopeToggle({
  value,
  onChange,
  disabled,
}: {
  value: Scope;
  onChange: (s: Scope) => void;
  disabled?: boolean;
}) {
  return (
    <View style={scopeStyles.row}>
      {(['user', 'couple'] as Scope[]).map((s) => (
        <TouchableOpacity
          key={s}
          onPress={() => !disabled && onChange(s)}
          disabled={disabled}
          style={[
            scopeStyles.btn,
            value === s && (s === 'couple' ? scopeStyles.activeCouple : scopeStyles.activePersonal),
          ]}
        >
          <Text
            style={[
              scopeStyles.label,
              value === s && (s === 'couple' ? scopeStyles.activeCoupleLabel : scopeStyles.activePersonalLabel),
            ]}
          >
            {s === 'user' ? 'Personal' : 'Together'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const scopeStyles = StyleSheet.create({
  row: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radii.md, padding: 2 },
  btn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: radii.sm - 1 },
  activeCouple: { backgroundColor: colors.coupleSoft },
  activePersonal: { backgroundColor: colors.personalSoft },
  label: { fontSize: 13, color: colors.ink3, fontWeight: '500' },
  activeCoupleLabel: { color: colors.couple },
  activePersonalLabel: { color: colors.personal },
});

// ─── Invite Banner ────────────────────────────────────────────
function InviteBanner({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={inviteStyles.banner}>
      <Text style={inviteStyles.emoji}>💌</Text>
      <View style={inviteStyles.textCol}>
        <Text style={inviteStyles.title}>Invite your partner</Text>
        <Text style={inviteStyles.sub}>Link up to share wishlists and plan dates together.</Text>
      </View>
      <Text style={inviteStyles.arrow}>→</Text>
    </TouchableOpacity>
  );
}

const inviteStyles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.coupleSoft,
    borderWidth: 1,
    borderColor: colors.couple + '44',
    borderRadius: radii.md,
    padding: 14,
    gap: 12,
    marginBottom: 20,
  },
  emoji: { fontSize: 22 },
  textCol: { flex: 1 },
  title: { fontSize: 14, fontWeight: '600', color: colors.ink, marginBottom: 2 },
  sub: { fontSize: 12, color: colors.ink3, lineHeight: 16 },
  arrow: { fontSize: 18, color: colors.couple },
});

// ─── WishCard ─────────────────────────────────────────────────
function WishCard({
  item,
  onPlan,
  onPromote,
  onArchive,
  compact,
}: {
  item: WishlistItem;
  onPlan?: (item: WishlistItem) => void;
  onPromote?: (item: WishlistItem) => void;
  onArchive?: (item: WishlistItem) => void;
  compact?: boolean;
}) {
  return (
    <View style={wishStyles.card}>
      <View style={wishStyles.topRow}>
        <Text style={wishStyles.title} numberOfLines={compact ? 1 : 2}>{item.title}</Text>
        <ScopeChip scope={item.scope} />
      </View>
      {!compact && item.description ? (
        <Text style={wishStyles.desc} numberOfLines={2}>{item.description}</Text>
      ) : null}
      {!compact && item.status === 'active' && (
        <View style={wishStyles.actions}>
          {onPlan ? (
            <TouchableOpacity onPress={() => onPlan(item)} style={wishStyles.actionBtn}>
              <Text style={wishStyles.actionText}>Plan →</Text>
            </TouchableOpacity>
          ) : null}
          {onPromote && item.scope === 'user' ? (
            <TouchableOpacity onPress={() => onPromote(item)} style={wishStyles.actionBtn}>
              <Text style={wishStyles.actionText}>Share</Text>
            </TouchableOpacity>
          ) : null}
          {onArchive ? (
            <TouchableOpacity onPress={() => onArchive(item)} style={wishStyles.actionBtn}>
              <Text style={[wishStyles.actionText, { color: colors.ink4 }]}>Archive</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}
    </View>
  );
}

const wishStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: 14,
    marginBottom: 10,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: 14, fontWeight: '600', color: colors.ink, flex: 1 },
  desc: { fontSize: 13, color: colors.ink3, marginTop: 6, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 10 },
  actionBtn: { paddingVertical: 4 },
  actionText: { fontSize: 13, color: colors.couple, fontWeight: '500' },
});

// ─── DateCard ─────────────────────────────────────────────────
function DateCard({
  item,
  onComplete,
  onCancel,
}: {
  item: PlannedDate;
  onComplete?: (item: PlannedDate) => void;
  onCancel?: (item: PlannedDate) => void;
}) {
  const date = item.scheduled_at ? new Date(item.scheduled_at) : null;
  const dateStr = date
    ? date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    : 'No date set';

  return (
    <View style={dateCardStyles.card}>
      <View style={dateCardStyles.topRow}>
        <View style={dateCardStyles.info}>
          <Text style={dateCardStyles.dateStr}>{dateStr}</Text>
          <Text style={dateCardStyles.title} numberOfLines={1}>
            {item.wishlist_item?.title ?? item.note ?? 'Date'}
          </Text>
          {item.location ? (
            <Text style={dateCardStyles.loc} numberOfLines={1}>📍 {item.location}</Text>
          ) : null}
        </View>
        <StatusChip status={item.status} />
      </View>
      {item.status === 'planned' && onComplete && onCancel ? (
        <View style={dateCardStyles.actions}>
          <TouchableOpacity onPress={() => onComplete(item)} style={dateCardStyles.actionBtn}>
            <Text style={dateCardStyles.completeText}>Mark done</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onCancel(item)} style={dateCardStyles.actionBtn}>
            <Text style={dateCardStyles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const dateCardStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: 14,
    marginBottom: 12,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  info: { flex: 1 },
  dateStr: { fontSize: 11, color: colors.ink3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  title: { fontSize: 14, fontWeight: '600', color: colors.ink },
  loc: { fontSize: 12, color: colors.ink3, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 14, marginTop: 10 },
  actionBtn: { paddingVertical: 4 },
  completeText: { fontSize: 13, color: colors.personal, fontWeight: '500' },
  cancelText: { fontSize: 13, color: colors.ink4 },
});

// ─── Add Idea Modal ───────────────────────────────────────────
function AddIdeaModal({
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

  const handleSubmit = () => {
    if (!title.trim()) return;
    const data: CreateWishlistRequest = { scope, title: title.trim(), description: description.trim() || undefined, status: 'active' };
    if (scope === 'couple' && coupleId) data.couple = coupleId;
    onSubmit(data);
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={modalStyles.overlay}>
        <View style={modalStyles.sheet}>
          <Text style={modalStyles.title}>Add an idea</Text>
          <TextInput
            style={modalStyles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.ink4}
            autoFocus
            returnKeyType="next"
          />
          <TextInput
            style={[modalStyles.input, modalStyles.textarea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Description (optional)"
            placeholderTextColor={colors.ink4}
            multiline
            numberOfLines={3}
          />
          <View style={modalStyles.btnRow}>
            <Btn label="Cancel" onPress={onClose} variant="ghost" style={modalStyles.btnHalf} />
            <Btn
              label={isSubmitting ? 'Adding…' : 'Add idea'}
              onPress={handleSubmit}
              loading={isSubmitting}
              disabled={!title.trim()}
              style={modalStyles.btnHalf}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Plan Date Modal ──────────────────────────────────────────
function PlanDateModal({
  scope,
  coupleId,
  wishlistItem,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  scope: Scope;
  coupleId?: number;
  wishlistItem?: WishlistItem;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isSubmitting: boolean;
}) {
  const [note, setNote] = useState('');
  const [date, setDate] = useState('');

  const handleSubmit = () => {
    const data: any = { scope, note: note.trim() || undefined, status: 'planned' };
    if (wishlistItem) data.wishlist_item_id = wishlistItem.id;
    if (scope === 'couple' && coupleId) data.couple = coupleId;
    if (date.trim()) data.scheduled_at = date.trim();
    onSubmit(data);
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={modalStyles.overlay}>
        <View style={modalStyles.sheet}>
          <Text style={modalStyles.title}>
            {wishlistItem ? `Plan "${wishlistItem.title}"` : 'Plan a date'}
          </Text>
          <TextInput
            style={modalStyles.input}
            value={date}
            onChangeText={setDate}
            placeholder="Date (YYYY-MM-DD, optional)"
            placeholderTextColor={colors.ink4}
            returnKeyType="next"
          />
          <TextInput
            style={[modalStyles.input, modalStyles.textarea]}
            value={note}
            onChangeText={setNote}
            placeholder="Add a note (optional)"
            placeholderTextColor={colors.ink4}
            multiline
            numberOfLines={3}
          />
          <View style={modalStyles.btnRow}>
            <Btn label="Cancel" onPress={onClose} variant="ghost" style={modalStyles.btnHalf} />
            <Btn
              label={isSubmitting ? 'Planning…' : 'Plan it'}
              onPress={handleSubmit}
              loading={isSubmitting}
              style={modalStyles.btnHalf}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 36,
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.ink, marginBottom: 16 },
  input: {
    backgroundColor: colors.paper2,
    borderWidth: 1,
    borderColor: colors.ruleSoft,
    borderRadius: radii.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: colors.ink,
    fontSize: 14,
    marginBottom: 12,
  },
  textarea: { height: 80, textAlignVertical: 'top' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  btnHalf: { flex: 1 },
});

// ─── Invite Modal ─────────────────────────────────────────────
function InviteModal({ onClose }: { onClose: () => void }) {
  const { mutate: invite, isPending } = useInvitePartner();
  const { data: pending } = usePendingInvites();
  const { mutate: accept, isPending: accepting } = useAcceptInvite();
  const { showToast } = useToast();
  const [partnerUsername, setPartnerUsername] = useState('');

  const pendingInvites = pending?.pending_invites ?? [];

  const handleInvite = () => {
    if (!partnerUsername.trim()) return;
    invite(
      { partner_username: partnerUsername.trim() },
      {
        onSuccess: () => { showToast('Invite sent!', 'success'); onClose(); },
        onError: (err: any) => {
          const msg = err?.response?.data?.detail || 'Failed to send invite';
          showToast(msg, 'error');
        },
      }
    );
  };

  const handleAccept = () => {
    accept(undefined, {
      onSuccess: () => { showToast('Linked!', 'success'); onClose(); },
      onError: () => showToast('Failed to accept invite', 'error'),
    });
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={modalStyles.overlay}>
        <View style={modalStyles.sheet}>
          <Text style={modalStyles.title}>Connect with your partner</Text>

          {pendingInvites.length > 0 && (
            <View style={inviteModalStyles.pending}>
              <Text style={inviteModalStyles.pendingText}>
                {pendingInvites[0].from_user.username} invited you!
              </Text>
              <Btn label={accepting ? 'Accepting…' : 'Accept'} onPress={handleAccept} loading={accepting} fullWidth />
            </View>
          )}

          <Text style={inviteModalStyles.label}>Invite by username</Text>
          <TextInput
            style={modalStyles.input}
            value={partnerUsername}
            onChangeText={setPartnerUsername}
            placeholder="partner_username"
            placeholderTextColor={colors.ink4}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={modalStyles.btnRow}>
            <Btn label="Cancel" onPress={onClose} variant="ghost" style={modalStyles.btnHalf} />
            <Btn
              label={isPending ? 'Sending…' : 'Send invite'}
              onPress={handleInvite}
              loading={isPending}
              disabled={!partnerUsername.trim()}
              style={modalStyles.btnHalf}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const inviteModalStyles = StyleSheet.create({
  pending: {
    backgroundColor: colors.personalSoft,
    borderRadius: radii.md,
    padding: 14,
    marginBottom: 16,
  },
  pendingText: { fontSize: 14, color: colors.personal, fontWeight: '600', marginBottom: 10 },
  label: { fontSize: 11, fontWeight: '500', color: colors.ink3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
});

// ─── Overview Tab ─────────────────────────────────────────────
function OverviewTab({
  scope, wishlist, dates, onPlan, onPlanNew, onComplete, onCancel, onSeeAllWishes,
}: {
  scope: Scope;
  wishlist: WishlistItem[];
  dates: PlannedDate[];
  onPlan: (item: WishlistItem) => void;
  onPlanNew: () => void;
  onComplete: (item: PlannedDate) => void;
  onCancel: (item: PlannedDate) => void;
  onSeeAllWishes: () => void;
}) {
  const upcoming = dates
    .filter((d) => d.scope === scope && d.status === 'planned')
    .sort((a, b) => {
      if (!a.scheduled_at) return 1;
      if (!b.scheduled_at) return -1;
      return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
    });
  const nextDate = upcoming[0];
  const activeWish = wishlist.filter((w) => w.scope === scope && w.status === 'active').slice(0, 3);
  const totalDates = dates.filter((d) => d.scope === scope && d.status === 'completed').length;
  const totalIdeas = wishlist.filter((w) => w.scope === scope).length;

  return (
    <View>
      <View style={overviewStyles.sectionHead}>
        <Text style={overviewStyles.sectionTitle}>
          {nextDate ? (nextDate.wishlist_item?.title ?? 'Next date') : 'Nothing planned yet.'}
        </Text>
        <TouchableOpacity onPress={onPlanNew}>
          <Text style={overviewStyles.sectionAction}>Plan a date</Text>
        </TouchableOpacity>
      </View>

      {nextDate ? (
        <DateCard item={nextDate} onComplete={onComplete} onCancel={onCancel} />
      ) : (
        <View style={overviewStyles.emptyBox}>
          <Empty title="Nothing on the calendar." subtitle="Plan your next date to see it here." />
          <Btn label="Plan a date" onPress={onPlanNew} style={overviewStyles.emptyBtn} />
        </View>
      )}

      <View style={overviewStyles.sectionHead}>
        <Text style={overviewStyles.sectionTitle}>A few ideas</Text>
        <TouchableOpacity onPress={onSeeAllWishes}>
          <Text style={overviewStyles.sectionAction}>See all →</Text>
        </TouchableOpacity>
      </View>

      {activeWish.length > 0 ? (
        activeWish.map((w) => <WishCard key={w.id} item={w} compact onPlan={onPlan} />)
      ) : (
        <Text style={overviewStyles.emptyText}>No ideas yet.</Text>
      )}

      <View style={overviewStyles.statsRow}>
        {[{ label: 'Dates done', value: totalDates }, { label: 'Ideas saved', value: totalIdeas }].map(({ label, value }) => (
          <View key={label} style={overviewStyles.stat}>
            <Text style={overviewStyles.statValue}>{value}</Text>
            <Text style={overviewStyles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const overviewStyles = StyleSheet.create({
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.ink2, flex: 1 },
  sectionAction: { fontSize: 13, color: colors.ink3 },
  emptyBox: { alignItems: 'center', paddingVertical: 16 },
  emptyBtn: { marginTop: 8 },
  emptyText: { fontSize: 13, color: colors.ink3, paddingVertical: 8 },
  statsRow: {
    flexDirection: 'row', gap: 32, marginTop: 24,
    paddingTop: 20, borderTopWidth: 1, borderTopColor: colors.ruleSoft,
  },
  stat: {},
  statValue: { fontSize: 36, fontWeight: '500', color: colors.ink, lineHeight: 40 },
  statLabel: { fontSize: 12, color: colors.ink3, marginTop: 4 },
});

// ─── Wishlist Tab ─────────────────────────────────────────────
function WishlistTab({
  scope, wishlist, onPlan, onPromote, onArchive, onAddIdea,
}: {
  scope: Scope;
  wishlist: WishlistItem[];
  onPlan: (item: WishlistItem) => void;
  onPromote: (item: WishlistItem) => void;
  onArchive: (item: WishlistItem) => void;
  onAddIdea: () => void;
}) {
  const filtered = wishlist.filter((w) => w.scope === scope);
  const active = filtered.filter((w) => w.status === 'active');
  const planned = filtered.filter((w) => w.status === 'planned');
  const archived = filtered.filter((w) => w.status === 'archived');

  return (
    <View>
      <View style={wishlistTabStyles.header}>
        <Text style={wishlistTabStyles.headTitle}>Ideas</Text>
        <Btn label="+ Add idea" onPress={onAddIdea} variant="secondary" style={wishlistTabStyles.addBtn} />
      </View>

      {active.length > 0 && (
        <View style={wishlistTabStyles.group}>
          <Text style={wishlistTabStyles.groupLabel}>Active · {active.length}</Text>
          {active.map((w) => <WishCard key={w.id} item={w} onPlan={onPlan} onPromote={onPromote} onArchive={onArchive} />)}
        </View>
      )}

      {planned.length > 0 && (
        <View style={wishlistTabStyles.group}>
          <Text style={wishlistTabStyles.groupLabel}>Already planned · {planned.length}</Text>
          {planned.map((w) => <WishCard key={w.id} item={w} />)}
        </View>
      )}

      {archived.length > 0 && (
        <View style={wishlistTabStyles.group}>
          <Text style={wishlistTabStyles.groupLabel}>Archived · {archived.length}</Text>
          {archived.map((w) => <WishCard key={w.id} item={w} compact />)}
        </View>
      )}

      {filtered.length === 0 && (
        <Empty title="Nothing here yet." subtitle="Add an idea — a place, a thing to try, anything." />
      )}
    </View>
  );
}

const wishlistTabStyles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 16 },
  headTitle: { fontSize: 22, fontWeight: '600', color: colors.ink },
  addBtn: { paddingVertical: 8, paddingHorizontal: 14, minHeight: 36 },
  group: { marginBottom: 24 },
  groupLabel: { fontSize: 12, fontWeight: '600', color: colors.ink4, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
});

// ─── Dates Tab ────────────────────────────────────────────────
function DatesTab({
  scope, dates, onPlanNew, onComplete, onCancel,
}: {
  scope: Scope;
  dates: PlannedDate[];
  onPlanNew: () => void;
  onComplete: (item: PlannedDate) => void;
  onCancel: (item: PlannedDate) => void;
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

  return (
    <View>
      <View style={datesTabStyles.header}>
        <Text style={datesTabStyles.headTitle}>Dates</Text>
        <Btn label="+ Plan a date" onPress={onPlanNew} variant="secondary" style={datesTabStyles.addBtn} />
      </View>

      {upcoming.length > 0 ? (
        <View style={datesTabStyles.group}>
          <Text style={datesTabStyles.groupLabel}>Upcoming · {upcoming.length}</Text>
          {upcoming.map((d) => <DateCard key={d.id} item={d} onComplete={onComplete} onCancel={onCancel} />)}
        </View>
      ) : (
        <Empty title="No dates planned." subtitle="A coffee, a dinner, a surprise — it counts." />
      )}

      {past.length > 0 && (
        <View style={datesTabStyles.group}>
          <Text style={datesTabStyles.groupLabel}>Past · {past.length}</Text>
          {past.map((d) => <DateCard key={d.id} item={d} />)}
        </View>
      )}
    </View>
  );
}

const datesTabStyles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 16 },
  headTitle: { fontSize: 22, fontWeight: '600', color: colors.ink },
  addBtn: { paddingVertical: 8, paddingHorizontal: 14, minHeight: 36 },
  group: { marginBottom: 24 },
  groupLabel: { fontSize: 12, fontWeight: '600', color: colors.ink4, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
});

// ─── Main Screen ──────────────────────────────────────────────
export default function TogetherScreen() {
  const { data: user } = useCurrentUser();
  const { data: couple } = useCurrentCouple();
  const { showToast } = useToast();

  const isLinked = couple?.status === 'active';
  const [scope, setScope] = useState<Scope>('couple');
  const [subtab, setSubtab] = useState<Subtab>('overview');
  const [planFor, setPlanFor] = useState<WishlistItem | null>(null);
  const [planStandalone, setPlanStandalone] = useState(false);
  const [addIdeaOpen, setAddIdeaOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  const { data: wishlistData, isLoading: loadingWish } = useWishlist();
  const { data: datesData, isLoading: loadingDates } = usePlannedDates();
  const { mutate: createWish, isPending: creatingWish } = useCreateWishlistItem();
  const { mutate: updateWish } = useUpdateWishlistItem();
  const { mutate: createDate, isPending: creatingDate } = useCreatePlannedDate();
  const { mutate: updateDate } = useUpdatePlannedDate();

  const wishlist = wishlistData?.results ?? [];
  const dates = datesData?.results ?? [];

  const activeScope: Scope = isLinked ? scope : 'user';

  const wishCount = wishlist.filter((w) => w.scope === activeScope && w.status !== 'archived').length;
  const datesCount = dates.filter((d) => d.scope === activeScope && d.status === 'planned').length;

  const handlePromote = (item: WishlistItem) => {
    const partner = user && couple
      ? user.id === couple.user_a?.id ? couple.user_b : couple.user_a
      : null;
    updateWish(
      { id: item.id, data: { scope: 'couple', couple: couple?.id, user: null } },
      {
        onSuccess: () => showToast(`Shared with ${partner?.username ?? 'partner'}.`, 'success'),
        onError: () => showToast('Failed to share', 'error'),
      }
    );
  };

  const handleArchive = (item: WishlistItem) => {
    updateWish(
      { id: item.id, data: { status: 'archived' } },
      { onSuccess: () => showToast('Idea archived.', 'info') }
    );
  };

  const handleAddIdea = (data: CreateWishlistRequest) => {
    createWish(data, {
      onSuccess: () => { setAddIdeaOpen(false); showToast('Idea added.', 'success'); },
      onError: () => showToast('Failed to add idea', 'error'),
    });
  };

  const handleCreateDate = (data: any) => {
    createDate(data, {
      onSuccess: () => { setPlanFor(null); setPlanStandalone(false); showToast('Date planned!', 'success'); },
      onError: () => showToast('Failed to plan date', 'error'),
    });
  };

  const handleComplete = (item: PlannedDate) => {
    updateDate(
      { id: item.id, data: { status: 'completed' } },
      { onSuccess: () => showToast('Date marked as done.', 'success') }
    );
  };

  const handleCancel = (item: PlannedDate) => {
    updateDate(
      { id: item.id, data: { status: 'canceled' } },
      { onSuccess: () => showToast('Date cancelled.', 'info') }
    );
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* header */}
        <View style={styles.header}>
          <Text style={styles.pageTitle}>{activeScope === 'user' ? 'Personal' : 'Together'}</Text>
          <ScopeToggle value={activeScope} onChange={setScope} disabled={!isLinked} />
        </View>

        {/* invite banner */}
        {!isLinked && <InviteBanner onPress={() => setInviteOpen(true)} />}

        {/* subtabs */}
        <SubTabBar
          value={subtab}
          onChange={setSubtab}
          tabs={[
            { key: 'overview', label: 'Overview' },
            { key: 'wishlist', label: 'Wishlist', count: wishCount },
            { key: 'dates',    label: 'Dates',    count: datesCount },
          ]}
        />

        {/* body */}
        {loadingWish || loadingDates ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.couple} />
          </View>
        ) : subtab === 'overview' ? (
          <OverviewTab
            scope={activeScope}
            wishlist={wishlist}
            dates={dates}
            onPlan={(item) => setPlanFor(item)}
            onPlanNew={() => setPlanStandalone(true)}
            onComplete={handleComplete}
            onCancel={handleCancel}
            onSeeAllWishes={() => setSubtab('wishlist')}
          />
        ) : subtab === 'wishlist' ? (
          <WishlistTab
            scope={activeScope}
            wishlist={wishlist}
            onPlan={(item) => setPlanFor(item)}
            onPromote={handlePromote}
            onArchive={handleArchive}
            onAddIdea={() => setAddIdeaOpen(true)}
          />
        ) : (
          <DatesTab
            scope={activeScope}
            dates={dates}
            onPlanNew={() => setPlanStandalone(true)}
            onComplete={handleComplete}
            onCancel={handleCancel}
          />
        )}
      </ScrollView>

      {/* modals */}
      {addIdeaOpen && (
        <AddIdeaModal
          scope={activeScope}
          coupleId={couple?.id}
          onClose={() => setAddIdeaOpen(false)}
          onSubmit={handleAddIdea}
          isSubmitting={creatingWish}
        />
      )}

      {(planFor || planStandalone) && (
        <PlanDateModal
          scope={activeScope}
          coupleId={couple?.id}
          wishlistItem={planFor ?? undefined}
          onClose={() => { setPlanFor(null); setPlanStandalone(false); }}
          onSubmit={handleCreateDate}
          isSubmitting={creatingDate}
        />
      )}

      {inviteOpen && <InviteModal onClose={() => setInviteOpen(false)} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  pageTitle: { fontSize: 28, fontWeight: '600', color: colors.ink, letterSpacing: -0.4 },
  loading: { paddingVertical: 48, alignItems: 'center' },
});
