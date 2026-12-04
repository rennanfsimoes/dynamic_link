import { Subscription, App, DynamicLink } from '../models';

export interface PlanLimitCheck {
  canCreate: boolean;
  currentCount: number;
  maxAllowed: number;
  limitType: 'apps' | 'dynamic_links';
}

/**
 * Checks if a user can create a new app based on their plan limits
 */
export function checkAppLimit(
  subscription: Subscription | null,
  userApps: App[]
): PlanLimitCheck {
  if (!subscription?.plan) {
    return {
      canCreate: false,
      currentCount: userApps.length,
      maxAllowed: 0,
      limitType: 'apps',
    };
  }

  const currentCount = userApps.length;
  const maxAllowed = subscription.plan.max_apps;

  return {
    canCreate: currentCount < maxAllowed,
    currentCount,
    maxAllowed,
    limitType: 'apps',
  };
}

/**
 * Checks if a user can create a new dynamic link based on their plan limits
 */
export function checkDynamicLinkLimit(
  subscription: Subscription | null,
  userDynamicLinks: DynamicLink[]
): PlanLimitCheck {
  if (!subscription?.plan) {
    return {
      canCreate: false,
      currentCount: userDynamicLinks.length,
      maxAllowed: 0,
      limitType: 'dynamic_links',
    };
  }

  const maxAllowed = subscription.plan.max_dynamic_links_per_month;
  if (maxAllowed === null) {
    // Unlimited
    return {
      canCreate: true,
      currentCount: userDynamicLinks.length,
      maxAllowed: Infinity,
      limitType: 'dynamic_links',
    };
  }

  // TODO: Filter by current month
  const currentCount = userDynamicLinks.length;

  return {
    canCreate: currentCount < maxAllowed,
    currentCount,
    maxAllowed,
    limitType: 'dynamic_links',
  };
}

/**
 * Gets a user-friendly message about plan limits
 */
export function getPlanLimitMessage(limitCheck: PlanLimitCheck): string {
  const { canCreate, currentCount, maxAllowed, limitType } = limitCheck;

  if (maxAllowed === Infinity) {
    return 'Unlimited';
  }

  if (canCreate) {
    return `You can create ${maxAllowed - currentCount} more ${
      limitType === 'apps' ? 'apps' : 'dynamic links'
    }.`;
  } else {
    return `You have reached the limit of ${maxAllowed} ${
      limitType === 'apps' ? 'apps' : 'dynamic links'
    } for your plan.`;
  }
}

/**
 * Checks if a user has an active subscription
 */
export function hasActiveSubscription(subscription: Subscription | null): boolean {
  if (!subscription) return false;
  return (
    ['active', 'trialing'].includes(subscription.status) &&
    new Date(subscription.current_period_end) > new Date()
  );
}

/**
 * Gets plan usage percentage
 */
export function getPlanUsagePercentage(limitCheck: PlanLimitCheck): number {
  if (limitCheck.maxAllowed === 0) return 100;
  return Math.round((limitCheck.currentCount / limitCheck.maxAllowed) * 100);
}






