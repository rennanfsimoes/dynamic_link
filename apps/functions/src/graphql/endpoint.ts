/** Env stores the Hasura host. Callers append `/v1/graphql` or `/v1/metadata`. */
export function hasuraOrigin(endpoint: string | undefined): string {
  return (endpoint || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/v1\/graphql$/, '');
}
