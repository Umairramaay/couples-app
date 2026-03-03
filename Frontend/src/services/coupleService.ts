import { apiClient } from './apiClient';
import { API_CONFIG } from '../config/api';
import type { 
  Couple, 
  PendingInvitesResponse, 
  InviteRequest 
} from '../types/auth';

/**
 * Couple Service
 * Handles all couple-related API calls
 */
export const coupleService = {
  /**
   * Get current couple status for logged-in user
   * Returns 404 if user is solo (not in a couple)
   */
  getCurrentCouple: async (): Promise<Couple> => {
    const response = await apiClient.get<Couple>(
      API_CONFIG.ENDPOINTS.COUPLES.ME
    );
    return response.data;
  },

  /**
   * Send invite to a partner by email or username
   */
  invitePartner: async (request: InviteRequest): Promise<Couple> => {
    const response = await apiClient.post<Couple>(
      API_CONFIG.ENDPOINTS.COUPLES.INVITE,
      request
    );
    return response.data;
  },

  /**
   * Get pending invites received by current user
   */
  getPendingInvites: async (): Promise<PendingInvitesResponse> => {
    const response = await apiClient.get<PendingInvitesResponse>(
      API_CONFIG.ENDPOINTS.COUPLES.PENDING_INVITES
    );
    return response.data;
  },

  /**
   * Accept a pending invite to form/join a couple
   */
  acceptInvite: async (): Promise<Couple> => {
    const response = await apiClient.post<Couple>(
      API_CONFIG.ENDPOINTS.COUPLES.ACCEPT,
      {}
    );
    return response.data;
  },

  /**
   * Decline or cancel an invite
   */
  declineInvite: async (): Promise<void> => {
    await apiClient.delete(API_CONFIG.ENDPOINTS.COUPLES.INVITE);
  },

  /**
   * Request to unlink from current couple
   * Note: Both partners must request to fully unlink
   */
  requestUnlink: async (): Promise<Couple> => {
    const response = await apiClient.post<Couple>(
      API_CONFIG.ENDPOINTS.COUPLES.UNLINK,
      {}
    );
    return response.data;
  },

  /**
   * Cancel a pending unlink request
   */
  cancelUnlinkRequest: async (): Promise<Couple> => {
    const response = await apiClient.delete<Couple>(
      API_CONFIG.ENDPOINTS.COUPLES.UNLINK
    );
    return response.data;
  },
};
