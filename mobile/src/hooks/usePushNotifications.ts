import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import type { EventSubscription } from 'expo-notifications';
import { navigateTo } from '../navigation/navigationRef';

// Configure foreground notification display once at module load
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

type NotificationData = Record<string, unknown>;

function routeNotification(data: NotificationData) {
  const type = data?.type as string | undefined;
  switch (type) {
    case 'new_letter':
      navigateTo('Letters');
      break;
    case 'couple_invite':
    case 'wish_added':
    case 'wish_completed':
    case 'date_planned':
    case 'date_reminder':
      navigateTo('Home');
      break;
  }
}

export function usePushNotifications() {
  const tapListener = useRef<EventSubscription | null>(null);

  useEffect(() => {
    // Foreground + background tap handler
    tapListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = (response.notification.request.content.data ?? {}) as NotificationData;
      routeNotification(data);
    });

    return () => {
      tapListener.current?.remove();
    };
  }, []);
}

// Called from RootNavigator's onReady — handles cold-start (app was killed)
export async function handleColdStartNotification() {
  const response = await Notifications.getLastNotificationResponseAsync();
  if (response) {
    const data = (response.notification.request.content.data ?? {}) as NotificationData;
    routeNotification(data);
  }
}
