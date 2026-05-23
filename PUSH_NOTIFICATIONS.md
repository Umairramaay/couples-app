# Push Notifications — Implementation Reference

All code is already written and committed. This doc covers what to un-comment, what prerequisites are needed, and how to test.

---

## Current State

All notification code exists but is **disabled** via `TODO(push-notifications)` comments. The app runs exactly as before. Nothing was deleted.

---

## Prerequisites

| Requirement | Notes |
|---|---|
| Expo account | Free — sign up at expo.dev |
| EAS CLI | `npm install -g eas-cli` |
| Apple Developer account | $99/yr — required for iOS push (APNs) |
| Android: nothing extra | FCM works via Expo's relay, no paid account needed |

---

## Step 1 — EAS Project Setup

Run inside `mobile/`:

```bash
eas login          # sign in to expo.dev
eas init           # links this project — adds projectId to app.json automatically
```

`app.json` will get a new block like:
```json
"extra": {
  "eas": { "projectId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" }
}
```

---

## Step 2 — Update Bundle IDs (before Apple submission)

In `mobile/app.json`, change the placeholder values:
```json
"ios": {
  "bundleIdentifier": "com.yourname.projectromance"   ← change from com.anonymous.mobile
},
"android": {
  "package": "com.yourname.projectromance"             ← change from com.anonymous.mobile
}
```

Register the iOS bundle ID in Apple Developer Portal → Identifiers → push capability enabled.

---

## Step 3 — Rebuild Native Apps

After `eas init`, the native layer must be rebuilt to include `expo-notifications`:

```bash
# iOS
cd mobile/ios && pod install && cd ..
npx expo run:ios

# Android
npx expo run:android
```

---

## Step 4 — Un-comment Mobile Code

Search for `TODO(push-notifications)` across the mobile project. There are exactly 5 places:

### `mobile/App.tsx`
```tsx
// Uncomment this import:
import { usePushNotifications } from './src/hooks/usePushNotifications';

// Replace the current App body render with AppShell:
function AppShell() {
  usePushNotifications();
  return (
    <>
      <RootNavigator />
      <StatusBar style="light" />
    </>
  );
}
// Then use <AppShell /> instead of <RootNavigator /> + <StatusBar /> directly
```

### `mobile/src/context/AuthContext.tsx`
```tsx
// Uncomment this import:
import { registerPushToken, unregisterPushToken } from '../services/notificationService';

// Uncomment in logout():
await unregisterPushToken().catch(() => {});

// Uncomment this effect:
useEffect(() => {
  if (isAuthenticated) { registerPushToken().catch(() => {}); }
}, [isAuthenticated]);
```

### `mobile/src/navigation/RootNavigator.tsx`
```tsx
// Uncomment this import:
import { handleColdStartNotification } from '../hooks/usePushNotifications';

// Add onReady prop to NavigationContainer:
<NavigationContainer ref={navigationRef} onReady={handleColdStartNotification}>
```

---

## Files Already Written (no changes needed)

| File | Purpose |
|---|---|
| `mobile/src/navigation/navigationRef.ts` | Shared nav ref — lets non-React code call `navigateTo()` |
| `mobile/src/services/notificationService.ts` | Permission request, Expo push token fetch, register/unregister with backend |
| `mobile/src/hooks/usePushNotifications.ts` | Foreground notification handler + tap routing (letter → Letters tab, everything else → Home) |

---

## Backend (already implemented, migration already run)

All changes are additive — existing polling endpoints and Telegram signals are untouched.

### New model: `DevicePushToken` (in `notifications/models.py`)
Stores one row per user per device. Managed via `POST /api/accounts/push-token/` on login, `DELETE` on logout.

### New file: `notifications/push.py`
```python
send_push(user, title, body, data)       # send to one user
push_partner(couple, actor, title, body, data)  # send to the other user in a couple
```

### Updated signals (`notifications/signals.py`)
> **Note:** Push calls were temporarily reverted from signals.py (signals are currently Telegram-only).
> When re-enabling push notifications, add `push_partner(...)` calls back after each Telegram call in the three signal handlers (wishlist_created, date_planned, letter_sent) and add the `couple_invite_sent` and `wishlist_completed` handlers back.

Each Telegram signal should also call `push_partner(...)` after the Telegram call. Four notification types:

| Event | `data.type` | Navigates to |
|---|---|---|
| Letter sent | `new_letter` | Letters tab |
| Couple invite created | `couple_invite` | Home tab |
| Couple wish added | `wish_added` | Home tab |
| Couple wish archived | `wish_completed` | Home tab |
| Date planned | `date_planned` | Home tab |

### New endpoint: `POST /api/accounts/push-token/`
Requires JWT auth. Body: `{ "token": "ExponentPushToken[...]", "platform": "ios" | "android" }`.
Called automatically by `notificationService.ts` on login/session restore.

### Toggle in admin
`NotificationSettings` (Django admin, singleton row) has a `push_notifications` boolean to kill all push without a deploy.

---

## Testing Checklist

- [ ] `eas init` ran, `projectId` present in `app.json`
- [ ] Native app rebuilt (`pod install` + `run:ios` / `run:android`)
- [ ] Permission prompt appears on first login
- [ ] `POST /api/accounts/push-token/` returns `{"status": "registered"}`
- [ ] Row visible in Django admin → Notification Push Tokens
- [ ] Send a letter from partner → notification arrives with correct title
- [ ] Tap notification → navigates to Letters tab
- [ ] Logout → `DELETE /api/accounts/push-token/` fires, row removed
