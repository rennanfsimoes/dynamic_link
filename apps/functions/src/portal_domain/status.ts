export type DnsInstruction = {
  host: string;
  type: string;
  value: string;
  action: string;
};

export type PortalDomainSetup = {
  domain: string;
  configured: boolean;
  registered: boolean;
  portal_reachable: boolean;
  host_state: string;
  ownership_state: string;
  cert_state: string;
  message: string;
  records: DnsInstruction[];
  steps: string[];
  issues: string[];
};

type DnsRecord = {
  domainName?: string;
  domain_name?: string;
  type?: string;
  rdata?: string;
  requiredAction?: string;
  required_action?: string;
};

type DnsRecordSet = {
  domainName?: string;
  domain_name?: string;
  records?: DnsRecord[] | DnsRecord;
};

type DnsUpdates = {
  domainName?: string;
  domain_name?: string;
  discovered?: DnsRecordSet[] | DnsRecordSet;
  desired?: DnsRecordSet[] | DnsRecordSet;
};

export type AppHostingDomain = {
  name?: string;
  customDomainStatus?: {
    hostState?: string;
    ownershipState?: string;
    certState?: string;
    requiredDnsUpdates?: DnsUpdates[];
    required_dns_updates?: DnsUpdates[];
    issues?: Array<{ message?: string }>;
  };
};

export function emptySetup(domain: string, message: string): PortalDomainSetup {
  return {
    domain,
    configured: false,
    registered: false,
    portal_reachable: false,
    host_state: '',
    ownership_state: '',
    cert_state: '',
    message,
    records: [],
    steps: [],
    issues: [],
  };
}

export function isDefaultPortalHost(host: string) {
  return (
    !host ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.hosted.app') ||
    host.endsWith('.run.app')
  );
}

export function setupFromDomain(
  domain: string,
  resource: AppHostingDomain | null,
  portalReachable: boolean
): PortalDomainSetup {
  if (!resource) {
    return {
      ...emptySetup(
        domain,
        'Este domínio ainda não está registrado no App Hosting.'
      ),
      steps: [
        'Salve o app para registrar o domínio no portal.',
        'Em seguida, crie no DNS os registros que aparecerem aqui.',
      ],
    };
  }

  const status = resource.customDomainStatus ?? {};
  const hostState = status.hostState || '';
  const ownershipState = status.ownershipState || '';
  const certState = status.certState || '';
  const issues = (status.issues ?? [])
    .map((issue) => issue.message || '')
    .filter((message) => message.length > 0);
  const records = dnsInstructions(readDnsUpdates(status));
  const statesReady =
    hostState === 'HOST_ACTIVE' &&
    ownershipState === 'OWNERSHIP_ACTIVE' &&
    (certState === 'CERT_ACTIVE' || certState === 'CERT_EXPIRING_SOON');
  const configured = statesReady && portalReachable;

  return {
    domain,
    configured,
    registered: true,
    portal_reachable: portalReachable,
    host_state: hostState,
    ownership_state: ownershipState,
    cert_state: certState,
    message: summary({
      configured,
      statesReady,
      portalReachable,
      hostState,
      ownershipState,
      certState,
    }),
    records,
    steps: stepsFor({
      configured,
      statesReady,
      portalReachable,
      ownershipState,
      addCount: records.filter((record) => record.action === 'ADD').length,
      removeCount: records.filter((record) => record.action === 'REMOVE').length,
    }),
    issues,
  };
}

function readDnsUpdates(status: {
  requiredDnsUpdates?: DnsUpdates[];
  required_dns_updates?: DnsUpdates[];
}) {
  const updates = status.requiredDnsUpdates ?? status.required_dns_updates ?? [];
  return (Array.isArray(updates) ? updates : [updates]).map((update) => ({
    domainName: text(update.domainName ?? update.domain_name),
    desired: readRecordSets(update.desired),
    discovered: readRecordSets(update.discovered),
  }));
}

function readRecordSets(value: DnsRecordSet[] | DnsRecordSet | undefined) {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value]).map((set) => ({
    domainName: text(set.domainName ?? set.domain_name),
    records: readRecords(set.records),
  }));
}

function readRecords(value: DnsRecord[] | DnsRecord | undefined) {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value]).map((record) => ({
    domainName: text(record.domainName ?? record.domain_name),
    type: text(record.type).toUpperCase(),
    rdata: text(record.rdata).replace(/\.$/, ''),
    requiredAction: normalizeAction(record.requiredAction ?? record.required_action),
  }));
}

function dnsInstructions(updates: ReturnType<typeof readDnsUpdates>) {
  const desired: DnsRecord[] = [];
  const discovered: DnsRecord[] = [];
  for (const update of updates) {
    for (const set of update.desired) {
      for (const record of set.records) {
        desired.push(placed(update.domainName, set.domainName, record));
      }
    }
    for (const set of update.discovered) {
      for (const record of set.records) {
        discovered.push(placed(update.domainName, set.domainName, record));
      }
    }
  }

  const discoveredKeys = new Set(discovered.map(recordKey));
  const seen = new Set<string>();
  const records: DnsInstruction[] = [];
  const push = (record: DnsRecord, action: 'ADD' | 'REMOVE') => {
    const host = text(record.domainName);
    const type = text(record.type);
    const value = text(record.rdata);
    const key = [action, host, type, value].join('\0');
    if (seen.has(key)) return;
    seen.add(key);
    records.push({ host, type, value, action });
  };

  for (const record of desired) {
    if (record.requiredAction === 'REMOVE') {
      push(record, 'REMOVE');
      continue;
    }
    if (record.requiredAction === 'ADD') {
      push(record, 'ADD');
      continue;
    }
    if (record.requiredAction === 'NONE') continue;
    if (!discoveredKeys.has(recordKey(record))) push(record, 'ADD');
  }
  for (const record of discovered) {
    if (record.requiredAction === 'REMOVE') push(record, 'REMOVE');
  }

  return records.sort((left, right) => {
    if (left.action !== right.action) return left.action === 'REMOVE' ? -1 : 1;
    return left.host.localeCompare(right.host) || left.type.localeCompare(right.type);
  });
}

function placed(updateName: string, setName: string, record: DnsRecord): DnsRecord {
  return {
    ...record,
    domainName: text(record.domainName || setName || updateName),
  };
}

function recordKey(record: DnsRecord) {
  return [text(record.domainName).toLowerCase(), text(record.type), text(record.rdata)].join(
    '\0'
  );
}

function normalizeAction(action: string | undefined) {
  const value = text(action).toUpperCase();
  if (value === 'ADD' || value === 'REMOVE' || value === 'NONE') return value;
  return '';
}

function text(value: string | undefined) {
  return (value || '').trim().replace(/\.$/, '');
}

function summary(input: {
  configured: boolean;
  statesReady: boolean;
  portalReachable: boolean;
  hostState: string;
  ownershipState: string;
  certState: string;
}) {
  if (input.configured) {
    return 'O domínio está configurado. O portal responde nesse host e o app instalado pode abrir os links.';
  }
  if (input.statesReady && !input.portalReachable) {
    return 'O DNS e o certificado estão ativos, mas o portal ainda não respondeu os arquivos de associação nesse host.';
  }
  const parts = [
    hostSummary(input.hostState),
    ownershipSummary(input.ownershipState),
    certSummary(input.certState),
  ].filter((part) => part.length > 0);
  if (!parts.length) {
    return 'O domínio foi adicionado ao App Hosting. A verificação do DNS ainda não terminou.';
  }
  return parts.join(' ');
}

function stepsFor(input: {
  configured: boolean;
  statesReady: boolean;
  portalReachable: boolean;
  ownershipState: string;
  addCount: number;
  removeCount: number;
}) {
  if (input.configured) {
    return [
      'O domínio aponta para o portal e o certificado está ativo.',
      'Os arquivos de associação do Android e do iOS respondem nesse host.',
      'Com o app instalado, o celular abre o app a partir dos links desse domínio.',
    ];
  }
  const hasRecords = input.addCount + input.removeCount > 0;
  const steps = [
    hasRecords
      ? 'No provedor de DNS, crie somente o que está em Adicionar e apague somente o que está em Remover.'
      : 'No provedor de DNS, crie os registros de Adicionar e apague os de Remover.',
    input.addCount
      ? `Adicionar: ${input.addCount} ${input.addCount === 1 ? 'registro' : 'registros'}.`
      : 'Adicionar: nenhum registro.',
    input.removeCount
      ? `Remover: ${input.removeCount} ${input.removeCount === 1 ? 'registro' : 'registros'}.`
      : 'Remover: nenhum registro. Mantenha os registros que já existem, como e-mail.',
  ];
  if (!hasRecords) {
    steps.push(
      'Os registros ainda não apareceram. Clique em Verificar configuração daqui a pouco.'
    );
  } else {
    steps.push(
      'O TXT de posse autoriza este projeto a usar o domínio. O A, AAAA ou CNAME faz o domínio chegar ao portal. Se houver CNAME no mesmo nome, não crie A junto.',
      'Depois que o DNS propagar, clique em Verificar configuração.'
    );
  }
  if (input.ownershipState === 'OWNERSHIP_PENDING') {
    steps.push(
      'O DNS já está aceito. A posse do domínio pode levar até 24 horas para ficar ativa.'
    );
  }
  if (input.statesReady && !input.portalReachable) {
    steps.push(
      'Quando o certificado ficar ativo, abra os arquivos /.well-known neste domínio para confirmar que o portal responde.'
    );
  }
  return steps;
}

function hostSummary(state: string) {
  switch (state) {
    case 'HOST_ACTIVE':
      return 'O domínio chega ao portal.';
    case 'HOST_UNHOSTED':
      return 'O domínio ainda não tem endereços de DNS.';
    case 'HOST_UNREACHABLE':
      return 'Não foi possível consultar o DNS do domínio.';
    case 'HOST_NON_FAH':
      return 'O domínio aponta para outro serviço, não para o App Hosting.';
    case 'HOST_CONFLICT':
      return 'O domínio aponta para o portal e também para outro serviço.';
    case 'HOST_WRONG_SHARD':
      return 'O domínio aponta para o endereço errado do App Hosting.';
    default:
      return '';
  }
}

function ownershipSummary(state: string) {
  switch (state) {
    case 'OWNERSHIP_ACTIVE':
      return 'A posse do domínio está confirmada.';
    case 'OWNERSHIP_PENDING':
      return 'O DNS de posse está correto e a transferência ainda está pendente.';
    case 'OWNERSHIP_MISSING':
      return 'Falta o registro TXT que prova a posse do domínio.';
    case 'OWNERSHIP_MISMATCH':
    case 'OWNERSHIP_CONFLICT':
      return 'Há registros TXT de posse em conflito.';
    case 'OWNERSHIP_UNREACHABLE':
      return 'Não foi possível consultar os registros de posse.';
    default:
      return '';
  }
}

function certSummary(state: string) {
  switch (state) {
    case 'CERT_ACTIVE':
    case 'CERT_EXPIRING_SOON':
      return 'O certificado HTTPS está ativo.';
    case 'CERT_PREPARING':
    case 'CERT_VALIDATING':
      return 'O certificado HTTPS ainda está sendo emitido.';
    case 'CERT_PROPAGATING':
      return 'O certificado HTTPS foi emitido e ainda está propagando.';
    case 'CERT_EXPIRED':
      return 'O certificado HTTPS expirou.';
    default:
      return '';
  }
}
