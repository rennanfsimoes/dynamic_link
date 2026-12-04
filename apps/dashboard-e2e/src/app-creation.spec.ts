import { test, expect } from './fixtures';
import { generateTestId } from './test-utils';

test.describe('App Creation', () => {
  test('should navigate to apps page and see create button', async ({
    authenticatedPage,
  }) => {
    // Navigate to apps page
    await authenticatedPage.goto('/dashboard/apps');
    await authenticatedPage.waitForLoadState('networkidle');

    // Verify apps page is loaded
    await expect(
      authenticatedPage.locator('text=/My Apps|Apps/i').first()
    ).toBeVisible();

    // Verify create button is visible
    const createButton = authenticatedPage.locator(
      'a:has-text("Create"), button:has-text("Create"), a[href*="/apps/create"]'
    );
    await expect(createButton.first()).toBeVisible();
  });

  test('should create a new app successfully', async ({ authenticatedPage }) => {
    const appName = `Test App ${generateTestId('app')}`;
    const appSlug = `test-app-${Date.now()}`;
    const appDescription = 'This is a test app description';

    // Navigate to create app page
    await authenticatedPage.goto('/dashboard/apps/create');
    await authenticatedPage.waitForLoadState('networkidle');

    // Verify create app page is loaded
    await expect(
      authenticatedPage.locator('h1, h2').filter({ hasText: /Create.*App/i })
    ).toBeVisible();

    // Fill in app form
    const nameInput = authenticatedPage.locator(
      'input[name="name"], input[placeholder*="name" i]'
    ).first();
    await nameInput.fill(appName);

    const slugInput = authenticatedPage.locator(
      'input[name="slug"], input[placeholder*="slug" i]'
    ).first();
    await slugInput.fill(appSlug);

    const descriptionInput = authenticatedPage.locator(
      'textarea[name="description"], textarea[placeholder*="description" i]'
    ).first();
    if (await descriptionInput.isVisible().catch(() => false)) {
      await descriptionInput.fill(appDescription);
    }

    // Submit the form
    const submitButton = authenticatedPage.locator(
      'button[type="submit"], button:has-text("Create")'
    ).first();
    await submitButton.click();

    // Wait for redirect to edit page or apps list
    await authenticatedPage.waitForURL(
      /\/dashboard\/apps\/(edit\/\d+|$)/,
      { timeout: 10000 }
    );

    // Verify we're redirected (either to edit page or apps list)
    const currentUrl = authenticatedPage.url();
    expect(
      currentUrl.includes('/dashboard/apps/edit/') ||
        currentUrl.includes('/dashboard/apps')
    ).toBeTruthy();

    // If redirected to edit page, verify app name is shown
    if (currentUrl.includes('/dashboard/apps/edit/')) {
      await expect(
        authenticatedPage.locator(`text=${appName}`).first()
      ).toBeVisible({ timeout: 5000 });
    } else {
      // If redirected to apps list, verify the app appears in the list
      await expect(
        authenticatedPage.locator(`text=${appName}`).first()
      ).toBeVisible({ timeout: 5000 });
    }
  });

  test('should validate required fields when creating app', async ({
    authenticatedPage,
  }) => {
    // Navigate to create app page
    await authenticatedPage.goto('/dashboard/apps/create');
    await authenticatedPage.waitForLoadState('networkidle');

    // Try to submit without filling required fields
    const submitButton = authenticatedPage.locator(
      'button[type="submit"], button:has-text("Create")'
    ).first();

    // HTML5 validation should prevent submission
    // Or we should see validation errors
    await submitButton.click();

    // Check for validation errors or that form didn't submit
    const hasValidationError = await authenticatedPage
      .locator('text=/required|invalid|error/i')
      .first()
      .isVisible()
      .catch(() => false);

    // Either validation error is shown, or form didn't submit (still on create page)
    const stillOnCreatePage = authenticatedPage.url().includes('/apps/create');
    expect(hasValidationError || stillOnCreatePage).toBeTruthy();
  });

  test('should show created app in apps list', async ({ authenticatedPage }) => {
    const appName = `Test App ${generateTestId('list')}`;
    const appSlug = `test-app-list-${Date.now()}`;

    // Create app first
    await authenticatedPage.goto('/dashboard/apps/create');
    await authenticatedPage.waitForLoadState('networkidle');

    await authenticatedPage
      .locator('input[name="name"], input[placeholder*="name" i]')
      .first()
      .fill(appName);
    await authenticatedPage
      .locator('input[name="slug"], input[placeholder*="slug" i]')
      .first()
      .fill(appSlug);

    const submitButton = authenticatedPage.locator(
      'button[type="submit"], button:has-text("Create")'
    ).first();
    await submitButton.click();

    // Wait for redirect
    await authenticatedPage.waitForURL(/\/dashboard\/apps/, { timeout: 10000 });

    // Navigate to apps list
    await authenticatedPage.goto('/dashboard/apps');
    await authenticatedPage.waitForLoadState('networkidle');

    // Verify the app appears in the list
    await expect(
      authenticatedPage.locator(`text=${appName}`).first()
    ).toBeVisible({ timeout: 5000 });
  });

  test('should be able to edit created app', async ({ authenticatedPage }) => {
    const appName = `Test App ${generateTestId('edit')}`;
    const appSlug = `test-app-edit-${Date.now()}`;
    const updatedName = `Updated ${appName}`;

    // Create app first
    await authenticatedPage.goto('/dashboard/apps/create');
    await authenticatedPage.waitForLoadState('networkidle');

    await authenticatedPage
      .locator('input[name="name"], input[placeholder*="name" i]')
      .first()
      .fill(appName);
    await authenticatedPage
      .locator('input[name="slug"], input[placeholder*="slug" i]')
      .first()
      .fill(appSlug);

    const submitButton = authenticatedPage.locator(
      'button[type="submit"], button:has-text("Create")'
    ).first();
    await submitButton.click();

    // Wait for redirect to edit page
    await authenticatedPage.waitForURL(/\/dashboard\/apps\/edit\/\d+/, {
      timeout: 10000,
    });

    // Verify we're on edit page
    expect(authenticatedPage.url()).toMatch(/\/dashboard\/apps\/edit\/\d+/);

    // Update the app name
    const nameInput = authenticatedPage
      .locator('input[name="name"], input[placeholder*="name" i]')
      .first();
    await nameInput.clear();
    await nameInput.fill(updatedName);

    // Save changes
    const saveButton = authenticatedPage.locator(
      'button[type="submit"], button:has-text("Save"), button:has-text("Update")'
    ).first();
    await saveButton.click();

    // Wait for save to complete
    await authenticatedPage.waitForTimeout(2000);

    // Verify updated name is shown
    await expect(
      authenticatedPage.locator(`text=${updatedName}`).first()
    ).toBeVisible({ timeout: 5000 });
  });
});


