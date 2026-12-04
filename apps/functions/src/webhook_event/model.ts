export type WebhookEvent = {
  id: number;
  created_at: string;
  updated_at: string;
  source: string;
  event_type: string;
  payload: Record<string, any>;
  processed: boolean;
  processed_at: string | null;
};

export type CreateWebhookEvent = Pick<
  WebhookEvent,
  'source' | 'event_type' | 'payload'
>;

