import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCurrentUser } from '../hooks/useAuth';
import { useCurrentCouple } from '../hooks/useCouple';
import { useAllLetters, useSendLetter, useMarkLetterAsRead, useArchiveLetter } from '../hooks/useLetter';
import { useToast } from '../context/ToastContext';
import { colors, radii } from '../styles/tokens';
import Empty from '../components/ui/Empty';
import Btn from '../components/ui/Btn';
import ComposeLetterModal from './ComposeLetterModal';
import type { Letter } from '../types/auth';

// ─── Envelope card ────────────────────────────────────────────
function EnvelopeCard({ letter, currentUserId, onOpen }: { letter: Letter; currentUserId: number; onOpen: (l: Letter) => void }) {
  const isReceived = letter.recipient === currentUserId;
  const unread = isReceived && !letter.is_read;
  const date = new Date(letter.sent_at);
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <TouchableOpacity onPress={() => onOpen(letter)} style={[envStyles.card, unread && envStyles.cardUnread]}>
      <View style={envStyles.topRow}>
        <Text style={envStyles.emoji}>{letter.emoji}</Text>
        {unread && <View style={envStyles.dot} />}
      </View>
      <Text style={envStyles.emotion}>{letter.reveal_emotion.replace(/_/g, ' ')}</Text>
      {letter.subject ? (
        <Text style={envStyles.subject} numberOfLines={1}>{letter.subject}</Text>
      ) : null}
      <View style={envStyles.meta}>
        <Text style={envStyles.metaText}>
          {isReceived ? `From ${letter.sender_first_name || letter.sender_name}` : `To ${letter.recipient_first_name}`}
        </Text>
        <Text style={envStyles.metaText}>{dateStr}</Text>
      </View>
    </TouchableOpacity>
  );
}

const envStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: 16,
    marginBottom: 12,
  },
  cardUnread: { borderColor: colors.couple + '88' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  emoji: { fontSize: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.couple },
  emotion: { fontSize: 13, color: colors.couple, textTransform: 'capitalize', marginBottom: 4 },
  subject: { fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 8 },
  meta: { flexDirection: 'row', justifyContent: 'space-between' },
  metaText: { fontSize: 12, color: colors.ink4 },
});

// ─── Letter viewer modal ───────────────────────────────────────
function LetterViewerModal({
  letter,
  currentUserId,
  onClose,
  onArchive,
  onReply,
}: {
  letter: Letter;
  currentUserId: number;
  onClose: () => void;
  onArchive: (id: string) => void;
  onReply: () => void;
}) {
  const isReceived = letter.recipient === currentUserId;
  const date = new Date(letter.sent_at);
  const dateStr = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <Modal visible animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={viewerStyles.safe}>
        <View style={viewerStyles.header}>
          <TouchableOpacity onPress={onClose} style={viewerStyles.closeBtn}>
            <Text style={viewerStyles.closeText}>← Back</Text>
          </TouchableOpacity>
          {isReceived && (
            <TouchableOpacity onPress={() => onArchive(letter.id)} style={viewerStyles.archiveBtn}>
              <Text style={viewerStyles.archiveText}>Archive</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView contentContainerStyle={viewerStyles.content}>
          <Text style={viewerStyles.emoji}>{letter.emoji}</Text>
          <Text style={viewerStyles.emotion}>{letter.reveal_emotion.replace(/_/g, ' ')}</Text>
          {letter.subject ? (
            <Text style={viewerStyles.subject}>{letter.subject}</Text>
          ) : null}
          <Text style={viewerStyles.meta}>
            {isReceived ? `From ${letter.is_anonymous ? 'Someone who loves you' : letter.sender_name}` : `To ${letter.recipient_first_name}`}
            {' · '}{dateStr}
          </Text>
          <View style={viewerStyles.divider} />
          <Text style={viewerStyles.body}>{letter.content}</Text>
        </ScrollView>

        {isReceived && (
          <View style={viewerStyles.footer}>
            <Btn label="Reply" onPress={onReply} fullWidth />
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const viewerStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: colors.rule },
  closeBtn: { padding: 4 },
  closeText: { fontSize: 15, color: colors.ink3 },
  archiveBtn: { padding: 4 },
  archiveText: { fontSize: 13, color: colors.ink4 },
  content: { padding: 24, paddingBottom: 48 },
  emoji: { fontSize: 40, textAlign: 'center', marginBottom: 8 },
  emotion: { fontSize: 12, color: colors.couple, textTransform: 'capitalize', textAlign: 'center', letterSpacing: 0.5, marginBottom: 8 },
  subject: { fontSize: 24, fontWeight: '500', color: colors.ink, textAlign: 'center', marginBottom: 8, fontStyle: 'italic' },
  meta: { fontSize: 12, color: colors.ink4, textAlign: 'center', marginBottom: 16 },
  divider: { height: 1, backgroundColor: colors.rule, marginBottom: 24 },
  body: { fontSize: 17, color: colors.ink, lineHeight: 28 },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: colors.rule },
});

// ─── Main screen ──────────────────────────────────────────────
export default function LettersScreen() {
  const { data: user } = useCurrentUser();
  const { data: couple } = useCurrentCouple();
  const { showToast } = useToast();

  const { data: letters = [], isLoading } = useAllLetters();
  const { mutate: sendLetter, isPending: sending } = useSendLetter();
  const { mutate: markAsRead } = useMarkLetterAsRead();
  const { mutate: archiveLetter } = useArchiveLetter();

  const [mailboxTab, setMailboxTab] = useState<'inbox' | 'sent'>('inbox');
  const [composing, setComposing] = useState(false);
  const [openedLetter, setOpenedLetter] = useState<Letter | null>(null);

  if (!user) return null;

  const isLinked = couple?.status === 'active';
  const partner = user && couple
    ? user.id === couple.user_a?.id ? couple.user_b : couple.user_a
    : null;

  const inbox = letters.filter((l) => l.recipient === user.id);
  const sent  = letters.filter((l) => l.sender  === user.id);
  const list  = mailboxTab === 'inbox' ? inbox : sent;

  const handleOpen = (letter: Letter) => {
    setOpenedLetter(letter);
    if (!letter.is_read && letter.recipient === user.id) {
      markAsRead(letter.id, {
        onError: () => showToast('Failed to mark as read', 'error'),
      });
    }
  };

  const handleSend = (data: any) => {
    if (!couple?.id || !partner?.id) {
      showToast('You need to be linked to send letters.', 'error');
      return;
    }
    sendLetter(
      { ...data, recipient: partner.id, couple: couple.id },
      {
        onSuccess: () => { setComposing(false); showToast('Letter sent.', 'success'); },
        onError: (err: any) => {
          const msg = err?.response?.data?.detail || err?.message || 'Failed to send letter';
          showToast(msg, 'error');
        },
      }
    );
  };

  const handleArchive = (id: string) => {
    archiveLetter(id, {
      onSuccess: () => { setOpenedLetter(null); showToast('Letter archived.', 'success'); },
      onError: () => showToast('Failed to archive', 'error'),
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* header */}
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Letters</Text>
        {isLinked && (
          <Btn
            label="Write"
            onPress={() => setComposing(true)}
            variant="secondary"
            style={styles.writeBtn}
          />
        )}
      </View>

      {!isLinked ? (
        <Empty
          icon="💌"
          title="Letters need a partner."
          subtitle="Invite your person to start exchanging letters."
        />
      ) : (
        <>
          {/* tabs */}
          <View style={styles.tabRow}>
            {(['inbox', 'sent'] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setMailboxTab(tab)}
                style={[styles.tab, mailboxTab === tab && styles.activeTab]}
              >
                <Text style={[styles.tabText, mailboxTab === tab && styles.activeTabText]}>
                  {tab === 'inbox' ? `From ${partner?.username ?? 'partner'}` : 'Sent'}
                  {tab === 'inbox' && inbox.length > 0 ? <Text style={styles.tabCount}> {inbox.length}</Text> : null}
                  {tab === 'sent'  && sent.length  > 0 ? <Text style={styles.tabCount}> {sent.length}</Text>  : null}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {isLoading ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.couple} />
            </View>
          ) : list.length > 0 ? (
            <ScrollView contentContainerStyle={styles.list}>
              {list.map((l) => (
                <EnvelopeCard key={l.id} letter={l} currentUserId={user.id} onOpen={handleOpen} />
              ))}
            </ScrollView>
          ) : (
            <Empty
              icon="📭"
              title="No letters yet."
              subtitle="Letters are slow. They land like a small surprise."
            />
          )}
        </>
      )}

      {/* Letter viewer */}
      {openedLetter && (
        <LetterViewerModal
          letter={openedLetter}
          currentUserId={user.id}
          onClose={() => setOpenedLetter(null)}
          onArchive={handleArchive}
          onReply={() => { setOpenedLetter(null); setComposing(true); }}
        />
      )}

      {/* Compose */}
      <ComposeLetterModal
        visible={composing}
        onClose={() => setComposing(false)}
        onSend={handleSend}
        partnerName={partner?.username ?? 'partner'}
        isSending={sending}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  pageTitle: { fontSize: 28, fontWeight: '600', color: colors.ink },
  writeBtn: { paddingVertical: 8, paddingHorizontal: 14, minHeight: 36 },
  tabRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.rule, paddingHorizontal: 16 },
  tab: { paddingVertical: 10, paddingRight: 20, marginBottom: -1 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.couple },
  tabText: { fontSize: 14, color: colors.ink3, fontWeight: '500' },
  activeTabText: { color: colors.ink },
  tabCount: { fontSize: 12, color: colors.ink4 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, paddingBottom: 40 },
});
