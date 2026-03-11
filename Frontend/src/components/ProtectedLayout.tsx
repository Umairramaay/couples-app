import { Navbar } from './Navbar';
import { ProtectedRoute } from './ProtectedRoute';
import LetterPopupHandler from './LetterPopupHandler';

interface ProtectedLayoutProps {
  children: React.ReactNode;
}

/**
 * Protected Layout Component
 * Wraps protected pages with Navbar and letter pop-up handler
 */
export function ProtectedLayout({ children }: ProtectedLayoutProps) {
  return (
    <ProtectedRoute>
      <LetterPopupHandler />
      <Navbar />
      {children}
    </ProtectedRoute>
  );
}
