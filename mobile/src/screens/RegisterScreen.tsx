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
  Modal,
  FlatList,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRegister, useCountryCodes } from '../hooks/useAuth';
import { colors, radii } from '../styles/tokens';
import Btn from '../components/ui/Btn';
import type { ApiError, CountryCode } from '../types/auth';
import type { AuthStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const { mutate: register, isPending } = useRegister();
  const { data: countryCodes, isLoading: loadingCodes } = useCountryCodes();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);

  const selectedCountry = countryCodes?.country_codes.find((c) => c.code === countryCode) ?? null;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!username.trim())                             e.username = 'Required';
    if (!email.trim())                                e.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Invalid email';
    if (!password)                                    e.password = 'Required';
    else if (password.length < 8)                     e.password = 'Min 8 characters';
    if (!password2)                                   e.password2 = 'Required';
    else if (password !== password2)                  e.password2 = 'Passwords do not match';
    if (!countryCode)                                 e.country_code = 'Required';
    if (!phoneNumber)                                 e.phone_number = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    register(
      { username, email, password, password2, country_code: countryCode, phone_number: phoneNumber },
      {
        onError: (err: any) => {
          const apiErrors = err?.response?.data as ApiError | undefined;
          if (apiErrors) {
            const newErrors: Record<string, string> = {};
            for (const [key, value] of Object.entries(apiErrors)) {
              newErrors[key] = Array.isArray(value) ? value[0] : String(value);
            }
            setErrors(newErrors);
          }
        },
      }
    );
  };

  const isFormValid =
    username && email && password && password2 && countryCode && phoneNumber &&
    password === password2 && password.length >= 8;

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
            <Text style={styles.tagline}>Create your account.</Text>
          </View>

          <View style={styles.card}>
            <Field label="Username" error={errors.username}>
              <TextInput
                style={[styles.input, errors.username ? styles.inputError : null]}
                value={username}
                onChangeText={(v) => { setUsername(v); setErrors((e) => ({ ...e, username: '' })); }}
                placeholder="your_username"
                placeholderTextColor={colors.ink4}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </Field>

            <Field label="Email" error={errors.email}>
              <TextInput
                style={[styles.input, errors.email ? styles.inputError : null]}
                value={email}
                onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: '' })); }}
                placeholder="you@example.com"
                placeholderTextColor={colors.ink4}
                autoCapitalize="none"
                keyboardType="email-address"
                autoCorrect={false}
                returnKeyType="next"
              />
            </Field>

            <Field label="Phone number" error={errors.phone_number || errors.country_code}>
              <View style={styles.phoneRow}>
                <TouchableOpacity
                  style={[styles.countryBtn, errors.country_code ? styles.inputError : null]}
                  onPress={() => setCountryPickerOpen(true)}
                >
                  <Text style={countryCode ? styles.countryBtnText : styles.countryBtnPlaceholder}>
                    {countryCode ? `+${countryCode}` : 'Code'}
                  </Text>
                </TouchableOpacity>
                <TextInput
                  style={[styles.input, styles.phoneInput, errors.phone_number ? styles.inputError : null]}
                  value={phoneNumber}
                  onChangeText={(v) => {
                    setPhoneNumber(v.replace(/\D/g, ''));
                    setErrors((e) => ({ ...e, phone_number: '' }));
                  }}
                  placeholder={selectedCountry?.example ?? 'Phone number'}
                  placeholderTextColor={colors.ink4}
                  keyboardType="phone-pad"
                  returnKeyType="next"
                />
              </View>
              {selectedCountry ? (
                <Text style={styles.countryHint}>{selectedCountry.description}</Text>
              ) : null}
            </Field>

            <Field label="Password" error={errors.password}>
              <TextInput
                style={[styles.input, errors.password ? styles.inputError : null]}
                value={password}
                onChangeText={(v) => { setPassword(v); setErrors((e) => ({ ...e, password: '' })); }}
                placeholder="min 8 characters"
                placeholderTextColor={colors.ink4}
                secureTextEntry
                autoComplete="new-password"
                returnKeyType="next"
              />
            </Field>

            <Field label="Confirm password" error={errors.password2}>
              <View style={styles.confirmRow}>
                <TextInput
                  style={[styles.input, styles.flex, errors.password2 ? styles.inputError : null]}
                  value={password2}
                  onChangeText={(v) => { setPassword2(v); setErrors((e) => ({ ...e, password2: '' })); }}
                  placeholder="repeat password"
                  placeholderTextColor={colors.ink4}
                  secureTextEntry
                  autoComplete="new-password"
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                {password && password2 && password === password2 ? (
                  <Text style={styles.checkmark}>✓</Text>
                ) : null}
              </View>
            </Field>

            <Btn
              label={isPending ? 'Creating…' : 'Create account'}
              onPress={handleSubmit}
              loading={isPending}
              disabled={!isFormValid || loadingCodes}
              fullWidth
              style={styles.submitBtn}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.footerLink}>Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Country code picker modal */}
      <Modal visible={countryPickerOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select country code</Text>
            <FlatList
              data={countryCodes?.country_codes ?? []}
              keyExtractor={(item) => item.code}
              renderItem={({ item }: { item: CountryCode }) => (
                <Pressable
                  style={styles.countryRow}
                  onPress={() => {
                    setCountryCode(item.code);
                    setErrors((e) => ({ ...e, country_code: '' }));
                    setCountryPickerOpen(false);
                  }}
                >
                  <Text style={styles.countryRowCode}>+{item.code}</Text>
                  <Text style={styles.countryRowDesc} numberOfLines={1}>
                    {item.countries.join(', ')}
                  </Text>
                </Pressable>
              )}
            />
            <TouchableOpacity style={styles.modalCancel} onPress={() => setCountryPickerOpen(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={fieldStyles.container}>
      <Text style={fieldStyles.label}>{label}</Text>
      {children}
      {error ? <Text style={fieldStyles.error}>{error}</Text> : null}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  container: { marginBottom: 14 },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  error: { fontSize: 12, color: colors.couple, marginTop: 4 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  wordmark: { alignItems: 'center', marginBottom: 36 },
  wordmarkText: { fontSize: 34, fontWeight: '500', color: colors.ink, letterSpacing: -0.5 },
  wordmarkDot: { color: colors.couple, fontStyle: 'italic' },
  tagline: { fontSize: 13, color: colors.ink3, marginTop: 6 },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.ruleSoft,
    padding: 28,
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
  inputError: { borderColor: colors.couple },
  phoneRow: { flexDirection: 'row', gap: 8 },
  countryBtn: {
    backgroundColor: colors.paper2,
    borderWidth: 1,
    borderColor: colors.ruleSoft,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 11,
    justifyContent: 'center',
    minWidth: 72,
  },
  countryBtnText: { color: colors.ink, fontSize: 14, fontWeight: '500' },
  countryBtnPlaceholder: { color: colors.ink4, fontSize: 14 },
  phoneInput: { flex: 1 },
  countryHint: { fontSize: 11, color: colors.ink4, marginTop: 4 },
  confirmRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkmark: { color: colors.personal, fontSize: 16, fontWeight: '700' },
  submitBtn: { marginTop: 8 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.ruleSoft,
  },
  footerText: { fontSize: 13, color: colors.ink3 },
  footerLink: { fontSize: 13, color: colors.couple, fontWeight: '500' },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.ruleSoft,
    gap: 12,
  },
  countryRowCode: { fontSize: 14, fontWeight: '600', color: colors.ink, width: 52 },
  countryRowDesc: { fontSize: 14, color: colors.ink2, flex: 1 },
  modalCancel: {
    paddingVertical: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  modalCancelText: { fontSize: 15, color: colors.couple, fontWeight: '500' },
});
