import { useState, useEffect } from 'react';
import { tokens, letterTones } from '../styles/tokens';
import { Btn } from './ui/Btn';
import { Icon } from './ui/Icon';
import type { CreateLetterRequest, ColorTheme, Mood, Tone, FontStyle, RevealEmotion, DeliveryMode } from '../types/auth';

// Maps every ColorTheme to a visual tone for live preview
const COLOR_THEME_TONE: Record<ColorTheme, keyof typeof letterTones> = {
  romantic_red:   'wine',
  soft_pink:      'wine',
  sunset_orange:  'amber',
  midnight_blue:  'ink',
  golden:         'amber',
  lavender:       'sage',
  ocean_blue:     'ink',
  emerald_green:  'sage',
};

// Swatch colors for the color picker (visual only)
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

const MOODS: { value: Mood; label: string; emoji: string }[] = [
  { value: 'romantic',    label: 'Romantic',    emoji: '💕' },
  { value: 'playful',     label: 'Playful',     emoji: '😄' },
  { value: 'sincere',     label: 'Sincere',     emoji: '🤍' },
  { value: 'apologetic',  label: 'Apologetic',  emoji: '🙏' },
  { value: 'grateful',    label: 'Grateful',    emoji: '✨' },
  { value: 'adventurous', label: 'Adventurous', emoji: '🌍' },
  { value: 'vulnerable',  label: 'Vulnerable',  emoji: '🫀' },
  { value: 'humorous',    label: 'Humorous',    emoji: '😂' },
];

const TONES: { value: Tone; label: string }[] = [
  { value: 'casual',       label: 'Casual' },
  { value: 'poetic',       label: 'Poetic' },
  { value: 'light_hearted',label: 'Light' },
  { value: 'serious',      label: 'Serious' },
  { value: 'formal',       label: 'Formal' },
];

const FONTS: { value: FontStyle; label: string }[] = [
  { value: 'elegant',     label: 'Elegant' },
  { value: 'handwritten', label: 'Handwritten' },
  { value: 'cursive',     label: 'Cursive' },
  { value: 'typewriter',  label: 'Typewriter' },
  { value: 'modern',      label: 'Modern' },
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

interface ComposeLetterProps {
  onClose: () => void;
  onSend: (data: Omit<CreateLetterRequest, 'recipient' | 'couple'>) => void;
  partnerName: string;
  isSending?: boolean;
}

export function ComposeLetter({ onClose, onSend, partnerName, isSending = false }: ComposeLetterProps) {
  const [opened, setOpened] = useState(false);
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [colorTheme, setColorTheme] = useState<ColorTheme>('romantic_red');
  const [mood, setMood] = useState<Mood>('romantic');
  const [tone, setToneValue] = useState<Tone>('casual');
  const [fontStyle, setFontStyle] = useState<FontStyle>('elegant');
  const [revealEmotion, setRevealEmotion] = useState<RevealEmotion>('i_love_you');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('one_time');
  const [emoji, setEmoji] = useState('💌');
  const [isAnonymous, setIsAnonymous] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setOpened(true), 30);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toneName = COLOR_THEME_TONE[colorTheme];
  const t = letterTones[toneName];

  const handleSend = () => {
    if (!content.trim()) return;
    onSend({
      subject: subject || undefined,
      content,
      delivery_mode: deliveryMode,
      mood,
      tone,
      font_style: fontStyle,
      color_theme: colorTheme,
      emoji,
      reveal_emotion: revealEmotion,
      is_anonymous: isAnonymous,
    });
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: tokens.sans,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: t.ink,
    opacity: 0.5,
    marginBottom: 6,
    display: 'block',
  };

  const pillActive: React.CSSProperties = {
    fontFamily: tokens.sans,
    fontSize: 12,
    padding: '5px 12px',
    borderRadius: 999,
    cursor: 'pointer',
    border: `1.5px solid ${t.seal}`,
    outline: 'none',
    background: t.seal,
    color: t.paper,
    fontWeight: 600,
    whiteSpace: 'nowrap' as const,
    appearance: 'none' as const,
    WebkitAppearance: 'none' as const,
  };

  const pillInactive: React.CSSProperties = {
    fontFamily: tokens.sans,
    fontSize: 12,
    padding: '5px 12px',
    borderRadius: 999,
    cursor: 'pointer',
    border: '1.5px solid rgba(255,255,255,0.10)',
    outline: 'none',
    background: 'rgba(255,255,255,0.04)',
    color: t.ink,
    fontWeight: 400,
    opacity: 0.65,
    whiteSpace: 'nowrap' as const,
    appearance: 'none' as const,
    WebkitAppearance: 'none' as const,
  };

  const pillStyle = (active: boolean): React.CSSProperties =>
    active ? pillActive : pillInactive;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(10,8,6,0.6)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        opacity: opened ? 1 : 0,
        transition: 'opacity 200ms ease',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{
          background: t.paper,
          color: t.ink,
          width: 'min(600px, 96vw)',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 4,
          position: 'relative',
          boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)`,
          transform: opened ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.94)',
          transition: 'transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          fontFamily: tokens.serif,
        }}
      >
        {/* decorative stripe */}
        <div style={{ height: 4, background: `repeating-linear-gradient(45deg, ${t.seal} 0 6px, transparent 6px 12px)`, opacity: 0.25 }} />

        {/* close */}
        <button
          onClick={onClose}
          aria-label="Close"
          style={{ position: 'absolute', top: 14, right: 14, background: 'transparent', border: 'none', cursor: 'pointer', color: t.ink, opacity: 0.5, padding: 6 }}
        >
          <Icon name="x" size={18} />
        </button>

        {/* ── Writing area ── */}
        <div style={{ padding: '20px 28px 0' }}>
          <div style={{ fontFamily: tokens.sans, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', opacity: 0.5, marginBottom: 6 }}>
            To {partnerName}
          </div>

          <input
            placeholder="subject…"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            style={{
              width: '100%', background: 'transparent', border: 'none', outline: 'none',
              fontFamily: tokens.serif, fontSize: 22, fontStyle: 'italic', color: t.ink,
              paddingBottom: 8, borderBottom: `1px solid rgba(255,255,255,0.12)`, boxSizing: 'border-box',
            }}
          />

          <textarea
            placeholder="write something true."
            rows={7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{
              width: '100%', background: 'transparent', border: 'none', outline: 'none',
              fontFamily: tokens.serif, fontSize: 17, color: t.ink,
              lineHeight: 1.6, marginTop: 12, resize: 'none', boxSizing: 'border-box',
            }}
          />
        </div>

        {/* ── Options ── */}
        <div style={{ padding: '0 28px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.10)', marginBottom: 2 }} />

          {/* Color theme */}
          <div>
            <span style={labelStyle}>Paper</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COLOR_SWATCHES.map((s) => (
                <button
                  key={s.theme}
                  title={s.label}
                  onClick={() => setColorTheme(s.theme)}
                  style={{
                    width: 24, height: 24, borderRadius: 999, cursor: 'pointer',
                    background: s.color,
                    border: colorTheme === s.theme ? `2.5px solid ${t.ink}` : '2.5px solid transparent',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'transform 100ms ease',
                    transform: colorTheme === s.theme ? 'scale(1.2)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Mood */}
          <div>
            <span style={labelStyle}>Mood</span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {MOODS.map((m) => (
                <button key={m.value} onClick={() => setMood(m.value)} style={pillStyle(mood === m.value)}>
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Reveal emotion */}
          <div>
            <span style={labelStyle}>What this letter says</span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {REVEAL_EMOTIONS.map((r) => (
                <button key={r.value} onClick={() => setRevealEmotion(r.value)} style={pillStyle(revealEmotion === r.value)}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Two-column row: Writing tone + Font */}
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 160 }}>
              <span style={labelStyle}>Writing tone</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {TONES.map((tn) => (
                  <button key={tn.value} onClick={() => setToneValue(tn.value)} style={pillStyle(tone === tn.value)}>
                    {tn.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <span style={labelStyle}>Font</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {FONTS.map((f) => (
                  <button key={f.value} onClick={() => setFontStyle(f.value)} style={pillStyle(fontStyle === f.value)}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Emoji */}
          <div>
            <span style={labelStyle}>Seal</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  style={{
                    fontSize: 18, background: 'transparent', border: emoji === e ? `1.5px solid ${t.seal}` : '1.5px solid transparent',
                    borderRadius: 6, cursor: 'pointer', padding: '3px 6px',
                    opacity: emoji === e ? 1 : 0.6,
                  }}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Delivery mode + Anonymous */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <span style={labelStyle}>Delivery</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => setDeliveryMode('one_time')} style={pillStyle(deliveryMode === 'one_time')}>
                  One-time
                </button>
                <button onClick={() => setDeliveryMode('always')} style={pillStyle(deliveryMode === 'always')}>
                  Keep in archive
                </button>
              </div>
              <div style={{ fontFamily: tokens.sans, fontSize: 11, color: t.ink, opacity: 0.45, marginTop: 5 }}>
                {deliveryMode === 'one_time'
                  ? 'Disappears after reading.'
                  : 'Stays in the shared archive forever.'}
              </div>
            </div>

            <div>
              <span style={labelStyle}>Anonymous</span>
              <button
                onClick={() => setIsAnonymous((v) => !v)}
                style={{
                  ...pillStyle(isAnonymous),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{
                  width: 28, height: 16, borderRadius: 999, background: isAnonymous ? t.seal : 'rgba(255,255,255,0.15)',
                  display: 'inline-block', position: 'relative', transition: 'background 150ms',
                }}>
                  <span style={{
                    position: 'absolute', top: 2, left: isAnonymous ? 14 : 2,
                    width: 12, height: 12, borderRadius: 999, background: t.paper,
                    transition: 'left 150ms ease',
                  }} />
                </span>
                {isAnonymous ? 'Hidden sender' : 'Show name'}
              </button>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
            <Btn variant="ghost" size="sm" onClick={onClose} style={{ color: t.ink, opacity: 0.7 }}>
              Cancel
            </Btn>
            <Btn
              variant="primary"
              scope="couple"
              size="sm"
              icon="envelope"
              onClick={handleSend}
              disabled={!content.trim() || isSending}
            >
              {isSending ? 'Sending…' : 'Seal & send'}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
