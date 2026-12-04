import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useUser } from '../contexts';
import { BillingSection } from './billing-section';

export function Header() {
  const { logout } = useAuth();
  const { profile, role, setData } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <header className="bg-white shadow-md w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left: Logo + Links */}
          <div className="flex items-center">
            <Link to="/" className="text-gray-700 hover:text-blue-600">
              <img src="/logo.png" alt="Logo" className="h-10 w-auto mr-4" />
            </Link>
            <nav className="hidden md:flex space-x-6">
              <Link
                to="/dashboard"
                className="text-gray-700 hover:text-blue-600"
              >
                Home
              </Link>
              <Link
                to="/dashboard/profile"
                className="text-gray-700 hover:text-blue-600"
              >
                Profile
              </Link>
              {role === 'system-admin' && (
                <Link
                  to="/dashboard/users"
                  className="text-gray-700 hover:text-blue-600"
                >
                  Users
                </Link>
              )}
              {role !== 'system-admin' && (
                <>
                  <Link
                    to="/dashboard/apps"
                    className="text-gray-700 hover:text-blue-600"
                  >
                    Apps
                  </Link>
                  <Link
                    to="/dashboard/dynamic-links"
                    className="text-gray-700 hover:text-blue-600"
                  >
                    Dynamic Links
                  </Link>
                  <Link
                    to="/dashboard/billing"
                    className="text-gray-700 hover:text-blue-600"
                  >
                    Billing
                  </Link>
                </>
              )}
            </nav>
          </div>

          {/* Right: Greeting + Billing + Logout */}
          <div className="hidden md:flex items-center space-x-4">
            {profile && (
              <span className="text-gray-700">
                Hello, <strong>{profile.name}</strong>
              </span>
            )}
            {role === 'system-admin' && (
              <span className="text-gray-700 rounded-full bg-blue-800 text-white px-2 py-1">
                Admin
              </span>
            )}
            {role === 'user' && <BillingSection />}

            <button
              onClick={() => {
                setData(null);
                logout();
              }}
              className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition"
            >
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center">
            {role === 'system-admin' && (
              <span className="text-gray-700 rounded-full bg-blue-800 text-white px-2 py-1 mr-2">
                Admin
              </span>
            )}
            <button onClick={toggleMenu}>
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <nav className="flex flex-col space-y-2 p-4">
            <Link
              to="/dashboard"
              className="text-gray-700 hover:text-blue-600"
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/dashboard/profile"
              className="text-gray-700 hover:text-blue-600"
              onClick={() => setMenuOpen(false)}
            >
              Profile
            </Link>
            {role === 'system-admin' && (
              <Link
                to="/dashboard/users"
                className="text-gray-700 hover:text-blue-600"
                onClick={() => setMenuOpen(false)}
              >
                Users
              </Link>
            )}
            {role !== 'system-admin' && (
              <>
                <Link
                  to="/dashboard/apps"
                  className="text-gray-700 hover:text-blue-600"
                  onClick={() => setMenuOpen(false)}
                >
                  Apps
                </Link>
                <Link
                  to="/dashboard/dynamic-links"
                  className="text-gray-700 hover:text-blue-600"
                  onClick={() => setMenuOpen(false)}
                >
                  Dynamic Links
                </Link>
                <Link
                  to="/dashboard/billing"
                  className="text-gray-700 hover:text-blue-600"
                  onClick={() => setMenuOpen(false)}
                >
                  Billing
                </Link>
              </>
            )}

            {/* <div className="pt-2 border-t border-gray-200">
              <BillingSection />
            </div> */}

            <button
              onClick={() => {
                setMenuOpen(false);
                setData(null);
                logout();
              }}
              className="text-left bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition"
            >
              Logout
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
