import { useMutation, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { authService } from '../services/authService';
import type { User } from '../services/authService';
import { useAuthContext } from '../context/AuthContext';

/**
 * Hook to register a new user
 */
export const useRegister = () => {
  const { setUser, setIsLoading } = useAuthContext();

  return useMutation({
    mutationFn: async (data: { username: string; email: string; password: string }) => {
      setIsLoading(true);
      try {
        const response = await authService.register(data.username, data.email, data.password);
        authService.setTokens(response.access, response.refresh);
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
 */
export const useLogin = () => {
  const { setUser, setIsLoading } = useAuthContext();

  return useMutation({
    mutationFn: async (data: { username: string; password: string }) => {
      setIsLoading(true);
      try {
        const response = await authService.login(data.username, data.password);
        authService.setTokens(response.access, response.refresh);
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
 */
export const useLogout = () => {
  const { logout } = useAuthContext();

  return {
    logout: () => {
      authService.clearTokens();
      logout();
    },
  };
};

/**
 * Hook to fetch current user
 */
export const useCurrentUser = (): UseQueryResult<User> => {
  const { setUser } = useAuthContext();

  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const user = await authService.getCurrentUser();
      setUser(user);
      return user;
    },
    enabled: authService.isAuthenticated(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to refresh access token
 */
export const useRefreshToken = () => {
  return useMutation({
    mutationFn: async () => {
      const refreshToken = authService.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      const newAccessToken = await authService.refreshToken(refreshToken);
      localStorage.setItem('access_token', newAccessToken);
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
