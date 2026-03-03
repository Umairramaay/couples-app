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
  country_code?: string;
  phone_number?: string;
  full_phone_number?: string;
  date_joined: string;
}

export interface CountryCode {
  code: string;
  countries: string[];
  description: string;
  example: string;
}

export interface CountryCodesResponse {
  count: number;
  country_codes: CountryCode[];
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
  password2: string;
  country_code: string;
  phone_number: string;
}

export interface ApiError {
  [key: string]: string[] | string;
}

export interface UseMutationResult<TData, TError> {
  mutate: (data: any, options?: any) => void;
  isPending: boolean;
  error: TError | null;
  data: TData | undefined;
}
