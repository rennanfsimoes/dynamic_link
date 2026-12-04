import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

const STATIC_ISSUES = [
  {
    title: 'Quebram campanhas ao atualizar URLs',
    detail:
      'Qualquer alteração na página de destino exige editar anúncios aprovados, posts antigos e materiais impressos.',
  },
  {
    title: 'Perdem atribuição no mobile',
    detail:
      'Links comuns abrem no navegador interno do Instagram ou TikTok, sem sessão logada e com queda brusca na conversão.',
  },
  {
    title: 'Exigem republicação de QR Codes',
    detail:
      'Embalagens, banners e TVs com QR Code estático ficam obsoletos assim que a oferta ou o endereço muda.',
  },
];

const DYNAMIC_SOLUTIONS = [
  {
    title: 'Edição dinâmica pós-publicação',
    detail:
      'Altere o destino quantas vezes precisar em tempo real mantendo exatamente o mesmo slug e histórico de cliques.',
  },
  {
    title: 'Deep linking nativo automático',
    detail:
      'Universal Links no iOS e App Links no Android abrem diretamente na tela certa do seu aplicativo instalado.',
  },
  {
    title: 'Fallback inteligente por contexto',
    detail:
      'Se o usuário ainda não tem o app, encaminhe automaticamente para a App Store, Play Store ou página Web equivalente.',
  },
];

export function ComparisonSection() {
  return (
    <section
      id="como-funciona"
      className="py-20 sm:py-24 border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Por que links estáticos custam conversão
          </h2>
          <p className="mt-3 text-base text-neutral-400 leading-relaxed">
            Encurtadores tradicionais apenas mascaram uma URL fixa. O Dynamic
            Link atua como uma camada programável de roteamento na borda.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Static Links (Problem) */}
          <div className="rounded-2xl bg-[#1E1E1E]/55 backdrop-blur-md border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between transition-colors duration-150 hover:border-[#FF5722]/40">
            <div>
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
                <div>
                  <span className="text-xs font-mono text-[#FF5722]">
                    Abordagem Legada
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-white">
                    Links Estáticos Tradicionais
                  </h3>
                </div>
                <AlertTriangle size={22} className="text-[#FF5722] shrink-0" />
              </div>

              <ul className="mt-6 space-y-5">
                {STATIC_ISSUES.map((item) => (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <XCircle
                      size={18}
                      className="text-[#FF5722] shrink-0 mt-0.5"
                    />
                    <div>
                      <p className="text-sm font-semibold text-neutral-100">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-neutral-400 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-white/[0.08] font-mono text-xs text-[#FF5722] flex items-center justify-between">
              <span>Status após alteração de destino</span>
              <span>HTTP 404 · Campanha perdida</span>
            </div>
          </div>

          {/* Dynamic Link (Solution) */}
          <div className="rounded-2xl bg-[#1E1E1E]/85 backdrop-blur-md border border-[#0EA5E9]/35 p-6 sm:p-8 flex flex-col justify-between transition-colors duration-150 hover:border-[#0EA5E9]/70 shadow-[0_0_40px_rgba(14,165,233,0.06)]">
            <div>
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
                <div>
                  <span className="text-xs font-mono text-[#00FF7F]">
                    Camada Inteligente
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-white">
                    Dynamic Link
                  </h3>
                </div>
                <CheckCircle2 size={22} className="text-[#00FF7F] shrink-0" />
              </div>

              <ul className="mt-6 space-y-5">
                {DYNAMIC_SOLUTIONS.map((item) => (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <CheckCircle2
                      size={18}
                      className="text-[#00FF7F] shrink-0 mt-0.5"
                    />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-neutral-300 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-white/[0.08] font-mono text-xs text-[#00FF7F] flex items-center justify-between">
              <span>Propagação de regras globais</span>
              <span className="tabular-nums">&lt; 15ms · Zero downtime</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
