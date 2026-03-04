import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { planService } from '../services/planService';
import type {
  WishlistItem,
  CreateWishlistRequest,
  UpdateWishlistRequest,
  PlannedDate,
  CreatePlannedDateRequest,
  UpdatePlannedDateRequest,
} from '../types/auth';

// ==================== Wishlist Hooks ====================

export function useWishlist() {
  return useQuery({
    queryKey: ['wishlist'],
    queryFn: () => planService.getWishlist(),
    staleTime: 60 * 1000, // 1 minute
  });
}

export function usePersonalWishlist() {
  return useQuery({
    queryKey: ['wishlist', 'personal'],
    queryFn: () => planService.getPersonalWishlist(),
    staleTime: 60 * 1000,
  });
}

export function useCoupleWishlist() {
  return useQuery({
    queryKey: ['wishlist', 'couple'],
    queryFn: () => planService.getCoupleWishlist(),
    retry: (failureCount, error: any) => {
      // Don't retry on 404 (no couple)
      if (error?.response?.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
    staleTime: 60 * 1000,
  });
}

export function useCreateWishlistItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateWishlistRequest) => planService.createWishlistItem(data),
    onSuccess: () => {
      // Invalidate all wishlist queries
      queryClient.invalidateQueries({ queryKey: ['wishlist', 'personal'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist', 'couple'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });
}

export function useUpdateWishlistItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateWishlistRequest }) =>
      planService.updateWishlistItem(id, data),
    onSuccess: () => {
      // Invalidate all wishlist queries
      queryClient.invalidateQueries({ queryKey: ['wishlist', 'personal'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist', 'couple'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });
}

export function useDeleteWishlistItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => planService.deleteWishlistItem(id),
    onSuccess: () => {
      // Invalidate all wishlist queries
      queryClient.invalidateQueries({ queryKey: ['wishlist', 'personal'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist', 'couple'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });
}

// ==================== Planned Dates Hooks ====================

export function usePlannedDates() {
  return useQuery({
    queryKey: ['plannedDates'],
    queryFn: () => planService.getPlannedDates(),
    staleTime: 60 * 1000,
  });
}

export function usePersonalPlannedDates() {
  return useQuery({
    queryKey: ['plannedDates', 'personal'],
    queryFn: () => planService.getPersonalPlannedDates(),
    staleTime: 60 * 1000,
  });
}

export function useCouplePlannedDates() {
  return useQuery({
    queryKey: ['plannedDates', 'couple'],
    queryFn: () => planService.getCouplePlannedDates(),
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
    staleTime: 60 * 1000,
  });
}

export function useCurrentPlannedDate() {
  return useQuery({
    queryKey: ['plannedDates', 'current'],
    queryFn: () => planService.getCurrentPlannedDate(),
    retry: (failureCount, error: any) => {
      // Don't retry on 404 (no current date) or 401 (unauthorized)
      if (error?.response?.status === 404 || error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useCreatePlannedDate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePlannedDateRequest) => planService.createPlannedDate(data),
    onSuccess: () => {
      // Invalidate all planned date queries
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'personal'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'couple'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'current'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates'] });
    },
  });
}

export function useUpdatePlannedDate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePlannedDateRequest }) =>
      planService.updatePlannedDate(id, data),
    onSuccess: () => {
      // Invalidate all planned date queries
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'personal'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'couple'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'current'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates'] });
    },
  });
}

export function useDeletePlannedDate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => planService.deletePlannedDate(id),
    onSuccess: () => {
      // Invalidate all planned date queries
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'personal'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'couple'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates', 'current'] });
      queryClient.invalidateQueries({ queryKey: ['plannedDates'] });
    },
  });
}
