import { tokens } from '../styles/tokens';
import { Btn } from './ui/Btn';

interface InviteBannerProps {
  onInvite: () => void;
  message?: string;
}

export function InviteBanner({ onInvite, message }: InviteBannerProps) {
  return (
    <div
      style={{
        background: tokens.surface,
        border: `1px solid ${tokens.rule}`,
        borderRadius: 8,
        padding: '18px 22px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ flex: 1, minWidth: 200 }}>
        <div
          style={{
            fontFamily: tokens.serif,
            fontSize: 22,
            fontWeight: 500,
            color: tokens.ink,
            marginBottom: 2,
          }}
        >
          It's nicer with two.
        </div>
        <div
          style={{
            fontFamily: tokens.sans,
            fontSize: 13,
            color: tokens.ink3,
            lineHeight: 1.5,
          }}
        >
          {message ?? "You're in solo mode. Invite your person to share dates, lists, and letters."}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <Btn variant="primary" scope="couple" size="sm" icon="heart" onClick={onInvite}>
          Invite partner
        </Btn>
      </div>
    </div>
  );
}
