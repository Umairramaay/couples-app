# Frontend Authentication API Integration - Setup Guide

## Overview

This frontend setup provides a complete, production-ready authentication system with:

- ✅ JWT token management with automatic refresh
- ✅ React Query for server state management
- ✅ Protected routes with authentication checks
- ✅ Centralized API configuration
- ✅ Interceptor-based token refresh logic
- ✅ Context-based auth state management
- ✅ Type-safe API service layer
- ✅ Separation of concerns (Utils, Services, Hooks, Pages)

## Project Structure

```
src/
├── config/
│   └── api.ts                    # API endpoints and configuration
├── services/
│   ├── apiClient.ts             # Axios instance with interceptors
│   ├── authService.ts           # Authentication API calls
│   └── queryClient.ts           # React Query configuration
├── context/
│   └── AuthContext.tsx          # Global auth state management
├── hooks/
│   └── useAuth.ts               # Custom authentication hooks
├── pages/
│   ├── LoginPage.tsx            # Login form
│   ├── RegisterPage.tsx         # Registration form
│   └── DashboardPage.tsx        # Protected dashboard page
├── components/
│   └── ProtectedRoute.tsx       # Route protection wrapper
├── App.tsx                      # Main app with routing
└── main.tsx                     # Entry point
```

## Setup Instructions

### 1. Environment Configuration

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Update the `.env` file with your API base URL:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### 2. Dependencies

All required dependencies are already installed:

- `axios` - HTTP client
- `@tanstack/react-query` - Server state management
- `react-router-dom` - Routing

### 3. Start Development Server

```bash
npm run dev
```

The app will start on `http://localhost:5173` (or another port if 5173 is taken).

## Architecture & Design Patterns

### 1. API Configuration (`src/config/api.ts`)

Centralized configuration for:
- Base URL management
- API endpoints
- Request timeouts
- Token storage keys
- Token lifetimes

**Usage:**
```typescript
import { API_CONFIG } from '@/config/api';

const endpoint = API_CONFIG.ENDPOINTS.AUTH.LOGIN; // '/accounts/login/'
```

### 2. API Client (`src/services/apiClient.ts`)

Axios instance with built-in:
- **Request Interceptor**: Automatically attaches access token to all requests
- **Response Interceptor**: Handles 401 errors and token refresh

**Features:**
- Automatic token attachment to headers
- 401 response handling with automatic token refresh
- Token refresh queue to prevent multiple simultaneous refresh requests
- Automatic logout and redirect on failed refresh

**Usage:**
```typescript
import { apiClient } from '@/services/apiClient';

const response = await apiClient.get('/protected-endpoint');
```

### 3. Auth Service (`src/services/authService.ts`)

Type-safe API service for authentication operations:

**Available Methods:**
- `register(username, email, password)` - Create new account
- `login(username, password)` - Sign in user
- `refreshToken(refreshToken)` - Get new access token
- `getCurrentUser()` - Fetch authenticated user's profile
- `healthCheck()` - Check API health
- `setTokens(accessToken, refreshToken)` - Store tokens
- `getAccessToken()` - Retrieve access token
- `getRefreshToken()` - Retrieve refresh token
- `clearTokens()` - Clear stored tokens
- `isAuthenticated()` - Check if user is authenticated

**Usage:**
```typescript
import { authService } from '@/services/authService';

// Register
const response = await authService.register('john_doe', 'john@example.com', 'password');
authService.setTokens(response.access, response.refresh);

// Login
const loginResponse = await authService.login('john_doe', 'password');
authService.setTokens(loginResponse.access, loginResponse.refresh);

// Get current user
const user = await authService.getCurrentUser();

// Logout
authService.clearTokens();
```

### 4. React Query Configuration (`src/services/queryClient.ts`)

Pre-configured QueryClient with:
- 5-minute stale time for queries
- 10-minute garbage collection time
- 1 automatic retry on failure
- Disabled refetch on window focus

### 5. Auth Context (`src/context/AuthContext.tsx`)

Global state management for:
- Current authenticated user
- Authentication status
- Loading state
- Logout functionality

**Usage:**
```typescript
import { useAuthContext } from '@/context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuthContext();
  
  return (
    <div>
      {isAuthenticated && <p>Hello {user?.username}</p>}
    </div>
  );
}
```

### 6. Custom Hooks (`src/hooks/useAuth.ts`)

React Query + Context-based hooks for auth operations:

**Available Hooks:**
- `useRegister()` - Register new user (mutation)
- `useLogin()` - Login user (mutation)
- `useLogout()` - Logout user (function)
- `useCurrentUser()` - Fetch current user (query)
- `useRefreshToken()` - Refresh access token (mutation)
- `useHealthCheck()` - Check API health (query)

**Usage:**
```typescript
import { useLogin, useLogout } from '@/hooks/useAuth';

function LoginForm() {
  const { mutate: login, isPending, error } = useLogin();
  const { logout } = useLogout();

  const handleLogin = (username: string, password: string) => {
    login({ username, password }, {
      onSuccess: () => navigate('/dashboard'),
      onError: (error) => console.error('Login failed', error),
    });
  };

  return (
    <>
      <button onClick={() => handleLogin('john', 'pass')}>
        {isPending ? 'Logging in...' : 'Login'}
      </button>
      <button onClick={logout}>Logout</button>
    </>
  );
}
```

### 7. Protected Routes (`src/components/ProtectedRoute.tsx`)

Route wrapper that:
- Checks authentication status
- Redirects to login if not authenticated
- Shows loading state while checking auth

**Usage:**
```typescript
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  }
/>
```

### 8. Page Components

#### LoginPage (`src/pages/LoginPage.tsx`)
- Login form with username/email and password
- Form validation
- Error handling and display
- Loading state
- Link to registration page

#### RegisterPage (`src/pages/RegisterPage.tsx`)
- Registration form with username, email, and password
- Password confirmation field
- Client-side validation
- Server-side error handling
- Link to login page

#### DashboardPage (`src/pages/DashboardPage.tsx`)
- Protected dashboard showing user profile
- Displays username, email, user ID, and join date
- Authentication status indicator
- Quick action buttons (for future implementation)
- Logout functionality

## Authentication Flow

### 1. Registration Flow

```
User fills signup form
    ↓
POST /api/accounts/register/
    ↓
Save tokens to localStorage
Set user in context
    ↓
Redirect to /dashboard
```

### 2. Login Flow

```
User fills signin form
    ↓
POST /api/accounts/login/
    ↓
POST /api/accounts/me/ (fetch user info)
    ↓
Save tokens to localStorage
Set user in context
    ↓
Redirect to /dashboard
```

### 3. Protected Request Flow

```
User makes API call
    ↓
Request Interceptor adds:
  Authorization: Bearer <access_token>
    ↓
Send request
    ↓
Response is 401?
    ├─ Yes → POST /api/accounts/token/refresh/
    │    ├─ Success → Retry original request with new token
    │    └─ Failed → Clear tokens, redirect to /login
    └─ No → Return response
```

### 4. Token Refresh Flow

```
Access token expires
    ↓
API returns 401 Unauthorized
    ↓
Check if refresh already in progress
    ├─ Yes → Queue request until refresh complete
    └─ No → Start refresh
         ├─ POST /api/accounts/token/refresh/ with refresh_token
         ├─ Success → Store new access token
         ├─ Process queued requests with new token
         └─ Failed → Logout and redirect to /login
```

## Handling API Errors

### In Components

```typescript
function MyComponent() {
  const { mutate: login, error } = useLogin();

  return (
    <>
      {error && (
        <div className="error">
          {/* API returns error as: 
              { detail: "No active account found with the given credentials" }
              OR
              { username: ["A user with that username already exists."] }
          */}
          {(error as any)?.response?.data?.detail || 
           (error as any)?.response?.data?.username?.[0] ||
           'An error occurred'}
        </div>
      )}
    </>
  );
}
```

### Common Error Responses

**Registration Errors:**
- 400: `{ "username": ["A user with that username already exists."] }`
- 400: `{ "email": ["user with this email address already exists."] }`
- 400: `{ "password": ["Ensure this field has at least 8 characters."] }`

**Login Errors:**
- 401: `{ "detail": "No active account found with the given credentials" }`

**Protected Endpoint Errors:**
- 401: `{ "detail": "Authentication credentials were not provided." }`

## Token Management

### Access Token
- **Format**: JWT
- **Lifetime**: 5 minutes
- **Storage**: localStorage
- **Usage**: Include in `Authorization: Bearer <token>` header

### Refresh Token
- **Format**: JWT
- **Lifetime**: 24 hours
- **Storage**: localStorage
- **Usage**: Used to get new access token when it expires

### Automatic Refresh Logic

The API client automatically:
1. Detects when access token expires (401 response)
2. Uses refresh token to get new access token
3. Retries the original request with new token
4. Handles multiple simultaneous requests during refresh
5. Logs out user if refresh fails

## Development Tips

### 1. Check Authentication Status

```typescript
import { useAuthContext } from '@/context/AuthContext';

const { isAuthenticated, user } = useAuthContext();
```

### 2. Perform Auth Actions

```typescript
import { useLogin, useLogout } from '@/hooks/useAuth';

const { mutate: login, isPending } = useLogin();
const { logout } = useLogout();
```

### 3. Make Protected API Calls

```typescript
import { apiClient } from '@/services/apiClient';

// Token is automatically attached
const response = await apiClient.get('/protected-endpoint');
```

### 4. Use React Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';

const { data, isLoading } = useQuery({
  queryKey: ['posts'],
  queryFn: () => apiClient.get('/posts'),
});
```

### 5. Testing API Calls

Use the cURL examples from the API documentation:

```bash
# Register
curl -X POST http://localhost:8000/api/accounts/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "securePassword123"
  }'

# Login
curl -X POST http://localhost:8000/api/accounts/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "securePassword123"
  }'

# Get current user (replace TOKEN with actual access token)
curl -X GET http://localhost:8000/api/accounts/me/ \
  -H "Authorization: Bearer TOKEN"
```

## Best Practices

### ✅ Do's

- ✅ Use custom hooks for auth operations (`useLogin`, `useRegister`, etc.)
- ✅ Keep components lean - let hooks handle state management
- ✅ Use React Query for server data fetching
- ✅ Use Context for global auth state
- ✅ Protect sensitive routes with `ProtectedRoute`
- ✅ Handle errors gracefully in UI
- ✅ Show loading states during async operations
- ✅ Use environment variables for configuration

### ❌ Don'ts

- ❌ Make direct API calls in components (use services/hooks)
- ❌ Store sensitive data in localStorage (use httpOnly cookies for production)
- ❌ Expose refresh token to frontend code (should be httpOnly)
- ❌ Call API multiple times for same data (use React Query)
- ❌ Mix API logic with UI logic (separate concerns)

## Production Checklist

Before deploying to production:

- [ ] Update `VITE_API_BASE_URL` environment variable to production API
- [ ] Consider using httpOnly cookies for refresh token (more secure)
- [ ] Implement proper error logging/monitoring
- [ ] Add CSRF protection if needed
- [ ] Configure CORS properly on backend
- [ ] Use HTTPS for all API calls
- [ ] Implement rate limiting on login/register endpoints
- [ ] Add 2FA for additional security
- [ ] Set up proper session timeout
- [ ] Test token refresh flow thoroughly

## Troubleshooting

### 1. Tokens not being saved
- Check browser's localStorage is enabled
- Verify `TOKEN_KEY` constants match what's being saved

### 2. 401 errors on protected routes
- Check access token exists: `localStorage.getItem('access_token')`
- Check token is valid: Use jwt.io to decode
- Check Authorization header is being sent: Open Network tab in DevTools

### 3. Infinite redirect loop
- Check `ProtectedRoute` component logic
- Ensure login and register pages are not protected
- Verify user is actually logged in

### 4. CORS errors
- Check API allows requests from your frontend domain
- Ensure API responds with correct CORS headers

### 5. Token refresh not working
- Check refresh token exists: `localStorage.getItem('refresh_token')`
- Verify refresh token is not expired
- Check `/api/accounts/token/refresh/` endpoint is working

## Additional Resources

- [React Router Documentation](https://reactrouter.com/)
- [React Query Documentation](https://tanstack.com/query/)
- [Axios Documentation](https://axios-http.com/)
- [JWT Authentication Best Practices](https://tools.ietf.org/html/rfc8725)

## Support

For issues or questions, refer to:
1. Check the Architecture & Design Patterns section above
2. Review the code comments in each file
3. Check the API documentation provided
