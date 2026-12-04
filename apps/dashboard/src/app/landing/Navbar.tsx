import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts';

const NAV_LINKS = [
  { label: 'Como Funciona', href: '#como-funciona' },
  { label: 'Recursos', href: '#recursos' },
  { label: 'Preços', href: '#precos' },
  { label: 'Documentação API', href: '#api-docs' },
];

export function Navbar() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0B0B0B]/80 backdrop-blur-xl border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <a
          href="#top"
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
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-400"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#0EA5E9]/60 focus-visible:outline-none focus-visible:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            to={user ? '/dashboard' : '/login'}
            className="px-4 py-2 text-sm font-medium text-neutral-300 hover:text-white rounded-lg border border-transparent hover:border-white/[0.1] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            {user ? 'Dashboard' : 'Entrar'}
          </Link>
          <Link
            to={user ? '/dashboard/dynamic-links/create' : '/login'}
            className="px-4 py-2 text-sm font-semibold text-[#0B0B0B] bg-[#0EA5E9] hover:bg-[#00BFFF] rounded-lg transition-all duration-150 shadow-[0_0_24px_rgba(14,165,233,0.28)] whitespace-nowrap shrink-0"
          >
            Criar Link Grátis
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-neutral-300 hover:text-white hover:bg-[#1E1E1E] border border-white/[0.08] transition-colors"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#0B0B0B]/95 backdrop-blur-xl border-b border-white/[0.08] px-4 pb-5 pt-2">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-neutral-300 hover:text-white hover:bg-[#1E1E1E]/70 rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 pt-4 border-t border-white/[0.08] flex flex-col gap-2.5">
            <Link
              to={user ? '/dashboard' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2.5 text-sm font-medium text-neutral-200 border border-white/[0.1] rounded-lg hover:bg-[#1E1E1E]"
            >
              {user ? 'Ir para o Dashboard' : 'Entrar'}
            </Link>
            <Link
              to={user ? '/dashboard/dynamic-links/create' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2.5 text-sm font-semibold text-[#0B0B0B] bg-[#0EA5E9] hover:bg-[#00BFFF] rounded-lg"
            >
              Criar Link Grátis
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
