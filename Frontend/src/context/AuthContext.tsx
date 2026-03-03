import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, AuthContextType } from '../types/auth';
import { authService } from '../services/authService';
import { storage } from '../services/storage';
import { TOKEN_KEY } from '../config/api';

/**
 * Create Auth Context
 */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Auth Context Provider Component
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = user !== null;

  const logout = useCallback(async () => {
    setUser(null);
    await authService.clearTokens();
  }, []);

  // Restore session from stored tokens on app initialization
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const accessToken = await storage.getItem(TOKEN_KEY.ACCESS);
        
        // If we have a token, try to fetch the current user
        if (accessToken) {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        }
      } catch (error) {
        // If fetching user fails, clear tokens and stay logged out
        console.error('Failed to restore session:', error);
        await authService.clearTokens();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    setUser,
    setIsLoading,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Custom hook to use Auth Context
 */
export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
