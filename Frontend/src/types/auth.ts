/**
 * Centralized Type Definitions
 * Shared across React and React Native applications
 * 
 * Place this file where both platforms can access it easily
 */

// ==================== User Types ====================

export interface User {
  id: number;
  username: string;
  email: string;
  date_joined: string;
}

// ==================== Authentication Types ====================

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

// ==================== Auth Context Types ====================

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setIsLoading: (loading: boolean) => void;
  logout: () => void;
}

// ==================== Hook Types ====================

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  email: string;
  password: string;
}

export interface UseMutationResult<TData, TError> {
  mutate: (data: any, options?: any) => void;
  isPending: boolean;
  error: TError | null;
  data: TData | undefined;
}
