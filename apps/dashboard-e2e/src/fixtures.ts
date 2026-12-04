import { test as base, Page } from '@playwright/test';
import { createTestUser, TestUser } from './test-utils';

type TestFixtures = {
  authenticatedPage: Page;
  testUser: TestUser;
};

export const test = base.extend<TestFixtures>({
  testUser: async ({}, use) => {
    // Create a test user
    const user = await createTestUser();
    await use(user);
    // Cleanup would happen here if needed
  },

  authenticatedPage: async ({ page, testUser }, use) => {
    // Navigate to login page and sign in via UI
    // This ensures the browser context has the proper authentication state
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Fill in login form
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);

    // Click login button
    await page.click('button:has-text("Login")');

    // Wait for redirect to dashboard or profile completion
    await page.waitForURL(/\/dashboard/, { timeout: 15000 });

    // Wait for page to fully load
    await page.waitForLoadState('networkidle');

    // Verify we're authenticated by checking for dashboard elements
    const isAuthenticated = await page
      .locator('text=/dashboard|profile|apps|links/i')
      .first()
      .isVisible()
      .catch(() => false);

    if (!isAuthenticated) {
      throw new Error('Failed to authenticate user');
    }

    await use(page);
  },
});

export { expect } from '@playwright/test';

