export type ActivityCategorySlug =
  | 'food' | 'outdoors' | 'culture' | 'romantic'
  | 'nightlife' | 'wellness' | 'active' | 'family';

export type ActivityPriceBand = 'Free' | '€' | '€€' | '€€€' | 'Luxury';

export type ActivityTimeOfDay = 'Morning' | 'Afternoon' | 'Evening' | 'Flexible';

export type ActivityEnergy = 'low' | 'medium' | 'high';

export type ActivitySetting = 'indoor' | 'outdoor' | 'mixed';

export interface ActivityCategory {
  slug: ActivityCategorySlug;
  label: string;
  count?: number;
}

export interface ActivityTag {
  label: string;
}

/** Shape returned by GET /api/discover/activities/ */
export interface Activity {
  id: string;
  slug: string;
  title: string;
  location_name: string | null;
  category: ActivityCategory;
  activity_type: string;
  area: string;
  city: string;
  price_band: ActivityPriceBand;
  time_of_day: ActivityTimeOfDay;
  energy_level: ActivityEnergy;
  indoor_outdoor: ActivitySetting;
  description_short: string | null;
  tags: string[];
  source_type: string;
  latitude: string | null;
  longitude: string | null;
  provider_external_id: string | null;
  maps_url: string | null;
  gmaps_url: string;
  saved_scope: 'user' | 'couple' | null;
}

export interface ActivityListQuery {
  q?: string;
  category?: ActivityCategorySlug;
  areas?: string[];
  tags?: string[];
  price?: ActivityPriceBand[];
  time?: ActivityTimeOfDay[];
  ordering?: string;
  limit?: number;
  offset?: number;
}

export interface ActivityListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Activity[];
}
