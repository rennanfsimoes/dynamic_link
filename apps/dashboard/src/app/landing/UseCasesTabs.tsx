import { ArrowRight, Code, Megaphone, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts';

type UseCaseId = 'creators' | 'growth' | 'engineering';

const USE_CASES: Record<
  UseCaseId,
  {
    tabLabel: string;
    title: string;
    description: string;
    bullets: string[];
    exampleSlug: string;
    exampleFlow: string;
    metricLabel: string;
    metricValue: string;
    icon: typeof Smartphone;
  }
> = {
  creators: {
    tabLabel: 'Criadores & Social Media',
    title: 'Escape do navegador interno de redes sociais',
    description:
      'Quando um seguidor toca no link da sua bio no Instagram ou TikTok, o Dynamic Link aciona o app nativo (YouTube, Spotify, Mercado Livre ou seu próprio app) sem pedir login novamente.',
    bullets: [
      'Abertura direta no aplicativo nativo em iOS e Android',
      'Um único link na bio para trocar campanhas sem editar o perfil',
      'QR Codes dinâmicos para lives, eventos presenciais e podcasts',
    ],
    exampleSlug: 'dlink.io/bio-oficial',
    exampleFlow: 'TikTok Webview → Universal Link → App Nativo (logado)',
    metricLabel: 'Aumento médio em conversão no checkout mobile',
    metricValue: '+38%',
    icon: Smartphone,
  },
  growth: {
    tabLabel: 'Times de Growth & Tráfego Pago',
    title: 'Testes A/B de destino e preservação total de UTMs',
    description:
      'Direcione tráfego pago entre landing pages, preserve parâmetros utm_source, utm_campaign e gclid automaticamente e altere ofertas vencedoras sem reiniciar o aprendizado do anúncio.',
    bullets: [
      'Preservação automática de query strings e parâmetros de mídia paga',
      'Atualização instantânea de URL sem perder histórico de aprovação do Meta/Google Ads',
      'Segmentação por país e idioma para funis globais',
    ],
    exampleSlug: 'dlink.io/oferta-q4?utm_source=meta',
    exampleFlow: 'Preserva UTMs → Roteia BR / US → Registra evento de clique',
    metricLabel: 'Economia de verba evitando links quebrados',
    metricValue: '100% intacto',
    icon: Megaphone,
  },
  engineering: {
    tabLabel: 'Engenharia & Mobile Apps',
    title: 'Deep linking contextual e deferred linking confiável',
    description:
      'Hospedagem automática de /.well-known/apple-app-site-association e assetlinks.json no seu domínio customizado, com recuperação de payload pós-instalação para onboarding contextual.',
    bullets: [
      'Associação automática iOS (AASA) e Android (Digital Asset Links)',
      'Recuperação de deep link após o usuário baixar o app na loja',
      'API GraphQL/REST e webhooks tipados para criação de links sob demanda',
    ],
    exampleSlug: 'links.suaempresa.com/convite/ana',
    exampleFlow: 'App ausente → App Store → 1º open recupera /convite/ana',
    metricLabel: 'Tempo de resolução na borda global',
    metricValue: '< 15ms',
    icon: Code,
  },
};

export function UseCasesTabs() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<UseCaseId>('creators');
  const current = USE_CASES[activeTab];
  const Icon = current.icon;

  return (
    <section className="py-20 sm:py-24 border-b border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2
              className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Feito para quem publica, cresce e constrói
            </h2>
            <p className="mt-3 text-base text-neutral-400 leading-relaxed">
              Selecione seu perfil para ver como o Dynamic Link resolve os
              gargalos de roteamento e atribuição da sua operação.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Casos de uso por perfil"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#1E1E1E]/80 border border-white/[0.08] self-start lg:self-auto"
          >
            {(Object.keys(USE_CASES) as UseCaseId[]).map((key) => {
              const isSelected = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(key)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#0EA5E9] text-[#0B0B0B] font-semibold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {USE_CASES[key].tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          className="mt-10 rounded-2xl bg-[#1E1E1E]/75 backdrop-blur-md border border-white/[0.08] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#0EA5E9]">
              <Icon size={15} />
              <span>{current.tabLabel}</span>
            </div>

            <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {current.title}
            </h3>
            <p className="mt-3 text-sm sm:text-base text-neutral-300 leading-relaxed">
              {current.description}
            </p>

            <ul className="mt-6 space-y-3">
              {current.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-3 text-sm text-neutral-200"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#00FF7F] shrink-0"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                to={user ? '/dashboard/dynamic-links/create' : '/login'}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0EA5E9] hover:text-[#00BFFF] transition-colors"
              >
                Configurar este fluxo agora
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#0B0B0B] border border-white/[0.08] p-5 sm:p-6 space-y-5">
            <div>
              <div className="text-xs text-neutral-500 font-mono">
                Exemplo de rota em produção
              </div>
              <div className="mt-1.5 font-mono text-xs sm:text-sm text-[#00BFFF] break-all">
                {current.exampleSlug}
              </div>
            </div>

            <div className="rounded-lg bg-[#141414] border border-white/[0.06] p-3.5 font-mono text-xs text-neutral-200">
              {current.exampleFlow}
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex items-baseline justify-between gap-4">
              <span className="text-xs text-neutral-400">
                {current.metricLabel}
              </span>
              <span className="font-mono text-xl font-bold text-[#00FF7F] tabular-nums whitespace-nowrap">
                {current.metricValue}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
