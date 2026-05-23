import { apiClient } from './apiClient';
import { API_CONFIG } from '../config/api';
import type {
  WishlistItem,
  WishlistResponse,
  CreateWishlistRequest,
  UpdateWishlistRequest,
  PlannedDate,
  PlannedDatesResponse,
  CreatePlannedDateRequest,
  UpdatePlannedDateRequest,
} from '../types/auth';

/**
 * Plan Service
 * Handles all wishlist and planned dates API calls
 */
export const planService = {
  // ==================== Wishlist ====================

  /**
   * Get all wishlist items (personal + couple)
   */
  getWishlist: async (): Promise<WishlistResponse> => {
    const response = await apiClient.get<any>(API_CONFIG.ENDPOINTS.PLANS.WISHLIST);
    const data = Array.isArray(response.data)
      ? { count: response.data.length, results: response.data }
      : response.data;
    return data;
  },

  /**
   * Get personal wishlist items only
   */
  getPersonalWishlist: async (): Promise<WishlistResponse> => {
    const response = await apiClient.get<any>(
      API_CONFIG.ENDPOINTS.PLANS.WISHLIST_PERSONAL
    );
    
    // Handle both array and paginated response formats
    const data = Array.isArray(response.data) 
      ? { count: response.data.length, results: response.data }
      : response.data;
    
    return data;
  },

  /**
   * Get couple's shared wishlist items
   */
  getCoupleWishlist: async (): Promise<WishlistResponse> => {
    const response = await apiClient.get<any>(
      API_CONFIG.ENDPOINTS.PLANS.WISHLIST_COUPLE
    );
    
    // Handle both array and paginated response formats
    const data = Array.isArray(response.data) 
      ? { count: response.data.length, results: response.data }
      : response.data;
    
    return data;
  },

  /**
   * Get specific wishlist item
   */
  getWishlistItem: async (id: number): Promise<WishlistItem> => {
    const response = await apiClient.get<WishlistItem>(
      `${API_CONFIG.ENDPOINTS.PLANS.WISHLIST}${id}/`
    );
    return response.data;
  },

  /**
   * Create new wishlist item
   */
  createWishlistItem: async (data: CreateWishlistRequest): Promise<WishlistItem> => {
    const response = await apiClient.post<WishlistItem>(
      API_CONFIG.ENDPOINTS.PLANS.WISHLIST,
      data
    );
    return response.data;
  },

  /**
   * Update wishlist item
   */
  updateWishlistItem: async (id: number, data: UpdateWishlistRequest): Promise<WishlistItem> => {
    const response = await apiClient.patch<WishlistItem>(
      `${API_CONFIG.ENDPOINTS.PLANS.WISHLIST}${id}/`,
      data
    );
    return response.data;
  },

  /**
   * Delete wishlist item
   */
  deleteWishlistItem: async (id: number): Promise<void> => {
    await apiClient.delete(`${API_CONFIG.ENDPOINTS.PLANS.WISHLIST}${id}/`);
  },

  // ==================== Planned Dates ====================

  /**
   * Get all planned dates (personal + couple)
   */
  getPlannedDates: async (): Promise<PlannedDatesResponse> => {
    const response = await apiClient.get<any>(
      API_CONFIG.ENDPOINTS.PLANS.PLANNED_DATES
    );
    // Handle both array and paginated response formats
    const data = Array.isArray(response.data) 
      ? { count: response.data.length, results: response.data }
      : response.data;
    return data;
  },

  /**
   * Get personal planned dates only
   */
  getPersonalPlannedDates: async (): Promise<PlannedDatesResponse> => {
    const response = await apiClient.get<any>(
      API_CONFIG.ENDPOINTS.PLANS.PLANNED_DATES_PERSONAL
    );
    // Handle both array and paginated response formats
    const data = Array.isArray(response.data) 
      ? { count: response.data.length, results: response.data }
      : response.data;
    return data;
  },

  /**
   * Get couple's planned dates
   */
  getCouplePlannedDates: async (): Promise<PlannedDatesResponse> => {
    const response = await apiClient.get<any>(
      API_CONFIG.ENDPOINTS.PLANS.PLANNED_DATES_COUPLE
    );
    // Handle both array and paginated response formats
    const data = Array.isArray(response.data) 
      ? { count: response.data.length, results: response.data }
      : response.data;
    return data;
  },

  /**
   * Get current "Next Date" (active planned date)
   */
  getCurrentPlannedDate: async (): Promise<PlannedDate> => {
    const response = await apiClient.get<PlannedDate>(
      API_CONFIG.ENDPOINTS.PLANS.PLANNED_DATES_CURRENT
    );
    return response.data;
  },

  /**
   * Get specific planned date
   */
  getPlannedDate: async (id: number): Promise<PlannedDate> => {
    const response = await apiClient.get<PlannedDate>(
      `${API_CONFIG.ENDPOINTS.PLANS.PLANNED_DATES}${id}/`
    );
    return response.data;
  },

  /**
   * Create new planned date
   */
  createPlannedDate: async (data: CreatePlannedDateRequest): Promise<PlannedDate> => {
    const response = await apiClient.post<PlannedDate>(
      API_CONFIG.ENDPOINTS.PLANS.PLANNED_DATES,
      data
    );
    return response.data;
  },

  /**
   * Update planned date
   */
  updatePlannedDate: async (id: number, data: UpdatePlannedDateRequest): Promise<PlannedDate> => {
    const response = await apiClient.patch<PlannedDate>(
      `${API_CONFIG.ENDPOINTS.PLANS.PLANNED_DATES}${id}/`,
      data
    );
    return response.data;
  },

  /**
   * Delete planned date
   */
  deletePlannedDate: async (id: number): Promise<void> => {
    await apiClient.delete(`${API_CONFIG.ENDPOINTS.PLANS.PLANNED_DATES}${id}/`);
  },
};
