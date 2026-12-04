import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts';

export function FinalCtaFooter() {
  const { user } = useAuth();

  return (
    <>
      {/* Final CTA */}
      <section className="relative overflow-hidden py-20 sm:py-24 border-b border-white/[0.06]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              'radial-gradient(ellipse at bottom, rgba(14, 165, 233, 0.14) 0%, transparent 65%)',
          }}
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="text-3xl sm:text-5xl font-bold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Crie seu primeiro link inteligente em menos de 30 segundos
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto">
            Sem cartão de crédito para começar. Configure regras por sistema
            operacional e acompanhe os cliques em tempo real.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? '/dashboard/dynamic-links/create' : '/login'}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#0EA5E9] hover:bg-[#00BFFF] text-[#0B0B0B] font-semibold text-sm transition-all duration-150 shadow-[0_0_32px_rgba(14,165,233,0.34)] whitespace-nowrap shrink-0"
            >
              Criar Link Grátis
              <ArrowRight size={16} />
            </Link>
            <a
              href="#api-docs"
              className="px-6 py-3.5 rounded-lg bg-[#1E1E1E]/80 hover:bg-[#1E1E1E] border border-white/[0.08] text-sm font-medium text-neutral-200 transition-colors whitespace-nowrap shrink-0"
            >
              Ver Documentação API
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B0B0B] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-white/[0.08]">
            <div>
              <div className="flex items-center gap-2.5 text-white font-semibold">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#1E1E1E] border border-white/[0.1]">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="6"
                      cy="12"
                      r="2.5"
                      stroke="#0EA5E9"
                      strokeWidth="2"
                    />
                    <circle
                      cx="18"
                      cy="6"
                      r="2.5"
                      stroke="#00FF7F"
                      strokeWidth="2"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="2.5"
                      stroke="#0EA5E9"
                      strokeWidth="2"
                    />
                    <path
                      d="M8.3 10.8L15.7 7.2M8.3 13.2L15.7 16.8"
                      stroke="rgba(255,255,255,0.65)"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span>Dynamic Link</span>
              </div>
              <p className="mt-2 text-xs text-neutral-500">
                Roteamento inteligente de links, deep linking contextual e
                telemetria em tempo real.
              </p>
            </div>

            <nav
              aria-label="Links do rodapé"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-400"
            >
              <a
                href="#como-funciona"
                className="hover:text-white transition-colors"
              >
                Como Funciona
              </a>
              <a href="#recursos" className="hover:text-white transition-colors">
                Recursos
              </a>
              <a href="#precos" className="hover:text-white transition-colors">
                Preços
              </a>
              <a href="#api-docs" className="hover:text-white transition-colors">
                Documentação API
              </a>
              <Link
                to={user ? '/dashboard' : '/login'}
                className="hover:text-white transition-colors"
              >
                {user ? 'Dashboard' : 'Entrar'}
              </Link>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
            <p>© {new Date().getFullYear()} Dynamic Link. Todos os direitos reservados.</p>
            <div className="font-mono text-[#00FF7F]">
              ● All systems operational
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
