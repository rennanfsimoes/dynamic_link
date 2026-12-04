import {
  Activity,
  Check,
  Code2,
  Copy,
  GitBranch,
  RefreshCw,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';

type ContextRuleTab = 'os' | 'lang' | 'geo';
type CodeTab = 'graphql' | 'curl' | 'ts';

const CONTEXT_EXAMPLES: Record<
  ContextRuleTab,
  { label: string; condition: string; target: string; note: string }
> = {
  os: {
    label: 'Sistema Operacional',
    condition: 'ua.os in ["iOS", "Android"]',
    target: 'myapp://checkout/promo-50',
    note: 'Abre o app nativo via Universal Link ou App Link com fallback automático.',
  },
  lang: {
    label: 'Idioma do Navegador',
    condition: 'accept_language.startsWith("pt")',
    target: 'https://suaempresa.com/br/oferta',
    note: 'Detecta pt-BR, en-US ou es-ES no header HTTP e direciona para a página localizada.',
  },
  geo: {
    label: 'Geolocalização',
    condition: 'edge.country == "BR" && edge.region == "SP"',
    target: 'https://suaempresa.com/loja-sp',
    note: 'Roteamento por país ou estado direto no nó de borda mais próximo do clique.',
  },
};

const CODE_SNIPPETS: Record<CodeTab, string> = {
  graphql: `mutation CreateDynamicLink {
  createDynamicLink(arg: {
    object: {
      app_id: 12
      name: "Campanha Black Friday"
      slug: "bf-2026"
      target_url: "https://suaempresa.com/bf"
      platform_overrides: {
        ios: { deep_link: "app://promo/bf" }
        android: { deep_link: "app://promo/bf" }
      }
    }
  }) {
    id
    slug
  }
}`,
  curl: `curl -X POST https://api.dlink.io/v1/graphql \\
  -H "Authorization: Bearer $DLINK_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "slug": "bf-2026",
    "target_url": "https://suaempresa.com/bf",
    "platform_overrides": {
      "ios": { "deep_link": "app://promo/bf" },
      "android": { "deep_link": "app://promo/bf" }
    }
  }'`,
  ts: `import { DynamicLinkClient } from '@dynamic-link/sdk';

const client = new DynamicLinkClient({ apiKey: process.env.DLINK_KEY });

const link = await client.links.create({
  appId: 12,
  slug: 'bf-2026',
  targetUrl: 'https://suaempresa.com/bf',
  rules: {
    ios: 'app://promo/bf',
    android: 'app://promo/bf',
  },
});`,
};

const SPARK_BARS = [38, 52, 46, 74, 61, 88, 95, 79, 84, 92, 68, 97];

export function BentoFeatures() {
  const [contextTab, setContextTab] = useState<ContextRuleTab>('os');
  const [dynamicVersion, setDynamicVersion] = useState<'v1' | 'v2'>('v1');
  const [codeTab, setCodeTab] = useState<CodeTab>('graphql');
  const [copiedCode, setCopiedCode] = useState(false);

  const activeContext = CONTEXT_EXAMPLES[contextTab];

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(CODE_SNIPPETS[codeTab]);
      setCopiedCode(true);
      toast.success('Snippet copiado');
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      toast.error('Falha ao copiar código');
    }
  };

  return (
    <section
      id="recursos"
      className="py-20 sm:py-24 border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Infraestrutura de links projetada para escala e precisão
          </h2>
          <p className="mt-3 text-base text-neutral-400 leading-relaxed">
            Do roteamento por sistema operacional à telemetria em tempo real,
            cada detalhe foi desenhado para times de produto e growth.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1 (Large): Roteamento Contextual */}
          <div className="lg:col-span-2 rounded-2xl bg-[#1E1E1E]/80 backdrop-blur-md border border-white/[0.08] hover:border-white/[0.16] transition-all duration-150 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0EA5E9]/15 border border-[#0EA5E9]/30 text-[#0EA5E9]">
                    <GitBranch size={18} />
                  </span>
                  <h3 className="text-lg sm:text-xl font-semibold text-white">
                    Roteamento Contextual
                  </h3>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B0B0B] border border-white/[0.08]">
                  {(
                    [
                      { id: 'os', label: 'OS & Device' },
                      { id: 'lang', label: 'Idioma' },
                      { id: 'geo', label: 'Geolocalização' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setContextTab(item.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        contextTab === item.id
                          ? 'bg-[#1E1E1E] text-white border border-white/[0.1]'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl">
                Detecção automática de sistema operacional, navegador, idioma e
                país direto na borda — sem scripts pesados bloqueando o
                redirecionamento.
              </p>
            </div>

            <div className="mt-6 rounded-xl bg-[#0B0B0B] border border-white/[0.08] p-4 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-neutral-400">
                <span>Regra: {activeContext.label}</span>
                <span className="text-[#00FF7F]">Avaliada na borda</span>
              </div>
              <div className="text-neutral-200 break-all">
                <span className="text-neutral-500">if </span>
                <span className="text-[#0EA5E9]">({activeContext.condition})</span>
              </div>
              <div className="text-neutral-200 break-all">
                <span className="text-neutral-500">redirect → </span>
                <span className="text-[#00FF7F]">{activeContext.target}</span>
              </div>
              <p className="pt-1 font-sans text-xs text-neutral-400">
                {activeContext.note}
              </p>
            </div>
          </div>

          {/* Card 2: Edição Dinâmica */}
          <div className="rounded-2xl bg-[#1E1E1E]/80 backdrop-blur-md border border-white/[0.08] hover:border-white/[0.16] transition-all duration-150 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#00FF7F]/10 border border-[#00FF7F]/25 text-[#00FF7F]">
                  <RefreshCw size={18} />
                </span>
                <h3 className="text-lg sm:text-xl font-semibold text-white">
                  Edição Dinâmica
                </h3>
              </div>
              <p className="mt-4 text-sm text-neutral-300 leading-relaxed">
                Mude o destino de links impressos em QR Codes ou bios de redes
                sociais a qualquer momento sem alterar o slug publicado.
              </p>
            </div>

            <div className="mt-6 rounded-xl bg-[#0B0B0B] border border-white/[0.08] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#00BFFF]">dlink.io/qr-loja</span>
                <button
                  type="button"
                  onClick={() =>
                    setDynamicVersion((v) => (v === 'v1' ? 'v2' : 'v1'))
                  }
                  className="px-2.5 py-1 rounded bg-[#1E1E1E] hover:bg-[#282828] text-neutral-200 border border-white/[0.1] text-[11px] transition-colors whitespace-nowrap shrink-0"
                >
                  Alternar destino
                </button>
              </div>
              <div className="font-mono text-xs rounded-lg bg-[#141414] border border-white/[0.06] p-2.5">
                <div className="text-neutral-500">
                  Destino ativo ({dynamicVersion === 'v1' ? 'Campanha A' : 'Campanha B'})
                </div>
                <div className="mt-1 text-[#00FF7F] truncate">
                  {dynamicVersion === 'v1'
                    ? 'https://loja.com/colecao-outono'
                    : 'https://loja.com/queima-estoque-50'}
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Analytics em Tempo Real */}
          <div className="rounded-2xl bg-[#1E1E1E]/80 backdrop-blur-md border border-white/[0.08] hover:border-white/[0.16] transition-all duration-150 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0EA5E9]/15 border border-[#0EA5E9]/30 text-[#0EA5E9]">
                    <Activity size={18} />
                  </span>
                  <h3 className="text-lg sm:text-xl font-semibold text-white">
                    Analytics em Tempo Real
                  </h3>
                </div>
              </div>
              <p className="mt-4 text-sm text-neutral-300 leading-relaxed">
                Acompanhe cliques por segundo, origem de tráfego, taxa de
                conversão e divisão por plataforma sem atraso de processamento.
              </p>
            </div>

            <div className="mt-6 rounded-xl bg-[#0B0B0B] border border-white/[0.08] p-4">
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-xs text-neutral-400">Vazão atual</span>
                <span className="font-mono text-sm font-semibold text-[#00FF7F] tabular-nums">
                  42 cliques/s
                </span>
              </div>

              {/* Animated minimalist bar chart */}
              <div
                className="h-20 flex items-end gap-1.5 pb-2 border-b border-white/[0.08]"
                aria-hidden="true"
              >
                {SPARK_BARS.map((height, idx) => (
                  <div
                    key={idx}
                    className="flex-1 rounded-t bg-gradient-to-t from-[#0EA5E9]/40 to-[#00BFFF] animate-pulse-bar"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${idx * 140}ms`,
                    }}
                  />
                ))}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
                <div>
                  <div className="text-neutral-500">iOS</div>
                  <div className="text-white font-semibold">54.2%</div>
                </div>
                <div>
                  <div className="text-neutral-500">Android</div>
                  <div className="text-white font-semibold">37.6%</div>
                </div>
                <div>
                  <div className="text-neutral-500">Conversão</div>
                  <div className="text-[#00FF7F] font-semibold">18.4%</div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4 (Large): Developer-First & API */}
          <div
            id="api-docs"
            className="lg:col-span-2 rounded-2xl bg-[#1E1E1E]/80 backdrop-blur-md border border-white/[0.08] hover:border-white/[0.16] transition-all duration-150 p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0EA5E9]/15 border border-[#0EA5E9]/30 text-[#0EA5E9]">
                    <Code2 size={18} />
                  </span>
                  <h3 className="text-lg sm:text-xl font-semibold text-white">
                    Developer-First & API
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B0B0B] border border-white/[0.08]">
                    {(
                      [
                        { id: 'graphql', label: 'GraphQL' },
                        { id: 'curl', label: 'REST cURL' },
                        { id: 'ts', label: 'TypeScript' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCodeTab(tab.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          codeTab === tab.id
                            ? 'bg-[#1E1E1E] text-white border border-white/[0.1]'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0B0B] hover:bg-[#141414] border border-white/[0.1] text-xs font-medium text-neutral-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedCode ? (
                      <Check size={13} className="text-[#00FF7F]" />
                    ) : (
                      <Copy size={13} />
                    )}
                    {copiedCode ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl">
                Crie, atualize ou expire milhares de links programaticamente via
                GraphQL ou REST, com webhooks em tempo real para seu data
                warehouse.
              </p>
            </div>

            <pre className="mt-6 rounded-xl bg-[#0B0B0B] border border-white/[0.08] p-4 overflow-x-auto font-mono text-xs leading-relaxed text-neutral-200">
              <code>{CODE_SNIPPETS[codeTab]}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
