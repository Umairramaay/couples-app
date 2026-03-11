import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { letterService } from '../services/letterService';
import type { Letter, CreateLetterRequest } from '../types/auth';

// ==================== Letter Queries ====================

export function useAllLetters() {
  return useQuery({
    queryKey: ['letters', 'all'],
    queryFn: () => letterService.getAllLetters(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUnreadLetterPopups() {
  const query = useQuery({
    queryKey: ['letters', 'unread_popups'],
    queryFn: () => letterService.getUnreadPopups(),
    staleTime: 5 * 1000, // 5 seconds to encourage more frequent refetches
    refetchOnWindowFocus: true, // Refetch when window comes into focus
    refetchOnMount: true, // Always refetch when component mounts
    refetchInterval: 5 * 1000, // Poll every 5 seconds for faster real-time updates
  });

  // Log any errors
  if (query.error) {
    console.error('❌ Error fetching unread popups:', query.error);
  }

  return query;
}

export function useSentOneTimeLetters() {
  return useQuery({
    queryKey: ['letters', 'sent_one_time'],
    queryFn: () => letterService.getSentOneTimeLetters(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
  });
}

export function useCoupleLetterArchive() {
  return useQuery({
    queryKey: ['letters', 'couple_archive'],
    queryFn: () => letterService.getCoupleArchive(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: true,
    retry: (failureCount, error: any) => {
      // Don't retry on 404 (no couple) or 401 (unauthorized)
      if (error?.response?.status === 404 || error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useLetterDetail(id: string | null) {
  return useQuery({
    queryKey: ['letters', 'detail', id],
    queryFn: () => letterService.getLetterById(id!),
    staleTime: 5 * 60 * 1000,
    enabled: !!id,
  });
}

// ==================== Letter Mutations ====================

export function useSendLetter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLetterRequest) => letterService.sendLetter(data),
    onSuccess: () => {
      // Invalidate all letter queries
      queryClient.invalidateQueries({ queryKey: ['letters', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['letters', 'sent_one_time'] });
      queryClient.invalidateQueries({ queryKey: ['letters', 'couple_archive'] });
      queryClient.invalidateQueries({ queryKey: ['letters', 'unread_popups'] });
    },
  });
}

export function useMarkLetterAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => letterService.markLetterAsRead(id),
    onSuccess: () => {
      // Invalidate all letter queries
      queryClient.invalidateQueries({ queryKey: ['letters'] });
    },
  });
}

export function useArchiveLetter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => letterService.archiveLetter(id),
    onSuccess: () => {
      // Invalidate all letter queries
      queryClient.invalidateQueries({ queryKey: ['letters'] });
    },
  });
}
