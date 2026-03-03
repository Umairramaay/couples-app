/**
 * React-specific Authentication Hooks
 * These hooks wrap the shared hooks and integrate with React Context
 * 
 * These hooks should only be used in React (web) applications
 * For React Native, use the hooks from useAuthShared.ts directly
 */

import { useMutation, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { authService } from '../services/authService';
import type { 
  User, 
  LoginCredentials, 
  RegisterCredentials
} from '../types/auth';
import { useAuthContext } from '../context/AuthContext';

/**
 * Hook to register a new user
 * React wrapper that automatically connects to AuthContext
 */
export const useRegister = () => {
  const { setUser, setIsLoading } = useAuthContext();

  return useMutation({
    mutationFn: async (data: RegisterCredentials) => {
      setIsLoading(true);
      try {
        const response = await authService.register(data);
        await authService.setTokens(response.access, response.refresh);
        setUser(response.user);
        return response;
      } finally {
        setIsLoading(false);
      }
    },
  });
};

/**
 * Hook to login user
 * React wrapper that automatically connects to AuthContext
 */
export const useLogin = () => {
  const { setUser, setIsLoading } = useAuthContext();

  return useMutation({
    mutationFn: async (data: LoginCredentials) => {
      setIsLoading(true);
      try {
        const response = await authService.login(data.username, data.password);
        await authService.setTokens(response.access, response.refresh);
        // Fetch user data after login
        const user = await authService.getCurrentUser();
        setUser(user);
        return response;
      } finally {
        setIsLoading(false);
      }
    },
  });
};

/**
 * Hook to logout user
 * React wrapper that automatically connects to AuthContext
 */
export const useLogout = () => {
  const { logout } = useAuthContext();

  return useMutation({
    mutationFn: async () => {
      await authService.clearTokens();
      logout();
    },
  });
};

/**
 * Hook to fetch current user
 * React wrapper with query settings optimized for React
 */
export const useCurrentUser = (): UseQueryResult<User | null> => {
  const { setUser } = useAuthContext();

  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const isAuth = await authService.isAuthenticated();
      if (!isAuth) {
        return null;
      }
      const user = await authService.getCurrentUser();
      setUser(user);
      return user;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to refresh access token
 */
export const useRefreshToken = () => {
  return useMutation({
    mutationFn: async () => {
      const refreshToken = await authService.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      const newAccessToken = await authService.refreshToken(refreshToken);
      await authService.setTokens(newAccessToken, refreshToken);
      return newAccessToken;
    },
  });
};

/**
 * Hook to check API health
 */
export const useHealthCheck = () => {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => authService.healthCheck(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Hook to check authentication status
 */
export const useIsAuthenticated = () => {
  return useQuery({
    queryKey: ['isAuthenticated'],
    queryFn: async () => {
      return await authService.isAuthenticated();
    },
  });
};

/**
 * Hook to get country codes
 */
export const useCountryCodes = () => {
  return useQuery({
    queryKey: ['countryCodes'],
    queryFn: async () => {
      return await authService.getCountryCodes();
    },
  });
};

