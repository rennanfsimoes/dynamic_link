import { Menu, X, LayoutDashboard, User, Users, Smartphone, Link2, CreditCard, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth, useUser } from '../contexts';
import { BillingSection } from './billing-section';

export function Header() {
  const { logout } = useAuth();
  const { profile, role, setData } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-[#0B0B0B]/80 backdrop-blur-xl border-b border-white/10 w-full text-white">
      <div className="max-w-[96rem] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-18">
          {/* Left: Logo + Links */}
          <div className="flex items-center space-x-6">
            <Link to="/dashboard" className="flex items-center gap-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-[1px] shadow-lg shadow-blue-500/20 group-hover:scale-105 transition">
                <div className="h-full w-full bg-[#0B0B0B] rounded-[11px] flex items-center justify-center">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 font-black text-base">D</span>
                </div>
              </div>
              <span className="font-bold text-base tracking-tight text-white group-hover:text-blue-400 transition hidden sm:inline">DynamicLink</span>
            </Link>

            <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
              <Link
                to="/dashboard"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/dashboard')
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <LayoutDashboard size={15} />
                Home
              </Link>
              <Link
                to="/dashboard/profile"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/dashboard/profile')
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <User size={15} />
                Profile
              </Link>
              {role === 'system-admin' && (
                <Link
                  to="/dashboard/users"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive('/dashboard/users')
                      ? 'bg-white/10 text-white shadow-inner'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Users size={15} />
                  Users
                </Link>
              )}
              {role !== 'system-admin' && (
                <>
                  <Link
                    to="/dashboard/apps"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive('/dashboard/apps')
                        ? 'bg-white/10 text-white shadow-inner'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Smartphone size={15} />
                    Apps
                  </Link>
                  <Link
                    to="/dashboard/dynamic-links"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive('/dashboard/dynamic-links')
                        ? 'bg-white/10 text-white shadow-inner'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Link2 size={15} />
                    Dynamic Links
                  </Link>
                  <Link
                    to="/dashboard/billing"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive('/dashboard/billing')
                        ? 'bg-white/10 text-white shadow-inner'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <CreditCard size={15} />
                    Billing
                  </Link>
                </>
              )}
            </nav>
          </div>

          {/* Right: Greeting + Billing + Logout */}
          <div className="hidden md:flex items-center space-x-3">
            {profile && (
              <span className="text-xs lg:text-sm text-gray-300 truncate max-w-[200px]">
                Olá, <strong className="text-white">{profile.name}</strong>
              </span>
            )}
            {role === 'system-admin' && (
              <span className="text-xs font-semibold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2.5 py-0.5">
                Admin
              </span>
            )}
            {role === 'user' && <BillingSection />}

            <button
              onClick={() => {
                setData(null);
                logout();
              }}
              className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs lg:text-sm font-medium px-3.5 py-2 rounded-lg transition border border-white/10"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            {role === 'system-admin' && (
              <span className="text-xs font-semibold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2.5 py-0.5">
                Admin
              </span>
            )}
            <button
              onClick={toggleMenu}
              className="p-2 rounded-lg bg-white/5 text-gray-300 hover:text-white"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-[#121212] border-t border-white/10 px-4 py-6 space-y-4">
          <nav className="flex flex-col space-y-2">
            <Link
              to="/dashboard"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition"
              onClick={() => setMenuOpen(false)}
            >
              <LayoutDashboard size={18} />
              Home
            </Link>
            <Link
              to="/dashboard/profile"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition"
              onClick={() => setMenuOpen(false)}
            >
              <User size={18} />
              Profile
            </Link>
            {role === 'system-admin' && (
              <Link
                to="/dashboard/users"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition"
                onClick={() => setMenuOpen(false)}
              >
                <Users size={18} />
                Users
              </Link>
            )}
            {role !== 'system-admin' && (
              <>
                <Link
                  to="/dashboard/apps"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition"
                  onClick={() => setMenuOpen(false)}
                >
                  <Smartphone size={18} />
                  Apps
                </Link>
                <Link
                  to="/dashboard/dynamic-links"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition"
                  onClick={() => setMenuOpen(false)}
                >
                  <Link2 size={18} />
                  Dynamic Links
                </Link>
                <Link
                  to="/dashboard/billing"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition"
                  onClick={() => setMenuOpen(false)}
                >
                  <CreditCard size={18} />
                  Billing
                </Link>
              </>
            )}
          </nav>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            {profile && (
              <span className="text-sm text-gray-400">
                {profile.name}
              </span>
            )}
            <button
              onClick={() => {
                setMenuOpen(false);
                setData(null);
                logout();
              }}
              className="flex items-center gap-2 bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-500/30 transition"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
