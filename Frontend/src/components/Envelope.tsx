import { useState } from 'react';
import { tokens, letterTones } from '../styles/tokens';
import type { Letter, ColorTheme } from '../types/auth';

function colorThemeToTone(theme: ColorTheme): keyof typeof letterTones {
  if (theme === 'romantic_red' || theme === 'soft_pink') return 'wine';
  if (theme === 'midnight_blue') return 'ink';
  if (theme === 'golden' || theme === 'sunset_orange') return 'amber';
  return 'sage';
}

function fmtShortDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

interface EnvelopeProps {
  letter: Letter;
  currentUserId: number;
  onOpen: (letter: Letter) => void;
  size?: 'sm' | 'md';
}

export function Envelope({ letter, currentUserId, onOpen, size = 'md' }: EnvelopeProps) {
  const [hovered, setHovered] = useState(false);
  const toneName = colorThemeToTone(letter.color_theme);
  const tone = letterTones[toneName];
  const sealed = !letter.is_read && letter.recipient === currentUserId;
  const inbound = letter.recipient === currentUserId;

  const w = size === 'sm' ? 240 : 300;
  const h = size === 'sm' ? 150 : 190;

  const fromName = inbound ? letter.sender_first_name : letter.recipient_first_name || letter.recipient_display_name || 'them';
  const toName = inbound ? (letter.recipient_first_name || letter.recipient_display_name || 'you') : letter.recipient_first_name || 'them';
  const displayName = inbound ? fromName : toName;
  const sealInitial = letter.sender_first_name.charAt(0).toLowerCase();

  return (
    <button
      onClick={() => onOpen(letter)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: w,
        height: h,
        background: tone.paper,
        border: `1px solid ${tone.ink}22`,
        borderRadius: 6,
        padding: 0,
        cursor: 'pointer',
        overflow: 'hidden',
        display: 'block',
        textAlign: 'left',
        boxShadow: sealed
          ? `0 4px 14px ${tone.ink}1a, inset 0 0 0 1px ${tone.ink}11`
          : `0 1px 3px ${tone.ink}10`,
        transition: 'transform 180ms ease, box-shadow 180ms ease',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        fontFamily: tokens.sans,
      }}
    >
      {/* envelope flap lines */}
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <line x1="0" y1="0" x2={w / 2} y2={h * 0.55} stroke={tone.ink} strokeOpacity="0.25" strokeWidth="0.6" />
        <line x1={w} y1="0" x2={w / 2} y2={h * 0.55} stroke={tone.ink} strokeOpacity="0.25" strokeWidth="0.6" />
        <line x1="0" y1={h} x2={w / 2} y2={h * 0.55} stroke={tone.ink} strokeOpacity="0.1" strokeWidth="0.5" />
        <line x1={w} y1={h} x2={w / 2} y2={h * 0.55} stroke={tone.ink} strokeOpacity="0.1" strokeWidth="0.5" />
      </svg>

      {/* wax seal */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '52%',
          transform: 'translate(-50%, -50%)',
          width: 36,
          height: 36,
          borderRadius: 999,
          background: tone.seal,
          color: tone.paper,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: tokens.serif,
          fontSize: 16,
          fontStyle: 'italic',
          boxShadow: `0 2px 6px ${tone.ink}33, inset 0 1px 1px rgba(255,255,255,0.25)`,
          border: `1px solid ${tone.ink}33`,
        }}
      >
        {sealInitial}
      </div>

      {/* meta header */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          left: 14,
          right: 14,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 10,
          letterSpacing: 1,
          textTransform: 'uppercase',
          color: tone.ink,
          opacity: 0.6,
        }}
      >
        <span>{inbound ? 'from' : 'to'} {displayName}</span>
        <span>{fmtShortDate(letter.sent_at)}</span>
      </div>

      {/* subject */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          left: 16,
          right: 16,
          fontFamily: tokens.serif,
          color: tone.ink,
          fontSize: 19,
          lineHeight: 1.2,
          fontStyle: 'italic',
          fontWeight: 400,
        }}
      >
        {letter.subject || 'Untitled'}
      </div>

      {/* sealed stamp */}
      {sealed && (
        <div
          style={{
            position: 'absolute',
            top: 10,
            right: -34,
            transform: 'rotate(35deg)',
            background: tokens.couple,
            color: tokens.paper,
            fontFamily: tokens.sans,
            fontSize: 9,
            fontWeight: 600,
            letterSpacing: 1.5,
            padding: '3px 36px',
            textTransform: 'uppercase',
          }}
        >
          Sealed
        </div>
      )}
    </button>
  );
}
