import { GoogleAuth } from 'google-auth-library';
import { logger } from 'firebase-functions';
import { GraphQLRepository } from '../graphql';
import { ApiError, createActionFunction } from '../templates';
import {
  AppHostingDomain,
  emptySetup,
  isDefaultPortalHost,
  PortalDomainSetup,
  setupFromDomain,
} from './status';

const API = 'https://firebaseapphosting.googleapis.com/v1beta';
const auth = new GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/cloud-platform'],
});

type DomainArg = {
  arg: {
    appId: number;
    previousDomain?: string | null;
  };
};

type OwnedApp = {
  id: number;
  owner_user_id: string;
  dynamic_link_domain: string | null;
  deleted_at: string | null;
};

export const configurePortalDomain = createActionFunction<DomainArg>(
  async (body) => {
    const app = await ownedApp(body);
    const current = normalizeHost(app.dynamic_link_domain || '');
    const previous = normalizeHost(body.input.arg.previousDomain || '');
    await assertPortalDomainFree(current, app.owner_user_id, app.id);
    if (previous && previous !== current) {
      await releaseDomain(previous, app.id);
    }
    return syncDomain(current, true);
  }
);

export const assertPortalDomainAvailable = createActionFunction<{
  arg: { domain: string; appId?: number | null };
}>(async (body) => {
  const userId = body.session_variables['x-hasura-user-id'];
  if (!userId) {
    throw new ApiError(401, 'Usuário não autenticado.');
  }
  const appId = body.input.arg.appId;
  if (appId) {
    const app = await ownedApp({
      ...body,
      input: { arg: { appId } },
    });
    await assertPortalDomainFree(
      normalizeHost(body.input.arg.domain || ''),
      app.owner_user_id,
      app.id
    );
  } else {
    await assertPortalDomainFree(
      normalizeHost(body.input.arg.domain || ''),
      userId,
      null
    );
  }
  return { success: true };
});

export const checkPortalDomain = createActionFunction<DomainArg>(async (body) => {
  const app = await ownedApp(body);
  return syncDomain(normalizeHost(app.dynamic_link_domain || ''), false);
});

async function ownedApp(body: {
  session_variables: { 'x-hasura-user-id': string; 'x-hasura-role': string };
  input: DomainArg;
}) {
  const userId = body.session_variables['x-hasura-user-id'];
  const role = body.session_variables['x-hasura-role'];
  const appId = body.input.arg.appId;
  if (!userId || !appId) {
    throw new ApiError(401, 'Usuário não autenticado.');
  }

  const graphQL = new GraphQLRepository();
  const result = await graphQL.runQuery<{ app_by_pk: OwnedApp | null }>({
    operationName: 'AppForPortalDomain',
    query: `
      query AppForPortalDomain($id: Int!) {
        app_by_pk(id: $id) {
          id
          owner_user_id
          dynamic_link_domain
          deleted_at
        }
      }
    `,
    variables: { id: appId },
  });
  if (!result || 'errors' in result) {
    logger.error('AppForPortalDomain failed', result);
    throw new ApiError(500, 'Não foi possível ler o app.');
  }
  const app = result.data.app_by_pk;
  if (!app || app.deleted_at) {
    throw new ApiError(404, 'App não encontrado.');
  }
  if (app.owner_user_id !== userId && role !== 'system-admin') {
    throw new ApiError(403, 'Sem permissão para configurar este app.');
  }
  return app;
}

async function syncDomain(
  domain: string,
  register: boolean
): Promise<PortalDomainSetup> {
  if (!domain) {
    return emptySetup('', 'Nenhum domínio de portal neste app.');
  }
  if (isDefaultPortalHost(domain)) {
    return {
      ...emptySetup(
        domain,
        'Este é o domínio padrão do portal. Ele já aponta para o App Hosting.'
      ),
      configured: true,
      portal_reachable: true,
      steps: [
        'Os links deste app usam o host padrão do portal.',
        'Um domínio próprio, como links.exemplo.com, pode ser salvo no lugar deste.',
      ],
    };
  }
  if (!isRegistrableHost(domain)) {
    throw new ApiError(400, 'Informe um domínio como links.exemplo.com.');
  }

  let resource = await getDomain(domain);
  if (!resource && register) {
    await createDomain(domain);
    resource = await getDomain(domain);
  }
  const portalReachable = resource
    ? await portalFilesReady(domain, resource)
    : false;
  return setupFromDomain(domain, resource, portalReachable);
}

async function releaseDomain(domain: string, appId: number) {
  if (!isRegistrableHost(domain) || isDefaultPortalHost(domain)) return;
  if (await anotherAppUses(domain, appId)) return;
  try {
    await api('DELETE', domainPath(domain));
  } catch (error) {
    logger.error('Failed to remove previous portal domain', { domain, error });
  }
}

async function assertPortalDomainFree(
  domain: string,
  userId: string,
  appId: number | null
) {
  if (!domain || isDefaultPortalHost(domain)) return;

  const graphQL = new GraphQLRepository();
  const result = await graphQL.runQuery<{
    app: Array<{
      id: number;
      owner_user_id: string;
      dynamic_link_domain: string | null;
    }>;
  }>({
    operationName: 'PortalDomainOwners',
    query: `
      query PortalDomainOwners($pattern: String!) {
        app(
          where: {
            deleted_at: {_is_null: true}
            dynamic_link_domain: {_ilike: $pattern}
          }
        ) {
          id
          owner_user_id
          dynamic_link_domain
        }
      }
    `,
    variables: { pattern: `%${escapeIlike(domain)}%` },
  });
  if (!result || 'errors' in result) {
    logger.error('PortalDomainOwners failed', result);
    throw new ApiError(500, 'Não foi possível verificar o domínio.');
  }

  const taken = result.data.app.some((app) => {
    if (appId && app.id === appId) return false;
    if (normalizeHost(app.dynamic_link_domain || '') !== domain) return false;
    return app.owner_user_id !== userId;
  });
  if (taken) {
    throw new ApiError(409, 'Este domínio já está em uso por outro usuário.');
  }
}

async function anotherAppUses(domain: string, appId: number) {
  const graphQL = new GraphQLRepository();
  const result = await graphQL.runQuery<{
    app: Array<{ id: number; dynamic_link_domain: string | null }>;
  }>({
    operationName: 'OtherAppsOnPortalDomain',
    query: `
      query OtherAppsOnPortalDomain($domain: String!, $appId: Int!) {
        app(
          where: {
            id: {_neq: $appId}
            dynamic_link_domain: {_ilike: $domain}
            deleted_at: {_is_null: true}
          }
        ) {
          id
          dynamic_link_domain
        }
      }
    `,
    variables: { domain, appId },
  });
  if (!result || 'errors' in result) return true;
  return result.data.app.some(
    (app) => normalizeHost(app.dynamic_link_domain || '') === domain
  );
}

async function getDomain(domain: string) {
  const response = await api('GET', domainPath(domain));
  if (response.status === 404) return null;
  return (await readBody(response)) as AppHostingDomain;
}

async function createDomain(domain: string) {
  const parent = backendPath();
  const response = await api(
    'POST',
    `${parent}/domains?domainId=${encodeURIComponent(domain)}`,
    {}
  );
  const body = await readBody(response);
  if (isOperation(body) && body.name && !body.done) {
    await waitForOperation(body.name);
  }
}

async function waitForOperation(name: string) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await delay(1000);
    const response = await api('GET', name.replace(/^\//, ''));
    const body = await readBody(response);
    if (!isOperation(body) || body.done) return;
  }
}

async function portalFilesReady(domain: string, resource: AppHostingDomain) {
  const cert = resource.customDomainStatus?.certState;
  const host = resource.customDomainStatus?.hostState;
  if (host !== 'HOST_ACTIVE' || (cert !== 'CERT_ACTIVE' && cert !== 'CERT_EXPIRING_SOON')) {
    return false;
  }
  const urls = [
    `https://${domain}/.well-known/assetlinks.json`,
    `https://${domain}/.well-known/apple-app-site-association`,
  ];
  try {
    const responses = await Promise.all(
      urls.map((url) =>
        fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) })
      )
    );
    return responses.every((response) => {
      const type = response.headers.get('content-type') || '';
      return response.status === 200 && type.includes('application/json');
    });
  } catch (error) {
    logger.info('Portal domain files are not reachable yet', { domain, error });
    return false;
  }
}

async function api(method: string, path: string, body?: unknown) {
  const client = await auth.getClient();
  const token = await client.getAccessToken();
  if (!token.token) {
    throw new ApiError(500, 'Não foi possível autenticar no App Hosting.');
  }
  const response = await fetch(`${API}/${path.replace(/^\//, '')}`, {
    method,
    headers: {
      Authorization: `Bearer ${token.token}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 404 && method === 'GET') return response;
  if (response.status === 409 && method === 'POST') return response;
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    const message =
      payload?.error?.message ||
      `O App Hosting respondeu ${response.status} ao configurar o domínio.`;
    throw new ApiError(response.status === 403 ? 403 : 502, message);
  }
  return response;
}

async function readBody(response: Response) {
  if (response.status === 204) return null;
  return response.json();
}

function isOperation(value: unknown): value is { name?: string; done?: boolean } {
  return Boolean(value && typeof value === 'object' && 'done' in value);
}

function backendPath() {
  const project =
    process.env.GOOGLE_CLOUD_PROJECT ||
    process.env.GCLOUD_PROJECT ||
    'dynamic-link-fe';
  const location = process.env.APP_HOSTING_LOCATION || 'us-central1';
  const backend = process.env.APP_HOSTING_BACKEND || 'portal';
  return `projects/${project}/locations/${location}/backends/${backend}`;
}

function domainPath(domain: string) {
  return `${backendPath()}/domains/${encodeURIComponent(domain)}`;
}

function normalizeHost(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .replace(/:(80|443)$/, '')
    .split(':')[0];
}

function isRegistrableHost(host: string) {
  return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(
    host
  );
}

function escapeIlike(value: string) {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
