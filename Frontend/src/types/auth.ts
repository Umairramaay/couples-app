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

// ==================== Couple Types ====================

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  country_code?: string;
  phone_number?: string;
  date_joined?: string;
}

export interface Couple {
  id: number;
  user_a: UserProfile;
  user_b: UserProfile | null;
  status: 'pending' | 'active' | 'unlink_pending' | 'ended';
  created_at: string;
  expires_at: string | null;
  invited_by: UserProfile | null;
  accepted_at: string | null;
  unlink_requested_by_a_at: string | null;
  unlink_requested_by_b_at: string | null;
  ended_at: string | null;
}

export interface PendingInvite {
  id: number;
  from_user: UserProfile;
  created_at: string;
  expires_at: string;
}

export interface PendingInvitesResponse {
  count: number;
  pending_invites: PendingInvite[];
}

export interface InviteRequest {
  partner_email?: string;
  partner_username?: string;
}

export interface ApiError {
  [key: string]: string[] | string;
}

// ==================== Wishlist Types ====================

export interface WishlistItem {
  id: number;
  scope: 'user' | 'couple';
  user: number | null;
  couple: number | null;
  title: string;
  description?: string;
  status: 'active' | 'planned' | 'archived';
  created_by: UserProfile;
  shared_at: string | null;
  shared_by: UserProfile | null;
  source_user: UserProfile | null;
  created_at: string;
  updated_at: string;
}

export interface WishlistResponse {
  count: number;
  results: WishlistItem[];
}

export interface CreateWishlistRequest {
  scope: 'user' | 'couple';
  user?: number | null;
  couple?: number | null;
  title: string;
  description?: string;
  status?: 'active' | 'planned' | 'archived';
}

export interface UpdateWishlistRequest {
  scope?: 'user' | 'couple';
  user?: number | null;
  couple?: number | null;
  title?: string;
  description?: string;
  status?: 'active' | 'planned' | 'archived';
}

// ==================== Planned Dates Types ====================

export interface PlannedDate {
  id: number;
  scope: 'user' | 'couple';
  user: number | null;
  couple: number | null;
  title: string;
  activity_catalog_id: string | null;
  wishlist_item: WishlistItem | null;
  wishlist_item_id: number | null;
  scheduled_at: string | null;
  location: string | null;
  location_address: string | null;
  latitude: number | null;
  longitude: number | null;
  note: string | null;
  status: 'planned' | 'completed' | 'canceled';
  created_by: UserProfile;
  shared_at: string | null;
  shared_by: UserProfile | null;
  source_user: UserProfile | null;
  created_at: string;
  updated_at: string;
}

export interface PlannedDatesResponse {
  count: number;
  results: PlannedDate[];
}

export interface CreatePlannedDateRequest {
  scope: 'user' | 'couple';
  user?: number | null;
  couple?: number | null;
  wishlist_item_id?: number | null;
  scheduled_at?: string;
  location?: string;
  location_address?: string;
  latitude?: number;
  longitude?: number;
  note?: string;
  status?: 'planned' | 'completed' | 'canceled';
}

export interface UpdatePlannedDateRequest {
  scope?: 'user' | 'couple';
  user?: number | null;
  couple?: number | null;
  scheduled_at?: string;
  location?: string;
  location_address?: string;
  latitude?: number;
  longitude?: number;
  note?: string;
  status?: 'planned' | 'completed' | 'canceled';
}

// ==================== Letter Types ====================

export type DeliveryMode = 'one_time' | 'always';
export type Mood = 'romantic' | 'playful' | 'sincere' | 'apologetic' | 'grateful' | 'adventurous' | 'vulnerable' | 'humorous';
export type Tone = 'light_hearted' | 'serious' | 'poetic' | 'casual' | 'formal';
export type FontStyle = 'cursive' | 'handwritten' | 'typewriter' | 'elegant' | 'modern';
export type ColorTheme = 'romantic_red' | 'soft_pink' | 'sunset_orange' | 'midnight_blue' | 'golden' | 'lavender' | 'ocean_blue' | 'emerald_green';
export type RevealEmotion = 'i_love_you' | 'i_miss_you' | 'thinking_of_you' | 'i_appreciate_you' | 'i_need_you' | 'i_am_sorry' | 'lets_reconnect' | 'custom';

export interface Letter {
  id: string;
  sender: number;
  sender_name: string;
  sender_first_name: string;
  recipient: number;
  recipient_first_name: string;
  recipient_display_name?: string;
  couple: number;
  subject: string;
  content?: string;
  mood: Mood;
  tone: Tone;
  emoji: string;
  reveal_emotion: RevealEmotion;
  color_theme: ColorTheme;
  font_style: FontStyle;
  is_anonymous: boolean;
  is_anonymous_letter?: boolean;
  is_read: boolean;
  delivery_mode: DeliveryMode;
  sent_at: string;
  read_at: string | null;
  created_at: string;
  updated_at?: string;
  scheduled_for?: string | null;
}

export interface LetterListResponse {
  count?: number;
  results?: Letter[];
}

export interface CreateLetterRequest {
  recipient: number;
  couple: number;
  recipient_display_name?: string;
  subject?: string;
  content: string;
  delivery_mode: DeliveryMode;
  scheduled_for?: string | null;
  mood: Mood;
  tone: Tone;
  font_style: FontStyle;
  color_theme: ColorTheme;
  emoji: string;
  reveal_emotion: RevealEmotion;
  is_anonymous: boolean;
}

export interface UseMutationResult<TData, TError> {
  mutate: (data: any, options?: any) => void;
  isPending: boolean;
  error: TError | null;
  data: TData | undefined;
}
