import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { coupleService } from '../services/coupleService';
import type { Couple, InviteRequest } from '../types/auth';

/**
 * Hook to get current couple status
 * Returns 404 if user is solo
 */
export function useCurrentCouple() {
  return useQuery({
    queryKey: ['currentCouple'],
    queryFn: () => coupleService.getCurrentCouple(),
    retry: (failureCount, error: any) => {
      // Don't retry on 404 (solo user) or 401 (unauthorized)
      if (error?.response?.status === 404 || error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Hook to get pending invites received by current user
 */
export function usePendingInvites() {
  return useQuery({
    queryKey: ['pendingInvites'],
    queryFn: () => coupleService.getPendingInvites(),
    staleTime: 30 * 1000, // 30 seconds
  });
}

/**
 * Hook to send invite to a partner
 */
export function useInvitePartner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: InviteRequest) => coupleService.invitePartner(request),
    onSuccess: (data: Couple) => {
      // Update current couple in cache
      queryClient.setQueryData(['currentCouple'], data);
      // Invalidate any related queries
      queryClient.invalidateQueries({ queryKey: ['pendingInvites'] });
    },
  });
}

/**
 * Hook to accept a pending invite
 */
export function useAcceptInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => coupleService.acceptInvite(),
    onSuccess: (data: Couple) => {
      // Update current couple in cache
      queryClient.setQueryData(['currentCouple'], data);
      // Clear pending invites
      queryClient.invalidateQueries({ queryKey: ['pendingInvites'] });
    },
  });
}

/**
 * Hook to decline a pending invite
 */
export function useDeclineInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => coupleService.declineInvite(),
    onSuccess: () => {
      // Refresh pending invites
      queryClient.invalidateQueries({ queryKey: ['pendingInvites'] });
    },
  });
}

/**
 * Hook to request unlink from current couple
 */
export function useRequestUnlink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => coupleService.requestUnlink(),
    onSuccess: (data: Couple) => {
      // Update current couple in cache
      queryClient.setQueryData(['currentCouple'], data);
    },
  });
}

/**
 * Hook to cancel a pending unlink request
 */
export function useCancelUnlink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => coupleService.cancelUnlinkRequest(),
    onSuccess: (data: Couple) => {
      // Update current couple in cache
      queryClient.setQueryData(['currentCouple'], data);
    },
  });
}
