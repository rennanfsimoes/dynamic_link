import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth, usePlans } from '../../contexts';
import { isValidEmail } from '../../utils/form-validation';

export function PricingSection() {
  const { user } = useAuth();
  const { plans } = usePlans();
  const [annual, setAnnual] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactEmail, setContactEmail] = useState('');
  const [contactCompany, setContactCompany] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const backendPlan = plans[0];
  const monthlyProCents = backendPlan?.monthly_cost_cents ?? 4900;
  const proPrice = annual
    ? Math.round((monthlyProCents * 0.8) / 100)
    : Math.round(monthlyProCents / 100);

  const proLink = backendPlan
    ? user
      ? `/dashboard/subscription?subscribeTo=${backendPlan.id}`
      : `/login?subscribeTo=${backendPlan.id}`
    : user
    ? '/dashboard/subscription'
    : '/login';

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(contactEmail)) {
      setContactError('Informe um e-mail corporativo válido.');
      return;
    }
    setContactError(null);
    setContactSent(true);
    toast.success('Solicitação recebida! Nossa engenharia responderá em breve.');
  };

  return (
    <section
      id="precos"
      className="py-20 sm:py-24 border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2
              className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Preços transparentes, sem surpresas por clique
            </h2>
            <p className="mt-3 text-base text-neutral-400 leading-relaxed">
              Comece grátis em segundos e escale para domínios customizados e
              regras avançadas quando sua operação pedir.
            </p>
          </div>

          {/* Billing Cycle Toggle */}
          <div
            role="group"
            aria-label="Ciclo de cobrança"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#1E1E1E]/80 border border-white/[0.08] self-start md:self-auto"
          >
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                !annual
                  ? 'bg-[#0EA5E9] text-[#0B0B0B] font-semibold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                annual
                  ? 'bg-[#0EA5E9] text-[#0B0B0B] font-semibold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Anual · 20% off
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Tier 1: Starter */}
          <div className="rounded-2xl bg-[#1E1E1E]/70 backdrop-blur-md border border-white/[0.08] hover:border-white/[0.16] transition-all duration-150 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">Starter</h3>
              <p className="mt-1.5 text-sm text-neutral-400">
                Ideal para criadores e testes iniciais de roteamento.
              </p>

              <div className="mt-6 flex items-baseline gap-1.5 font-mono tabular-nums">
                <span className="text-4xl font-bold text-white">Grátis</span>
                <span className="text-sm text-neutral-500">· R$ 0/mês</span>
              </div>

              <ul className="mt-8 space-y-3.5 text-sm text-neutral-300">
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Até 1.000 cliques/mês</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>10 links dinâmicos ativos</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Analytics básico por dispositivo</span>
                </li>
              </ul>
            </div>

            <Link
              to={user ? '/dashboard' : '/login'}
              className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 rounded-lg bg-[#0B0B0B] hover:bg-[#141414] border border-white/[0.12] text-sm font-semibold text-white transition-colors"
            >
              Começar Grátis
            </Link>
          </div>

          {/* Tier 2: Pro (Highlighted) */}
          <div className="rounded-2xl bg-[#1E1E1E]/95 backdrop-blur-md border border-[#0EA5E9]/70 p-6 sm:p-8 flex flex-col justify-between shadow-[0_0_48px_rgba(14,165,233,0.14)]">
            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-white">Pro</h3>
                <span className="text-xs font-mono font-medium text-[#0EA5E9]">
                  Mais escolhido
                </span>
              </div>
              <p className="mt-1.5 text-sm text-neutral-300">
                Para times de produto, growth e apps mobile em produção.
              </p>

              <div className="mt-6 flex items-baseline gap-1.5 font-mono tabular-nums">
                <span className="text-4xl font-bold text-white">
                  R$ {proPrice}
                </span>
                <span className="text-sm text-neutral-400">
                  /mês{annual ? ' (cobrado anualmente)' : ''}
                </span>
              </div>

              <ul className="mt-8 space-y-3.5 text-sm text-neutral-200">
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Cliques ilimitados sem throttling</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Domínios customizados com SSL automático</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Regras por dispositivo, idioma e país</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Analytics e telemetria em tempo real</span>
                </li>
              </ul>
            </div>

            <Link
              to={proLink}
              className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 rounded-lg bg-[#0EA5E9] hover:bg-[#00BFFF] text-sm font-semibold text-[#0B0B0B] transition-colors shadow-[0_0_24px_rgba(14,165,233,0.3)]"
            >
              Assinar Plano Pro
            </Link>
          </div>

          {/* Tier 3: Scale / API */}
          <div className="rounded-2xl bg-[#1E1E1E]/70 backdrop-blur-md border border-white/[0.08] hover:border-white/[0.16] transition-all duration-150 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">Scale / API</h3>
              <p className="mt-1.5 text-sm text-neutral-400">
                Para alto volume de requisições e integração direta via API.
              </p>

              <div className="mt-6 flex items-baseline gap-1.5 font-mono">
                <span className="text-4xl font-bold text-white">Sob medida</span>
              </div>

              <ul className="mt-8 space-y-3.5 text-sm text-neutral-300">
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Rate limit dedicado e edge clusters isolados</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Webhooks em tempo real e streaming de eventos</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>SLA corporativo de 99.99% e suporte prioritário</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check size={16} className="text-[#00FF7F] shrink-0" />
                  <span>Múltiplos workspaces e controle de acesso</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                setContactSent(false);
                setContactError(null);
                setContactOpen(true);
              }}
              className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 rounded-lg bg-[#0B0B0B] hover:bg-[#141414] border border-white/[0.12] text-sm font-semibold text-white transition-colors"
            >
              Falar com Engenharia
            </button>
          </div>
        </div>
      </div>

      {/* Scale / Enterprise Contact Modal */}
      {contactOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="scale-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#1E1E1E] border border-white/[0.1] p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <h3
                id="scale-modal-title"
                className="text-lg font-semibold text-white"
              >
                Plano Scale / API
              </h3>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="Fechar janela"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X size={18} />
              </button>
            </div>

            {contactSent ? (
              <div className="py-6 space-y-4">
                <p className="text-sm text-[#00FF7F] font-medium">
                  Solicitação enviada com sucesso.
                </p>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  Um engenheiro da equipe Dynamic Link entrará em contato pelo
                  e-mail <span className="font-mono text-white">{contactEmail}</span>{' '}
                  para dimensionar sua cota de requisições.
                </p>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="w-full py-2.5 rounded-lg bg-[#0EA5E9] text-[#0B0B0B] font-semibold text-sm"
                >
                  Concluir
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="scale-email"
                    className="block text-xs font-medium text-neutral-300 mb-1.5"
                  >
                    E-mail corporativo *
                  </label>
                  <input
                    id="scale-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => {
                      setContactEmail(e.target.value);
                      if (contactError) setContactError(null);
                    }}
                    placeholder="engenharia@suaempresa.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0B] border border-white/[0.1] text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-[#0EA5E9]"
                  />
                  {contactError && (
                    <p className="mt-1.5 text-xs text-[#FF5722]">
                      {contactError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="scale-company"
                    className="block text-xs font-medium text-neutral-300 mb-1.5"
                  >
                    Empresa / Volume estimado mensal
                  </label>
                  <input
                    id="scale-company"
                    type="text"
                    value={contactCompany}
                    onChange={(e) => setContactCompany(e.target.value)}
                    placeholder="Ex: Fintech X · 5M cliques/mês"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0B] border border-white/[0.1] text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-[#0EA5E9]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setContactOpen(false)}
                    className="px-4 py-2 rounded-lg text-sm text-neutral-300 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#0EA5E9] hover:bg-[#00BFFF] text-[#0B0B0B] text-sm font-semibold transition-colors"
                  >
                    Solicitar contato
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
