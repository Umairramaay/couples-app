import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRegister, useCountryCodes } from '../hooks/useAuth';
import { CountrySelector } from '../components/CountrySelector';
import type { CountryCode, ApiError } from '../types/auth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { mutate: register, isPending, error: apiError } = useRegister();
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
      const country = countryCodes?.country_codes.find((c) => c.code === value);
      setSelectedCountry(country || null);
    }

    if (name === 'phone_number') {
      // Only allow digits
      const digitsOnly = value.replace(/\D/g, '');
      setFormData((prev) => ({
        ...prev,
        [name]: digitsOnly,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear field-specific error when user starts typing
    setValidationErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    if (!formData.password2) {
      errors.password2 = 'Password confirmation is required';
    } else if (formData.password !== formData.password2) {
      errors.password2 = 'Passwords do not match';
    }

    if (!formData.country_code) {
      errors.country_code = 'Country code is required';
    }

    if (!formData.phone_number) {
      errors.phone_number = 'Phone number is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    register(formData, {
      onSuccess: () => {
        navigate('/dashboard');
      },
      onError: (err: any) => {
        const apiErrors = err?.response?.data as ApiError | undefined;
        if (apiErrors) {
          const newErrors: Record<string, string> = {};
          for (const [key, value] of Object.entries(apiErrors)) {
            if (Array.isArray(value)) {
              newErrors[key] = value[0];
            } else {
              newErrors[key] = value;
            }
          }
          setValidationErrors(newErrors);
        }
      },
    });
  };

  const isFormValid = () => {
    return (
      formData.username &&
      formData.email &&
      formData.password &&
      formData.password2 &&
      formData.country_code &&
      formData.phone_number &&
      formData.password === formData.password2 &&
      formData.password.length >= 8
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-900 to-black">
      <div className="w-full max-w-md p-8 bg-gray-800 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-white mb-6 text-center">Create Account</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="john_doe"
              autoComplete="off"
              className={`w-full px-4 py-2 bg-gray-700 text-white rounded border ${
                validationErrors.username ? 'border-red-500' : 'border-gray-600'
              } focus:border-blue-500 focus:outline-none transition`}
            />
            {validationErrors.username && (
              <p className="text-red-400 text-sm mt-1">{validationErrors.username}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@example.com"
              autoComplete="off"
              className={`w-full px-4 py-2 bg-gray-700 text-white rounded border ${
                validationErrors.email ? 'border-red-500' : 'border-gray-600'
              } focus:border-blue-500 focus:outline-none transition`}
            />
            {validationErrors.email && (
              <p className="text-red-400 text-sm mt-1">{validationErrors.email}</p>
            )}
          </div>

          {/* Country Code and Phone Number */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Phone Number</label>
            <div className="flex gap-3">
              {/* Country Code Selector */}
              <div className="w-32">
                <CountrySelector
                  countryCodes={countryCodes}
                  selectedCode={formData.country_code}
                  onSelect={(code) => {
                    handleChange({
                      target: { name: 'country_code', value: code },
                    } as React.ChangeEvent<HTMLInputElement>);
                  }}
                  isLoading={loadingCodes}
                  error={validationErrors.country_code}
                />
              </div>

              {/* Phone Number Input */}
              <div className="flex-1">
                <input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  placeholder={selectedCountry?.example || 'Phone number'}
                  className={`w-full px-4 py-2 bg-gray-700 text-white rounded border ${
                    validationErrors.phone_number ? 'border-red-500' : 'border-gray-600'
                  } focus:border-blue-500 focus:outline-none transition`}
                />
              </div>
            </div>

            {/* Combined error messages and description */}
            <div className="mt-2">
              {selectedCountry && (
                <p className="text-gray-400 text-xs mb-1">{selectedCountry.description}</p>
              )}
              {validationErrors.phone_number && (
                <p className="text-red-400 text-sm">{validationErrors.phone_number}</p>
              )}
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              autoComplete="new-password"
              className={`w-full px-4 py-2 bg-gray-700 text-white rounded border ${
                validationErrors.password ? 'border-red-500' : 'border-gray-600'
              } focus:border-blue-500 focus:outline-none transition`}
            />
            {validationErrors.password && (
              <p className="text-red-400 text-sm mt-1">{validationErrors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Confirm Password</label>
            <div className="flex items-center gap-2">
              <input
                type="password"
                name="password2"
                value={formData.password2}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="new-password"
                className={`flex-1 px-4 py-2 bg-gray-700 text-white rounded border ${
                  validationErrors.password2 ? 'border-red-500' : 'border-gray-600'
                } focus:border-blue-500 focus:outline-none transition`}
              />
              {formData.password && formData.password2 && formData.password === formData.password2 && (
                <span className="text-green-400 text-sm">✓</span>
              )}
            </div>
            {validationErrors.password2 && (
              <p className="text-red-400 text-sm mt-1">{validationErrors.password2}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending || !isFormValid() || loadingCodes}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-semibold py-2 rounded transition mt-6"
          >
            {isPending ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-gray-400 text-center mt-4">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-blue-400 hover:text-blue-300 font-semibold"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}
