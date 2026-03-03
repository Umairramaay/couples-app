import { apiClient } from './apiClient';
import { storage } from './storage';
import { API_CONFIG, TOKEN_KEY } from '../config/api';
import type { 
  User, 
  LoginResponse, 
  RegisterResponse, 
  CurrentUserResponse 
} from '../types/auth';

/**
 * Re-export types for backwards compatibility
 */
export type { User, LoginResponse, RegisterResponse, CurrentUserResponse };

/**
 * Authentication Service
 * Handles all auth-related API calls
 */
export const authService = {
  /**
   * Register a new user account
   */
  register: async (
    username: string,
    email: string,
    password: string
  ): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>(
      API_CONFIG.ENDPOINTS.AUTH.REGISTER,
      {
        username,
        email,
        password,
      }
    );
    return response.data;
  },

  /**
   * Login with username/email and password
   */
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      API_CONFIG.ENDPOINTS.AUTH.LOGIN,
      {
        username,
        password,
      }
    );
    return response.data;
  },

  /**
   * Refresh access token using refresh token
   */
  refreshToken: async (refreshToken: string): Promise<string> => {
    const response = await apiClient.post<{ access: string }>(
      API_CONFIG.ENDPOINTS.AUTH.REFRESH,
      {
        refresh: refreshToken,
      }
    );
    return response.data.access;
  },

  /**
   * Get current authenticated user's profile
   */
  getCurrentUser: async (): Promise<CurrentUserResponse> => {
    const response = await apiClient.get<CurrentUserResponse>(
      API_CONFIG.ENDPOINTS.AUTH.ME
    );
    return response.data;
  },

  /**
   * Check API health
   */
  healthCheck: async (): Promise<{ ok: boolean }> => {
    const response = await apiClient.get<{ ok: boolean }>(
      API_CONFIG.ENDPOINTS.AUTH.HEALTH
    );
    return response.data;
  },

  /**
   * Store tokens in storage (localStorage for web, AsyncStorage for mobile)
   */
  setTokens: async (accessToken: string, refreshToken: string) => {
    await storage.setItem(TOKEN_KEY.ACCESS, accessToken);
    await storage.setItem(TOKEN_KEY.REFRESH, refreshToken);
  },

  /**
   * Get access token from storage
   */
  getAccessToken: async (): Promise<string | null> => {
    return await storage.getItem(TOKEN_KEY.ACCESS);
  },

  /**
   * Get refresh token from storage
   */
  getRefreshToken: async (): Promise<string | null> => {
    return await storage.getItem(TOKEN_KEY.REFRESH);
  },

  /**
   * Clear all stored tokens
   */
  clearTokens: async () => {
    await storage.removeItem(TOKEN_KEY.ACCESS);
    await storage.removeItem(TOKEN_KEY.REFRESH);
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: async (): Promise<boolean> => {
    const token = await storage.getItem(TOKEN_KEY.ACCESS);
    return !!token;
  },
};
