import { mutate } from './base';

export type PortalDomainRecord = {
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
  records: PortalDomainRecord[];
  steps: string[];
  issues: string[];
};

const SETUP_FIELDS = `
  domain
  configured
  registered
  portal_reachable
  host_state
  ownership_state
  cert_state
  message
  records {
    host
    type
    value
    action
  }
  steps
  issues
`;

export function configurePortalDomain() {
  return mutate<
    { configurePortalDomain: PortalDomainSetup },
    { appId: number; previousDomain?: string | null }
  >(`
    mutation ConfigurePortalDomain($appId: Int!, $previousDomain: String) {
      configurePortalDomain(arg: { appId: $appId, previousDomain: $previousDomain }) {
        ${SETUP_FIELDS}
      }
    }
  `);
}

export function assertPortalDomainAvailable() {
  return mutate<
    { assertPortalDomainAvailable: { success: boolean } },
    { domain: string; appId?: number | null }
  >(`
    mutation AssertPortalDomainAvailable($domain: String!, $appId: Int) {
      assertPortalDomainAvailable(arg: { domain: $domain, appId: $appId }) {
        success
      }
    }
  `);
}

export function checkPortalDomain() {
  return mutate<
    { checkPortalDomain: PortalDomainSetup },
    { appId: number }
  >(`
    mutation CheckPortalDomain($appId: Int!) {
      checkPortalDomain(arg: { appId: $appId }) {
        ${SETUP_FIELDS}
      }
    }
  `);
}
