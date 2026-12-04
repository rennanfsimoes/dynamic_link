import { defineSecret, defineString } from 'firebase-functions/params';
import Stripe from 'stripe';

const websiteRedirect = defineString('WEBSITE_REDIRECT');

export class StripeRepository {
  private _stripe: Stripe;
  private _appDeepLinkBaseUrl: string;

  constructor() {
    this._appDeepLinkBaseUrl = websiteRedirect.value();
    this._stripe = new Stripe(defineSecret('STRIPE_SECRET_KEY').value(), {
      apiVersion: '2025-08-27.basil',
    });
  }

  createCustomer(name: string, email: string) {
    return this._stripe.customers.create({
      name,
      email,
    });
  }

  createSubscriptionSession(
    userEmail: string,
    userId: string,
    planId: string,
    priceId: string,
    customerId?: string
  ) {
    return this._stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      ...(customerId ? { customer: customerId } : { customer_email: userEmail }),
      metadata: { userId, planId },
      subscription_data: {
        metadata: { userId, planId },
      },
      success_url: `${this._appDeepLinkBaseUrl}/dashboard/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this._appDeepLinkBaseUrl}/dashboard/subscription/cancel`,
    });
  }

  createBillingPortalSession(customerId: string, flow: string) {
    return this._stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${this._appDeepLinkBaseUrl}/dashboard/billing`,
      ...(flow === 'payment_method'
        ? { flow_data: { type: 'payment_method_update' } }
        : {}),
    });
  }

  getSession(sessionId: string) {
    return this._stripe.checkout.sessions.retrieve(sessionId);
  }

  getSubscription(subscriptionId: string) {
    return this._stripe.subscriptions.retrieve(subscriptionId);
  }
}
