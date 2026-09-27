# Project Romance — Mobile App (React Native / Expo)

## What You Are Building

A React Native (Expo) mobile app for the Project Romance couples platform — iOS and Android. This is a port of an existing React web app. The backend is already live; the service/hooks layer from the web app is already abstracted and reusable. Your job is to scaffold the Expo project, copy the shared logic, and build all screens in React Native.

**Do not touch anything in `../Frontend/`.** Read from it, copy from it, but never modify it.

---

## Monorepo Context

```
couples-app/
├── Frontend/        ← existing React web app (DO NOT MODIFY)
├── backend/         ← Django REST API (already live)
└── mobile/          ← YOU ARE HERE (empty, needs scaffolding)
```

---

## Step 1 — Scaffold the Expo Project

Inside `mobile/`, initialize an Expo project using the bare workflow with TypeScript:

```bash
npx create-expo-app@latest . --template blank-typescript
```

Then install these exact dependencies:

```bash
npx expo install expo-secure-store expo-image-picker expo-location
npx expo install react-native-maps
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
npx expo install @tanstack/react-query axios
npx expo install react-native-gesture-handler react-native-reanimated
```

---

## Step 2 — Copy the Shared Layer (verbatim, no changes)

Copy these files from `../Frontend/src/` into `mobile/src/` preserving the directory structure:

| From (Frontend/src/) | To (mobile/src/) |
|---|---|
| `config/api.ts` | `config/api.ts` |
| `types/auth.ts` | `types/auth.ts` |
| `services/apiClient.ts` | `services/apiClient.ts` |
| `services/authService.ts` | `services/authService.ts` |
| `services/coupleService.ts` | `services/coupleService.ts` |
| `services/letterService.ts` | `services/letterService.ts` |
| `services/planService.ts` | `services/planService.ts` |
| `services/queryClient.ts` | `services/queryClient.ts` |
| `hooks/shared/useAuthShared.ts` | `hooks/shared/useAuthShared.ts` |
| `hooks/useAuth.ts` | `hooks/useAuth.ts` |
| `hooks/useCouple.ts` | `hooks/useCouple.ts` |
| `hooks/useLetter.ts` | `hooks/useLetter.ts` |
| `hooks/usePlan.ts` | `hooks/usePlan.ts` |
| `styles/tokens.ts` | `styles/tokens.ts` |

**One required change after copying:** In `services/storage.ts` (create this file in mobile/src/services/), implement using `expo-secure-store` instead of `localStorage`. The interface must match exactly:

```ts
// mobile/src/services/storage.ts
import * as SecureStore from 'expo-secure-store';

export const storage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};
```

**One required change in `config/api.ts`:** Replace `import.meta.env.VITE_API_BASE_URL` with `process.env.EXPO_PUBLIC_API_BASE_URL`. The rest of the file stays identical.

---

## Step 3 — Environment

Create `mobile/.env`:

```
EXPO_PUBLIC_API_BASE_URL=http://localhost:8001/api
```

For production, this will be the live backend URL. Do not hardcode it anywhere else.

---

## Step 4 — Navigation Structure

Use React Navigation. The structure mirrors the web app's routes exactly:

```
RootNavigator (Native Stack)
├── AuthStack (when not authenticated)
│   ├── LoginScreen
│   └── RegisterScreen
└── AppStack (when authenticated)
    └── MainTabs (Bottom Tab Navigator)
        ├── HomeTab → TogetherScreen
        └── LettersTab → LettersScreen
```

Create `mobile/src/navigation/RootNavigator.tsx`. It should check `useAuth()` to decide which stack to show — identical logic to `ProtectedRoute.tsx` in the web app.

---

## Design System

Use `mobile/src/styles/tokens.ts` (copied from Frontend) for all colors, typography, and radii. **Do not use arbitrary color values anywhere.** All `StyleSheet` objects must reference tokens.

The app uses a dark, paper-and-ink aesthetic:
- Background: `tokens.paper` (`oklch(0.17 0.018 250)` — deep dark blue-grey)
- Surface cards: `tokens.surface`
- Primary text: `tokens.ink`
- Secondary text: `tokens.ink2`, `tokens.ink3`
- Green accent (personal scope): `tokens.personal`
- Rose accent (couple scope): `tokens.couple`
- Fonts: System serif for letter content, system sans for UI

**oklch colors are CSS-only** — convert them to hex/rgba for React Native StyleSheet. Here are the resolved values:

```ts
export const colors = {
  paper:        '#1a1d26',
  paper2:       '#151820',
  surface:      '#242830',
  surfaceAlt:   '#292d38',
  ink:          '#f0ece0',
  ink2:         '#c4bfb0',
  ink3:         '#928e84',
  ink4:         '#6a6760',
  rule:         '#343844',
  ruleSoft:     '#2e323e',
  personal:     '#5ecf8a',
  personalSoft: '#1e3328',
  couple:       '#e8836a',
  coupleSoft:   '#2e1e1a',
} as const;
```

Add this `colors` object to `mobile/src/styles/tokens.ts` alongside the existing exports.

---

## Screens to Build (in this order)

### 1. LoginScreen (`screens/LoginScreen.tsx`)
- Port of `Frontend/src/pages/LoginPage.tsx`
- Phone number + password form
- Country code selector (calls `GET /accounts/country-codes/`)
- Uses `useLogin` from shared hooks
- On success → navigate to MainTabs

### 2. RegisterScreen (`screens/RegisterScreen.tsx`)
- Port of `Frontend/src/pages/RegisterPage.tsx`
- Name, phone (with country code), password fields
- Uses `useRegister` from shared hooks

### 3. TogetherScreen (`screens/TogetherScreen.tsx`)
- Port of `Frontend/src/pages/TogetherPage.tsx` (641 lines — the main screen)
- Three sub-tabs: Together / Wishlist / Planned Dates
- Together tab: couple status, invite banner if not linked, partner info
- Wishlist tab: personal + couple wishlists, add/complete/delete wish cards
- Planned Dates tab: upcoming dates, add date sheet, location picker

### 4. LettersScreen (`screens/LettersScreen.tsx`)
- Port of `Frontend/src/pages/LettersPage.tsx`
- List of letters (sent + received)
- Tap to open/read (LetterViewer)
- Compose button → ComposeLetterModal

### 5. ComposeLetterModal (`screens/ComposeLetterModal.tsx`)
- Port of `Frontend/src/components/ComposeLetter.tsx` (405 lines)
- Present as a modal sheet
- Tone selector (wine/sage/ink/amber), scope toggle, rich text input

### 6. LocationPickerScreen (`screens/LocationPickerScreen.tsx`)
- Port of `Frontend/src/components/LocationPicker.tsx` (453 lines)
- Uses `react-native-maps` + `expo-location`
- Search, pin drop, current location button

---

## Component Conventions

- All styles via `StyleSheet.create()` using `colors` from tokens — no inline style objects
- No Tailwind, no `className`
- Use `SafeAreaView` from `react-native-safe-area-context` on all screens
- Use `KeyboardAvoidingView` on all forms
- Reusable primitives go in `mobile/src/components/ui/`: `Btn`, `Avatar`, `ScopeChip`, `StatusChip`, `Empty`
- Toast notifications: use a simple React context + `Animated` overlay (no third-party toast library)

---

## API Notes

- Backend is Django REST Framework with JWT auth
- Token refresh is already handled in `apiClient.ts` (copied from web) — do not re-implement
- All endpoints are prefixed `/api/` — already in `API_CONFIG.BASE_URL`
- The `window.location.href` redirect in `apiClient.ts` on 401 must be replaced with a navigation reset to LoginScreen — wire this up via a navigation ref (`NavigationContainerRef`)

---

## What NOT to Do

- Do not install `react-router-dom` — use React Navigation only
- Do not use `leaflet` or `react-leaflet` — use `react-native-maps`
- Do not use `tailwindcss` or NativeWind — use StyleSheet with tokens
- Do not use `react-dom` — it does not exist in React Native
- Do not create a web build config (no `vite.config`, no `index.html`)
- Do not modify anything in `../Frontend/`

---

## Build Order Summary

1. Scaffold Expo project
2. Copy + adapt shared service/hooks layer
3. Set up navigation skeleton (RootNavigator + empty screens)
4. Implement AuthContext (port from `Frontend/src/context/AuthContext.tsx`)
5. Build LoginScreen → RegisterScreen (get auth working end-to-end first)
6. Build TogetherScreen (biggest screen, do in sub-sections)
7. Build LettersScreen + ComposeLetterModal
8. Build LocationPickerScreen last (most native complexity)

**Verify auth works before building any protected screen.**
