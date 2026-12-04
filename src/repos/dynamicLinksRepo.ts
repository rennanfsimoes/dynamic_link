import { AssociationPlatformRow, PublicDynamicLink, RecoveredLink } from "../models";
import { GraphQLRepository } from "./hasura";

const RECOVERY_WINDOW_MS = 60 * 60 * 1000;

export class DynamicLinksRepo {
  constructor(private _hasura: GraphQLRepository = new GraphQLRepository()) {}

  getBySlug(slug: string) {
    return this._hasura.runQuery<{
      dynamic_link: PublicDynamicLink[];
    }>({
      operationName: "GetDynamicLink",
      query: `
        query GetDynamicLink($slug: String!) {
          dynamic_link(where: {slug: {_eq: $slug}}, limit: 1) {
            id
            name
            slug
            target_url
            platform_overrides
            app {
              dynamic_link_domain
              app_platforms {
                android_store_link
                ios_store_link
              }
            }
          }
        }
      `,
      variables: { slug },
    });
  }

  recordClick(object: {
    dynamic_link_id: number;
    platform: string;
    ip: string;
    user_agent: string;
    referer: string | null;
  }) {
    return this._hasura.runQuery<{
      insert_link_event_one: { id: number };
    }>({
      operationName: "InsertLinkEvent",
      query: `
        mutation InsertLinkEvent($object: link_event_insert_input!) {
          insert_link_event_one(object: $object) {
            id
          }
        }
      `,
      variables: {
        object: {
          ...object,
          event_type: "click",
        },
      },
    });
  }

  // Platforms of every active app whose portal domain is this host.
  platformsForHost(host: string) {
    const normalized = normalizeHost(host);
    if (!normalized) {
      return Promise.resolve({
        data: { platforms: [] as AssociationPlatformRow[] },
      });
    }

    return this._hasura
      .runQuery<{
        app: Array<{
          dynamic_link_domain: string | null;
          app_platforms: AssociationPlatformRow[];
        }>;
      }>({
        operationName: "PlatformsForHost",
        query: `
          query PlatformsForHost($pattern: String!) {
            app(
              where: {
                dynamic_link_domain: {_ilike: $pattern}
                is_active: {_eq: true}
                deleted_at: {_is_null: true}
              }
            ) {
              dynamic_link_domain
              app_platforms {
                platform
                package_name
                android_sha256_cert_fingerprint
                ios_bundle_id
                apple_app_team_id
              }
            }
          }
        `,
        variables: { pattern: `%${escapeIlike(normalized)}%` },
      })
      .then((result): { data: { platforms: AssociationPlatformRow[] } } | { errors: any } => {
        if (!result) {
          return { errors: [{ message: "No response" }] };
        }
        if ("errors" in result) {
          return { errors: result.errors };
        }

        const seen = new Set<string>();
        const platforms: AssociationPlatformRow[] = [];
        for (const app of result.data.app) {
          if (normalizeHost(app.dynamic_link_domain || "") !== normalized) {
            continue;
          }
          for (const platform of app.app_platforms) {
            const key = [
              platform.platform,
              platform.package_name,
              platform.ios_bundle_id,
              platform.apple_app_team_id,
              platform.android_sha256_cert_fingerprint,
            ].join("\0");
            if (seen.has(key)) continue;
            seen.add(key);
            platforms.push(platform);
          }
        }
        return { data: { platforms } };
      });
  }

  recover(ip: string, userAgent: string) {
    const since = new Date(Date.now() - RECOVERY_WINDOW_MS).toISOString();
    return this._hasura.runQuery<{
      link_event: Array<{
        id: number;
        dynamic_link: Omit<RecoveredLink, "click_id"> | null;
      }>;
    }>({
      operationName: "RecoverLinkByClient",
      query: `
        query RecoverLinkByClient($ip: inet!, $userAgent: String!, $since: timestamptz!) {
          link_event(
            where: {
              ip: {_eq: $ip}
              user_agent: {_eq: $userAgent}
              created_at: {_gte: $since}
              event_type: {_eq: "click"}
            }
            order_by: {created_at: desc}
            limit: 1
          ) {
            id
            dynamic_link {
              slug
              name
              target_url
              platform_overrides
            }
          }
        }
      `,
      variables: { ip, userAgent, since },
    });
  }
}

function normalizeHost(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .split(":")[0];
}

function escapeIlike(value: string) {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}
