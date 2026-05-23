import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
} from 'react-native';
import { colors, radii } from '../styles/tokens';
import Btn from '../components/ui/Btn';
import type { CreateLetterRequest, ColorTheme, Mood, Tone, FontStyle, RevealEmotion, DeliveryMode } from '../types/auth';

const COLOR_SWATCHES: { theme: ColorTheme; color: string; label: string }[] = [
  { theme: 'romantic_red',  color: '#a13030', label: 'Crimson' },
  { theme: 'soft_pink',     color: '#d4789a', label: 'Rose' },
  { theme: 'sunset_orange', color: '#c7703a', label: 'Sunset' },
  { theme: 'golden',        color: '#b8892b', label: 'Gold' },
  { theme: 'lavender',      color: '#8a7ab8', label: 'Lavender' },
  { theme: 'midnight_blue', color: '#2e4a7a', label: 'Midnight' },
  { theme: 'ocean_blue',    color: '#3a7fa8', label: 'Ocean' },
  { theme: 'emerald_green', color: '#3d7a5e', label: 'Sage' },
];

const MOODS: { value: Mood; emoji: string; label: string }[] = [
  { value: 'romantic',    emoji: '💕', label: 'Romantic' },
  { value: 'playful',     emoji: '😄', label: 'Playful' },
  { value: 'sincere',     emoji: '🤍', label: 'Sincere' },
  { value: 'apologetic',  emoji: '🙏', label: 'Apologetic' },
  { value: 'grateful',    emoji: '✨', label: 'Grateful' },
  { value: 'adventurous', emoji: '🌍', label: 'Adventurous' },
  { value: 'vulnerable',  emoji: '🫀', label: 'Vulnerable' },
  { value: 'humorous',    emoji: '😂', label: 'Humorous' },
];

const TONES: { value: Tone; label: string }[] = [
  { value: 'casual',        label: 'Casual' },
  { value: 'poetic',        label: 'Poetic' },
  { value: 'light_hearted', label: 'Light' },
  { value: 'serious',       label: 'Serious' },
  { value: 'formal',        label: 'Formal' },
];

const REVEAL_EMOTIONS: { value: RevealEmotion; label: string }[] = [
  { value: 'i_love_you',       label: 'I love you' },
  { value: 'i_miss_you',       label: 'I miss you' },
  { value: 'thinking_of_you',  label: 'Thinking of you' },
  { value: 'i_appreciate_you', label: 'I appreciate you' },
  { value: 'i_need_you',       label: 'I need you' },
  { value: 'i_am_sorry',       label: 'I am sorry' },
  { value: 'lets_reconnect',   label: "Let's reconnect" },
  { value: 'custom',           label: 'Just writing…' },
];

const EMOJIS = ['💌', '💕', '🌹', '✨', '🫀', '🌙', '🤍', '🌸'];

interface Props {
  visible: boolean;
  onClose: () => void;
  onSend: (data: Omit<CreateLetterRequest, 'recipient' | 'couple'>) => void;
  partnerName: string;
  isSending?: boolean;
}

export default function ComposeLetterModal({ visible, onClose, onSend, partnerName, isSending = false }: Props) {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [colorTheme, setColorTheme] = useState<ColorTheme>('romantic_red');
  const [mood, setMood] = useState<Mood>('romantic');
  const [tone, setTone] = useState<Tone>('casual');
  const [revealEmotion, setRevealEmotion] = useState<RevealEmotion>('i_love_you');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('one_time');
  const [emoji, setEmoji] = useState('💌');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleSend = () => {
    if (!content.trim()) return;
    onSend({ subject: subject || undefined, content, delivery_mode: deliveryMode, mood, tone, font_style: 'elegant', color_theme: colorTheme, emoji, reveal_emotion: revealEmotion, is_anonymous: isAnonymous });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.toLine}>To {partnerName}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
          <TextInput
            style={styles.subjectInput}
            value={subject}
            onChangeText={setSubject}
            placeholder="subject…"
            placeholderTextColor={colors.ink4}
          />

          <TextInput
            style={styles.contentInput}
            value={content}
            onChangeText={setContent}
            placeholder="write something true."
            placeholderTextColor={colors.ink4}
            multiline
            textAlignVertical="top"
          />

          <View style={styles.divider} />

          {/* Color theme */}
          <OptionRow label="Paper">
            <View style={styles.swatchRow}>
              {COLOR_SWATCHES.map((s) => (
                <TouchableOpacity
                  key={s.theme}
                  onPress={() => setColorTheme(s.theme)}
                  style={[
                    styles.swatch,
                    { backgroundColor: s.color },
                    colorTheme === s.theme && styles.swatchActive,
                  ]}
                />
              ))}
            </View>
          </OptionRow>

          {/* Mood */}
          <OptionRow label="Mood">
            <View style={styles.pillRow}>
              {MOODS.map((m) => (
                <Pill key={m.value} active={mood === m.value} onPress={() => setMood(m.value)}>
                  {m.emoji} {m.label}
                </Pill>
              ))}
            </View>
          </OptionRow>

          {/* Reveal emotion */}
          <OptionRow label="What this letter says">
            <View style={styles.pillRow}>
              {REVEAL_EMOTIONS.map((r) => (
                <Pill key={r.value} active={revealEmotion === r.value} onPress={() => setRevealEmotion(r.value)}>
                  {r.label}
                </Pill>
              ))}
            </View>
          </OptionRow>

          {/* Tone */}
          <OptionRow label="Writing tone">
            <View style={styles.pillRow}>
              {TONES.map((tn) => (
                <Pill key={tn.value} active={tone === tn.value} onPress={() => setTone(tn.value)}>
                  {tn.label}
                </Pill>
              ))}
            </View>
          </OptionRow>

          {/* Emoji seal */}
          <OptionRow label="Seal">
            <View style={styles.pillRow}>
              {EMOJIS.map((e) => (
                <Pill key={e} active={emoji === e} onPress={() => setEmoji(e)}>
                  {e}
                </Pill>
              ))}
            </View>
          </OptionRow>

          {/* Delivery mode */}
          <OptionRow label="Delivery">
            <View style={styles.pillRow}>
              <Pill active={deliveryMode === 'one_time'} onPress={() => setDeliveryMode('one_time')}>
                One-time
              </Pill>
              <Pill active={deliveryMode === 'always'} onPress={() => setDeliveryMode('always')}>
                Keep in archive
              </Pill>
            </View>
            <Text style={styles.hint}>
              {deliveryMode === 'one_time' ? 'Disappears after reading.' : 'Stays in the shared archive forever.'}
            </Text>
          </OptionRow>

          {/* Anonymous */}
          <OptionRow label="Anonymous">
            <TouchableOpacity onPress={() => setIsAnonymous((v) => !v)} style={styles.toggleRow}>
              <View style={[styles.toggle, isAnonymous && styles.toggleActive]}>
                <View style={[styles.toggleThumb, isAnonymous && styles.toggleThumbActive]} />
              </View>
              <Text style={styles.toggleLabel}>{isAnonymous ? 'Hidden sender' : 'Show name'}</Text>
            </TouchableOpacity>
          </OptionRow>

          <View style={styles.sendRow}>
            <Btn label="Cancel" onPress={onClose} variant="ghost" style={styles.btnHalf} />
            <Btn
              label={isSending ? 'Sending…' : 'Seal & send'}
              onPress={handleSend}
              loading={isSending}
              disabled={!content.trim()}
              style={styles.btnHalf}
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function OptionRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={optStyles.row}>
      <Text style={optStyles.label}>{label}</Text>
      {children}
    </View>
  );
}

const optStyles = StyleSheet.create({
  row: { marginBottom: 18 },
  label: { fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.ink3, marginBottom: 8 },
});

function Pill({ active, onPress, children }: { active: boolean; onPress: () => void; children: React.ReactNode }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[pillStyles.pill, active && pillStyles.pillActive]}
    >
      <Text style={[pillStyles.text, active && pillStyles.textActive]}>{children}</Text>
    </TouchableOpacity>
  );
}

const pillStyles = StyleSheet.create({
  pill: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.rule,
    backgroundColor: 'transparent',
    marginRight: 6,
    marginBottom: 6,
  },
  pillActive: {
    borderColor: colors.couple,
    backgroundColor: colors.coupleSoft,
  },
  text: { fontSize: 12, color: colors.ink3 },
  textActive: { color: colors.couple, fontWeight: '600' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 56,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  toLine: { fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.ink3 },
  closeBtn: { padding: 8 },
  closeText: { fontSize: 18, color: colors.ink3 },
  scroll: { flex: 1, padding: 20 },
  subjectInput: {
    fontSize: 22,
    fontStyle: 'italic',
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
    paddingBottom: 8,
    marginBottom: 12,
  },
  contentInput: {
    fontSize: 17,
    color: colors.ink,
    lineHeight: 28,
    minHeight: 180,
    marginBottom: 20,
  },
  divider: { height: 1, backgroundColor: colors.rule, marginBottom: 20 },
  swatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatch: { width: 24, height: 24, borderRadius: 12, borderWidth: 2.5, borderColor: 'transparent' },
  swatchActive: { borderColor: colors.ink },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap' },
  hint: { fontSize: 11, color: colors.ink4, marginTop: 4 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggle: { width: 36, height: 20, borderRadius: 10, backgroundColor: colors.rule, justifyContent: 'center', padding: 2 },
  toggleActive: { backgroundColor: colors.couple },
  toggleThumb: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.ink },
  toggleThumbActive: { alignSelf: 'flex-end' },
  toggleLabel: { fontSize: 13, color: colors.ink2 },
  sendRow: { flexDirection: 'row', gap: 10, marginTop: 12, marginBottom: 40 },
  btnHalf: { flex: 1 },
});
