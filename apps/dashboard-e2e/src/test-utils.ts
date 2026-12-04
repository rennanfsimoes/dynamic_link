import { Page } from '@playwright/test';
import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'test-api-key',
  authDomain: 'localhost',
  projectId: 'test-project',
};

// Initialize Firebase app for testing
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Connect to Firebase Auth emulator
if (process.env['USE_FIREBASE_EMULATOR'] === 'true') {
  try {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  } catch (e) {
    // Emulator already connected
  }
}

export interface TestUser {
  email: string;
  password: string;
  uid: string;
}

/**
 * Create a test user with unique email
 */
export async function createTestUser(): Promise<TestUser> {
  const timestamp = Date.now();
  const email = `test-${timestamp}@example.com`;
  const password = 'TestPassword123!';

  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return {
    email,
    password,
    uid: userCredential.user.uid,
  };
}

/**
 * Sign in a test user via Firebase Auth
 */
export async function signInTestUser(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email, password);
}

/**
 * Wait for subscription to be active by polling the dashboard
 */
export async function waitForSubscription(
  page: Page,
  userId: string,
  timeout = 60000
): Promise<void> {
  const startTime = Date.now();
  while (Date.now() - startTime < timeout) {
    // Navigate to dashboard to check subscription status
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Check if subscription is active by looking for subscription-related elements
    const hasActiveSubscription = await page
      .locator('text=/subscription|billing|plan/i')
      .first()
      .isVisible()
      .catch(() => false);

    if (hasActiveSubscription) {
      // Check if we can access subscription-required features
      const canAccessApps = await page
        .locator('a[href*="/dashboard/apps"]')
        .isVisible()
        .catch(() => false);
      if (canAccessApps) {
        return;
      }
    }

    await page.waitForTimeout(2000);
  }
  throw new Error('Subscription did not become active within timeout');
}

/**
 * Clean up test data (user, apps, links, subscriptions)
 * This would typically call Hasura GraphQL mutations to delete test data
 */
export async function cleanupTestData(userId: string): Promise<void> {
  // This would need to be implemented based on your Hasura setup
  // For now, we'll just log it
  console.log(`Cleanup test data for user: ${userId}`);
  // TODO: Implement actual cleanup via Hasura GraphQL
}

/**
 * Generate unique test data identifiers
 */
export function generateTestId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}

/**
 * Wait for element to be visible with retry
 */
export async function waitForElement(
  page: Page,
  selector: string,
  timeout = 10000
): Promise<void> {
  await page.waitForSelector(selector, { state: 'visible', timeout });
}

/**
 * Fill form field with retry
 */
export async function fillField(
  page: Page,
  selector: string,
  value: string
): Promise<void> {
  await page.fill(selector, value, { timeout: 5000 });
}

/**
 * Click button with retry
 */
export async function clickButton(
  page: Page,
  selector: string | { text: string }
): Promise<void> {
  if (typeof selector === 'string') {
    await page.click(selector, { timeout: 5000 });
  } else {
    await page.getByRole('button', { name: selector.text }).click({ timeout: 5000 });
  }
}


