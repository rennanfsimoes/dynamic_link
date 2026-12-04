import { logger } from 'firebase-functions';
import { onRequest } from 'firebase-functions/v2/https';
import { Request } from 'express';
import { GraphQLRepository } from '../graphql';
import { ApiError } from '../templates';

const RECOVERY_WINDOW_MS = 60 * 60 * 1000;

export const retrieveLinkPayload = onRequest(
  {
    secrets: ['HASURA_GRAPHQL_ADMIN_SECRET'],
    memory: '256MiB',
  },
  async (req, res) => {
    try {
      const ip = clientIp(req);
      const userAgent = req.headers['user-agent'];
      if (!ip) {
        throw new ApiError(400, 'Cant open link without client ip');
      }
      if (!userAgent) {
        throw new ApiError(400, 'Cant open link without user agent');
      }

      const since = new Date(Date.now() - RECOVERY_WINDOW_MS).toISOString();
      const graphQL = new GraphQLRepository();
      const eventResult = await graphQL.runQuery<{
        link_event: Array<{
          id: number;
          dynamic_link: {
            slug: string;
            name: string;
            target_url: string;
            platform_overrides: Record<string, unknown> | null;
          } | null;
        }>;
      }>({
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
        operationName: 'RecoverLinkByClient',
        variables: {
          ip,
          userAgent,
          since,
        },
      });

      const click = eventResult.data?.link_event?.[0];
      const link = click?.dynamic_link;
      if (!link) {
        res.json({ link: null });
        return;
      }

      res.json({
        link: {
          click_id: click.id,
          slug: link.slug,
          name: link.name,
          target_url: link.target_url,
          platform_overrides: link.platform_overrides,
        },
      });
    } catch (error: any) {
      logger.error('Error retrieving link payload', { error });
      if (error instanceof ApiError) {
        res.status(error.code).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
);

function clientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || '';
}
