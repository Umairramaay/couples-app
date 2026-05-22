import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { tokens } from '../styles/tokens';
import { Icon } from './ui/Icon';
import { useCurrentCouple } from '../hooks/useCouple';

interface MobileTabBarProps {
  unreadCount: number;
}

export function MobileTabBar({ unreadCount }: MobileTabBarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data: couple } = useCurrentCouple();

  const activeTab = location.pathname.startsWith('/letters') ? 'letters' : 'together';

  const isLinked = couple?.status === 'active';
  const scope = searchParams.get('scope') || 'couple';
  const showLetters = isLinked && scope !== 'user';

  const homePath = `/home?tab=overview&scope=${scope}`;

  const tabs = [
    { v: 'together', label: 'Home', icon: 'heart' as const, path: homePath },
    ...(showLetters ? [{ v: 'letters', label: 'Letters', icon: 'envelope' as const, path: '/letters' }] : []),
  ];

  return (
    <div
      style={{
        position: 'sticky',
        bottom: 0,
        zIndex: 30,
        borderTop: `1px solid ${tokens.ruleSoft}`,
        background: tokens.paper,
        padding: '10px 24px 18px',
        display: 'flex',
        justifyContent: 'space-around',
      }}
    >
      {tabs.map((t) => {
        const on = activeTab === t.v;
        const showBadge = t.v === 'letters' && unreadCount > 0;
        return (
          <button
            key={t.v}
            onClick={() => navigate(t.path)}
            style={{
              position: 'relative',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              fontFamily: tokens.sans,
              fontSize: 11,
              color: on ? tokens.ink : tokens.ink3,
              letterSpacing: 0.3,
              minWidth: 44,
              minHeight: 44,
            }}
          >
            <Icon
              name={t.icon}
              size={20}
              stroke={on ? tokens.ink : tokens.ink3}
              strokeWidth={on ? 1.6 : 1.2}
            />
            <span style={{ fontWeight: on ? 500 : 400 }}>{t.label}</span>
            {showBadge && (
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 12,
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: tokens.couple,
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
