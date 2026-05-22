import { tokens } from '../styles/tokens';
import { Avatar } from './ui/Avatar';
import { AvatarPair } from './ui/AvatarPair';
import { useCurrentUser } from '../hooks/useAuth';
import { useCurrentCouple } from '../hooks/useCouple';

interface MobileHeaderProps {
  onAvatarClick: () => void;
}

export function MobileHeader({ onAvatarClick }: MobileHeaderProps) {
  const { data: user } = useCurrentUser();
  const { data: couple } = useCurrentCouple();

  const isLinked = couple?.status === 'active';
  const partner = user && couple
    ? user.id === couple.user_a?.id ? couple.user_b : couple.user_a
    : null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 18px 10px',
        borderBottom: `1px solid ${tokens.ruleSoft}`,
        background: tokens.paper,
        position: 'sticky',
        top: 0,
        zIndex: 30,
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2, fontFamily: tokens.serif }}>
        <span style={{ fontSize: 19, color: tokens.ink, fontWeight: 500 }}>Romance</span>
        <span style={{ fontSize: 19, fontStyle: 'italic', fontWeight: 400, color: tokens.couple }}>.</span>
      </div>
      <button
        onClick={onAvatarClick}
        aria-label="Open profile"
        style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer' }}
      >
        {isLinked && partner && user ? (
          <AvatarPair meName={user.username} partnerName={partner.username} size={26} />
        ) : user ? (
          <Avatar name={user.username} size={26} scope="user" />
        ) : null}
      </button>
    </div>
  );
}
