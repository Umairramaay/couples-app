import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { tokens } from '../styles/tokens';
import { ProtectedRoute } from './ProtectedRoute';
import { Navbar } from './Navbar';
import { MobileHeader } from './MobileHeader';
import { MobileTabBar } from './MobileTabBar';
import { ProfileDrawer } from './ProfileDrawer';
import LetterPopupHandler from './LetterPopupHandler';
import { useUnreadLetterPopups } from '../hooks/useLetter';

interface ProtectedLayoutProps {
  children: React.ReactNode;
}

export function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Poll for unread letters only when in Together scope or on the Letters page
  const scope = searchParams.get('scope') || 'couple';
  const pollingEnabled = scope !== 'user' || location.pathname.startsWith('/letters');

  const { data: unreadPopups = [] } = useUnreadLetterPopups({ enabled: pollingEnabled });
  const unreadCount = unreadPopups.filter((l) => !l.is_read).length;

  return (
    <ProtectedRoute>
      <LetterPopupHandler />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          background: tokens.paper,
        }}
      >
        {/* Desktop top nav (hidden on mobile) */}
        <div className="hidden md:block">
          <Navbar unreadCount={unreadCount} onAvatarClick={() => setProfileOpen(true)} />
        </div>

        {/* Mobile top header (hidden on desktop) */}
        <div className="md:hidden">
          <MobileHeader onAvatarClick={() => setProfileOpen(true)} />
        </div>

        {/* Page content */}
        <main style={{ flex: 1, overflowX: 'hidden' }}>
          {children}
        </main>

        {/* Mobile bottom tab bar (hidden on desktop) */}
        <div className="md:hidden">
          <MobileTabBar unreadCount={unreadCount} />
        </div>
      </div>

      {profileOpen && <ProfileDrawer onClose={() => setProfileOpen(false)} />}
    </ProtectedRoute>
  );
}
