# React Native Implementation Examples

This document provides concrete code examples for implementing the shared authentication logic in React Native.

## Example 1: Mobile Storage Setup

```typescript
// src/services/storageInit.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileStorage, type IStorage } from './storage';

/**
 * Initialize and export mobile storage instance
 * This replaces the default WebStorage export in storage.ts
 */
export const storage: IStorage = new MobileStorage(AsyncStorage);
```

Then update imports in other files:
```typescript
// In apiClient.ts
import { storage } from './storageInit'; // Use this instead of './storage'
```

## Example 2: Mobile AuthContext

```typescript
// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { authService } from '../services/authService';
import type { User, AuthContextType } from '../types/auth';

type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<NavigationProp>();

  const logout = useCallback(async () => {
    setUser(null);
    await authService.clearTokens();
    // Navigate to login screen
    navigation.replace('Login');
  }, [navigation]);

  const value: AuthContextType = {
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

## Example 3: Mobile Hook Wrappers

```typescript
// src/hooks/useAuth.ts
import { useAuthContext } from '../context/AuthContext';
import {
  useLogin as useLoginShared,
  useRegister as useRegisterShared,
  useLogout as useLogoutShared,
  useCurrentUser as useCurrentUserShared,
  useRefreshToken as useRefreshTokenShared,
  useIsAuthenticated as useIsAuthenticatedShared,
} from './shared/useAuthShared';

/**
 * Mobile-specific hook wrapper for useLogin
 * Automatically connects to AuthContext
 */
export const useLogin = () => {
  const { setUser, setIsLoading } = useAuthContext();
  return useLoginShared(setUser, setIsLoading);
};

/**
 * Mobile-specific hook wrapper for useRegister
 */
export const useRegister = () => {
  const { setUser, setIsLoading } = useAuthContext();
  return useRegisterShared(setUser, setIsLoading);
};

/**
 * Mobile-specific hook wrapper for useLogout
 */
export const useLogout = () => {
  const { setUser } = useAuthContext();
  return useLogoutShared(setUser);
};

// Re-export other hooks as-is
export { 
  useCurrentUserShared as useCurrentUser,
  useRefreshTokenShared as useRefreshToken,
  useIsAuthenticatedShared as useIsAuthenticated,
};
```

## Example 4: Login Screen Implementation

```typescript
// screens/LoginScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useLogin } from '../hooks/useAuth';
import type { LoginCredentials } from '../types/auth';

type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function LoginScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { mutate: login, isPending, error } = useLogin();

  const [formData, setFormData] = useState<LoginCredentials>({
    username: '',
    password: '',
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleLogin = () => {
    setValidationError(null);

    // Validation
    if (!formData.username || !formData.password) {
      setValidationError('Username and password are required');
      return;
    }

    login(formData, {
      onSuccess: () => {
        navigation.replace('Dashboard');
      },
      onError: (err: any) => {
        const errorMsg =
          err?.response?.data?.detail ||
          err?.message ||
          'Login failed. Please try again.';
        Alert.alert('Login Error', errorMsg);
      },
    });
  };

  const handleRegisterPress = () => {
    navigation.navigate('Register');
  };

  const errorMessage = validationError || (error as any)?.message;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Sign In</Text>

        {errorMessage && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor="#999"
            value={formData.username}
            onChangeText={(text) =>
              setFormData((prev) => ({ ...prev, username: text }))
            }
            editable={!isPending}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#999"
            secureTextEntry
            value={formData.password}
            onChangeText={(text) =>
              setFormData((prev) => ({ ...prev, password: text }))
            }
            editable={!isPending}
          />

          <TouchableOpacity
            style={[styles.button, isPending && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign In</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.registerLink}>
          <Text style={styles.registerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={handleRegisterPress}>
            <Text style={styles.registerLinkText}>Sign up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  form: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  errorBox: {
    backgroundColor: '#fee',
    borderLeftWidth: 4,
    borderLeftColor: '#f44',
    padding: 12,
    marginBottom: 16,
    borderRadius: 4,
  },
  errorText: {
    color: '#c33',
    fontSize: 14,
  },
  registerLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    color: '#666',
  },
  registerLinkText: {
    color: '#007AFF',
    fontWeight: '600',
  },
});
```

## Example 5: App Navigation Setup

```typescript
// navigation/RootNavigator.tsx
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { authService } from '../services/authService';
import { useAuthContext } from '../context/AuthContext';
import { useCurrentUser } from '../hooks/useAuth';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { DashboardScreen } from '../screens/DashboardScreen';

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  const { user, setUser, isLoading } = useAuthContext();
  const [initializing, setInitializing] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await authService.isAuthenticated();
        if (isAuth) {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
      } finally {
        setInitializing(false);
      }
    };

    checkAuth();
  }, [setUser]);

  if (initializing || isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {user ? (
          // Authenticated Stack
          <Stack.Group>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
          </Stack.Group>
        ) : (
          // Auth Stack
          <Stack.Group
            screenOptions={{
              animationEnabled: false,
            }}
          >
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

## Example 6: Dashboard Screen

```typescript
// screens/DashboardScreen.tsx
import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useAuthContext } from '../context/AuthContext';
import { useLogout } from '../hooks/useAuth';

export function DashboardScreen() {
  const { user } = useAuthContext();
  const { mutate: logout, isPending } = useLogout();

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        // Navigation happens automatically via AuthContext
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.greeting}>
          Welcome, {user?.username || 'User'}!
        </Text>

        <View style={styles.userInfo}>
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{user?.email}</Text>
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.label}>Joined:</Text>
          <Text style={styles.value}>
            {user?.date_joined && new Date(user.date_joined).toLocaleDateString()}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.logoutButton, isPending && styles.buttonDisabled]}
          onPress={handleLogout}
          disabled={isPending}
        >
          <Text style={styles.logoutButtonText}>
            {isPending ? 'Logging out...' : 'Logout'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  userInfo: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  label: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: '#ff4444',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

## Example 7: Main App Component

```typescript
// App.tsx
import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './src/services/queryClient';
import { AuthProvider } from './src/context/AuthContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </QueryClientProvider>
  );
}
```

## Integration Points

The key integration points between shared and mobile-specific code:

1. **Services** (Shared): `authService`, `apiClient` - No changes needed
2. **Types** (Shared): All TypeScript interfaces - No changes needed
3. **Hooks** (Shared + Wrapped): The `useAuthShared.ts` hooks are wrapped in mobile-specific versions
4. **Context** (Mobile-specific): Custom `AuthContext.tsx` with navigation integration
5. **Storage** (Shared Interface, Mobile Init): Uses abstraction pattern with AsyncStorage initialization
6. **Screens** (Mobile-specific): React Native UI components

This architecture ensures:
- ✅ Zero duplicated business logic
- ✅ Platform-specific UI as needed
- ✅ Testable, maintainable code
- ✅ Easy to update authentication logic once and deploy to both platforms
