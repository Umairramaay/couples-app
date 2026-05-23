import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, AuthContextType } from '../types/auth';
import { authService } from '../services/authService';
import { storage } from '../services/storage';
import { TOKEN_KEY } from '../config/api';
import { onSessionExpired } from '../services/apiClient';
// TODO(push-notifications): uncomment after eas init + rebuild
// import { registerPushToken, unregisterPushToken } from '../services/notificationService';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = user !== null;

  const logout = useCallback(async () => {
    // TODO(push-notifications): await unregisterPushToken().catch(() => {});
    setUser(null);
    await authService.clearTokens();
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const accessToken = await storage.getItem(TOKEN_KEY.ACCESS);
        if (accessToken) {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        }
      } catch {
        await authService.clearTokens();
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  // TODO(push-notifications): register device token on login
  // useEffect(() => {
  //   if (isAuthenticated) { registerPushToken().catch(() => {}); }
  // }, [isAuthenticated]);

  // Reset to logged-out state when the API client detects a failed token refresh
  useEffect(() => {
    return onSessionExpired(() => {
      setUser(null);
      setIsLoading(false);
    });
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

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
