# React Native Setup Checklist

Use this checklist when setting up the React Native project to use shared code from the React web app.

## Phase 1: Preparation (5 minutes)

- [ ] Read [QUICK_START_REACT_NATIVE.md](./QUICK_START_REACT_NATIVE.md)
- [ ] Read [ARCHITECTURE_DIAGRAMS.md](./ARCHITECTURE_DIAGRAMS.md)
- [ ] Create React Native project: `npx create-expo-app CouplesAppMobile`
- [ ] Navigate to project: `cd CouplesAppMobile`

## Phase 2: Installation (10 minutes)

- [ ] Install React Query: `npm install @tanstack/react-query`
- [ ] Install Axios: `npm install axios`
- [ ] Install AsyncStorage: `npm install @react-native-async-storage/async-storage`
- [ ] Install React Navigation: `npm install @react-navigation/native @react-navigation/native-stack`
- [ ] Install React Navigation dependencies: `npm install react-native-screens react-native-safe-area-context`
- [ ] Verify package.json has correct versions

## Phase 3: File Structure (5 minutes)

- [ ] Create `src/` folder structure:
  ```
  src/
  ├── services/
  ├── types/
  ├── hooks/
  ├── context/
  ├── screens/
  ├── navigation/
  └── config/
  ```

## Phase 4: Copy Shared Files (10 minutes)

### Copy These Exactly
- [ ] Copy `src/types/auth.ts` from React Web
- [ ] Copy `src/services/authService.ts` from React Web
- [ ] Copy `src/services/storage.ts` from React Web
- [ ] Copy `src/services/queryClient.ts` from React Web
- [ ] Copy `src/config/api.ts` from React Web

### Copy and Verify
- [ ] Copy `src/services/apiClient.ts` from React Web
  - [ ] Verify it has: `if (typeof window !== 'undefined')`
  - [ ] Verify storage calls are async: `await storage.getItem()`

### Create Mobile-Specific
- [ ] Create new `src/services/storageInit.ts`
  ```typescript
  import AsyncStorage from '@react-native-async-storage/async-storage';
  import { MobileStorage } from './storage';
  export const storage = new MobileStorage(AsyncStorage);
  ```

- [ ] Copy `src/hooks/shared/useAuthShared.ts` from React Web

## Phase 5: Create Mobile Context (10 minutes)

- [ ] Create `src/context/AuthContext.tsx`
  - [ ] Import React Navigation hooks
  - [ ] Create AuthProvider with mobile navigation
  - [ ] Implement logout with navigation
  - [ ] Export useAuthContext hook

Reference: [REACT_NATIVE_EXAMPLES.md](./REACT_NATIVE_EXAMPLES.md#example-2-mobile-authcontext)

## Phase 6: Create Mobile Hooks (5 minutes)

- [ ] Create `src/hooks/useAuth.ts`
  - [ ] Import useAuthContext
  - [ ] Wrap shared hooks from useAuthShared.ts
  - [ ] Export all hooks

Reference: [REACT_NATIVE_EXAMPLES.md](./REACT_NATIVE_EXAMPLES.md#example-3-mobile-hook-wrappers)

## Phase 7: Create Navigation (10 minutes)

- [ ] Create `src/navigation/RootNavigator.tsx`
  - [ ] Set up NavigationContainer
  - [ ] Create Stack Navigator
  - [ ] Check auth on app load
  - [ ] Show auth stack or app stack

Reference: [REACT_NATIVE_EXAMPLES.md](./REACT_NATIVE_EXAMPLES.md#example-5-app-navigation-setup)

## Phase 8: Create Screens (20 minutes)

- [ ] Create `src/screens/LoginScreen.tsx`
  - [ ] Add TextInput for username
  - [ ] Add TextInput for password
  - [ ] Add login button
  - [ ] Add register link
  - [ ] Handle errors

Reference: [REACT_NATIVE_EXAMPLES.md](./REACT_NATIVE_EXAMPLES.md#example-4-login-screen-implementation)

- [ ] Create `src/screens/RegisterScreen.tsx`
  - [ ] Add TextInput for username
  - [ ] Add TextInput for email
  - [ ] Add TextInput for password
  - [ ] Add register button

- [ ] Create `src/screens/DashboardScreen.tsx`
  - [ ] Display user info
  - [ ] Add logout button
  - [ ] Show user email and date_joined

Reference: [REACT_NATIVE_EXAMPLES.md](./REACT_NATIVE_EXAMPLES.md#example-6-dashboard-screen)

## Phase 9: Create Main App (5 minutes)

- [ ] Create `App.tsx`
  - [ ] Wrap with QueryClientProvider
  - [ ] Wrap with AuthProvider
  - [ ] Include RootNavigator

Reference: [REACT_NATIVE_EXAMPLES.md](./REACT_NATIVE_EXAMPLES.md#example-7-main-app-component)

## Phase 10: Configuration (5 minutes)

- [ ] Create `src/config/api.ts` (copy from React Web or create new)
  - [ ] Set API_CONFIG.BASE_URL to your backend
  - [ ] Define endpoints
  - [ ] Set timeout

- [ ] Verify API is accessible from mobile device
  - [ ] Test: `curl http://YOUR_API_URL/health`

## Phase 11: Testing - Basic (15 minutes)

- [ ] Run app: `npm start`
- [ ] Open Android/iOS simulator
- [ ] Test login with valid credentials
- [ ] Verify user data displays
- [ ] Test logout
- [ ] Test login again to verify session persistence

## Phase 12: Testing - API Integration (20 minutes)

- [ ] Test API calls are working
  - [ ] Check console logs
  - [ ] Verify tokens in AsyncStorage: Use React Native Debugger
  - [ ] Check API requests in network tab

- [ ] Test token refresh
  - [ ] Set short token expiration
  - [ ] Make request after expiration
  - [ ] Verify automatic refresh works

- [ ] Test error handling
  - [ ] Try invalid credentials
  - [ ] Verify error message displays
  - [ ] Try with network disconnected

## Phase 13: Testing - Cross-Platform (10 minutes)

- [ ] Compare web and mobile behavior:
  - [ ] Same login flow
  - [ ] Same user data displayed
  - [ ] Same token handling
  - [ ] Same API endpoints

- [ ] Verify shared code is working:
  - [ ] Same service methods
  - [ ] Same hook logic
  - [ ] Same types

## Phase 14: Optimization (10 minutes)

- [ ] Add error boundaries (React Native)
- [ ] Add loading states
- [ ] Optimize imports (remove unused)
- [ ] Review console for warnings

## Phase 15: Documentation (5 minutes)

- [ ] Update your React Native project README
- [ ] Document any platform-specific changes
- [ ] Document API configuration
- [ ] Document how to run/build

## Common Issues & Fixes

### Issue: AsyncStorage showing undefined
**Fix**: 
- [ ] Verify AsyncStorage is imported correctly
- [ ] Check that storage.ts uses MobileStorage
- [ ] Ensure await is used on all storage operations

### Issue: API calls failing
**Fix**:
- [ ] Verify API_CONFIG.BASE_URL is correct
- [ ] Check CORS headers allow mobile requests
- [ ] Test API endpoint with curl from mobile device
- [ ] Verify network is accessible from emulator

### Issue: Navigation not working
**Fix**:
- [ ] Verify React Navigation is installed
- [ ] Check RootNavigator is included in App.tsx
- [ ] Verify navigation.navigate() calls are correct

### Issue: Types not found
**Fix**:
- [ ] Verify src/types/auth.ts exists
- [ ] Check import paths are correct
- [ ] Clear node_modules and reinstall

### Issue: Tokens not persisting
**Fix**:
- [ ] Verify storage calls are async
- [ ] Use await on all storage operations
- [ ] Check AsyncStorage initialization
- [ ] Inspect AsyncStorage contents in debugger

## Verification Checklist

After setup, verify:

- [ ] App builds without errors
- [ ] App runs on simulator/device
- [ ] Login with valid credentials works
- [ ] User data displays correctly
- [ ] Logout works
- [ ] Tokens persist across app restart
- [ ] Token refresh works automatically
- [ ] Error messages display correctly
- [ ] API base URL is correct
- [ ] All shared services are working

## Performance Checklist

- [ ] No console errors
- [ ] No console warnings (except expected)
- [ ] App loads in < 3 seconds
- [ ] Login completes in < 2 seconds
- [ ] No memory leaks on repeated login/logout
- [ ] Network requests use HTTPS
- [ ] Tokens stored securely in AsyncStorage

## Security Checklist

- [ ] Tokens stored in AsyncStorage (not AsyncStorage is encrypted on iOS/Android)
- [ ] HTTPS used for all API calls
- [ ] No credentials logged to console
- [ ] No sensitive data in state persistence
- [ ] Token refresh works on 401
- [ ] Logout clears all tokens

## Deployment Checklist

- [ ] Build optimized version
- [ ] Test on physical device
- [ ] Check app size
- [ ] Update version number
- [ ] Document breaking changes
- [ ] Update API configuration for production

## Team Handoff

When handing off to another developer:

- [ ] Share this checklist
- [ ] Share [QUICK_START_REACT_NATIVE.md](./QUICK_START_REACT_NATIVE.md)
- [ ] Share [REACT_NATIVE_EXAMPLES.md](./REACT_NATIVE_EXAMPLES.md)
- [ ] Point to [ARCHITECTURE_DIAGRAMS.md](./ARCHITECTURE_DIAGRAMS.md)
- [ ] Ensure they understand shared vs platform-specific code
- [ ] Run through authentication flow together

## Time Estimates

| Phase | Time |
|-------|------|
| 1. Preparation | 5 min |
| 2. Installation | 10 min |
| 3. File Structure | 5 min |
| 4. Copy Files | 10 min |
| 5. Mobile Context | 10 min |
| 6. Mobile Hooks | 5 min |
| 7. Navigation | 10 min |
| 8. Screens | 20 min |
| 9. Main App | 5 min |
| 10. Configuration | 5 min |
| 11. Testing Basic | 15 min |
| 12. Testing API | 20 min |
| 13. Cross-Platform | 10 min |
| 14. Optimization | 10 min |
| 15. Documentation | 5 min |
| **TOTAL** | **155 min (2.5 hrs)** |

## Success Indicators

✅ You know the setup is successful when:

1. App builds without errors
2. Login works with valid credentials
3. User data displays correctly
4. Logout clears user data
5. Tokens persist across app restart
6. API calls work from the device/emulator
7. Error messages display appropriately
8. No console errors during normal usage
9. Same authentication flow as web version
10. Shared code is identical between web and mobile

## Additional Resources

- [QUICK_START_REACT_NATIVE.md](./QUICK_START_REACT_NATIVE.md)
- [REACT_NATIVE_SETUP.md](./REACT_NATIVE_SETUP.md)
- [REACT_NATIVE_EXAMPLES.md](./REACT_NATIVE_EXAMPLES.md)
- [ARCHITECTURE_DIAGRAMS.md](./ARCHITECTURE_DIAGRAMS.md)
- [SHARED_CODE_REFERENCE.md](./SHARED_CODE_REFERENCE.md)

---

**Print this checklist and check off items as you complete them!**

Good luck! 🚀
