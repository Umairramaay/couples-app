import { useEffect, useState } from 'react';
import { tokens, letterTones } from '../styles/tokens';
import { Btn } from './ui/Btn';
import { Icon } from './ui/Icon';
import type { Letter, ColorTheme } from '../types/auth';

function colorThemeToTone(theme: ColorTheme): keyof typeof letterTones {
  if (theme === 'romantic_red' || theme === 'soft_pink') return 'wine';
  if (theme === 'midnight_blue') return 'ink';
  if (theme === 'golden' || theme === 'sunset_orange') return 'amber';
  return 'sage';
}

interface LetterViewerProps {
  letter: Letter;
  currentUserId: number;
  onClose: () => void;
  onArchive?: (id: string) => void;
  onReply?: () => void;
}

export function LetterViewer({ letter, currentUserId, onClose, onArchive, onReply }: LetterViewerProps) {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setOpened(true), 30);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toneName = colorThemeToTone(letter.color_theme);
  const tone = letterTones[toneName];
  const fromName = letter.sender_first_name || letter.sender_name;
  const toName = letter.recipient_first_name || letter.recipient_display_name || 'you';
  const recipientName = letter.recipient === currentUserId ? toName : letter.recipient_first_name || 'them';

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(10,8,6,0.55)',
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
          background: tone.paper,
          color: tone.ink,
          width: 'min(420px, 92vw)',
          maxHeight: '88vh',
          overflow: 'auto',
          borderRadius: 4,
          position: 'relative',
          boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)`,
          transform: opened ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.94)',
          transition: 'transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          fontFamily: tokens.serif,
        }}
      >
        {/* decorative stripe */}
        <div
          style={{
            height: 4,
            background: `repeating-linear-gradient(45deg, ${tone.seal} 0 6px, transparent 6px 12px)`,
            opacity: 0.25,
          }}
        />

        <div style={{ padding: '22px 26px 18px' }}>
          {/* close button */}
          <button
            onClick={onClose}
            aria-label="Close letter"
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: tone.ink,
              opacity: 0.5,
              padding: 6,
              borderRadius: 4,
            }}
          >
            <Icon name="x" size={16} />
          </button>

          {/* date */}
          <div
            style={{
              fontFamily: tokens.sans,
              fontSize: 10,
              letterSpacing: 1.2,
              textTransform: 'uppercase',
              color: tone.ink,
              opacity: 0.55,
              marginBottom: 14,
            }}
          >
            {new Date(letter.sent_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>

          {/* salutation */}
          <div
            style={{
              fontFamily: tokens.serif,
              fontSize: 18,
              fontStyle: 'italic',
              fontWeight: 400,
              marginBottom: 10,
              color: tone.ink,
            }}
          >
            Dear {recipientName.toLowerCase()},
          </div>

          {/* body */}
          <div
            style={{
              fontSize: 15,
              lineHeight: 1.55,
              color: tone.ink,
              whiteSpace: 'pre-wrap',
              fontWeight: 400,
            }}
          >
            {letter.content}
          </div>

          {/* sign-off */}
          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
            <div
              style={{
                fontFamily: tokens.serif,
                fontSize: 17,
                fontStyle: 'italic',
                fontWeight: 500,
                color: tone.seal,
              }}
            >
              — {fromName.toLowerCase()}
            </div>
          </div>
        </div>

        {/* footer */}
        <div
          style={{
            padding: '10px 18px',
            borderTop: `1px solid rgba(255,255,255,0.10)`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: tokens.sans,
            fontSize: 11,
            color: tone.ink,
            opacity: 0.7,
          }}
        >
          <span>{letter.mood}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {onReply && (
              <Btn variant="ghost" size="sm" icon="pen" onClick={onReply}
                style={{ color: tone.ink, opacity: 0.8 }}>
                Reply
              </Btn>
            )}
            {onArchive && (
              <Btn variant="ghost" size="sm" icon="archive" onClick={() => onArchive(letter.id)}
                style={{ color: tone.ink, opacity: 0.8 }}>
                Archive
              </Btn>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
