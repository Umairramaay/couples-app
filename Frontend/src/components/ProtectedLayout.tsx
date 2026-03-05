import { Navbar } from './Navbar';
import { ProtectedRoute } from './ProtectedRoute';

interface ProtectedLayoutProps {
  children: React.ReactNode;
}

/**
 * Protected Layout Component
 * Wraps protected pages with Navbar
 */
export function ProtectedLayout({ children }: ProtectedLayoutProps) {
  return (
    <ProtectedRoute>
      <Navbar />
      {children}
    </ProtectedRoute>
  );
}
