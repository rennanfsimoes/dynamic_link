export function publicLinkUrl(slug: string, domain?: string | null) {
  const fromEnv = (process.env.PUBLIC_LINK_DOMAIN || '')
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');
  const fallbackHost =
    typeof window !== 'undefined' && window.location?.host
      ? window.location.host
      : 'localhost:3000';
  const host = (domain || fromEnv || fallbackHost)
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')
    .split('/')[0];
  const protocol =
    host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https';
  return `${protocol}://${host}/${slug}`;
}

export function associationFileUrls(domain?: string | null) {
  const host = (domain || '')
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')
    .split('/')[0];
  if (!host) return null;
  const protocol =
    host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https';
  const origin = `${protocol}://${host}`;
  return {
    assetLinks: `${origin}/.well-known/assetlinks.json`,
    appleAppSiteAssociation: `${origin}/.well-known/apple-app-site-association`,
  };
}

export function normalizePortalDomain(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .replace(/:(80|443)$/, '');
}

