# API Integration Summary

## ✅ What's Been Set Up

### 1. **API Configuration** (`src/config/api.ts`)
- Centralized API base URL and endpoints
- Token storage keys
- Request timeout settings
- Token lifetime constants

### 2. **Axios HTTP Client** (`src/services/apiClient.ts`)
- Automatic access token injection in request headers
- Automatic token refresh on 401 responses
- Queue management for concurrent requests during refresh
- Automatic redirect to login on failed refresh
- Proper error handling

### 3. **Authentication Service** (`src/services/authService.ts`)
- Type-safe API methods for all endpoints:
  - `register()` - Create account
  - `login()` - Sign in
  - `refreshToken()` - Get new access token
  - `getCurrentUser()` - Fetch user profile
  - `healthCheck()` - Check API health
- Token management utilities
- Authentication status checks

### 4. **React Query Setup** (`src/services/queryClient.ts`)
- Pre-configured QueryClient
- Optimized cache and stale time settings
- Retry configuration

### 5. **Auth Context** (`src/context/AuthContext.tsx`)
- Global authentication state
- User object management
- Loading state
- Logout functionality
- Type-safe context provider and hook

### 6. **Custom Hooks** (`src/hooks/useAuth.ts`)
- `useRegister()` - Register new user
- `useLogin()` - Login user
- `useLogout()` - Logout user
- `useCurrentUser()` - Fetch current user
- `useRefreshToken()` - Refresh token
- `useHealthCheck()` - Health check

### 7. **Page Components**
- `LoginPage.tsx` - Login with validation and error handling
- `RegisterPage.tsx` - Registration with confirmation
- `DashboardPage.tsx` - Protected dashboard showing user info

### 8. **Route Protection** (`src/components/ProtectedRoute.tsx`)
- Wrapper component for protected routes
- Automatic redirect to login if not authenticated
- Loading state during auth check

### 9. **App Setup** (`src/App.tsx`)
- React Router with all routes configured
- Provider setup (QueryClient, Auth Context)
- Protected route configuration

## 📋 How to Use

### Register/Login Flow
```typescript
import { useRegister, useLogin } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

function LoginForm() {
  const navigate = useNavigate();
  const { mutate: login, isPending, error } = useLogin();

  const handleSubmit = (username: string, password: string) => {
    login({ username, password }, {
      onSuccess: () => navigate('/dashboard'),
    });
  };

  return (
    <>
      {error && <p>{(error as any)?.response?.data?.detail}</p>}
      <button disabled={isPending}>
        {isPending ? 'Logging in...' : 'Login'}
      </button>
    </>
  );
}
```

### Make Protected API Calls
```typescript
import { apiClient } from '@/services/apiClient';

// Token is automatically attached to all requests
const response = await apiClient.get('/any-protected-endpoint');

// Token automatically refreshes on 401 response
```

### Access Auth State
```typescript
import { useAuthContext } from '@/context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuthContext();

  return (
    <>
      {isAuthenticated && <p>Hello {user?.username}</p>}
      <button onClick={logout}>Logout</button>
    </>
  );
}
```

### Fetch User Data
```typescript
import { useCurrentUser } from '@/hooks/useAuth';

function ProfileCard() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) return <p>Loading...</p>;
  return <div>{user?.username}</div>;
}
```

## 🔄 Token Refresh Flow (Automatic)

```
1. User makes API request with expired token
   ↓
2. Axios interceptor attaches access token
   ↓
3. API returns 401 Unauthorized
   ↓
4. Response interceptor detects 401
   ↓
5. Is refresh already in progress?
   ├─ YES: Queue this request until done
   └─ NO: Start refresh
        ├─ POST /api/accounts/token/refresh/ with refresh token
        ├─ Success: Store new token, retry original request
        └─ Failed: Clear tokens, redirect to /login
```

## 🛣️ Protected Routes

Routes are automatically protected in App.tsx:
- `/login` - Public
- `/register` - Public
- `/dashboard` - Protected (redirects to /login if not authenticated)

## 📁 File Structure Reference

```
src/
├── config/
│   └── api.ts                       # API configuration
├── services/
│   ├── apiClient.ts                # Axios with interceptors
│   ├── authService.ts              # Auth API calls
│   └── queryClient.ts              # React Query config
├── context/
│   └── AuthContext.tsx             # Global auth state
├── hooks/
│   └── useAuth.ts                  # Auth hooks
├── pages/
│   ├── LoginPage.tsx               # Login page
│   ├── RegisterPage.tsx            # Register page
│   └── DashboardPage.tsx           # Dashboard (protected)
├── components/
│   └── ProtectedRoute.tsx          # Route protection
├── App.tsx                         # Main app with routes
└── main.tsx                        # Entry point
```

## 🚀 Quick Start

1. **Install dependencies** (already done):
   ```bash
   npm install axios @tanstack/react-query react-router-dom
   ```

2. **Set environment variable** (already done):
   ```
   VITE_API_BASE_URL=http://localhost:8000/api
   ```

3. **Start dev server**:
   ```bash
   npm run dev
   ```

4. **Test flow**:
   - Go to http://localhost:5173/register
   - Create account
   - Login page redirects to dashboard
   - See user profile on dashboard
   - Click logout to go back to login

## 📝 API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/accounts/register/` | POST | Create account |
| `/api/accounts/login/` | POST | Sign in |
| `/api/accounts/token/refresh/` | POST | Refresh token |
| `/api/accounts/me/` | GET | Get current user |
| `/api/accounts/health/` | GET | Health check |

## 🔐 Security Features

✅ **Implemented:**
- Automatic token refresh on expiry
- Request interceptor for token injection
- Protected routes with auth check
- Token stored in localStorage
- Automatic logout on refresh failure
- Queue management for concurrent requests

🔒 **Best Practices:**
- Access token (5 min lifetime) in localStorage
- Refresh token stored securely
- No hardcoded credentials
- Proper error handling
- Type-safe API calls

## 💡 Next Steps (Optional Enhancements)

1. **Use httpOnly cookies for refresh token** (more secure)
2. **Add password reset flow**
3. **Implement 2FA authentication**
4. **Add user profile editing**
5. **Add session timeout warning**
6. **Implement refresh token rotation**
7. **Add comprehensive error logging**
8. **Add request rate limiting**
9. **Add request caching strategy**
10. **Add API response interceptor logging**

## ❓ Common Tasks

### Check if user is authenticated
```typescript
const isAuth = localStorage.getItem('access_token') !== null;
// OR
const { isAuthenticated } = useAuthContext();
```

### Manually trigger logout
```typescript
const { logout } = useLogout();
logout();
```

### Handle specific API errors
```typescript
const { error } = useLogin();
if ((error as any)?.response?.status === 401) {
  // Invalid credentials
}
```

### Add new protected endpoint
```typescript
// 1. Add to src/config/api.ts
ENDPOINTS: {
  POSTS: '/posts/',
}

// 2. Add to src/services/authService.ts
getPosts: async () => {
  const response = await apiClient.get(API_CONFIG.ENDPOINTS.POSTS);
  return response.data;
}

// 3. Use in component
import { apiClient } from '@/services/apiClient';
const posts = await apiClient.get('/posts/');
```

## 📚 Documentation

- Full setup guide: See `AUTHENTICATION_SETUP.md`
- API documentation: See the provided API specification
- React Router: https://reactrouter.com/
- React Query: https://tanstack.com/query/
- Axios: https://axios-http.com/

## ✨ Key Features

- ✅ Zero configuration (ready to use)
- ✅ Type-safe with TypeScript
- ✅ Automatic token management
- ✅ Protected routes
- ✅ Clean separation of concerns
- ✅ React Query integration
- ✅ Proper error handling
- ✅ Loading states
- ✅ Responsive UI with Tailwind CSS
- ✅ Production-ready architecture
