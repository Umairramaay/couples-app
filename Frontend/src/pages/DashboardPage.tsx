import { useAuthContext } from '../context/AuthContext';
import { useLogout, useCurrentUser } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const logoutMutation = useLogout();
  const { data: currentUser, isLoading, isError } = useCurrentUser();

  const displayUser = currentUser || user;

  const handleLogout = () => {
    logoutMutation.mutate();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 to-black">
      {/* Navigation Bar */}
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-semibold transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex justify-center items-center min-h-96">
            <div className="text-gray-400">Loading user data...</div>
          </div>
        ) : isError ? (
          <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded p-4 text-red-200">
            Failed to load user data. Please try refreshing.
          </div>
        ) : displayUser ? (
          <div className="bg-gray-800 rounded-lg shadow-lg p-8 border border-gray-700">
            <h2 className="text-3xl font-bold text-white mb-6">Welcome, {displayUser.username}! 👋</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* User Info Card */}
              <div className="bg-gray-700 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-gray-300 mb-4">Profile Information</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-400 text-sm">Username</p>
                    <p className="text-white font-medium">{displayUser.username}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Email</p>
                    <p className="text-white font-medium">{displayUser.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">User ID</p>
                    <p className="text-white font-medium">#{displayUser.id}</p>
                  </div>
                </div>
              </div>

              {/* Member Since Card */}
              <div className="bg-gray-700 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-gray-300 mb-4">Member Since</h3>
                <div className="text-white">
                  <p className="text-2xl font-bold">
                    {new Date(displayUser.date_joined).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-gray-400 text-sm mt-2">
                    {new Date(displayUser.date_joined).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>

              {/* Auth Status Card */}
              <div className="bg-linear-to-br from-green-600 to-green-700 rounded-lg p-6 border border-green-500">
                <h3 className="text-lg font-semibold text-white mb-4">Status</h3>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-300 rounded-full animate-pulse mr-3"></div>
                  <span className="text-white font-medium">Authenticated ✓</span>
                </div>
                <p className="text-green-100 text-sm mt-4">
                  Your session is secure and valid.
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8 bg-gray-700 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold text-gray-300 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold transition">
                  Edit Profile
                </button>
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold transition">
                  Change Password
                </button>
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold transition">
                  Account Settings
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-500 bg-opacity-20 border border-yellow-500 rounded p-4 text-yellow-200">
            No user data available. Please log in again.
          </div>
        )}
      </div>
    </div>
  );
}
