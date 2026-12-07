import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth, useUser } from '../contexts';
import { BillingSection } from './billing-section';

export function Header() {
  const { logout } = useAuth();
  const { profile, role, setData } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const toggleMenu = () => setMenuOpen((prev) => !prev);

  const isActive = (path: string) =>
    path === '/dashboard'
      ? location.pathname === '/dashboard'
      : location.pathname.startsWith(path);

  const navItems = [
    { label: 'Home', to: '/dashboard', visible: true },
    { label: 'Profile', to: '/dashboard/profile', visible: true },
    { label: 'Users', to: '/dashboard/users', visible: role === 'system-admin' },
    { label: 'Apps', to: '/dashboard/apps', visible: role !== 'system-admin' },
    {
      label: 'Dynamic Links',
      to: '/dashboard/dynamic-links',
      visible: role !== 'system-admin',
    },
    {
      label: 'Billing',
      to: '/dashboard/billing',
      visible: role !== 'system-admin',
    },
  ].filter((item) => item.visible);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0B0B0B]/80 backdrop-blur-xl border-b border-white/[0.08] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 text-white font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] rounded-md"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#1E1E1E] border border-white/[0.1]">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="6" cy="12" r="2.5" stroke="#0EA5E9" strokeWidth="2" />
              <circle cx="18" cy="6" r="2.5" stroke="#00FF7F" strokeWidth="2" />
              <circle cx="18" cy="18" r="2.5" stroke="#0EA5E9" strokeWidth="2" />
              <path
                d="M8.3 10.8L15.7 7.2M8.3 13.2L15.7 16.8"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="text-[16px]">Dynamic Link</span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-4 lg:gap-7 text-sm font-medium text-neutral-400"
        >
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b focus-visible:outline-none focus-visible:text-white ${
                  active
                    ? 'text-white border-[#0EA5E9]'
                    : 'border-transparent hover:text-white hover:border-[#0EA5E9]/60'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5 lg:gap-3 shrink-0">
          {profile && (
            <span className="text-sm text-neutral-400 truncate max-w-[160px] hidden xl:inline">
              Olá, <strong className="font-medium text-white">{profile.name}</strong>
            </span>
          )}
          {role === 'system-admin' && (
            <span className="text-xs font-medium rounded-md bg-[#0EA5E9]/15 text-[#0EA5E9] border border-[#0EA5E9]/30 px-2.5 py-1 whitespace-nowrap shrink-0">
              Admin
            </span>
          )}
          {role === 'user' && <BillingSection />}
          {role !== 'system-admin' && (
            <Link
              to="/dashboard/dynamic-links/create"
              className="px-4 py-2 text-sm font-semibold text-[#0B0B0B] bg-[#0EA5E9] hover:bg-[#00BFFF] rounded-lg transition-all duration-150 shadow-[0_0_24px_rgba(14,165,233,0.28)] whitespace-nowrap shrink-0"
            >
              Criar Link
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              setData(null);
              logout();
            }}
            className="px-4 py-2 text-sm font-medium text-neutral-300 hover:text-white rounded-lg border border-white/[0.1] hover:bg-[#1E1E1E] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Sair
          </button>
        </div>

        <button
          type="button"
          onClick={toggleMenu}
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-neutral-300 hover:text-white hover:bg-[#1E1E1E] border border-white/[0.08] transition-colors"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#0B0B0B]/95 backdrop-blur-xl border-b border-white/[0.08] px-4 pb-5 pt-2">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className={`px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    active
                      ? 'text-white bg-[#1E1E1E] border-l-2 border-[#0EA5E9]'
                      : 'text-neutral-300 hover:text-white hover:bg-[#1E1E1E]/70'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 pt-4 border-t border-white/[0.08] flex flex-col gap-2.5">
            {profile && (
              <div className="px-1 text-sm text-neutral-400">
                Olá, <strong className="font-medium text-white">{profile.name}</strong>
              </div>
            )}
            {role !== 'system-admin' && (
              <Link
                to="/dashboard/dynamic-links/create"
                onClick={() => setMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 text-sm font-semibold text-[#0B0B0B] bg-[#0EA5E9] hover:bg-[#00BFFF] rounded-lg"
              >
                Criar Link
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setData(null);
                logout();
              }}
              className="w-full text-center px-4 py-2.5 text-sm font-medium text-neutral-200 border border-white/[0.1] rounded-lg hover:bg-[#1E1E1E]"
            >
              Sair
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
