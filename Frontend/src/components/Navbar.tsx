import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '../hooks/useAuth';
import { useCurrentCouple } from '../hooks/useCouple';
import { useAuthContext } from '../context/AuthContext';

export function Navbar() {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();
  const { setUser } = useAuthContext();
  const { data: couple } = useCurrentCouple();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    setUser(null);
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate('/login');
      },
    });
  };

  const partnerName = couple
    ? user.id === couple.user_a?.id
      ? couple.user_b?.username
      : couple.user_a?.username
    : null;

  const navItems = [
    { label: 'Home', href: '/home' },
    { label: 'Wishlist', href: '/wishlist' },
    { label: 'Planned Dates', href: '/planned-dates' },
    { label: '💌 Letters', href: '/letters' },
    { label: 'Profile', href: '/dashboard' },
  ];

  return (
    <nav className="bg-linear-to-r from-purple-600 to-pink-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Title */}
          <div className="shrink-0">
            <button
              onClick={() => navigate('/home')}
              className="text-white text-xl font-bold hover:text-purple-100 transition"
            >
              💑 Couples App
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className="text-white hover:text-pink-100 px-3 py-2 rounded-md text-sm font-medium transition hover:bg-black/10"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* User Info and Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-white text-sm">{user.username}</span>
              {partnerName && (
                <span className="bg-white bg-opacity-90 text-purple-700 px-2 py-1 rounded text-xs font-medium">
                  💑 {partnerName}
                </span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="bg-white text-purple-600 hover:bg-purple-50 px-4 py-2 rounded-md text-sm font-medium transition"
            >
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {partnerName && (
              <span className="bg-white bg-opacity-90 text-purple-700 px-2 py-1 rounded text-xs font-medium">
                💑 {partnerName}
              </span>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:text-pink-100 px-3 py-2 rounded-md text-sm font-medium transition hover:bg-black/10"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => {
                  navigate(item.href);
                  setIsOpen(false);
                }}
                className="block w-full text-left text-white hover:text-pink-100 px-3 py-2 rounded-md text-sm font-medium transition hover:bg-black/10"
              >
                {item.label}
              </button>
            ))}
            <hr className="border-white border-opacity-20 my-2" />
            <div className="px-3 py-2 text-white text-sm">{user.username}</div>
            <button
              onClick={() => {
                handleLogout();
                setIsOpen(false);
              }}
              className="block w-full text-left bg-white text-purple-600 hover:bg-purple-50 px-3 py-2 rounded-md text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
