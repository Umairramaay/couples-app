import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listActivities,
  listActivityCategories,
  listActivityAreas,
  listActivityTags,
  getActivity,
  saveActivityToWishlist,
  planDateFromActivity,
} from '../services/activityService';
import type { ActivityListQuery } from '../types/activity';

export function useActivityCategories() {
  return useQuery({
    queryKey: ['activity-categories'],
    queryFn: listActivityCategories,
    staleTime: 1000 * 60 * 60,
  });
}

export function useActivityAreas(city = 'Lisbon') {
  return useQuery({
    queryKey: ['activity-areas', city],
    queryFn: () => listActivityAreas(city),
    staleTime: 1000 * 60 * 60,
  });
}

export function useActivityTags() {
  return useQuery({
    queryKey: ['activity-tags'],
    queryFn: listActivityTags,
    staleTime: 1000 * 60 * 60,
  });
}

export function useActivities(query: ActivityListQuery = {}) {
  return useQuery({
    queryKey: ['activities', query],
    queryFn: () => listActivities(query),
    staleTime: 1000 * 60,
    placeholderData: (prev) => prev,
  });
}

export function useActivity(id: string | null) {
  return useQuery({
    queryKey: ['activity', id],
    queryFn: () => getActivity(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
}

export function useSaveActivityToWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: saveActivityToWishlist,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wishlist'] });
      qc.invalidateQueries({ queryKey: ['activities'] });
    },
  });
}

export function usePlanDateFromActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: planDateFromActivity,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['plannedDates'] });
    },
  });
}
