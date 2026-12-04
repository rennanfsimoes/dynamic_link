import { PubSub } from '@google-cloud/pubsub';
import { WebhookEvent } from './model';

export const STRIPE_WEBHOOK_TOPIC = 'stripe-webhook-events';

let topicReady = false;

export async function publishWebhookEvent(event: WebhookEvent): Promise<void> {
  const pubsub = new PubSub();
  const topic = pubsub.topic(STRIPE_WEBHOOK_TOPIC);
  if (!topicReady) {
    const [exists] = await topic.exists();
    if (!exists) {
      await topic.create();
    }
    topicReady = true;
  }
  await topic.publishMessage({ json: event });
}
