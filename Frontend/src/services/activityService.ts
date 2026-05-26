import { apiClient } from './apiClient';
import type {
  Activity,
  ActivityCategory,
  ActivityListQuery,
  ActivityListResponse,
  ActivityTag,
} from '../types/activity';

export async function listActivityCategories(): Promise<ActivityCategory[]> {
  const { data } = await apiClient.get('/discover/categories/');
  return data;
}

export async function listActivityAreas(city = 'Lisbon'): Promise<string[]> {
  const { data } = await apiClient.get('/discover/areas/', { params: { city } });
  return data;
}

export async function listActivityTags(): Promise<ActivityTag[]> {
  const { data } = await apiClient.get('/discover/tags/');
  return data;
}

export async function listActivities(query: ActivityListQuery = {}): Promise<ActivityListResponse> {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  query.areas?.forEach(a => params.append('area', a));
  query.tags?.forEach(t => params.append('tag', t));
  query.price?.forEach(p => params.append('price', p));
  query.time?.forEach(t => params.append('time', t));
  if (query.ordering) params.set('ordering', query.ordering);
  if (query.limit) params.set('limit', String(query.limit));
  if (query.offset) params.set('offset', String(query.offset));

  const { data } = await apiClient.get(`/discover/activities/?${params.toString()}`);
  return data;
}

export async function getActivity(id: string): Promise<Activity> {
  const { data } = await apiClient.get(`/discover/activities/${id}/`);
  return data;
}

export async function saveActivityToWishlist(args: {
  activityId: string;
  scope: 'user' | 'couple';
  couple?: number;
}) {
  const body: Record<string, unknown> = {
    scope: args.scope,
    activity_catalog_id: args.activityId,
    status: 'active',
  };
  if (args.scope === 'couple' && args.couple) body.couple = args.couple;
  const { data } = await apiClient.post('/plans/wishlist/', body);
  return data;
}

export async function planDateFromActivity(args: {
  activityId: string;
  scope: 'user' | 'couple';
  couple?: number;
  user?: number;
  scheduled_at?: string;
  location?: string;
  note?: string;
}) {
  const body: Record<string, unknown> = {
    scope: args.scope,
    activity_catalog_id: args.activityId,
    status: 'planned',
    ...(args.scheduled_at && { scheduled_at: args.scheduled_at }),
    ...(args.location && { location: args.location }),
    ...(args.note && { note: args.note }),
  };
  if (args.scope === 'couple' && args.couple) body.couple = args.couple;
  if (args.scope === 'user' && args.user) body.user = args.user;
  const { data } = await apiClient.post('/plans/planned-dates/', body);
  return data;
}
