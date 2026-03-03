# Visual Quick Reference Guide

## 🎯 What You Need to Know

### The Big Picture
```
Your couples app now has TWO versions:
✅ Web (React)      - Uses React components
✅ Mobile (React Native) - Uses React Native components
✅ Shared Logic     - 80% identical authentication code
```

### What's Shared? What's Not?

```
┌─────────────────────────────────────────────┐
│ SHARED BETWEEN WEB & MOBILE (~80%)          │
├─────────────────────────────────────────────┤
│ ✅ authService.ts - API calls               │
│ ✅ types/auth.ts - TypeScript interfaces    │
│ ✅ hooks/useAuthShared.ts - Business logic  │
│ ✅ storage.ts - Storage abstraction         │
│ ✅ config/api.ts - API config               │
│ ✅ apiClient.ts - HTTP client               │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│ DIFFERENT PER PLATFORM (~20%)               │
├─────────────────────────────────────────────┤
│ ❌ UI Components (React vs React Native)    │
│ ❌ Navigation (React Router vs React Nav)   │
│ ❌ Context Wrappers (different nav hooks)   │
│ ❌ Styling (CSS vs StyleSheet)              │
└─────────────────────────────────────────────┘
```

## 📊 Copy Reference Matrix

```
FROM WEB TO MOBILE (Copy These Files)
┌─────────────────────────────────────────────────────────┐
│ File                          │ Copy? │ Changes?       │
├───────────────────────────────┼───────┼────────────────┤
│ src/types/auth.ts             │ ✅ YES│ No             │
│ src/services/authService.ts   │ ✅ YES│ No             │
│ src/services/storage.ts       │ ✅ YES│ Init only      │
│ src/services/queryClient.ts   │ ✅ YES│ No             │
│ src/config/api.ts             │ ✅ YES│ URL only       │
│ src/services/apiClient.ts     │ ✅ YES│ Navigation     │
│ src/hooks/shared/useAuth...   │ ✅ YES│ No             │
├───────────────────────────────┼───────┼────────────────┤
│ src/hooks/useAuth.ts          │ ❌ NO │ Create mobile  │
│ src/context/AuthContext.tsx   │ ❌ NO │ Create mobile  │
│ src/pages/                    │ ❌ NO │ Create mobile  │
│ src/components/               │ ❌ NO │ Create mobile  │
└─────────────────────────────────────────────────────────┘
```

## 🔄 Authentication Flow (Both Platforms)

```
USER INPUT
    │
    ▼
┌──────────────────────────┐
│  Component / Screen      │
│  (Different: Web/Mobile) │
└──────────────┬───────────┘
               │
               ▼
    ┌─────────────────────┐
    │ useLogin() Hook     │ ◄─ SAME on both!
    │ (Shared Logic)      │
    └─────────┬───────────┘
              │
              ▼
    ┌──────────────────────────┐
    │ authService.login()      │ ◄─ SAME on both!
    │ • Post to /api/auth/     │
    │ • Get tokens back        │
    └──────────┬───────────────┘
               │
               ▼
    ┌──────────────────────────┐
    │ storage.setItem()        │ ◄─ SAME interface!
    │ (Different impl below)   │
    └──────────┬───────────────┘
               │
       ┌───────┴────────┐
       │                │
    WEB              MOBILE
       │                │
       ▼                ▼
  localStorage    AsyncStorage
       │                │
       └───────┬────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Update User State   │
    │ & Navigate          │
    │ (Different: Web/Mobile)
    └─────────────────────┘
```

## 📁 Where Everything Goes

```
REACT WEB                          REACT NATIVE
──────────────────────             ────────────────────

src/
├── services/                      ├── services/
│   ├── authService.ts  ✅ COPY    │   ├── authService.ts  ✅ COPY
│   ├── apiClient.ts    ✅ COPY    │   ├── apiClient.ts    ✅ COPY
│   ├── storage.ts      ✅ COPY    │   ├── storage.ts      ✅ COPY
│   ├── queryClient.ts  ✅ COPY    │   ├── queryClient.ts  ✅ COPY
│   └── authService.ts             │   └── storageInit.ts  🆕 CREATE
│                                  │
├── types/                         ├── types/
│   └── auth.ts         ✅ COPY    │   └── auth.ts        ✅ COPY
│                                  │
├── hooks/                         ├── hooks/
│   ├── shared/                    │   └── useAuthShared.ts ✅ COPY
│   │   └── useAuthShared.ts ✅   └── useAuth.ts    🆕 CREATE
│   └── useAuth.ts      ✅ WRAP    
│                                  │
├── context/                       ├── context/
│   └── AuthContext.tsx ✅ WRAP    │   └── AuthContext.tsx 🆕 CREATE
│                                  │
├── config/                        ├── config/
│   └── api.ts          ✅ COPY    │   └── api.ts         ✅ COPY
│                                  │
├── pages/              ← React only
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   └── DashboardPage.tsx
│                                  │
├── components/         ← React only
│   └── ProtectedRoute.tsx
│                                  │
│                                  └── screens/        ← Mobile only
│                                      ├── LoginScreen.tsx 🆕
│                                      ├── RegisterScreen.tsx 🆕
│                                      └── DashboardScreen.tsx 🆕
│                                  │
│                                  └── navigation/     ← Mobile only
│                                      └── RootNavigator.tsx 🆕

Legend: ✅ COPY = Copy from web
        ✅ WRAP = Keep as is
        🆕 CREATE = Create new
```

## 🚀 Setup Timeline

```
⏱️  Total: ~2.5 hours

0 min ├─ START
      │
5 min ├─ Read documentation
      │
15 min├─ Install npm packages
      │
25 min├─ Create folder structure & copy files
      │
35 min├─ Create AuthContext for mobile
      │  └─ Create hook wrappers
      │
45 min├─ Set up React Navigation
      │  └─ Create RootNavigator
      │
65 min├─ Create Login screen
      │  └─ Create other screens
      │
85 min├─ Create App.tsx main file
      │  └─ Wire everything together
      │
105 min├─ First build & test
      │
125 min├─ Test authentication flow
      │  ├─ Test login
      │  ├─ Test logout
      │  └─ Test token persistence
      │
155 min└─ DONE! ✅
```

## 💾 Storage Behavior

```
WEB (React)                MOBILE (React Native)
───────────────            ────────────────────

setItem()
  │                        setItem()
  └─► localStorage           │
      (Browser)              └─► AsyncStorage
                                (Device)

getItem()                  getItem()
  │                        │
  └─► localStorage           └─► AsyncStorage

Both are asynchronous!
Always use: await storage.getItem()
```

## 🔐 Security Model

```
Both platforms:
┌──────────────────────────┐
│ Clear Secure Practices   │
├──────────────────────────┤
│ ✅ HTTPS for all API     │
│ ✅ Tokens in secure      │
│    storage               │
│ ✅ Automatic token       │
│    refresh               │
│ ✅ Logout clears tokens  │
│ ✅ 401 triggers re-auth  │
└──────────────────────────┘
```

## 🐛 Debugging Tips

### Web
```javascript
// Check tokens in browser console
localStorage.getItem('access_token')
localStorage.getItem('refresh_token')

// Check API calls
Open DevTools → Network tab

// Check errors
Console tab (F12)
```

### Mobile
```javascript
// Check tokens in React Native Debugger
Tools → AsyncStorage → explorer
// Search for 'access_token', 'refresh_token'

// Check API calls
Enable network requests in debugger

// Check errors
Debugger console or react-native-debugger
```

## ✅ How You Know It's Working

### Sign 1: Successful Login
```
✅ API returns tokens
✅ Tokens stored in AsyncStorage/localStorage
✅ User object in state
✅ Navigate to Dashboard
```

### Sign 2: Token Persistence
```
✅ Close and reopen app
✅ Still logged in
✅ No login screen
```

### Sign 3: Logout Works
```
✅ Click logout button
✅ Tokens cleared from storage
✅ Redirected to login screen
✅ User object cleared
```

### Sign 4: API Security
```
✅ All requests have Authorization header
✅ Tokens automatically added to requests
✅ Expired tokens auto-refresh
✅ Invalid requests rejected with 401
```

## 🎓 Key Files to Understand

### 1. **storage.ts** - The Bridge
```typescript
// This one file allows SAME code to work on
// both web (localStorage) and mobile (AsyncStorage)

interface IStorage {
  getItem(key): Promise<string | null>  ← Always async!
  setItem(key, value): Promise<void>
  removeItem(key): Promise<void>
  clear(): Promise<void>
}
```

### 2. **authService.ts** - The Brain
```typescript
// All authentication business logic here
// Zero UI code, Zero platform-specific code

export const authService = {
  login(username, password),
  register(username, email, password),
  getCurrentUser(),
  refreshToken(refreshToken),
  setTokens(access, refresh),
  getAccessToken(),
  clearTokens(),
  isAuthenticated(),
  // ... etc
}
```

### 3. **useAuthShared.ts** - The Hooks
```typescript
// React Query-based hooks
// Work on BOTH web and mobile

export const useLogin = () => { /* shared */ }
export const useRegister = () => { /* shared */ }
export const useLogout = () => { /* shared */ }
export const useCurrentUser = () => { /* shared */ }
```

### 4. **AuthContext.tsx** - Platform Wrapper
```typescript
// DIFFERENT on web vs mobile
// Web: Uses React Router navigation
// Mobile: Uses React Navigation

// But both wrap the shared hooks!
```

## 🎯 Remember

```
┌────────────────────────────────────────────┐
│  One Mindset:                              │
│                                            │
│  Services:  SAME    (No UI logic)          │
│  Hooks:     SAME    (Query-based)          │
│  Types:     SAME    (Just interfaces)      │
│  UI:        DIFFERENT (React vs RN)       │
│  Nav:       DIFFERENT (Router vs RN Nav)  │
│                                            │
│  Result: 80% code reuse!                  │
└────────────────────────────────────────────┘
```

## 📱 One Code, Two Platforms

```
Web Version
├─ React + TypeScript
├─ React Router for navigation
├─ React Context for state
├─ localStorage for storage
└─ CSS/Tailwind for styling

        ↓ SHARE BUSINESS LOGIC ↓

Mobile Version
├─ React Native + TypeScript
├─ React Navigation for routing
├─ React Context for state
├─ AsyncStorage for storage
└─ StyleSheet for styling

✅ Login logic: IDENTICAL
✅ API calls: IDENTICAL
✅ Token management: IDENTICAL
✅ User state: IDENTICAL
```

---

**Print this page as a quick reference!** 📋
