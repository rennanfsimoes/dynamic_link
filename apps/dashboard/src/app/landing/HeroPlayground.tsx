import {
  ArrowRight,
  Check,
  Copy,
  Globe,
  Play,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts';

type SimDevice = 'ios' | 'android' | 'web';

export function HeroPlayground() {
  const { user } = useAuth();

  const [webUrl, setWebUrl] = useState('https://suaempresa.com/oferta');
  const [slug, setSlug] = useState('black-friday');
  const [iosEnabled, setIosEnabled] = useState(true);
  const [iosTarget, setIosTarget] = useState('apps.apple.com/br/app/id984210');
  const [androidEnabled, setAndroidEnabled] = useState(true);
  const [androidTarget, setAndroidTarget] = useState(
    'play.google.com/store/apps/details?id=br.com.app'
  );
  const [selectedDevice, setSelectedDevice] = useState<SimDevice>('ios');
  const [copied, setCopied] = useState(false);
  const [testRunCount, setTestRunCount] = useState(0);

  const normalizedSlug = useMemo(() => {
    const clean = slug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    return clean || 'meu-link';
  }, [slug]);

  const generatedShortUrl = `https://dlink.io/${normalizedSlug}`;

  const resolvedRoute = useMemo(() => {
    const cleanWeb = webUrl.trim() || 'https://suaempresa.com/oferta';
    if (selectedDevice === 'ios' && iosEnabled) {
      return {
        rule: 'device.os === "iOS"',
        destination: iosTarget.startsWith('http')
          ? iosTarget
          : `https://${iosTarget}`,
        mode: 'Universal Link -> App Store Fallback',
        latencyMs: 11,
        branch: 'ios' as const,
      };
    }
    if (selectedDevice === 'android' && androidEnabled) {
      return {
        rule: 'device.os === "Android"',
        destination: androidTarget.startsWith('http')
          ? androidTarget
          : `https://${androidTarget}`,
        mode: 'Android App Link -> Play Store Fallback',
        latencyMs: 12,
        branch: 'android' as const,
      };
    }
    return {
      rule: 'fallback.default',
      destination: cleanWeb.startsWith('http') ? cleanWeb : `https://${cleanWeb}`,
      mode: 'HTTP 302 Edge Redirect',
      latencyMs: 9,
      branch: 'web' as const,
    };
  }, [
    selectedDevice,
    iosEnabled,
    iosTarget,
    androidEnabled,
    androidTarget,
    webUrl,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedShortUrl);
      setCopied(true);
      toast.success('Link copiado para a área de transferência');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Não foi possível copiar o link');
    }
  };

  const handleTestRouting = () => {
    setTestRunCount((c) => c + 1);
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-16 pb-20 sm:pt-20 sm:pb-24 border-b border-white/[0.06]"
    >
      {/* Subtle radial glow behind Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[960px] h-[520px] rounded-full opacity-90"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.16) 0%, rgba(0, 191, 255, 0.05) 45%, transparent 72%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Copy */}
        <div className="max-w-3xl mx-auto text-center">
          <h1
            className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-bold tracking-tight text-white leading-[1.08]"
            style={{ textWrap: 'balance' }}
          >
            Um único link. Destinos inteligentes em tempo real.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl mx-auto">
            Redirecione usuários por dispositivo (iOS, Android, Web), atualize
            URLs de destino sem quebrar campanhas publicadas e acompanhe cada
            clique com telemetria instantânea.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? '/dashboard/dynamic-links/create' : '/login'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0EA5E9] hover:bg-[#00BFFF] text-[#0B0B0B] font-semibold text-sm transition-all duration-150 shadow-[0_0_28px_rgba(14,165,233,0.32)] whitespace-nowrap shrink-0"
            >
              Criar Link Grátis
              <ArrowRight size={16} />
            </Link>
            <a
              href="#simulador"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1E1E1E]/80 hover:bg-[#1E1E1E] text-neutral-200 border border-white/[0.08] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Testar Simulador
            </a>
          </div>

          {/* Prova Social Rápida */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-neutral-400">
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Zap size={14} className="text-[#0EA5E9]" />
              <span className="text-neutral-200">&lt; 15ms</span> global edge routing
            </span>
            <span aria-hidden="true" className="text-neutral-700">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <ShieldCheck size={14} className="text-[#00FF7F]" />
              <span className="text-neutral-200">99.99% SLA</span> garantido
            </span>
          </div>
        </div>

        {/* Simulador de Roteamento Interativo */}
        <div
          id="simulador"
          className="mt-14 bg-[#1E1E1E]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-5 sm:p-8 shadow-2xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-white">
                Simulador de Roteamento Contextual
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
                Cole uma URL, ajuste as regras por sistema operacional e teste a
                resolução de borda ao vivo.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#0B0B0B] border border-white/[0.08] rounded-lg self-start sm:self-auto">
              {(
                [
                  { id: 'ios', label: 'iPhone (iOS)' },
                  { id: 'android', label: 'Android' },
                  { id: 'web', label: 'Desktop Web' },
                ] as const
              ).map((device) => {
                const active = selectedDevice === device.id;
                return (
                  <button
                    key={device.id}
                    type="button"
                    onClick={() => setSelectedDevice(device.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0EA5E9] text-[#0B0B0B] font-semibold'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {device.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left: Rule builder inputs */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="sim-web-url"
                  className="block text-xs font-medium text-neutral-300 mb-1.5"
                >
                  URL de destino principal (Fallback Web)
                </label>
                <input
                  id="sim-web-url"
                  type="url"
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  placeholder="https://suaempresa.com/lancamento"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0B] border border-white/[0.1] text-sm font-mono text-white placeholder-neutral-600 focus:outline-none focus:border-[#0EA5E9] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="sim-slug"
                  className="block text-xs font-medium text-neutral-300 mb-1.5"
                >
                  Slug dinâmico
                </label>
                <div className="flex items-center rounded-lg bg-[#0B0B0B] border border-white/[0.1] focus-within:border-[#0EA5E9] transition-colors overflow-hidden">
                  <span className="px-3 py-2.5 text-xs sm:text-sm font-mono text-neutral-500 border-r border-white/[0.08] bg-white/[0.02] select-none">
                    dlink.io/
                  </span>
                  <input
                    id="sim-slug"
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="black-friday"
                    className="flex-1 px-3 py-2.5 bg-transparent text-sm font-mono text-[#00BFFF] focus:outline-none"
                  />
                </div>
              </div>

              {/* Conditional Routing Rules */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-300">
                    Regras condicionais
                  </span>
                  <span className="text-[11px] font-mono text-neutral-500">
                    Prioridade sequencial
                  </span>
                </div>

                {/* iOS Rule */}
                <div
                  className={`p-3 rounded-xl border transition-colors ${
                    iosEnabled
                      ? 'bg-[#0B0B0B]/90 border-white/[0.1]'
                      : 'bg-[#0B0B0B]/40 border-white/[0.05] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono text-neutral-200">
                      Se <span className="text-[#0EA5E9]">iOS</span> → App Store
                    </span>
                    <button
                      type="button"
                      onClick={() => setIosEnabled((v) => !v)}
                      aria-pressed={iosEnabled}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                        iosEnabled
                          ? 'bg-[#00FF7F]/15 text-[#00FF7F]'
                          : 'bg-white/[0.06] text-neutral-400'
                      }`}
                    >
                      {iosEnabled ? 'Ativa' : 'Inativa'}
                    </button>
                  </div>
                  <input
                    type="text"
                    aria-label="Destino iOS"
                    value={iosTarget}
                    disabled={!iosEnabled}
                    onChange={(e) => setIosTarget(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-[#1E1E1E]/70 border border-white/[0.06] text-xs font-mono text-neutral-300 focus:outline-none focus:border-[#0EA5E9]"
                  />
                </div>

                {/* Android Rule */}
                <div
                  className={`p-3 rounded-xl border transition-colors ${
                    androidEnabled
                      ? 'bg-[#0B0B0B]/90 border-white/[0.1]'
                      : 'bg-[#0B0B0B]/40 border-white/[0.05] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono text-neutral-200">
                      Se <span className="text-[#0EA5E9]">Android</span> → Play Store
                    </span>
                    <button
                      type="button"
                      onClick={() => setAndroidEnabled((v) => !v)}
                      aria-pressed={androidEnabled}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                        androidEnabled
                          ? 'bg-[#00FF7F]/15 text-[#00FF7F]'
                          : 'bg-white/[0.06] text-neutral-400'
                      }`}
                    >
                      {androidEnabled ? 'Ativa' : 'Inativa'}
                    </button>
                  </div>
                  <input
                    type="text"
                    aria-label="Destino Android"
                    value={androidTarget}
                    disabled={!androidEnabled}
                    onChange={(e) => setAndroidTarget(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-[#1E1E1E]/70 border border-white/[0.06] text-xs font-mono text-neutral-300 focus:outline-none focus:border-[#0EA5E9]"
                  />
                </div>
              </div>
            </div>

            {/* Right: Live Connected Flow Visualizer + Trace */}
            <div className="lg:col-span-7 flex flex-col justify-between bg-[#0B0B0B] border border-white/[0.08] rounded-xl p-5">
              {/* Visual connected flow */}
              <div>
                <div className="flex items-center justify-between text-xs text-neutral-400 mb-4">
                  <span>Fluxo de decisão em tempo real</span>
                  <span className="font-mono text-[#00FF7F] tabular-nums">
                    Edge: {resolvedRoute.latencyMs}ms
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
                  {/* Source Node */}
                  <div className="md:col-span-4 rounded-xl bg-[#1E1E1E]/80 border border-white/[0.1] p-3.5">
                    <div className="text-[11px] font-medium text-neutral-400">
                      Link Publicado
                    </div>
                    <div className="mt-1 font-mono text-xs sm:text-sm text-[#00BFFF] truncate">
                      dlink.io/{normalizedSlug}
                    </div>
                    <div className="mt-2 text-[11px] font-mono text-neutral-500">
                      UA: {selectedDevice.toUpperCase()}
                    </div>
                  </div>

                  {/* Animated Connector */}
                  <div className="md:col-span-2 flex items-center justify-center py-1">
                    <div className="relative w-full h-[2px] bg-white/[0.1] overflow-hidden rounded-full hidden md:block">
                      <div className="animate-route-flow absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#0EA5E9] to-[#00FF7F]" />
                    </div>
                    <ArrowRight
                      size={16}
                      className="text-[#0EA5E9] md:hidden rotate-90"
                    />
                  </div>

                  {/* Destination Nodes */}
                  <div className="md:col-span-5 space-y-2">
                    {[
                      {
                        key: 'ios' as const,
                        label: 'iOS · App Store',
                        url: iosEnabled ? iosTarget : 'Desativada (vai para Web)',
                        icon: Smartphone,
                      },
                      {
                        key: 'android' as const,
                        label: 'Android · Play Store',
                        url: androidEnabled
                          ? androidTarget
                          : 'Desativada (vai para Web)',
                        icon: Smartphone,
                      },
                      {
                        key: 'web' as const,
                        label: 'Web · Fallback',
                        url: webUrl.trim() || 'https://suaempresa.com/oferta',
                        icon: Globe,
                      },
                    ].map((branch) => {
                      const isActive = resolvedRoute.branch === branch.key;
                      const Icon = branch.icon;
                      return (
                        <div
                          key={branch.key}
                          className={`rounded-lg px-3 py-2.5 border transition-all duration-150 ${
                            isActive
                              ? 'bg-[#0EA5E9]/10 border-[#0EA5E9]/70 shadow-[0_0_20px_rgba(14,165,233,0.15)]'
                              : 'bg-[#1E1E1E]/40 border-white/[0.06] opacity-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                              <Icon
                                size={13}
                                className={
                                  isActive ? 'text-[#0EA5E9]' : 'text-neutral-500'
                                }
                              />
                              {branch.label}
                            </span>
                            {isActive && (
                              <span className="text-[11px] font-mono text-[#00FF7F]">
                                Ativo
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-neutral-300 truncate">
                            {branch.url}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Live Resolution Output & Actions */}
              <div className="mt-5 pt-4 border-t border-white/[0.08]">
                <div className="rounded-lg bg-[#141414] border border-white/[0.06] p-3 font-mono text-xs space-y-1">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>
                      {testRunCount > 0
                        ? `Execução #${testRunCount} · HTTP 302 Resolved`
                        : 'Preview da resolução'}
                    </span>
                    <span className="text-[#00FF7F] tabular-nums">
                      {resolvedRoute.latencyMs}ms
                    </span>
                  </div>
                  <div className="text-neutral-300 truncate">
                    <span className="text-neutral-500">match: </span>
                    <span className="text-[#0EA5E9]">{resolvedRoute.rule}</span>
                  </div>
                  <div className="text-neutral-200 truncate">
                    <span className="text-neutral-500">location: </span>
                    {resolvedRoute.destination}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-400 truncate">
                    <span className="text-neutral-500">URL:</span>
                    <span className="text-white truncate">
                      {generatedShortUrl}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleTestRouting}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E1E1E] hover:bg-[#282828] text-neutral-200 border border-white/[0.1] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play size={13} className="text-[#00FF7F]" />
                      Testar Roteamento
                    </button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0EA5E9] hover:bg-[#00BFFF] text-[#0B0B0B] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      {copied ? 'Copiado' : 'Copiar Link'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
