import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuthContext } from '../context/AuthContext';
import { colors } from '../styles/tokens';
import { navigationRef } from './navigationRef';
import LetterPopupHandler from '../components/LetterPopupHandler';
// TODO(push-notifications): uncomment after eas init + rebuild
// import { handleColdStartNotification } from '../hooks/usePushNotifications';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import TogetherScreen from '../screens/TogetherScreen';
import LettersScreen from '../screens/LettersScreen';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppTabParamList = {
  Home: undefined;
  Letters: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppTab = createBottomTabNavigator<AppTabParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function MainTabs() {
  return (
    <AppTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.rule,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: colors.couple,
        tabBarInactiveTintColor: colors.ink3,
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <AppTab.Screen
        name="Home"
        component={TogetherScreen}
        options={{ tabBarLabel: 'Together' }}
      />
      <AppTab.Screen
        name="Letters"
        component={LettersScreen}
        options={{ tabBarLabel: 'Letters' }}
      />
    </AppTab.Navigator>
  );
}

function AppNavigator() {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="App" component={MainTabs} />
    </RootStack.Navigator>
  );
}

export default function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.couple} />
      </View>
    );
  }

  return (
    <>
      <NavigationContainer ref={navigationRef} /* TODO(push-notifications): onReady={handleColdStartNotification} */>
        {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
      </NavigationContainer>
      {isAuthenticated && <LetterPopupHandler />}
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
