import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { queryClient } from './services/queryClient';
import { ProtectedLayout } from './components/ProtectedLayout';
import { ToastContainer } from './components/ToastContainer';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TogetherPage from './pages/TogetherPage';
import LettersPage from './pages/LettersPage';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <ToastContainer />
            <Routes>
              {/* Public */}
              <Route path="/login"    element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected */}
              <Route
                path="/home"
                element={
                  <ProtectedLayout>
                    <TogetherPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/letters"
                element={
                  <ProtectedLayout>
                    <LettersPage />
                  </ProtectedLayout>
                }
              />

              {/* Legacy redirects */}
              <Route path="/together"      element={<Navigate to="/home" replace />} />
              <Route path="/wishlist"      element={<Navigate to="/home?tab=wishlist" replace />} />
              <Route path="/planned-dates" element={<Navigate to="/home?tab=dates" replace />} />
              <Route path="/dashboard"     element={<Navigate to="/home" replace />} />

              {/* Default */}
              <Route path="/"  element={<Navigate to="/home" replace />} />
              <Route path="*"  element={<Navigate to="/home" replace />} />
            </Routes>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
