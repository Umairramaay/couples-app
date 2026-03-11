import { apiClient } from './apiClient';
import type {
  Letter,
  LetterListResponse,
  CreateLetterRequest,
} from '../types/auth';

/**
 * Letter Service
 * Handles all letter/message API calls
 */
export const letterService = {
  /**
   * Get all letters (where user is sender or recipient)
   */
  getAllLetters: async (): Promise<Letter[]> => {
    const response = await apiClient.get<LetterListResponse>(
      '/couples/letters/'
    );
    const data = response.data;
    return Array.isArray(data) ? data : data.results || [];
  },

  /**
   * Get unread letter pop-ups
   * Returns letters addressed to the user that haven't been read yet
   */
  getUnreadPopups: async (): Promise<Letter[]> => {
    try {
      const response = await apiClient.get<LetterListResponse>(
        '/couples/letters/unread_popups/'
      );
      const data = response.data;
      const result = Array.isArray(data) ? data : data.results || [];
      console.log('📨 getUnreadPopups API response:', {
        resultCount: result.length,
        firstLetter: result.length > 0 ? {
          id: result[0].id,
          hasContent: !!result[0].content,
          contentLength: result[0].content?.length,
          contentPreview: result[0].content?.substring(0, 50),
          is_read: result[0].is_read,
          sender: result[0].sender_first_name,
        } : null
      });
      return result;
    } catch (error) {
      console.error('❌ getUnreadPopups API error:', error);
      throw error;
    }
  },

  /**
   * Get one-time letters sent by current user
   */
  getSentOneTimeLetters: async (): Promise<Letter[]> => {
    const response = await apiClient.get<LetterListResponse>(
      '/couples/letters/sent_one_time/'
    );
    const data = response.data;
    return Array.isArray(data) ? data : data.results || [];
  },

  /**
   * Get couple's letter archive (delivery_mode: always)
   */
  getCoupleArchive: async (): Promise<Letter[]> => {
    const response = await apiClient.get<LetterListResponse>(
      '/couples/letters/couple_archive/'
    );
    const data = response.data;
    return Array.isArray(data) ? data : data.results || [];
  },

  /**
   * Get letter detail with full content
   */
  getLetterById: async (id: string): Promise<Letter> => {
    const response = await apiClient.get<Letter>(
      `/couples/letters/${id}/`
    );
    return response.data;
  },

  /**
   * Send a new letter
   */
  sendLetter: async (data: CreateLetterRequest): Promise<Letter> => {
    const response = await apiClient.post<Letter>(
      '/couples/letters/',
      data
    );
    return response.data;
  },

  /**
   * Mark letter as read
   * Only the recipient can perform this action
   */
  markLetterAsRead: async (id: string): Promise<Letter> => {
    const response = await apiClient.post<Letter>(
      `/couples/letters/${id}/mark_as_read/`,
      {}
    );
    return response.data;
  },

  /**
   * Archive a letter for the current user
   */
  archiveLetter: async (id: string): Promise<Letter> => {
    const response = await apiClient.post<Letter>(
      `/couples/letters/${id}/archive/`,
      {}
    );
    return response.data;
  },
};
