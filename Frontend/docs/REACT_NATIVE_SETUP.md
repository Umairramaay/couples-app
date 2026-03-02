# React Native Setup Guide

## Overview

This guide explains how to use the shared business logic from the React web application in your React Native mobile app. The architecture separates UI from business logic, making it easy to share code between platforms.

## Architecture

```
Frontend (React Web)
└── src/
    ├── services/         ← Platform-agnostic business logic
    ├── types/           ← Shared type definitions
    ├── hooks/
    │   ├── shared/      ← Platform-agnostic hooks (copy to mobile)
    │   └── useAuth.ts   ← React-specific wrappers
    └── context/         ← React Context (web-only)

Mobile (React Native)
└── src/
    ├── services/        ← Copy from web (already portable)
    ├── types/          ← Copy from web
    ├── hooks/
    │   └── shared/     ← Copy from web
    └── context/        ← Custom implementation for mobile
```

## What Can Be Shared

### 1. **Types** (`src/types/auth.ts`)
All TypeScript interfaces and types are platform-agnostic:
- `User`, `LoginResponse`, `RegisterResponse`
- `LoginCredentials`, `RegisterCredentials`
- Copy directly to React Native project

### 2. **Services** (`src/services/`)
- `authService.ts` - Pure business logic, NO browser APIs
- `apiClient.ts` - Uses axios (works with React Native via axios)
- `storage.ts` - Abstraction layer for storage

**Note**: You need to initialize storage differently in React Native:

```typescript
// React Native setup
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileStorage } from './services/storage';

export const storage = new MobileStorage(AsyncStorage);
```

### 3. **Hooks** (`src/hooks/shared/useAuthShared.ts`)
Platform-agnostic hooks that use React Query:
- `useRegister()` - Register new user
- `useLogin()` - Login user
- `useLogout()` - Logout user
- `useCurrentUser()` - Fetch current user
- `useRefreshToken()` - Refresh authentication token
- `useIsAuthenticated()` - Check auth status

Copy these hooks directly to React Native!

## Setup Steps for React Native

### 1. Install Dependencies

```bash
npm install @tanstack/react-query axios @react-native-async-storage/async-storage
```

### 2. Copy Shared Files

Copy these files from your React app to your React Native app:

```
React App → React Native App

src/types/auth.ts → src/types/auth.ts
src/services/authService.ts → src/services/authService.ts
src/services/apiClient.ts → src/services/apiClient.ts (with modifications)
src/services/storage.ts → src/services/storage.ts
src/hooks/shared/useAuthShared.ts → src/hooks/useAuth.ts
```

### 3. Configure API Client for Mobile

In `src/services/apiClient.ts`, modify the error handler for mobile:

```typescript
// Remove window-specific code, add React Native compatibility:
if (typeof window !== 'undefined') {
  window.location.href = '/login';
}
// Instead, trigger a navigation event or dispatch an action
```

### 4. Set Up Storage

Create a storage initialization file:

```typescript
// src/services/storageInit.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileStorage } from './storage';

export const storage = new MobileStorage(AsyncStorage);
```

Then update apiClient.ts to use this:

```typescript
import { storage } from './storageInit';
```

### 5. Create Auth Context for Mobile

Create a mobile-specific AuthContext (React Context API works in React Native too):

```typescript
// src/context/AuthContext.native.tsx
import React, { createContext, useContext, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { authService } from '../services/authService';
import type { User, AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation();

  const logout = async () => {
    setUser(null);
    await authService.clearTokens();
    // Navigate to login
    (navigation as any).navigate('Login');
  };

  const value = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    setUser,
    setIsLoading,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
```

### 6. Create React Native-specific Hook Wrappers

```typescript
// src/hooks/useAuth.native.ts
import { useAuthContext } from '../context/AuthContext';
import {
  useLogin as useLoginShared,
  useRegister as useRegisterShared,
  // ... import other shared hooks
} from './useAuthShared';

export const useLogin = () => {
  const { setUser, setIsLoading } = useAuthContext();
  return useLoginShared(setUser, setIsLoading);
};

// ... wrap other hooks similarly
```

## Usage Example

### In React (Web)

```tsx
import { useLogin } from './hooks/useAuth';
import { useAuthContext } from './context/AuthContext';

export function LoginScreen() {
  const { mutate: login, isPending, error } = useLogin();
  const { user } = useAuthContext();

  const handleLogin = async () => {
    login({ username: 'user', password: 'pass' });
  };

  return (
    <div>
      {/* UI */}
    </div>
  );
}
```

### In React Native

```tsx
import { useLogin } from './hooks/useAuth';
import { useAuthContext } from './context/AuthContext';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';

export function LoginScreen() {
  const { mutate: login, isPending, error } = useLogin();
  const { user } = useAuthContext();

  const handleLogin = () => {
    login({ username: 'user', password: 'pass' });
  };

  return (
    <View>
      {/* UI */}
    </View>
  );
}
```

Notice: The **business logic is identical** between web and mobile! Only the UI components differ.

## Key Principles

1. **Shared Services**: All API and business logic is shared
2. **Shared Hooks**: React Query hooks are portable
3. **Shared Types**: TypeScript types work everywhere
4. **Different UI**: Use React components on web, React Native on mobile
5. **Different Storage**: Initialize storage based on platform
6. **Platform Detection**: Use platform-agnostic checks (`typeof window !== 'undefined'`)

## Testing Shared Code

Since the business logic is shared and doesn't depend on platform-specific APIs, you can test it once and use in both places:

```typescript
// tests/hooks/useAuth.test.ts
import { renderHook, act } from '@testing-library/react';
import { useLogin } from '../src/hooks/shared/useAuthShared';
import { authService } from '../src/services/authService';

describe('useLogin', () => {
  it('should login user', async () => {
    // Test that works for both React and React Native
  });
});
```

## Migration Checklist

- [ ] Copy `src/types/auth.ts`
- [ ] Copy `src/services/authService.ts`
- [ ] Copy and adapt `src/services/apiClient.ts`
- [ ] Copy and adapt `src/services/storage.ts`
- [ ] Copy `src/hooks/shared/useAuthShared.ts`
- [ ] Create mobile-specific AuthContext
- [ ] Set up AsyncStorage initialization
- [ ] Create mobile-specific hook wrappers
- [ ] Update navigation logic for logout
- [ ] Test authentication flow

## Troubleshooting

### Issue: "localStorage is not defined"
**Solution**: Ensure you're using the storage abstraction (`storage.getItem`, `storage.setItem`) instead of direct localStorage calls.

### Issue: "window is not defined"
**Solution**: Use platform checks: `if (typeof window !== 'undefined') { ... }`

### Issue: API calls failing on mobile
**Solution**: Ensure your API is accessible from mobile device. Check CORS headers and API base URL configuration.

### Issue: AsyncStorage not persisting data
**Solution**: Ensure AsyncStorage is properly initialized and await all storage operations.

## Additional Resources

- [React Query Documentation](https://tanstack.com/query/latest)
- [React Native AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- [React Navigation](https://reactnavigation.org/)
