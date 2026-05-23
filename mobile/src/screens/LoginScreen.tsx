import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLogin } from '../hooks/useAuth';
import { colors, radii } from '../styles/tokens';
import Btn from '../components/ui/Btn';
import type { AuthStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { mutate: login, isPending, error } = useLogin();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const errorMessage =
    validationError ||
    (error && (error as any)?.response?.data?.detail) ||
    (error && (error as any)?.message);

  const handleSubmit = () => {
    if (!username.trim() || !password) {
      setValidationError('Username and password are required');
      return;
    }
    setValidationError(null);
    login({ username: username.trim(), password });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.wordmark}>
            <Text style={styles.wordmarkText}>
              Romance<Text style={styles.wordmarkDot}>.</Text>
            </Text>
            <Text style={styles.tagline}>Plan your love story together.</Text>
          </View>

          <View style={styles.card}>
            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Username</Text>
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={(v) => { setUsername(v); setValidationError(null); }}
                placeholder="your_username"
                placeholderTextColor={colors.ink4}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                returnKeyType="next"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={(v) => { setPassword(v); setValidationError(null); }}
                placeholder="••••••••"
                placeholderTextColor={colors.ink4}
                secureTextEntry
                autoComplete="current-password"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
            </View>

            <Btn
              label={isPending ? 'Signing in…' : 'Sign in'}
              onPress={handleSubmit}
              loading={isPending}
              fullWidth
              style={styles.submitBtn}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>No account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.footerLink}>Create one</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  wordmark: {
    alignItems: 'center',
    marginBottom: 40,
  },
  wordmarkText: {
    fontSize: 38,
    fontWeight: '500',
    color: colors.ink,
    letterSpacing: -0.5,
  },
  wordmarkDot: {
    color: colors.couple,
    fontStyle: 'italic',
  },
  tagline: {
    fontSize: 13,
    color: colors.ink3,
    marginTop: 6,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.ruleSoft,
    padding: 28,
  },
  errorBox: {
    backgroundColor: colors.coupleSoft,
    borderWidth: 1,
    borderColor: colors.couple + '44',
    borderRadius: radii.sm,
    padding: 12,
    marginBottom: 20,
  },
  errorText: {
    color: colors.couple,
    fontSize: 13,
    lineHeight: 18,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.paper2,
    borderWidth: 1,
    borderColor: colors.ruleSoft,
    borderRadius: radii.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: colors.ink,
    fontSize: 14,
  },
  submitBtn: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.ruleSoft,
  },
  footerText: {
    fontSize: 13,
    color: colors.ink3,
  },
  footerLink: {
    fontSize: 13,
    color: colors.couple,
    fontWeight: '500',
  },
});
