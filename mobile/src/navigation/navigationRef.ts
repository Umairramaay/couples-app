import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export function navigateTo(screen: string) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(screen as never);
  }
}
