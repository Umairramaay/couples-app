import { apiClient } from './apiClient';
import { API_CONFIG, TOKEN_KEY } from '../config/api';

/**
 * Type definitions for auth responses
 */
export interface User {
  id: number;
  username: string;
  email: string;
  date_joined: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
}

export interface RegisterResponse {
  user: User;
  access: string;
  refresh: string;
}

export interface CurrentUserResponse extends User {}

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
   * Store tokens in localStorage
   */
  setTokens: (accessToken: string, refreshToken: string) => {
    localStorage.setItem(TOKEN_KEY.ACCESS, accessToken);
    localStorage.setItem(TOKEN_KEY.REFRESH, refreshToken);
  },

  /**
   * Get access token from localStorage
   */
  getAccessToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY.ACCESS);
  },

  /**
   * Get refresh token from localStorage
   */
  getRefreshToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY.REFRESH);
  },

  /**
   * Clear all stored tokens
   */
  clearTokens: () => {
    localStorage.removeItem(TOKEN_KEY.ACCESS);
    localStorage.removeItem(TOKEN_KEY.REFRESH);
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(TOKEN_KEY.ACCESS);
  },
};
