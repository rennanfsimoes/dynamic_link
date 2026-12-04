import { useEffect, useState } from 'react';
import {
  checkPortalDomain,
  configurePortalDomain,
  PortalDomainRecord,
  PortalDomainSetup as PortalDomainStatus,
} from '../../queries/portal-domain';

const STATE_LABELS: Record<string, string> = {
  HOST_ACTIVE: 'Host ativo',
  HOST_UNHOSTED: 'Host sem DNS',
  HOST_UNREACHABLE: 'Host inacessível',
  HOST_NON_FAH: 'Host em outro serviço',
  HOST_CONFLICT: 'Host em conflito',
  HOST_WRONG_SHARD: 'Host no endereço errado',
  OWNERSHIP_ACTIVE: 'Posse ativa',
  OWNERSHIP_PENDING: 'Posse pendente',
  OWNERSHIP_MISSING: 'Posse ausente',
  OWNERSHIP_MISMATCH: 'Posse divergente',
  OWNERSHIP_CONFLICT: 'Posse em conflito',
  OWNERSHIP_UNREACHABLE: 'Posse inacessível',
  CERT_ACTIVE: 'Certificado ativo',
  CERT_EXPIRING_SOON: 'Certificado perto de expirar',
  CERT_PREPARING: 'Certificado em preparação',
  CERT_VALIDATING: 'Certificado em validação',
  CERT_PROPAGATING: 'Certificado propagando',
  CERT_EXPIRED: 'Certificado expirado',
};

export function PortalDomainSetup({
  appId,
  domain,
  sync,
}: {
  appId: number;
  domain: string | null;
  sync: {
    nonce: number;
    mode: 'check' | 'configure';
    previousDomain: string | null;
  };
}) {
  const [configure] = configurePortalDomain();
  const [check] = checkPortalDomain();
  const [status, setStatus] = useState<PortalDomainStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (
    mode: 'check' | 'configure',
    previousDomain?: string | null
  ) => {
    if (mode === 'configure') {
      const result = await configure({
        variables: { appId, previousDomain },
      });
      return result.data?.configurePortalDomain ?? null;
    }
    const checked = await check({ variables: { appId } });
    const current = checked.data?.checkPortalDomain ?? null;
    if (current && !current.registered && domain) {
      const created = await configure({
        variables: { appId, previousDomain: null },
      });
      return created.data?.configurePortalDomain ?? current;
    }
    return current;
  };

  useEffect(() => {
    if (!domain) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    run(sync.mode, sync.previousDomain)
      .then((next) => {
        if (!cancelled) setStatus(next);
      })
      .catch((reason: { message?: string }) => {
        if (!cancelled) {
          setError(reason.message || 'Não foi possível verificar o domínio.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // The sync object changes only when the app is saved or the domain loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId, domain, sync]);

  if (!domain) return null;

  const badges = [
    status?.host_state,
    status?.ownership_state,
    status?.cert_state,
  ].filter((state): state is string => Boolean(state));

  return (
    <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-gray-900">
          Configuração do domínio
        </h3>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError(null);
            run('check')
              .then((next) => setStatus(next))
              .catch((reason: { message?: string }) =>
                setError(reason.message || 'Não foi possível verificar o domínio.')
              )
              .finally(() => setLoading(false));
          }}
          disabled={loading}
          className="bg-white text-gray-800 px-3 py-1.5 rounded-lg border border-gray-300 text-sm hover:bg-gray-100 disabled:opacity-50"
        >
          {loading ? 'Verificando...' : 'Verificar configuração'}
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      {status && (
        <div className="mt-3 space-y-3">
          <p
            className={`text-sm ${
              status.configured ? 'text-green-800' : 'text-gray-700'
            }`}
          >
            {status.message}
          </p>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {badges.map((state) => (
                <span
                  key={state}
                  className={`rounded-full px-2 py-1 text-xs ${
                    state.endsWith('_ACTIVE') || state === 'CERT_EXPIRING_SOON'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {STATE_LABELS[state] || state}
                </span>
              ))}
            </div>
          )}
          {status.steps.length > 0 && (
            <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-700">
              {status.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
          {status.records.length > 0 && (
            <>
              <RecordList
                title="Adicionar"
                empty="Nenhum registro para adicionar."
                records={status.records.filter((record) => record.action !== 'REMOVE')}
                tone="add"
              />
              <RecordList
                title="Remover"
                empty="Nenhum registro para remover. Mantenha os que já existem, como e-mail."
                records={status.records.filter((record) => record.action === 'REMOVE')}
                tone="remove"
              />
            </>
          )}
          {status.issues.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-red-700">
              {status.issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function RecordList({
  title,
  empty,
  records,
  tone,
}: {
  title: string;
  empty: string;
  records: PortalDomainRecord[];
  tone: 'add' | 'remove';
}) {
  return (
    <div>
      <h4
        className={`text-sm font-semibold ${
          tone === 'remove' ? 'text-red-800' : 'text-green-800'
        }`}
      >
        {title}
      </h4>
      {records.length === 0 ? (
        <p className="mt-1 text-sm text-gray-600">{empty}</p>
      ) : (
        <div className="mt-1 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-gray-500">
                <th className="py-1 pr-3 font-medium">Tipo</th>
                <th className="py-1 pr-3 font-medium">Nome</th>
                <th className="py-1 pr-3 font-medium">Valor</th>
                <th className="py-1 font-medium">Uso</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr
                  key={`${record.action}-${record.type}-${record.host}-${record.value}`}
                  className="border-t border-gray-200"
                >
                  <td className="py-2 pr-3">{record.type}</td>
                  <td className="py-2 pr-3 break-all">{record.host}</td>
                  <td className="py-2 pr-3 break-all">{record.value}</td>
                  <td className="py-2">{recordUse(record)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function recordUse(record: PortalDomainRecord) {
  const value = record.value.toLowerCase();
  if (record.type === 'A' || record.type === 'AAAA') {
    return 'Aponta o domínio para o portal';
  }
  if (record.type === 'TXT' && value.startsWith('fah-claim=')) {
    return 'Prova a posse do domínio';
  }
  if (record.type === 'CNAME' && value.includes('certificatemanager')) {
    return 'Valida o certificado HTTPS';
  }
  if (record.type === 'CNAME') return 'Aponta o nome para o portal';
  if (record.type === 'TXT') return 'Verificação do domínio';
  return 'Registro DNS';
}
