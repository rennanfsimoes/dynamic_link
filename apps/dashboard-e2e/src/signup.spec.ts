import { test, expect } from '@playwright/test';
import { generateTestId } from './test-utils';

test.describe('Signup Flow', () => {
  test('should complete signup and redirect to profile completion', async ({ page }) => {
    const testEmail = `test-${generateTestId('signup')}@example.com`;
    const testPassword = 'TestPassword123!';

    // Navigate to login page
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Verify we're on the login page
    await expect(page.locator('h1')).toContainText(/Login|Register/i);

    // Fill in registration form
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);

    // Click register button
    await page.click('button:has-text("Register")');

    // Wait for registration to complete and redirect
    // The app should redirect to profile completion or dashboard
    await page.waitForURL(/\/dashboard/, { timeout: 15000 });

    // Verify we're redirected (either to complete-profile or dashboard)
    const currentUrl = page.url();
    expect(
      currentUrl.includes('/dashboard/complete-profile') ||
        currentUrl.includes('/dashboard')
    ).toBeTruthy();

    // If redirected to complete-profile, verify the page loads
    if (currentUrl.includes('/complete-profile')) {
      await expect(page.locator('h1, h2')).toBeVisible();
    } else {
      // If redirected to dashboard, verify dashboard elements are visible
      await expect(
        page.locator('text=/dashboard|apps|profile/i').first()
      ).toBeVisible();
    }
  });

  test('should handle signup with existing email', async ({ page }) => {
    const testEmail = `test-${generateTestId('existing')}@example.com`;
    const testPassword = 'TestPassword123!';

    // First, create the user
    await page.goto('/login');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button:has-text("Register")');
    await page.waitForURL(/\/dashboard/, { timeout: 15000 });

    // Now try to register again with the same email
    await page.goto('/login');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button:has-text("Register")');

    // Should show an error message
    await expect(
      page.locator('text=/already|exists|error/i').first()
    ).toBeVisible({ timeout: 5000 });
  });

  test('should complete profile after signup', async ({ page }) => {
    const testEmail = `test-${generateTestId('profile')}@example.com`;
    const testPassword = 'TestPassword123!';

    // Register user
    await page.goto('/login');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button:has-text("Register")');

    // Wait for redirect to profile completion
    await page.waitForURL(/\/dashboard\/complete-profile/, { timeout: 15000 });

    // Fill in profile form if it exists
    const nameInput = page.locator('input[name*="name"], input[placeholder*="name" i]').first();
    if (await nameInput.isVisible().catch(() => false)) {
      await nameInput.fill('Test User');
    }

    const birthDateInput = page.locator('input[name="date_of_birth"]');
    if (await birthDateInput.isVisible().catch(() => false)) {
      await birthDateInput.fill('1990-01-01');
    }

    const submitButton = page.locator('button[type="submit"], button:has-text("Save"), button:has-text("Complete")').first();
    if (await submitButton.isVisible().catch(() => false)) {
      await submitButton.click();
      // Wait for redirect after profile completion
      await page.waitForURL(/\/dashboard/, { timeout: 10000 });
      expect(page.url()).not.toContain('/complete-profile');
    }
  });
});


