# Quick Reference Guide

## Essential Imports

```typescript
// Authentication
import { useLogin, useRegister, useLogout, useCurrentUser } from '@/hooks/useAuth';
import { useAuthContext } from '@/context/AuthContext';
import { authService } from '@/services/authService';

// API Client
import { apiClient } from '@/services/apiClient';

// Routing
import { useNavigate } from 'react-router-dom';

// React Query
import { useQuery, useMutation } from '@tanstack/react-query';
```

## Common Code Patterns

### Login Component
```typescript
import { useLogin } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export function LoginForm() {
  const navigate = useNavigate();
  const { mutate: login, isPending, error } = useLogin();

  const handleSubmit = (username: string, password: string) => {
    login({ username, password }, {
      onSuccess: () => navigate('/dashboard'),
    });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit('user', 'pass'); }}>
      {error && <p>{(error as any)?.response?.data?.detail}</p>}
      <input type="text" placeholder="Username" />
      <input type="password" placeholder="Password" />
      <button disabled={isPending}>{isPending ? 'Loading...' : 'Login'}</button>
    </form>
  );
}
```

### Register Component
```typescript
import { useRegister } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export function RegisterForm() {
  const navigate = useNavigate();
  const { mutate: register, isPending } = useRegister();

  const handleSubmit = (username: string, email: string, password: string) => {
    register({ username, email, password }, {
      onSuccess: () => navigate('/dashboard'),
    });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit('user', 'email', 'pass'); }}>
      <input type="text" placeholder="Username" />
      <input type="email" placeholder="Email" />
      <input type="password" placeholder="Password" />
      <button disabled={isPending}>{isPending ? 'Creating...' : 'Sign Up'}</button>
    </form>
  );
}
```

### Protected Component
```typescript
import { useAuthContext } from '@/context/AuthContext';

export function ProfileCard() {
  const { user, isAuthenticated, logout } = useAuthContext();

  if (!isAuthenticated) return <p>Not logged in</p>;

  return (
    <div>
      <p>Welcome {user?.username}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### API Call
```typescript
import { apiClient } from '@/services/apiClient';

// Simple GET - token automatically attached
const data = await apiClient.get('/endpoint');

// POST request
const response = await apiClient.post('/endpoint', { data: 'value' });

// PUT request
const response = await apiClient.put('/endpoint/1', { updated: 'data' });

// DELETE request
await apiClient.delete('/endpoint/1');
```

### Fetch User Data
```typescript
import { useCurrentUser } from '@/hooks/useAuth';

export function UserProfile() {
  const { data: user, isLoading, error } = useCurrentUser();

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading user</p>;
  
  return (
    <div>
      <p>Name: {user?.username}</p>
      <p>Email: {user?.email}</p>
    </div>
  );
}
```

### React Query Custom Hook
```typescript
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';

export function usePosts() {
  return useQuery({
    queryKey: ['posts'],
    queryFn: async () => {
      const response = await apiClient.get('/posts/');
      return response.data;
    },
  });
}

// Usage
const { data: posts, isLoading } = usePosts();
```

### Error Handling
```typescript
const { error } = useLogin();

// Type error safely
const errorMessage = (error as any)?.response?.data?.detail || 'Unknown error';
const usernameError = (error as any)?.response?.data?.username?.[0];

// Display error
{error && <p className="text-red-500">{errorMessage}</p>}
```

## Environment Variables

```env
# .env file
VITE_API_BASE_URL=http://localhost:8000/api
```

## Routes

```typescript
// Already configured in App.tsx
/login        - Login page (public)
/register     - Register page (public)
/dashboard    - Dashboard (protected)
/             - Redirects to /dashboard
```

## File Locations

```
src/config/api.ts                    - API configuration
src/services/apiClient.ts            - Axios instance
src/services/authService.ts          - Auth API methods
src/services/queryClient.ts          - React Query config
src/context/AuthContext.tsx          - Global auth state
src/hooks/useAuth.ts                 - Auth hooks
src/pages/LoginPage.tsx              - Login page
src/pages/RegisterPage.tsx           - Register page
src/pages/DashboardPage.tsx          - Dashboard
src/components/ProtectedRoute.tsx    - Route protection
src/App.tsx                          - Main app
```

## API Endpoints

```
POST   /api/accounts/register/        - Create account
POST   /api/accounts/login/           - Sign in
POST   /api/accounts/token/refresh/   - Refresh token
GET    /api/accounts/me/              - Get current user
GET    /api/accounts/health/          - Health check
```

## Commands

```bash
npm run dev      - Start dev server
npm run build    - Build for production
npm run lint     - Run ESLint
npm run preview  - Preview production build
```

## Token Management

```typescript
// Get token
const token = localStorage.getItem('access_token');

// Set tokens (done automatically in login/register)
localStorage.setItem('access_token', token);
localStorage.setItem('refresh_token', token);

// Clear tokens
localStorage.removeItem('access_token');
localStorage.removeItem('refresh_token');

// Or use authService
authService.setTokens(accessToken, refreshToken);
authService.clearTokens();
```

## Debugging Tips

```typescript
// Check authentication
console.log(localStorage.getItem('access_token'));

// Check user in context
const { user, isAuthenticated } = useAuthContext();
console.log(user, isAuthenticated);

// Decode JWT token (use jwt.io or a library)
const token = localStorage.getItem('access_token');
const decoded = JSON.parse(atob(token.split('.')[1]));

// Check network requests
// Open DevTools → Network tab → Filter by "accounts"

// Check errors
const { error } = useLogin();
console.log(error?.response?.data);
```

## Useful Links

- Localhost: http://localhost:5173
- Login: http://localhost:5173/login
- Register: http://localhost:5173/register
- Dashboard: http://localhost:5173/dashboard

## Common Errors & Solutions

| Error | Solution |
|-------|----------|
| 401 Unauthorized | Token expired or missing - automatic refresh should handle |
| 404 Not Found | Check API_BASE_URL and endpoint path |
| CORS Error | Backend CORS headers issue - contact backend team |
| Token not saving | Check localStorage is enabled in browser |
| Infinite redirect | Check ProtectedRoute and route configuration |
| Component not rerendering | Ensure using hooks correctly with QueryClient |

## Production Checklist

- [ ] Update VITE_API_BASE_URL to production API
- [ ] Enable HTTPS
- [ ] Consider httpOnly cookies for refresh token
- [ ] Set up error logging/monitoring
- [ ] Test token refresh flow
- [ ] Test 401/403 error handling
- [ ] Test network timeout scenarios
- [ ] Add session timeout warning
- [ ] Implement rate limiting handling
- [ ] Add request retry logic for certain errors
