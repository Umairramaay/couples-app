# Shared Code Reference

This document provides a quick reference for which files to copy to React Native and which ones are specific to React web.

## Files to Copy to React Native (No Changes Needed)

These files are completely platform-agnostic:

### Types
- `src/types/auth.ts` - User, authentication, and hook type definitions

### Core Business Logic
- `src/services/authService.ts` - All authentication API calls and business logic
- `src/config/api.ts` - API configuration and endpoints

### Platform-Agnostic Hooks
- `src/hooks/shared/useAuthShared.ts` - Core authentication hooks (useLogin, useRegister, etc.)

## Files to Copy with Minimal Modifications

### API Client
**File**: `src/services/apiClient.ts`

**Changes needed for React Native**:
1. Update storage references to use mobile storage initialization
2. Replace `window.location.href = '/login'` with platform-specific navigation
3. Ensure axios works (it does out of the box)

**Specific change**:
```typescript
// Line with window.location.href:
if (typeof window !== 'undefined') {
  window.location.href = '/login';
}
// Instead, dispatch navigation event or use React Navigation:
// navigation.navigate('Login');
```

### Storage Abstraction
**File**: `src/services/storage.ts`

**Changes needed for React Native**:
1. Initialize `MobileStorage` with `AsyncStorage` instead of `WebStorage`

**Setup in React Native**:
```typescript
// In your app initialization
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileStorage } from './services/storage';
import { storage } from './services/storage';

// Replace the default storage export:
const mobileStorage = new MobileStorage(AsyncStorage);
```

## Files to Create for React Native (Different from Web)

These files need custom implementation for React Native:

### 1. AuthContext
- **Web**: `src/context/AuthContext.tsx` (uses React Context)
- **Mobile**: Create new file with mobile navigation integration

### 2. Hook Wrappers
- **Web**: `src/hooks/useAuth.ts` (wraps shared hooks with React Context)
- **Mobile**: Create new file that wraps shared hooks with mobile AuthContext

## File Structure Comparison

### React Web
```
src/
├── services/
│   ├── authService.ts      ← Copy to mobile
│   ├── apiClient.ts        ← Copy with changes
│   └── storage.ts          ← Copy with setup changes
├── types/
│   └── auth.ts             ← Copy to mobile
├── hooks/
│   ├── shared/
│   │   └── useAuthShared.ts ← Copy to mobile
│   └── useAuth.ts          ← React-specific wrappers
└── context/
    └── AuthContext.tsx     ← Web-only, create mobile version
```

### React Native (To be created)
```
src/
├── services/
│   ├── authService.ts      ✓ (copied)
│   ├── apiClient.ts        ✓ (copied + modified)
│   └── storage.ts          ✓ (copied + initialized)
├── types/
│   └── auth.ts             ✓ (copied)
├── hooks/
│   ├── useAuth.ts          ✗ (create mobile-specific)
│   └── useAuthShared.ts    ✓ (copied from shared/)
└── context/
    └── AuthContext.tsx     ✗ (create mobile-specific)
```

## Copy Command (For Reference)

If you use `cp` command:

```bash
# From your React web project to React Native project
cp -r src/services src/types src/hooks/shared/* ../RNProject/src/

# Then manually update:
# - apiClient.ts (handle window, navigation)
# - storage.ts (initialize with AsyncStorage)
# - Create new AuthContext.tsx for React Native
# - Create new hooks/useAuth.ts for React Native
```

## Key Points

1. **Services Layer**: The entire services layer (API calls, authentication logic) is shared
2. **Types**: All TypeScript interfaces are shared
3. **Hooks Logic**: The business logic in useAuthShared.ts is shared
4. **UI Layer**: Each platform has its own UI (React components vs React Native components)
5. **Storage**: Uses same abstraction but different implementations
6. **Context**: Each platform has its own context with platform-specific navigation

## Verification Checklist

After copying files, verify:

- [ ] No `localStorage` calls in copied service files (except storage.ts abstraction)
- [ ] No `window` object references in copied service files (except api checks)
- [ ] No React or React DOM imports in service files
- [ ] All type imports use relative paths
- [ ] API configuration matches across web and mobile
- [ ] Axios is installed in React Native project
- [ ] React Query is installed in React Native project
- [ ] AsyncStorage is installed and initialized

## Testing Shared Code

The shared code can be tested once and works in both environments:

```typescript
// This test works for both web and mobile
import { authService } from '../src/services/authService';

describe('authService', () => {
  it('should construct login request correctly', () => {
    // Test is platform-agnostic
  });
});
```
