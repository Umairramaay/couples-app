# Architecture Diagrams

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Your Couples App                        │
└─────────────────────────────────────────────────────────────┘
                            ▲
                ┌───────────┴──────────────┐
                │                          │
        ┌───────▼────────┐        ┌────────▼──────────┐
        │   React Web    │        │  React Native     │
        │   (Frontend)   │        │    (Mobile)       │
        └────────┬───────┘        └────────┬──────────┘
                 │                         │
        ┌────────▼─────────────────────────▼────────┐
        │   Shared Authentication Logic (~80%)      │
        │                                            │
        │  • Services (API calls)                   │
        │  • Types (TypeScript interfaces)          │
        │  • Hooks (Business logic)                 │
        │  • Config (Endpoints)                     │
        │  • Storage Abstraction                    │
        └─────────────────────────────────────────┘
```

## File Sharing Diagram

```
REACT WEB PROJECT                 REACT NATIVE PROJECT
───────────────────              ────────────────────

src/types/auth.ts       ──────►  src/types/auth.ts ✓
src/services/           ──────►  src/services/ ✓
  - authService.ts
  - apiClient.ts
  - storage.ts
  - queryClient.ts
src/config/api.ts       ──────►  src/config/api.ts ✓
src/hooks/shared/       ──────►  src/hooks/ ✓
  - useAuthShared.ts

src/hooks/useAuth.ts    ──┐      (Create mobile version)
                          └──X   (React-specific wrappers)

src/context/            ──┐      (Create mobile version)
  - AuthContext.tsx       └──X   (React-specific context)

src/pages/              ──┐      (Create mobile screens)
src/components/            └──X   (React UI components)
```

## Data Flow: Login

```
┌──────────────────────────────────────────────────────────────────┐
│                   BOTH WEB & MOBILE                              │
└──────────────────────────────────────────────────────────────────┘

User Types Credentials
         │
         ▼
┌─────────────────────┐
│ Login Component     │  ← Different UI (React vs React Native)
└──────────┬──────────┘
           │
           ▼
    useLogin() Hook  ◄─── Shared Hook (same logic both platforms)
           │
           ▼
    ┌─────────────────────────────────────────┐
    │ authService.login()                     │
    │ • Call API: POST /api/auth/login        │ ◄─ Shared Service
    │ • Return access + refresh tokens       │
    └────────────┬────────────────────────────┘
                 │
                 ▼
        await storage.setItem()  ◄─ Platform-Independent
                 │
                 ├─► localStorage (Web)
                 └─► AsyncStorage (Mobile)
                 │
                 ▼
        setUser() in Context  ◄─ Platform-Specific
                 │
                 ├─► Navigate to Dashboard (Web)
                 └─► Navigate to Dashboard (Mobile)
```

## Storage Abstraction

```
┌─────────────────────────────────────────────────────────┐
│            authService.setTokens(access, refresh)       │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  storage.setItem(key, value) │ ◄─ Interface
        └──────────────┬───────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
   WEB LAYER                    MOBILE LAYER
        │                             │
        ▼                             ▼
   WebStorage              MobileStorage
        │                             │
        ▼                             ▼
   localStorage           AsyncStorage
        │                             │
        ▼                             ▼
   Browser Storage        Device Storage
```

## Service Dependencies

```
┌─────────────────────────────────────────────────────────┐
│                  UI Components                          │
│        (React Pages / React Native Screens)             │
└────────────────────────┬────────────────────────────────┘
                         │
                    ┌────▼────────────────┐
                    │   useAuth Hooks     │
                    │ (Platform-Specific) │
                    └────┬────────────────┘
                         │
                    ┌────▼────────────────────┐
                    │ useAuthShared Hooks     │
                    │ (Platform-Agnostic)     │
                    └────┬────────────────────┘
                         │
        ┌────────────────┼────────────────────┐
        │                │                    │
   ┌────▼────────┐  ┌────▼──────────┐  ┌─────▼─────┐
   │authService  │  │Context        │  │apiClient  │
   │(Business    │  │(State Mgmt)   │  │(HTTP)     │
   │Logic)       │  │               │  │           │
   └────┬────────┘  └────────────────┘  └─────┬─────┘
        │                                      │
        └──────────────┬───────────────────────┘
                       │
                ┌──────▼──────────┐
                │ storage Layer   │
                │ (Abstraction)   │
                └──────┬──────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
   localStorage               AsyncStorage
```

## Hook Flow

```
WEB                          MOBILE
───                          ──────

useLogin()
  │                         useLogin()
  │                           │
  ├─► useAuthContext()        ├─► useAuthContext()
  │   (gets setUser,          │   (gets setUser,
  │    setIsLoading)          │    setIsLoading)
  │                           │
  └─► useLoginShared()  ◄─────┴─► useLoginShared()
      (core logic)               (same core logic!)
      │
      ├─► authService.login()
      ├─► storage.setItem()
      └─► setUser()
```

## Component Structure Comparison

```
REACT WEB                          REACT NATIVE
─────────────────                  ────────────────────

App.tsx                            App.tsx
  │                                  │
  ├─ QueryClientProvider             ├─ QueryClientProvider
  ├─ AuthProvider                    ├─ AuthProvider
  │  (Web Context)                   │  (Mobile Context)
  │                                  │
  └─ Router                          └─ NavigationContainer
     │                                  │
     ├─ LoginPage (React)              ├─ LoginScreen (React Native)
     ├─ RegisterPage                   ├─ RegisterScreen
     ├─ DashboardPage                  ├─ DashboardScreen
     │                                  │
     └─ ProtectedRoute                 └─ Auth Stack
        (Route Protection)                (Route Protection)

SHARED LOGIC:
hooks → authService → storage
```

## Authentication Flow Timeline

```
Time →

Web:    [User] → [Login UI] → useLogin() → authService → API → [Token Stored] → [Dashboard]
        React     React       Shared         Shared      ✓      localStorage   React Router
        
Mobile: [User] → [Login UI] → useLogin() → authService → API → [Token Stored] → [Dashboard]
        RN       React Native  Shared         Shared      ✓      AsyncStorage   React Navgtn

Same business logic, different UI!
```

## Code Organization

```
Frontend/
├── src/
│   ├── services/
│   │   ├── storage.ts           NEW ← Platform abstraction
│   │   ├── authService.ts       MODIFIED ← Uses storage
│   │   ├── apiClient.ts         MODIFIED ← Uses storage
│   │   └── queryClient.ts       UNCHANGED
│   │
│   ├── types/
│   │   └── auth.ts              NEW ← Centralized types
│   │
│   ├── hooks/
│   │   ├── shared/              NEW
│   │   │   └── useAuthShared.ts ← Platform-agnostic
│   │   └── useAuth.ts           MODIFIED ← Wraps shared
│   │
│   ├── context/
│   │   └── AuthContext.tsx      MODIFIED ← Uses storage
│   │
│   ├── config/
│   │   └── api.ts               UNCHANGED
│   │
│   └── pages/, components/      UNCHANGED
│
└── docs/
    ├── INDEX.md                 NEW
    ├── QUICK_START_...          NEW
    ├── REACT_NATIVE_SETUP.md    NEW
    ├── SHARED_CODE_REFERENCE.md NEW
    ├── REACT_NATIVE_EXAMPLES.md NEW
    ├── CROSS_PLATFORM_SUMMARY.md NEW
    └── CHANGELOG.md             NEW
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│           Shared Code Repository                        │
│                                                         │
│  • src/types/auth.ts                                   │
│  • src/services/                                       │
│  • src/hooks/shared/                                   │
│  • src/config/                                         │
└──────────┬──────────────────┬──────────────────────────┘
           │                  │
    ┌──────▼──────┐    ┌──────▼──────┐
    │  Copy to    │    │  Copy to    │
    │  React Web  │    │ React Native│
    └──────┬──────┘    └──────┬──────┘
           │                  │
    ┌──────▼─────────┐  ┌────▼──────────┐
    │Add web-specific│  │Add mobile-    │
    │code:           │  │specific code: │
    │- Context       │  │- Context      │
    │- Pages         │  │- Screens      │
    │- Routing       │  │- Navigation   │
    └──────┬─────────┘  └────┬──────────┘
           │                  │
    ┌──────▼─────────┐  ┌────▼──────────┐
    │  npm run dev   │  │ react-native  │
    │                │  │ run android   │
    └────────────────┘  └───────────────┘
```

## Key Takeaway

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  Write authentication logic ONCE,                              │
│  Use everywhere.                                               │
│                                                                  │
│  Platform-Agnostic Services + Hooks                            │
│          │                                                      │
│          ├─► Works on React Web                                │
│          ├─► Works on React Native                             │
│          └─► Works on Any JavaScript Platform                 │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```
