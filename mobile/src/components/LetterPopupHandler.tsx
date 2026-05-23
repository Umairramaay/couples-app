import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useUnreadLetterPopups, useMarkLetterAsRead } from '../hooks/useLetter';
import { useAuthContext } from '../context/AuthContext';
import type { Letter } from '../types/auth';

type Theme = { paper: string; ink: string; seal: string };

const THEMES: Record<string, Theme> = {
  romantic_red:  { paper: '#2a1a18', ink: '#f0ddd8', seal: '#c45a4a' },
  soft_pink:     { paper: '#2a1820', ink: '#f0dde5', seal: '#c45a80' },
  sunset_orange: { paper: '#241a12', ink: '#f0e0d0', seal: '#c48a4a' },
  golden:        { paper: '#201a10', ink: '#f0e8d0', seal: '#c49a30' },
  lavender:      { paper: '#1e1a2a', ink: '#e8e0f0', seal: '#8a70c0' },
  midnight_blue: { paper: '#12182a', ink: '#d8e0f0', seal: '#4a70c0' },
  ocean_blue:    { paper: '#121e28', ink: '#d0e8f0', seal: '#3a90c0' },
  emerald_green: { paper: '#121e18', ink: '#d0f0e0', seal: '#3a904a' },
};
const DEFAULT_THEME: Theme = { paper: '#2a1a18', ink: '#f0ddd8', seal: '#c45a4a' };

export default function LetterPopupHandler() {
  const { isAuthenticated } = useAuthContext();
  const { data: unreadPopups = [] } = useUnreadLetterPopups({ enabled: isAuthenticated });
  const { mutate: markRead } = useMarkLetterAsRead();

  const queuedIds = useRef<Set<string>>(new Set());
  const [queue, setQueue] = useState<Letter[]>([]);

  useEffect(() => {
    const newOnes = unreadPopups.filter((l) => !queuedIds.current.has(l.id));
    if (newOnes.length > 0) {
      newOnes.forEach((l) => queuedIds.current.add(l.id));
      setQueue((prev) => [...prev, ...newOnes]);
    }
  }, [unreadPopups]);

  const current = queue[0] ?? null;

  const handleClose = () => {
    if (!current) return;
    const id = current.id;
    setQueue((prev) => prev.slice(1));
    markRead(id, {
      onError: () => {
        queuedIds.current.delete(id);
      },
    });
  };

  if (!current) return null;

  const theme = THEMES[current.color_theme] ?? DEFAULT_THEME;
  const senderName = current.is_anonymous
    ? 'someone who loves you'
    : (current.sender_first_name || current.sender_name || 'your love');
  const recipientName = current.recipient_first_name || 'you';
  const date = new Date(current.sent_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleClose}
      >
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <View style={[styles.card, { backgroundColor: theme.paper }]}>
            <View style={[styles.stripe, { borderBottomColor: theme.seal + '55' }]} />

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={[styles.date, { color: theme.ink }]}>{date}</Text>
              <Text style={[styles.salutation, { color: theme.ink }]}>
                Dear {recipientName.toLowerCase()},
              </Text>
              <Text style={[styles.content, { color: theme.ink }]}>
                {current.content}
              </Text>
              <View style={styles.signOff}>
                <Text style={[styles.signOffName, { color: theme.seal }]}>
                  — {senderName.toLowerCase()}
                </Text>
              </View>
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: theme.ink + '22' }]}>
              <Text style={[styles.mood, { color: theme.ink + 'aa' }]}>
                {current.reveal_emotion.replace(/_/g, ' ')}
              </Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                <Text style={[styles.closeBtnText, { color: theme.ink }]}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: 320,
    maxHeight: 480,
    borderRadius: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 20,
  },
  stripe: {
    height: 3,
    borderBottomWidth: 3,
    borderStyle: 'dashed',
    opacity: 0.4,
  },
  scroll: { maxHeight: 380 },
  scrollContent: { padding: 22 },
  date: {
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    opacity: 0.55,
    marginBottom: 14,
  },
  salutation: {
    fontSize: 18,
    fontStyle: 'italic',
    marginBottom: 10,
  },
  content: {
    fontSize: 15,
    lineHeight: 23,
  },
  signOff: {
    marginTop: 18,
    alignItems: 'flex-end',
  },
  signOffName: {
    fontSize: 17,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  mood: {
    fontSize: 11,
    textTransform: 'capitalize',
  },
  closeBtn: { padding: 6 },
  closeBtnText: { fontSize: 13, opacity: 0.8 },
});
