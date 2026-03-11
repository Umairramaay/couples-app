import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { queryClient } from './services/queryClient';
import { ProtectedLayout } from './components/ProtectedLayout';
import { ToastContainer } from './components/ToastContainer';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import HomePage from './pages/HomePage';
import WishlistPage from './pages/WishlistPage';
import PlannedDatesPage from './pages/PlannedDatesPage';
import LettersPage from './pages/LettersPage';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <ToastContainer />
            <div className="min-h-screen bg-gray-50">
              <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected Routes */}
              <Route
                path="/home"
                element={
                  <ProtectedLayout>
                    <HomePage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedLayout>
                    <WishlistPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/planned-dates"
                element={
                  <ProtectedLayout>
                    <PlannedDatesPage />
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
              <Route
                path="/dashboard"
                element={
                  <ProtectedLayout>
                    <DashboardPage />
                  </ProtectedLayout>
                }
              />

              {/* Root redirect */}
              <Route path="/" element={<Navigate to="/home" replace />} />

              {/* 404 catch-all */}
              <Route path="*" element={<Navigate to="/home" replace />} />
              </Routes>
            </div>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}