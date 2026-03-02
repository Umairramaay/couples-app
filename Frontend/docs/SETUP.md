# Project Setup Guide

## Overview

This is a React + TypeScript frontend application with JWT authentication, React Query for state management, and React Router for navigation. The project uses Vite as the build tool and Tailwind CSS for styling.

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (v9 or higher) - Comes with Node.js
- **Git** (optional, for version control)
- **Backend API** running on `http://localhost:8000` (Django backend)

Verify installation:
```bash
node --version   # Should be v18+
npm --version    # Should be v9+
```

## Installation

### 1. Clone or Navigate to Project

```bash
cd couples-app/Frontend
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages:
- `react` and `react-dom` - UI library
- `typescript` - Type safety
- `react-router-dom` - Routing
- `axios` - HTTP client
- `@tanstack/react-query` - Server state management
- `tailwindcss` - CSS framework
- Vite and related build tools

### 3. Configure Environment Variables

Create a `.env` file in the project root (or copy from `.env.example`):

```bash
# For development
VITE_API_BASE_URL=http://localhost:8000/api

# For production
# VITE_API_BASE_URL=https://api.example.com/api
```

**Available Environment Variables:**
- `VITE_API_BASE_URL` - Backend API base URL (required)

## Running the Project

### Development Mode

```bash
npm run dev
```

The development server will start on `http://localhost:5173` (or the next available port).

Features in dev mode:
- Hot Module Replacement (HMR) - Changes reflect instantly
- Source maps for debugging
- Detailed error messages

### Production Build

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

**Build process:**
1. Compiles TypeScript (`tsc -b`)
2. Bundles with Vite
3. Optimizes assets
4. Generates source maps

### Preview Production Build

```bash
npm run preview
```

Previews the production build locally before deployment.

## Project Structure

```
Frontend/
├── src/
│   ├── config/
│   │   └── api.ts                    # API endpoints and configuration
│   ├── services/
│   │   ├── apiClient.ts             # Axios instance with interceptors
│   │   ├── authService.ts           # Authentication API calls
│   │   └── queryClient.ts           # React Query configuration
│   ├── context/
│   │   └── AuthContext.tsx          # Global auth state
│   ├── hooks/
│   │   └── useAuth.ts               # Custom authentication hooks
│   ├── pages/
│   │   ├── LoginPage.tsx            # Login form
│   │   ├── RegisterPage.tsx         # Registration form
│   │   └── DashboardPage.tsx        # Protected dashboard
│   ├── components/
│   │   └── ProtectedRoute.tsx       # Route protection wrapper
│   ├── assets/                      # Static assets (images, etc.)
│   ├── App.tsx                      # Main app with routing
│   ├── main.tsx                     # React entry point
│   ├── index.css                    # Global styles
│   └── App.css                      # App-specific styles
├── public/                          # Static files
├── .env                             # Environment variables (local)
├── .env.example                     # Environment variables template
├── vite.config.ts                   # Vite configuration
├── tsconfig.json                    # TypeScript configuration
├── tailwind.config.js               # Tailwind CSS configuration
├── postcss.config.js                # PostCSS configuration
├── eslint.config.js                 # ESLint configuration
├── package.json                     # Dependencies and scripts
├── SETUP.md                         # This file
├── AUTHENTICATION_SETUP.md          # Detailed authentication guide
└── README.md                        # Project overview
```

## File Descriptions

### Configuration Files

| File | Purpose |
|------|---------|
| `.env` | Environment variables (local, not in git) |
| `.env.example` | Template for environment variables |
| `vite.config.ts` | Vite build configuration |
| `tsconfig.json` | TypeScript compiler options |
| `tailwind.config.js` | Tailwind CSS customization |
| `postcss.config.js` | PostCSS plugins configuration |
| `eslint.config.js` | ESLint linting rules |
| `package.json` | Project dependencies and scripts |

### Source Code

**Core Files:**
- `src/main.tsx` - React app entry point
- `src/App.tsx` - Main app component with routing

**Configuration:**
- `src/config/api.ts` - API endpoints, base URL, token keys

**Services (API Layer):**
- `src/services/apiClient.ts` - Axios instance with interceptors
- `src/services/authService.ts` - Authentication API calls
- `src/services/queryClient.ts` - React Query setup

**State Management:**
- `src/context/AuthContext.tsx` - Global auth state and provider

**Custom Hooks:**
- `src/hooks/useAuth.ts` - Authentication-related hooks

**Pages (Route Components):**
- `src/pages/LoginPage.tsx` - Login page
- `src/pages/RegisterPage.tsx` - Registration page
- `src/pages/DashboardPage.tsx` - Protected dashboard

**Components:**
- `src/components/ProtectedRoute.tsx` - Route protection wrapper

**Styling:**
- `src/index.css` - Global styles
- `src/App.css` - App-specific styles

## Backend Setup (Required)

This frontend requires a Django backend API running locally. Make sure your backend is set up and running:

```bash
# In the backend directory
python manage.py runserver
```

The backend should be running on `http://localhost:8000`

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Development Workflow

### 1. Start the Development Server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### 2. Make Changes

Edit files in `src/` and changes will hot-reload automatically.

### 3. Test Locally

- Register a new account at `/register`
- Login at `/login`
- View your profile at `/dashboard`

### 4. Check for Errors

```bash
npm run lint
```

### 5. Build for Production

```bash
npm run build
```

## Authentication Flow

The app implements JWT authentication with automatic token refresh:

1. **Register** → Create account → Get tokens → Redirect to dashboard
2. **Login** → Authenticate → Get tokens → Redirect to dashboard
3. **Protected Routes** → Check auth → Show dashboard or redirect to login
4. **Token Refresh** → On 401 response → Automatically get new token → Retry request
5. **Logout** → Clear tokens → Redirect to login

See [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md) for detailed documentation.

## Common Tasks

### Add a New Page

1. Create file: `src/pages/NewPage.tsx`
2. Add route in `src/App.tsx`:
```typescript
<Route path="/new-page" element={<NewPage />} />
```
3. Use in navigation or links

### Make an API Call

Use the auth service in a component with React Query:

```typescript
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';

function MyComponent() {
  const { data, isLoading } = useQuery({
    queryKey: ['items'],
    queryFn: () => apiClient.get('/items'),
  });

  return <div>{data?.data.map(item => <div>{item}</div>)}</div>;
}
```

### Protect a Route

```typescript
import { ProtectedRoute } from '@/components/ProtectedRoute';

<Route
  path="/protected"
  element={
    <ProtectedRoute>
      <ProtectedPage />
    </ProtectedRoute>
  }
/>
```

### Access Auth State

```typescript
import { useAuthContext } from '@/context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuthContext();

  return (
    <>
      {isAuthenticated && <p>Hello {user?.username}</p>}
    </>
  );
}
```

### Add Styling

Use Tailwind CSS classes in JSX:

```typescript
<div className="bg-blue-600 text-white p-4 rounded">
  Styled with Tailwind
</div>
```

Or create global CSS in `src/index.css` or component-specific CSS in `src/App.css`.

## Troubleshooting

### Issue: Port 5173 already in use

**Solution:**
```bash
# Vite will automatically use the next available port
npm run dev
# Check the output for the actual URL
```

### Issue: API connection refused

**Error:** `Failed to fetch from http://localhost:8000/api`

**Solutions:**
1. Ensure backend is running: `python manage.py runserver`
2. Check backend is on port 8000
3. Verify `VITE_API_BASE_URL` in `.env` matches backend URL
4. Check CORS is enabled on backend

### Issue: Tokens not persisting

**Solutions:**
1. Check browser localStorage is enabled
2. Check `TOKEN_KEY.ACCESS` and `TOKEN_KEY.REFRESH` in `src/config/api.ts`
3. Verify tokens are being saved after login/register

### Issue: 401 Unauthorized errors

**Solutions:**
1. Check access token exists: `localStorage.getItem('access_token')`
2. Verify token is not expired (5-minute lifetime)
3. Check Authorization header is being sent (DevTools → Network tab)

### Issue: Build fails

**Solutions:**
1. Clear node_modules and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```
2. Check TypeScript errors: `npm run lint`
3. Ensure Node.js version is v18+

### Issue: Hot reload not working

**Solution:**
- Restart development server: `npm run dev`

## Deployment

### Build for Deployment

```bash
npm run build
```

This creates an optimized build in `dist/`.

### Environment for Production

Update `.env` with production API URL:

```env
VITE_API_BASE_URL=https://api.example.com/api
```

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Deploy to Other Platforms

1. Build: `npm run build`
2. Upload `dist/` folder to your hosting
3. Set up environment variables on host
4. Configure routing to use `index.html` (SPA)

## Performance Optimization

The project includes several optimizations:

- **Code Splitting** - Vite automatically splits chunks
- **Lazy Loading** - Routes can be lazy-loaded
- **Caching** - React Query caches API responses
- **Minification** - Production build is minified
- **Tree Shaking** - Unused code is removed

For more optimizations, see Vite and React Query documentation.

## Development Tools

### Recommended VSCode Extensions

- **ES7+ React/Redux/React-Native snippets** - dsznajder.es7-react-js-snippets
- **TypeScript Vue Plugin** - Vue.volar
- **Tailwind CSS IntelliSense** - bradlc.vscode-tailwindcss
- **ESLint** - dbaeumer.vscode-eslint
- **Prettier** - esbenp.prettier-vscode

### Browser DevTools

- **React Developer Tools** - Chrome/Firefox extension
- **Redux DevTools** (optional) - For debugging state

## Learning Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Router](https://reactrouter.com/)
- [React Query](https://tanstack.com/query/latest)
- [Axios](https://axios-http.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite](https://vitejs.dev/)

## Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Configure `.env` file
3. ✅ Ensure backend is running
4. ✅ Start dev server: `npm run dev`
5. ✅ Register/login at the app
6. ✅ Explore the dashboard
7. 📖 Read [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md) for details
8. 🚀 Start building your features!

## Support & Questions

For issues related to:

- **Authentication**: See [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md)
- **Styling**: Check [Tailwind CSS docs](https://tailwindcss.com/)
- **API Calls**: Review `src/services/authService.ts`
- **State Management**: Check `src/context/AuthContext.tsx` and `src/hooks/useAuth.ts`
- **Routing**: See `src/App.tsx` and [React Router docs](https://reactrouter.com/)

## Changelog

### Version 1.0.0 (Initial Release)

- ✅ JWT authentication setup
- ✅ React Query integration
- ✅ Protected routes
- ✅ Automatic token refresh
- ✅ User profile dashboard
- ✅ Login and registration pages
- ✅ Full TypeScript support
- ✅ Tailwind CSS styling
- ✅ ESLint configuration

---

**Last Updated:** March 2, 2026

For the latest information, always check the main [README.md](./README.md) and [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md) files.
