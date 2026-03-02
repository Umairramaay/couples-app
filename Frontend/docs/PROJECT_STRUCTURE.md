# Project Structure Overview

## Complete Directory Layout

```
Frontend/
│
├── src/
│   ├── config/
│   │   └── api.ts
│   │       └── Centralized API configuration
│   │           - BASE_URL configuration
│   │           - All endpoints defined
│   │           - Token keys
│   │           - Token lifetimes
│   │
│   ├── services/
│   │   ├── apiClient.ts
│   │   │   └── Axios instance with interceptors
│   │   │       - Request interceptor: adds token
│   │   │       - Response interceptor: handles 401, refreshes token
│   │   │       - Queue management for concurrent requests
│   │   │
│   │   ├── authService.ts
│   │   │   └── Authentication API methods
│   │   │       - register()
│   │   │       - login()
│   │   │       - refreshToken()
│   │   │       - getCurrentUser()
│   │   │       - healthCheck()
│   │   │       - Token management helpers
│   │   │
│   │   └── queryClient.ts
│   │       └── React Query configuration
│   │           - Cache settings
│   │           - Stale time
│   │           - Retry strategy
│   │
│   ├── context/
│   │   └── AuthContext.tsx
│   │       └── Global authentication state
│   │           - Current user
│   │           - Is authenticated flag
│   │           - Loading state
│   │           - Logout function
│   │           - Custom hook: useAuthContext()
│   │
│   ├── hooks/
│   │   └── useAuth.ts
│   │       └── Custom authentication hooks
│   │           - useRegister() - Create account mutation
│   │           - useLogin() - Login mutation
│   │           - useLogout() - Logout function
│   │           - useCurrentUser() - Fetch user query
│   │           - useRefreshToken() - Refresh token mutation
│   │           - useHealthCheck() - Health check query
│   │
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   │   └── Login page component
│   │   │       - Username/email input
│   │   │       - Password input
│   │   │       - Form validation
│   │   │       - Error display
│   │   │       - Link to register
│   │   │       - Integrated with useLogin hook
│   │   │
│   │   ├── RegisterPage.tsx
│   │   │   └── Registration page component
│   │   │       - Username input
│   │   │       - Email input
│   │   │       - Password input
│   │   │       - Confirm password input
│   │   │       - Form validation
│   │   │       - Error display
│   │   │       - Link to login
│   │   │       - Integrated with useRegister hook
│   │   │
│   │   └── DashboardPage.tsx
│   │       └── User dashboard (protected)
│   │           - User profile display
│   │           - User info cards
│   │           - Auth status indicator
│   │           - Quick actions
│   │           - Logout button
│   │           - Fetches user with useCurrentUser
│   │
│   ├── components/
│   │   └── ProtectedRoute.tsx
│   │       └── Route protection wrapper
│   │           - Checks authentication
│   │           - Shows loading state
│   │           - Redirects to /login if not authenticated
│   │
│   ├── App.tsx
│   │   └── Main app component
│   │       - React Router setup
│   │       - Route definitions
│   │       - Provider configuration (QueryClient, AuthProvider)
│   │       - Public routes: /login, /register
│   │       - Protected routes: /dashboard
│   │       - Root redirect to /dashboard
│   │
│   ├── main.tsx
│   │   └── Entry point
│   │
│   ├── App.css
│   ├── index.css
│   └── assets/
│
├── public/
│
├── .env
│   └── Environment variables
│       VITE_API_BASE_URL=http://localhost:8000/api
│
├── .env.example
│   └── Template for .env file
│
├── SETUP_COMPLETE.md
│   └── Complete setup summary
│
├── AUTHENTICATION_SETUP.md
│   └── Detailed setup and architecture guide
│
├── API_INTEGRATION.md
│   └── Integration guide with examples
│
├── QUICK_REFERENCE.md
│   └── Quick code patterns and lookup
│
├── package.json
│   └── Dependencies:
│       - react ^19.2.0
│       - react-dom ^19.2.0
│       - axios (newly added)
│       - @tanstack/react-query (newly added)
│       - react-router-dom (newly added)
│
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── eslint.config.js
├── postcss.config.js
├── tailwind.config.js
├── index.html
└── README.md
```

## Layer Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      UI LAYER (Pages)                            │
│  LoginPage.tsx │ RegisterPage.tsx │ DashboardPage.tsx            │
└────────────────────────────┬────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                   HOOKS LAYER (Custom Hooks)                     │
│  useAuth.ts (useLogin, useRegister, useCurrentUser, etc.)       │
└────────────────────────────┬────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼─────┐  ┌──────────▼──────────┐  ┌─────▼──────────┐
│   Context   │  │  React Query        │  │  Service       │
│  AuthContext│  │  queryClient.ts     │  │  Layer         │
└─────────────┘  └────────────────────┘  └─────┬──────────┘
                                               │
                            ┌──────────────────▼──────────────────┐
                            │      API SERVICE LAYER              │
                            │  authService.ts (Type-safe methods) │
                            │  - register()                       │
                            │  - login()                          │
                            │  - getCurrentUser()                 │
                            │  - etc.                             │
                            └──────────────────┬──────────────────┘
                                               │
                            ┌──────────────────▼──────────────────┐
                            │    HTTP CLIENT LAYER                │
                            │  apiClient.ts (Axios instance)      │
                            │  - Request interceptor              │
                            │  - Response interceptor             │
                            │  - Token refresh logic              │
                            │  - Queue management                 │
                            └──────────────────┬──────────────────┘
                                               │
                            ┌──────────────────▼──────────────────┐
                            │   CONFIGURATION LAYER               │
                            │  api.ts (Centralized config)        │
                            │  - API_BASE_URL                     │
                            │  - ENDPOINTS                        │
                            │  - TOKEN_KEY                        │
                            │  - TOKEN_LIFETIME                   │
                            └─────────────────────────────────────┘
```

## Data Flow

### Registration Flow
```
RegisterPage.tsx
    │ (calls useRegister hook)
    ▼
useAuth.ts (useRegister)
    │ (calls authService.register)
    ▼
authService.ts
    │ (calls apiClient.post)
    ▼
apiClient.ts
    │ (axios instance)
    ▼
Backend API
    │ (creates account, returns tokens)
    ▼
apiClient.ts
    │ (response interceptor - success)
    ▼
authService.ts
    │ (calls setTokens, returns response)
    ▼
useAuth.ts
    │ (saves user to context, navigates)
    ▼
DashboardPage.tsx
```

### Protected Request Flow
```
Component
    │ (calls apiClient.get)
    ▼
apiClient.ts
    ├─ Request Interceptor
    │  └─ Add Authorization: Bearer <token>
    ▼
Backend API
    │ (processes request)
    ├─ Success
    │  └─ Return response
    │
    └─ Failure (401)
       └─ Return 401
           ▼
       Response Interceptor
           ├─ Is refresh already happening?
           ├─ NO:
           │  ├─ POST to /token/refresh/
           │  ├─ Get new token
           │  ├─ Retry original request
           │  └─ Return response
           │
           └─ YES:
              └─ Queue request until refresh done
```

## Component Responsibility

| Component | Responsibility |
|-----------|-----------------|
| **Pages** | UI rendering, form input, user interaction |
| **Hooks** | State management, side effects, data fetching |
| **Services** | API communication, data transformation |
| **Context** | Global state management |
| **Config** | Constants, environment variables |

## Data Types

### User Type
```typescript
interface User {
  id: number;
  username: string;
  email: string;
  date_joined: string;
}
```

### API Response Types
```typescript
interface RegisterResponse {
  user: User;
  access: string;
  refresh: string;
}

interface LoginResponse {
  access: string;
  refresh: string;
}
```

## Token Flow

```
1. Registration/Login
   └─ Backend returns: { access: "...", refresh: "..." }
       └─ Frontend calls: authService.setTokens(access, refresh)
           └─ Saves to localStorage

2. Protected Request
   └─ Client calls: apiClient.get('/endpoint')
       └─ Request Interceptor: adds Authorization header
           └─ Axios sends request with token

3. Token Expiry
   └─ Backend returns: 401 Unauthorized
       └─ Response Interceptor detects 401
           └─ Calls authService.refreshToken(refresh)
               └─ Backend returns new access token
                   └─ Updates localStorage
                       └─ Retries original request

4. Logout
   └─ Frontend calls: authService.clearTokens()
       └─ Removes tokens from localStorage
           └─ Clears user from context
               └─ Redirects to /login
```

## Import Examples

```typescript
// Import from config
import { API_CONFIG, TOKEN_KEY } from '@/config/api';

// Import from services
import { authService } from '@/services/authService';
import { apiClient } from '@/services/apiClient';

// Import hooks
import { useLogin, useRegister, useCurrentUser } from '@/hooks/useAuth';

// Import context
import { useAuthContext } from '@/context/AuthContext';

// Import components
import { ProtectedRoute } from '@/components/ProtectedRoute';

// Import pages
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
```

## File Purpose Summary

| File | Purpose | Key Exports |
|------|---------|-------------|
| `api.ts` | Configuration | `API_CONFIG`, `TOKEN_KEY`, `TOKEN_LIFETIME` |
| `apiClient.ts` | HTTP Client | `apiClient` (default) |
| `authService.ts` | Auth API | `authService`, types |
| `queryClient.ts` | Query Config | `queryClient` |
| `AuthContext.tsx` | Global State | `AuthProvider`, `useAuthContext` |
| `useAuth.ts` | Auth Hooks | `useLogin`, `useRegister`, etc. |
| `LoginPage.tsx` | Login UI | `default` (component) |
| `RegisterPage.tsx` | Register UI | `default` (component) |
| `DashboardPage.tsx` | Dashboard UI | `default` (component) |
| `ProtectedRoute.tsx` | Route Guard | `ProtectedRoute` (component) |
| `App.tsx` | Main App | `default` (App component) |

This structure ensures:
✅ Clean separation of concerns
✅ Easy to locate code
✅ Easy to test
✅ Easy to scale
✅ Reusable components
✅ Type-safe throughout
