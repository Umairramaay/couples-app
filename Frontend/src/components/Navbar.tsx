import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { tokens } from '../styles/tokens';
import { Avatar } from './ui/Avatar';
import { AvatarPair } from './ui/AvatarPair';
import { Icon } from './ui/Icon';
import { useCurrentUser } from '../hooks/useAuth';
import { useCurrentCouple } from '../hooks/useCouple';

interface NavbarProps {
  unreadCount: number;
  onAvatarClick: () => void;
}

function Wordmark() {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2, fontFamily: tokens.serif }}>
      <span style={{ fontSize: 22, color: tokens.ink, fontWeight: 500, letterSpacing: -0.3 }}>Date planner</span>
      <span style={{ fontSize: 22, fontStyle: 'italic', fontWeight: 400, color: tokens.couple, letterSpacing: -0.3 }}>.</span>
    </div>
  );
}

export function Navbar({ unreadCount, onAvatarClick }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data: user } = useCurrentUser();
  const { data: couple } = useCurrentCouple();

  if (!user) return null;

  const isLinked = couple?.status === 'active';
  const partner = user && couple
    ? user.id === couple.user_a?.id ? couple.user_b : couple.user_a
    : null;

  const scope = searchParams.get('scope') || 'couple';
  const showLetters = isLinked && scope !== 'user';

  const homePath = `/home?tab=overview&scope=${scope}`;

  const tabs = [
    { v: 'together', label: 'Home', path: homePath },
    ...(showLetters ? [{ v: 'letters', label: 'Letters', path: '/letters' }] : []),
  ];

  const activeTab = location.pathname.startsWith('/letters') ? 'letters' : 'together';

  return (
    <nav
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 40px',
        borderBottom: `1px solid ${tokens.ruleSoft}`,
        background: tokens.paper,
        position: 'sticky',
        top: 0,
        zIndex: 30,
      }}
    >
      {/* left: wordmark + tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
        <button
          onClick={() => navigate(homePath)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <Wordmark />
        </button>

        <div style={{ display: 'flex', gap: 4 }}>
          {tabs.map((t) => {
            const on = activeTab === t.v;
            const showBadge = t.v === 'letters' && unreadCount > 0;
            return (
              <button
                key={t.v}
                onClick={() => navigate(t.path)}
                style={{
                  position: 'relative',
                  padding: '8px 14px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: tokens.sans,
                  fontSize: 14,
                  fontWeight: 500,
                  letterSpacing: 0.2,
                  color: on ? tokens.ink : tokens.ink3,
                  transition: 'color 120ms ease',
                }}
              >
                {t.label}
                {showBadge && (
                  <span
                    style={{
                      display: 'inline-block',
                      marginLeft: 6,
                      width: 6,
                      height: 6,
                      borderRadius: 999,
                      background: tokens.couple,
                      verticalAlign: 'middle',
                    }}
                  />
                )}
                {on && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 14,
                      right: 14,
                      bottom: -1,
                      height: 2,
                      background: tokens.ink,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* right: avatar */}
      <button
        onClick={onAvatarClick}
        aria-label="Open profile"
        style={{
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        {isLinked && partner
          ? <AvatarPair meName={user.username} partnerName={partner.username} size={28} />
          : <Avatar name={user.username} size={28} scope="user" />
        }
        <Icon name="chevDown" size={12} stroke={tokens.ink3} />
      </button>
    </nav>
  );
}
