import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { apiClient } from './apiClient';
import { colors } from '../styles/tokens';

async function getExpoPushToken(): Promise<string | null> {
  try {
    const projectId =
      (Constants.expoConfig?.extra?.eas?.projectId as string | undefined) ??
      (Constants.easConfig?.projectId as string | undefined);
    const tokenData = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    );
    return tokenData.data;
  } catch {
    // Returns null on simulator or when EAS project isn't configured yet
    return null;
  }
}

async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: colors.couple,
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function registerPushToken(): Promise<void> {
  const granted = await requestPermissions();
  if (!granted) return;

  const token = await getExpoPushToken();
  if (!token) return;

  const platform = Platform.OS === 'ios' ? 'ios' : 'android';
  await apiClient.post('/accounts/push-token/', { token, platform });
}

export async function unregisterPushToken(): Promise<void> {
  try {
    const token = await getExpoPushToken();
    if (!token) return;
    await apiClient.delete('/accounts/push-token/', { data: { token } });
  } catch {
    // Best-effort — don't block logout
  }
}
