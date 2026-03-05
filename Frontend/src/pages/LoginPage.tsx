import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogin } from '../hooks/useAuth';

export default function LoginPage() {
  const navigate = useNavigate();
  const { mutate: login, isPending, error } = useLogin();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!formData.username || !formData.password) {
      setValidationError('Username and password are required');
      return;
    }

    login(formData, {
      onSuccess: () => {
        navigate('/home');
      },
    });
  };

  const errorMessage =
    validationError ||
    (error && (error as any)?.response?.data?.detail) ||
    (error && (error as any)?.message);

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Animated gradient orbs */}
      <div className="absolute top-10 left-10 w-80 h-80 bg-linear-to-br from-pink-500/30 to-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-linear-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="w-full max-w-md z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block mb-6 p-4 bg-linear-to-r from-pink-500/20 to-purple-500/20 rounded-full backdrop-blur-md border border-pink-500/30">
            <span className="text-5xl animate-bounce">💑</span>
          </div>
          <h1 className="text-5xl font-bold bg-linear-to-r from-pink-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
            Couples
          </h1>
          <p className="text-gray-300 text-sm tracking-wide">Plan & celebrate your love story</p>
        </div>

        {/* Form Card with glassmorphism */}
        <div className="relative bg-slate-800/40 backdrop-blur-2xl rounded-3xl border border-purple-500/30 shadow-2xl p-8 space-y-6">
          {/* Shine effect */}
          <div className="absolute inset-0 bg-linear-to-br from-white/10 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

          {errorMessage && (
            <div className="p-4 bg-linear-to-r from-red-500/20 to-pink-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm backdrop-blur-sm flex items-start gap-3 relative z-10">
              <span className="text-lg mt-0.5">✕</span>
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div className="relative">
              <label className="block text-gray-200 text-sm font-semibold mb-2 ml-1">
                Username or Email
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="john_doe or john@example.com"
                className="w-full px-5 py-3.5 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/30 focus:outline-none transition backdrop-blur-sm placeholder-gray-500 font-medium"
              />
            </div>

            <div className="relative">
              <label className="block text-gray-200 text-sm font-semibold mb-2 ml-1">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-5 py-3.5 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/30 focus:outline-none transition backdrop-blur-sm placeholder-gray-500 font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full mt-8 bg-linear-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 disabled:from-gray-500 disabled:to-gray-600 text-white font-bold py-3.5 rounded-xl transition transform hover:scale-[1.02] disabled:scale-100 shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <span>→</span>
                </>
              )}
            </button>
          </form>

          {/* Divider with text */}
          <div className="relative my-8 z-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full h-px bg-linear-to-r from-purple-500/0 via-purple-500/30 to-purple-500/0"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-slate-800/80 text-gray-400 text-xs uppercase tracking-widest">New Here?</span>
            </div>
          </div>

          {/* Sign up button */}
          <button
            onClick={() => navigate('/register')}
            className="w-full border-2 border-purple-500/50 hover:border-pink-500 text-gray-300 hover:text-white font-semibold py-3.5 rounded-xl transition backdrop-blur-sm hover:bg-purple-500/10 active:scale-95 relative z-10"
          >
            Create Account
          </button>
        </div>

        {/* Footer text */}
        <p className="text-gray-400 text-center mt-8 text-sm leading-relaxed">
          Millions of couples planning their perfect moments together 💜
        </p>
      </div>
    </div>
  );
}
