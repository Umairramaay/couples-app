import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogin } from '../hooks/useAuth';
import { tokens } from '../styles/tokens';

export default function LoginPage() {
  const navigate = useNavigate();
  const { mutate: login, isPending, error } = useLogin();

  const [formData, setFormData] = useState({ username: '', password: '' });
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.password) {
      setValidationError('Username and password are required');
      return;
    }
    login(formData, { onSuccess: () => navigate('/home') });
  };

  const errorMessage =
    validationError ||
    (error && (error as any)?.response?.data?.detail) ||
    (error && (error as any)?.message);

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
      <div style={{ width: '100%', maxWidth: 380 }}>
        {/* wordmark */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2, fontFamily: tokens.serif }}>
            <span style={{ fontSize: 36, color: tokens.ink, fontWeight: 500, letterSpacing: -0.5 }}>Romance</span>
            <span style={{ fontSize: 36, fontStyle: 'italic', fontWeight: 400, color: tokens.couple, letterSpacing: -0.5 }}>.</span>
          </div>
          <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink3, marginTop: 6 }}>
            Plan your love story together.
          </div>
        </div>

        {/* form card */}
        <div
          style={{
            background: tokens.surface,
            border: `1px solid ${tokens.ruleSoft}`,
            borderRadius: 10,
            padding: '32px 28px',
          }}
        >
          {errorMessage && (
            <div
              style={{
                padding: '10px 14px',
                background: tokens.coupleSoft,
                border: `1px solid ${tokens.couple}44`,
                borderRadius: 6,
                color: tokens.couple,
                fontFamily: tokens.sans,
                fontSize: 13,
                marginBottom: 20,
              }}
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontFamily: tokens.sans, fontSize: 11, fontWeight: 500, color: tokens.ink3, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Username
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="your_username"
                autoComplete="username"
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontFamily: tokens.sans, fontSize: 11, fontWeight: 500, color: tokens.ink3, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="current-password"
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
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
                cursor: isPending ? 'not-allowed' : 'pointer',
                opacity: isPending ? 0.6 : 1,
                transition: 'opacity 120ms ease',
              }}
            >
              {isPending ? 'Signing in…' : 'Sign in'}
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
            <span style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink3 }}>No account? </span>
            <button
              onClick={() => navigate('/register')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: tokens.sans,
                fontSize: 13,
                color: tokens.couple,
                fontWeight: 500,
                padding: 0,
              }}
            >
              Create one
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'oklch(0.14 0.020 250)',
  border: '1px solid oklch(0.26 0.018 250)',
  borderRadius: 6,
  padding: '10px 14px',
  color: 'oklch(0.94 0.012 80)',
  fontFamily: '"Instrument Sans", system-ui, sans-serif',
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 120ms ease',
};
