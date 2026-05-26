/**
 * API Configuration
 * Centralized configuration for all API endpoints and settings
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  TIMEOUT: 30000, // 30 seconds
  ENDPOINTS: {
    AUTH: {
      REGISTER: '/accounts/register/',
      LOGIN: '/accounts/login/',
      REFRESH: '/accounts/token/refresh/',
      ME: '/accounts/me/',
      HEALTH: '/accounts/health/',
      COUNTRY_CODES: '/accounts/country-codes/',
    },
    COUPLES: {
      ME: '/couples/me/',
      INVITE: '/couples/invite/',
      PENDING_INVITES: '/couples/pending-invites/',
      ACCEPT: '/couples/accept/',
      UNLINK: '/couples/unlink/',
    },
    PLANS: {
      WISHLIST: '/plans/wishlist/',
      WISHLIST_PERSONAL: '/plans/wishlist/personal/',
      WISHLIST_COUPLE: '/plans/wishlist/couple/',
      PLANNED_DATES: '/plans/planned-dates/',
      PLANNED_DATES_PERSONAL: '/plans/planned-dates/personal/',
      PLANNED_DATES_COUPLE: '/plans/planned-dates/couple/',
      PLANNED_DATES_CURRENT: '/plans/planned-dates/current/',
    },
    DISCOVER: {
      ACTIVITIES: '/discover/activities/',
      CATEGORIES: '/discover/categories/',
      AREAS: '/discover/areas/',
      TAGS: '/discover/tags/',
    },
  },
} as const;

export const TOKEN_KEY = {
  ACCESS: 'access_token',
  REFRESH: 'refresh_token',
} as const;

export const TOKEN_LIFETIME = {
  ACCESS: 5 * 60 * 1000, // 5 minutes in milliseconds
  REFRESH: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
} as const;
