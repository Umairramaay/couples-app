# Frontend Authentication Integration - Complete Guide

## 📖 Documentation Index

Start here and navigate through these documents based on your needs:

### **For First-Time Setup**
→ Start with: [`SETUP_COMPLETE.md`](SETUP_COMPLETE.md)
- Overview of what was set up
- Complete file structure
- How to use the system
- Testing checklist

### **For Detailed Understanding**
→ Read: [`AUTHENTICATION_SETUP.md`](AUTHENTICATION_SETUP.md)
- Complete architecture breakdown
- Design patterns explained
- Authentication flow diagrams
- Best practices & production checklist

### **For Quick Implementation**
→ Use: [`QUICK_REFERENCE.md`](QUICK_REFERENCE.md)
- Common code patterns
- Copy-paste examples
- API endpoint reference
- Debugging tips

### **For Understanding Code Organization**
→ Review: [`PROJECT_STRUCTURE.md`](PROJECT_STRUCTURE.md)
- Complete directory layout
- Layer architecture diagram
- Data flow visualization
- File purpose summary

### **For Integration Examples**
→ Check: [`API_INTEGRATION.md`](API_INTEGRATION.md)
- Integration patterns
- Hook usage examples
- Error handling patterns
- Common tasks guide

---

## 🚀 Quick Start (5 Minutes)

### 1. Check Environment
```bash
# Already configured in .env
VITE_API_BASE_URL=http://localhost:8000/api
```

### 2. Start Dev Server
```bash
npm run dev
```

### 3. Test Authentication
- **Register**: http://localhost:5173/register
- **Login**: http://localhost:5173/login
- **Dashboard**: http://localhost:5173/dashboard (after login)

---

## 📂 What's Included

✅ **Complete Authentication System**
- Registration with validation
- Login with error handling
- Automatic token refresh
- Protected routes
- User dashboard

✅ **Production-Ready Architecture**
- Separation of concerns
- Type-safe API integration
- React Query integration
- Context-based state management
- Custom hooks pattern

✅ **Beautiful UI**
- Dark theme with Tailwind CSS
- Responsive design
- Form validation
- Error messages
- Loading states

✅ **Developer Experience**
- TypeScript throughout
- Comprehensive comments
- Clear file organization
- Easy to extend
- Well-documented

---

## 🎯 Key Technologies

| Technology | Purpose |
|-----------|---------|
| **React 19** | UI Framework |
| **TypeScript** | Type Safety |
| **Vite** | Build Tool |
| **Axios** | HTTP Client |
| **React Query** | Server State |
| **React Router** | Navigation |
| **Tailwind CSS** | Styling |

---

## 📋 File Quick Reference

### Configuration
```typescript
src/config/api.ts                    // API endpoints & settings
.env                                 // Environment variables
```

### Services (No UI - Business Logic)
```typescript
src/services/apiClient.ts            // HTTP client with interceptors
src/services/authService.ts          // Authentication API methods
src/services/queryClient.ts          // React Query configuration
```

### State Management
```typescript
src/context/AuthContext.tsx          // Global auth state
src/hooks/useAuth.ts                 // Custom auth hooks
```

### UI Components
```typescript
src/pages/LoginPage.tsx              // Login form
src/pages/RegisterPage.tsx           // Registration form
src/pages/DashboardPage.tsx          // User dashboard
src/components/ProtectedRoute.tsx    // Route protection
```

### Main App
```typescript
src/App.tsx                          // Routes & providers
src/main.tsx                         // Entry point
```

---

## 💡 Common Tasks

### Check if User is Logged In
```typescript
import { useAuthContext } from '@/context/AuthContext';

const { isAuthenticated, user } = useAuthContext();
```

### Make a Protected API Call
```typescript
import { apiClient } from '@/services/apiClient';

// Token automatically attached
const data = await apiClient.get('/protected-endpoint/');
```

### Login User
```typescript
import { useLogin } from '@/hooks/useAuth';

const { mutate: login, isPending } = useLogin();
login({ username: 'user', password: 'pass' });
```

### Fetch User Data
```typescript
import { useCurrentUser } from '@/hooks/useAuth';

const { data: user, isLoading } = useCurrentUser();
```

### Logout User
```typescript
import { useLogout } from '@/hooks/useAuth';

const { logout } = useLogout();
logout();
```

### Add Loading State
```typescript
const { isPending } = useLogin();

<button disabled={isPending}>
  {isPending ? 'Loading...' : 'Submit'}
</button>
```

### Display Error Message
```typescript
const { error } = useLogin();

{error && (
  <p>{(error as any)?.response?.data?.detail || 'Error'}</p>
)}
```

---

## 🔄 Authentication Flow

### User Registration
```
1. User fills signup form
2. Click "Sign Up"
3. POST /api/accounts/register/ with username, email, password
4. Tokens received and saved to localStorage
5. User object saved to context
6. Auto-redirect to /dashboard
```

### User Login
```
1. User fills login form
2. Click "Sign In"
3. POST /api/accounts/login/ with username/email and password
4. Tokens received and saved to localStorage
5. Fetch user data from /api/accounts/me/
6. User object saved to context
7. Auto-redirect to /dashboard
```

### Token Auto-Refresh
```
1. User makes API call with expired token
2. Request interceptor adds token to header
3. API returns 401 Unauthorized
4. Response interceptor detects 401
5. POST /api/accounts/token/refresh/ with refresh token
6. New access token received
7. Original request retried with new token
```

---

## ✨ Architecture Highlights

### Clean Separation of Concerns
```
Pages (UI)
    ↓
Hooks (State Management)
    ↓
Services (Business Logic)
    ↓
HTTP Client (API Communication)
    ↓
Configuration (Constants)
```

### Type-Safe Throughout
```typescript
// All API methods are typed
const response = await authService.login(username, password);
// Returns: LoginResponse (typed)

// All components are typed
interface User { id: number; username: string; ... }

// All hooks return typed data
const { data: user } = useCurrentUser(); // User type
```

### Automatic Token Management
```
✅ Automatic token injection
✅ Automatic token refresh
✅ Automatic error handling
✅ Automatic logout on failure
✅ Queue management for concurrent requests
```

---

## 🐛 Troubleshooting

### "401 Unauthorized" Errors
**Solution**: Check that:
1. Token exists: `localStorage.getItem('access_token')`
2. Token is in request headers (check DevTools Network tab)
3. Token is not expired (decode at jwt.io)

### "Cannot GET /dashboard"
**Solution**: 
1. Make sure dev server is running: `npm run dev`
2. Check URL: should be http://localhost:5173 (not :3000)

### "CORS Error"
**Solution**:
1. Check `VITE_API_BASE_URL` is correct in `.env`
2. Verify backend is running
3. Check backend CORS configuration

### Components Not Re-rendering
**Solution**:
1. Ensure using hooks inside components
2. Check QueryClient is provided in App.tsx
3. Check AuthProvider is wrapped around routes

### Token Not Saving
**Solution**:
1. Check localStorage is enabled in browser
2. Verify `TOKEN_KEY` constants match
3. Check browser console for errors

---

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Update `.env` with production API URL
- [ ] Run `npm run build` and verify no errors
- [ ] Test login/register/dashboard flow
- [ ] Test token refresh works
- [ ] Test protected routes redirect properly
- [ ] Check console for any warnings
- [ ] Verify HTTPS is configured
- [ ] Consider httpOnly cookies for refresh token
- [ ] Add error logging/monitoring
- [ ] Set up proper CORS headers

---

## 📚 Where to Go From Here

### To Add New Pages
1. Create file in `src/pages/`
2. Use `ProtectedRoute` wrapper if needed
3. Add route in `src/App.tsx`

### To Add New API Endpoints
1. Add endpoint to `API_CONFIG` in `src/config/api.ts`
2. Add method to `src/services/authService.ts`
3. Call method from component using hooks or directly

### To Add Loading Skeletons
1. Check `isPending` or `isLoading` from hooks
2. Render skeleton UI when true
3. Render actual content when false

### To Add More Auth Flows
1. Create new method in `authService.ts`
2. Create custom hook in `useAuth.ts` if needed
3. Use in component like `useLogin` example

---

## 💬 Documentation Structure

```
SETUP_COMPLETE.md              ← Start here (overview)
    ↓
AUTHENTICATION_SETUP.md        ← Then here (detailed)
    ↓
QUICK_REFERENCE.md             ← Then here (code patterns)
    ↓
API_INTEGRATION.md             ← Integration examples
    ↓
PROJECT_STRUCTURE.md           ← Architecture deep-dive
    ↓
Code in src/                   ← Read actual implementation
```

---

## 🎓 Learning Path

### Beginner
1. Read `SETUP_COMPLETE.md`
2. Start dev server: `npm run dev`
3. Test login/register/dashboard flow
4. Check browser DevTools to see token in headers

### Intermediate
1. Read `AUTHENTICATION_SETUP.md`
2. Read `QUICK_REFERENCE.md`
3. Try modifying login form
4. Try adding new API endpoint

### Advanced
1. Read `PROJECT_STRUCTURE.md`
2. Read `API_INTEGRATION.md`
3. Review actual code in `src/`
4. Extend with new features

---

## ❓ Frequently Asked Questions

**Q: Where are tokens stored?**
A: In browser's localStorage
- `access_token` - 5 minute lifetime
- `refresh_token` - 24 hour lifetime

**Q: How does token refresh work?**
A: Automatically! When API returns 401, response interceptor gets new token and retries request.

**Q: Can I use this with my own API?**
A: Yes! Just update `VITE_API_BASE_URL` in `.env` and update endpoints in `src/config/api.ts`.

**Q: How do I protect a route?**
A: Wrap it with `<ProtectedRoute>` in App.tsx (see example there).

**Q: How do I make a protected API call?**
A: Just use `apiClient.get()`, token is added automatically!

**Q: How do I add a new page?**
A: Create file in `src/pages/`, add route in `App.tsx`, use hooks for state.

**Q: Can I use this with TypeScript?**
A: Yes! Everything is already typed.

**Q: How do I handle errors?**
A: Check `error` from hooks and display appropriate message.

**Q: How do I show loading state?**
A: Check `isPending` or `isLoading` from hooks, render loading UI accordingly.

**Q: Can I extend the authentication?**
A: Yes! Add new methods to `authService.ts`, create hooks, use in components.

---

## 📞 Quick Links

- **API Base**: http://localhost:8000/api
- **Dev Server**: http://localhost:5173
- **React Router**: https://reactrouter.com/
- **React Query**: https://tanstack.com/query/
- **Axios**: https://axios-http.com/
- **TypeScript**: https://www.typescriptlang.org/
- **Tailwind**: https://tailwindcss.com/

---

## ✅ Verification Checklist

Run through these to verify everything is set up correctly:

- [ ] `npm run dev` starts server
- [ ] http://localhost:5173 loads
- [ ] `/register` page loads
- [ ] Can create account
- [ ] Redirects to dashboard
- [ ] Dashboard shows user info
- [ ] Logout button works
- [ ] Redirects to login
- [ ] `npm run build` succeeds
- [ ] No console errors

---

## 🎉 You're All Set!

Everything is configured and ready to use. Start with `SETUP_COMPLETE.md` and follow the links as needed.

**Happy coding!** 🚀
