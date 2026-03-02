# Quick Start: React Native Integration

This is a **TL;DR** version. See other documentation files for detailed explanations.

## What's Been Done

Your codebase is now ready for React Native. Business logic is separated from UI:

- ✅ Storage abstraction layer created
- ✅ Types centralized
- ✅ Services made platform-agnostic
- ✅ Shared hooks created
- ✅ Documentation written

## Copy These Files to React Native Project

```
React Web → React Native

src/types/auth.ts → src/types/auth.ts
src/services/authService.ts → src/services/authService.ts
src/services/apiClient.ts → src/services/apiClient.ts
src/services/storage.ts → src/services/storage.ts
src/hooks/shared/useAuthShared.ts → src/hooks/useAuth.ts
src/config/api.ts → src/config/api.ts
src/services/queryClient.ts → src/services/queryClient.ts
```

## 3-Minute Setup for React Native

### 1. Install Dependencies
```bash
npm install @tanstack/react-query axios @react-native-async-storage/async-storage
```

### 2. Initialize Mobile Storage
Create `src/services/storageInit.ts`:
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileStorage } from './storage';

export const storage = new MobileStorage(AsyncStorage);
```

### 3. Create Mobile AuthContext
Create `src/context/AuthContext.tsx`:
```typescript
import React, { createContext, useContext, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { authService } from '../services/authService';
import type { User, AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation() as any;

  const logout = async () => {
    setUser(null);
    await authService.clearTokens();
    navigation.replace('Login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        setUser,
        setIsLoading,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be used within AuthProvider');
  return context;
}
```

### 4. Create Mobile Hook Wrappers
Create `src/hooks/useAuth.ts`:
```typescript
import { useAuthContext } from '../context/AuthContext';
import * as shared from './shared/useAuthShared';

export const useLogin = () => {
  const { setUser, setIsLoading } = useAuthContext();
  return shared.useLogin(setUser, setIsLoading);
};

export const useRegister = () => {
  const { setUser, setIsLoading } = useAuthContext();
  return shared.useRegister(setUser, setIsLoading);
};

export const useLogout = () => {
  const { setUser } = useAuthContext();
  return shared.useLogout(setUser);
};

export const useCurrentUser = shared.useCurrentUser;
export const useRefreshToken = shared.useRefreshToken;
export const useIsAuthenticated = shared.useIsAuthenticated;
```

### 5. Use in Screens
```typescript
import { useLogin } from '../hooks/useAuth';
import { useAuthContext } from '../context/AuthContext';

export function LoginScreen() {
  const { mutate: login, isPending, error } = useLogin();
  const { user } = useAuthContext();
  
  // Your React Native UI here
  // Same login logic as web!
}
```

## That's It! 🎉

You now have:
- ✅ Same authentication logic on web and mobile
- ✅ Platform-specific UI (React vs React Native)
- ✅ Shared types and business logic
- ✅ 1 place to update authentication code

## Files to Read Next

1. **REACT_NATIVE_EXAMPLES.md** - Full code examples
2. **REACT_NATIVE_SETUP.md** - Detailed setup guide
3. **SHARED_CODE_REFERENCE.md** - What to copy and what to create

## Common Issues & Fixes

**Issue**: `localStorage is not defined`  
**Fix**: You copied apiClient.ts correctly. It checks `typeof window !== 'undefined'`

**Issue**: AsyncStorage not persisting  
**Fix**: Await all storage operations. Use `await storage.setItem(key, value)`

**Issue**: API calls failing  
**Fix**: Ensure API base URL in `src/config/api.ts` is accessible from mobile

**Issue**: Navigation not working  
**Fix**: Pass navigation from React Navigation to logout function

## Key Points

| Web | Mobile | Shared |
|-----|--------|--------|
| Components (React) | Components (React Native) | ❌ |
| Context/Hooks with web nav | Context/Hooks with mobile nav | Shared hooks core logic |
| localStorage | AsyncStorage | ✅ Storage abstraction |
| window-based API | No window | ✅ Platform checks |
| React Router | React Navigation | ❌ |

## Minimal Copy-Paste Example

Complete working example that you can copy directly:

**Web login screen**:
```tsx
const { mutate: login, isPending } = useLogin();
login({ username: 'x', password: 'y' });
```

**Mobile login screen** (EXACTLY the same!):
```tsx
const { mutate: login, isPending } = useLogin();
login({ username: 'x', password: 'y' });
```

Both use identical business logic. The ~80% of your code is shared.

## Need Help?

See the detailed guides:
1. `REACT_NATIVE_SETUP.md` - Complete instructions
2. `REACT_NATIVE_EXAMPLES.md` - Full working code
3. `SHARED_CODE_REFERENCE.md` - File-by-file reference
