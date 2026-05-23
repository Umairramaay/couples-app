/**
 * Shared Authentication Hooks
 * Platform-agnostic hooks that work on both React and React Native
 * 
 * These hooks use React Query for state management and can be
 * easily copied to your React Native project
 */

import { useMutation, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { authService } from '../../services/authService';
import type { 
  User, 
  LoginCredentials, 
  RegisterCredentials
} from '../../types/auth';

/**
 * Hook to register a new user
 * Works on both React and React Native
 */
export const useRegister = (setUser?: (user: User | null) => void, setIsLoading?: (loading: boolean) => void) => {
  return useMutation({
    mutationFn: async (data: RegisterCredentials) => {
      setIsLoading?.(true);
      try {
        const response = await authService.register(data);
        await authService.setTokens(response.access, response.refresh);
        setUser?.(response.user);
        return response;
      } finally {
        setIsLoading?.(false);
      }
    },
  });
};

/**
 * Hook to get country codes
 * Works on both React and React Native
 */
export const useCountryCodes = () => {
  return useQuery({
    queryKey: ['countryCodes'],
    queryFn: async () => {
      return await authService.getCountryCodes();
    },
  });
};

/**
 * Hook to login user
 * Works on both React and React Native
 */
export const useLogin = (setUser?: (user: User | null) => void, setIsLoading?: (loading: boolean) => void) => {
  return useMutation({
    mutationFn: async (data: LoginCredentials) => {
      setIsLoading?.(true);
      try {
        const response = await authService.login(data.username, data.password);
        await authService.setTokens(response.access, response.refresh);
        // Fetch user data after login
        const user = await authService.getCurrentUser();
        setUser?.(user);
        return response;
      } finally {
        setIsLoading?.(false);
      }
    },
  });
};

/**
 * Hook to logout user
 * Works on both React and React Native
 */
export const useLogout = (setUser?: (user: User | null) => void) => {
  return useMutation({
    mutationFn: async () => {
      await authService.clearTokens();
      setUser?.(null);
    },
  });
};

/**
 * Hook to get current authenticated user
 * Works on both React and React Native
 */
export const useCurrentUser = (): UseQueryResult<User | null> => {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const isAuth = await authService.isAuthenticated();
      if (!isAuth) {
        return null;
      }
      return await authService.getCurrentUser();
    },
  });
};

/**
 * Hook to refresh authentication token
 * Works on both React and React Native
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
 * Hook to check authentication status
 * Works on both React and React Native
 */
export const useIsAuthenticated = () => {
  return useQuery({
    queryKey: ['isAuthenticated'],
    queryFn: async () => {
      return await authService.isAuthenticated();
    },
  });
};
