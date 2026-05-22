import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRegister, useCountryCodes } from '../hooks/useAuth';
import { CountrySelector } from '../components/CountrySelector';
import { tokens } from '../styles/tokens';
import type { CountryCode, ApiError } from '../types/auth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { mutate: register, isPending } = useRegister();
  const { data: countryCodes, isLoading: loadingCodes } = useCountryCodes();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
    country_code: '',
    phone_number: '',
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [selectedCountry, setSelectedCountry] = useState<CountryCode | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'country_code') {
      setSelectedCountry(countryCodes?.country_codes.find((c) => c.code === value) || null);
    }
    const digitsOnly = name === 'phone_number' ? value.replace(/\D/g, '') : value;
    setFormData((prev) => ({ ...prev, [name]: digitsOnly }));
    setValidationErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.username.trim())            errors.username = 'Required';
    if (!formData.email.trim())               errors.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Invalid email';
    if (!formData.password)                   errors.password = 'Required';
    else if (formData.password.length < 8)    errors.password = 'Min 8 characters';
    if (!formData.password2)                  errors.password2 = 'Required';
    else if (formData.password !== formData.password2) errors.password2 = 'Passwords do not match';
    if (!formData.country_code)               errors.country_code = 'Required';
    if (!formData.phone_number)               errors.phone_number = 'Required';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm()) return;
    register(formData, {
      onSuccess: () => navigate('/home'),
      onError: (err: any) => {
        const apiErrors = err?.response?.data as ApiError | undefined;
        if (apiErrors) {
          const newErrors: Record<string, string> = {};
          for (const [key, value] of Object.entries(apiErrors)) {
            newErrors[key] = Array.isArray(value) ? value[0] : String(value);
          }
          setValidationErrors(newErrors);
        }
      },
    });
  };

  const isFormValid =
    formData.username && formData.email && formData.password && formData.password2 &&
    formData.country_code && formData.phone_number &&
    formData.password === formData.password2 && formData.password.length >= 8;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: tokens.paper,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        fontFamily: tokens.sans,
      }}
    >
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* wordmark */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2, fontFamily: tokens.serif }}>
            <span style={{ fontSize: 32, color: tokens.ink, fontWeight: 500, letterSpacing: -0.5 }}>Romance</span>
            <span style={{ fontSize: 32, fontStyle: 'italic', fontWeight: 400, color: tokens.couple, letterSpacing: -0.5 }}>.</span>
          </div>
          <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink3, marginTop: 6 }}>
            Create your account.
          </div>
        </div>

        <div
          style={{
            background: tokens.surface,
            border: `1px solid ${tokens.ruleSoft}`,
            borderRadius: 10,
            padding: '32px 28px',
          }}
        >
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="Username" error={validationErrors.username}>
              <input type="text" name="username" value={formData.username} onChange={handleChange}
                placeholder="your_username" autoComplete="off" style={inputStyle(!!validationErrors.username)} />
            </Field>

            <Field label="Email" error={validationErrors.email}>
              <input type="email" name="email" value={formData.email} onChange={handleChange}
                placeholder="you@example.com" autoComplete="off" style={inputStyle(!!validationErrors.email)} />
            </Field>

            <Field label="Phone number" error={validationErrors.phone_number || validationErrors.country_code}>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ width: 120 }}>
                  <CountrySelector
                    countryCodes={countryCodes}
                    selectedCode={formData.country_code}
                    onSelect={(code) =>
                      handleChange({ target: { name: 'country_code', value: code } } as React.ChangeEvent<HTMLInputElement>)
                    }
                    isLoading={loadingCodes}
                    error={validationErrors.country_code}
                  />
                </div>
                <input type="tel" name="phone_number" value={formData.phone_number} onChange={handleChange}
                  placeholder={selectedCountry?.example || 'Phone'}
                  style={{ ...inputStyle(!!validationErrors.phone_number), flex: 1 }} />
              </div>
              {selectedCountry && (
                <div style={{ fontFamily: tokens.sans, fontSize: 11, color: tokens.ink4, marginTop: 4 }}>
                  {selectedCountry.description}
                </div>
              )}
            </Field>

            <Field label="Password" error={validationErrors.password}>
              <input type="password" name="password" value={formData.password} onChange={handleChange}
                placeholder="min 8 characters" autoComplete="new-password" style={inputStyle(!!validationErrors.password)} />
            </Field>

            <Field label="Confirm password" error={validationErrors.password2}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="password" name="password2" value={formData.password2} onChange={handleChange}
                  placeholder="repeat password" autoComplete="new-password"
                  style={{ ...inputStyle(!!validationErrors.password2), flex: 1 }} />
                {formData.password && formData.password2 && formData.password === formData.password2 && (
                  <span style={{ color: tokens.personal, fontSize: 14 }}>✓</span>
                )}
              </div>
            </Field>

            <button
              type="submit"
              disabled={isPending || !isFormValid || loadingCodes}
              style={{
                marginTop: 8,
                background: tokens.couple,
                color: tokens.paper,
                border: 'none',
                borderRadius: 6,
                padding: '12px 18px',
                fontFamily: tokens.sans,
                fontSize: 14,
                fontWeight: 500,
                cursor: isPending || !isFormValid ? 'not-allowed' : 'pointer',
                opacity: isPending || !isFormValid ? 0.5 : 1,
                transition: 'opacity 120ms ease',
              }}
            >
              {isPending ? 'Creating…' : 'Create account'}
            </button>
          </form>

          <div
            style={{
              marginTop: 20,
              paddingTop: 20,
              borderTop: `1px solid ${tokens.ruleSoft}`,
              textAlign: 'center',
            }}
          >
            <span style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink3 }}>Already have an account? </span>
            <button
              onClick={() => navigate('/login')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: tokens.sans, fontSize: 13, color: tokens.couple, fontWeight: 500, padding: 0,
              }}
            >
              Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontFamily: tokens.sans, fontSize: 11, fontWeight: 500, color: tokens.ink3, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </label>
      {children}
      {error && (
        <span style={{ fontFamily: tokens.sans, fontSize: 12, color: tokens.couple }}>{error}</span>
      )}
    </div>
  );
}

function inputStyle(hasError: boolean): React.CSSProperties {
  return {
    width: '100%',
    background: 'oklch(0.14 0.020 250)',
    border: `1px solid ${hasError ? 'oklch(0.74 0.13 25)' : 'oklch(0.26 0.018 250)'}`,
    borderRadius: 6,
    padding: '10px 14px',
    color: 'oklch(0.94 0.012 80)',
    fontFamily: '"Instrument Sans", system-ui, sans-serif',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
  };
}
