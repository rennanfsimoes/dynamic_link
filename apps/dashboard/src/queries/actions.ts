import { SystemRole } from '../models';
import { mutate, query } from './base';

export function afterSignupDashboard() {
  return mutate<{
    afterSignupDashboard: { success: boolean };
  }>(`
    mutation AfterSignupDashboard {
      afterSignupDashboard {
        success
      }
    }
  `);
}

export function getRoles() {
  return query<
    {
      getRoles: {
        all_roles: SystemRole[];
        role: SystemRole;
      };
    },
    { userId?: string }
  >(
    `
    query GetRoles($userId: String) {
      getRoles(arg: { userId: $userId }) {
        all_roles
        role
      }
    }
  `
  );
}

export function generateSessionUrl() {
  return mutate<{
    generateSessionUrl: string;
  }>(`
    mutation GenerateSessionUrl($planId: Int!) {
      generateSessionUrl(arg: {planId: $planId})
    }
  `);
}

export function createBillingPortalSession() {
  return mutate<
    { createBillingPortalSession: string },
    { flow: 'invoices' | 'payment_method' }
  >(`
    mutation CreateBillingPortalSession($flow: String!) {
      createBillingPortalSession(arg: {flow: $flow})
    }
  `);
}
