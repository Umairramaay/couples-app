import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { API_CONFIG, TOKEN_KEY } from '../config/api';
import { storage } from './storage';

type SessionExpiredListener = () => void;
const onSessionExpiredListeners: SessionExpiredListener[] = [];

export const onSessionExpired = (cb: SessionExpiredListener) => {
  onSessionExpiredListeners.push(cb);
  return () => {
    const idx = onSessionExpiredListeners.indexOf(cb);
    if (idx > -1) onSessionExpiredListeners.splice(idx, 1);
  };
};

/**
 * Create axios instance with default configuration
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor to attach access token to every request
 */
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const accessToken = await storage.getItem(TOKEN_KEY.ACCESS);
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor to handle token refresh on 401
 */
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Wait for token refresh and retry
        return new Promise((resolve) => {
          addRefreshSubscriber((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          });
        });
      }

      isRefreshing = true;
      originalRequest._retry = true;

      try {
        const refreshToken = await storage.getItem(TOKEN_KEY.REFRESH);
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post(
          `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.REFRESH}`,
          { refresh: refreshToken },
          {
            timeout: API_CONFIG.TIMEOUT,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        const { access } = response.data;
        await storage.setItem(TOKEN_KEY.ACCESS, access);

        apiClient.defaults.headers.common.Authorization = `Bearer ${access}`;
        originalRequest.headers.Authorization = `Bearer ${access}`;

        isRefreshing = false;
        onRefreshed(access);

        return apiClient(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        await storage.removeItem(TOKEN_KEY.ACCESS);
        await storage.removeItem(TOKEN_KEY.REFRESH);
        // Trigger navigation reset to Login via registered listener
        onSessionExpiredListeners.forEach((cb) => cb());
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
