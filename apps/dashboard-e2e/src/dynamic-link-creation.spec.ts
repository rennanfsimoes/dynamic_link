import { test, expect } from './fixtures';
import { generateTestId } from './test-utils';

test.describe('Dynamic Link Creation', () => {
  test('should navigate to dynamic links page and see create button', async ({
    authenticatedPage,
  }) => {
    // Navigate to dynamic links page
    await authenticatedPage.goto('/dashboard/dynamic-links');
    await authenticatedPage.waitForLoadState('networkidle');

    // Verify dynamic links page is loaded
    await expect(
      authenticatedPage.locator('text=/Dynamic Links|Links/i').first()
    ).toBeVisible();

    // Verify create button is visible
    const createButton = authenticatedPage.locator(
      'a:has-text("Create"), button:has-text("Create"), a[href*="/dynamic-links/create"]'
    );
    await expect(createButton.first()).toBeVisible();
  });

  test('should create a new dynamic link successfully', async ({
    authenticatedPage,
  }) => {
    // First, we need an app to create a link for
    // Create an app first
    const appName = `Test App ${generateTestId('link-app')}`;
    const appSlug = `test-app-link-${Date.now()}`;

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

    const createAppButton = authenticatedPage
      .locator('button[type="submit"], button:has-text("Create")')
      .first();
    await createAppButton.click();

    // Wait for app creation and get app ID from URL
    await authenticatedPage.waitForURL(/\/dashboard\/apps\/edit\/(\d+)/, {
      timeout: 10000,
    });
    const appIdMatch = authenticatedPage.url().match(/\/edit\/(\d+)/);
    expect(appIdMatch).toBeTruthy();

    // Now create a dynamic link
    const linkName = `Test Link ${generateTestId('link')}`;
    const linkSlug = `test-link-${Date.now()}`;
    const targetUrl = 'https://example.com/test';

    await authenticatedPage.goto('/dashboard/dynamic-links/create');
    await authenticatedPage.waitForLoadState('networkidle');

    // Verify create link page is loaded
    await expect(
      authenticatedPage.locator('h1, h2').filter({ hasText: /Create.*Link/i })
    ).toBeVisible();

    // Fill in link form
    const nameInput = authenticatedPage.locator(
      'input[name="name"], input[placeholder*="name" i]'
    ).first();
    await nameInput.fill(linkName);

    const slugInput = authenticatedPage.locator(
      'input[name="slug"], input[placeholder*="slug" i]'
    ).first();
    await slugInput.fill(linkSlug);

    const targetUrlInput = authenticatedPage.locator(
      'input[name="target_url"], input[placeholder*="target" i], input[placeholder*="url" i]'
    ).first();
    await targetUrlInput.fill(targetUrl);

    // Select the app from dropdown
    const appSelect = authenticatedPage.locator(
      'select[name="app_id"], select[placeholder*="app" i]'
    ).first();
    if (await appSelect.isVisible().catch(() => false)) {
      await appSelect.selectOption({ label: appName });
    } else {
      // If no dropdown, app might be pre-selected or passed via query param
      // Try to set it via query param
      await authenticatedPage.goto(
        `/dashboard/dynamic-links/create?appId=${appIdMatch![1]}`
      );
      await authenticatedPage.waitForLoadState('networkidle');
      // Re-fill the form fields
      await nameInput.fill(linkName);
      await slugInput.fill(linkSlug);
      await targetUrlInput.fill(targetUrl);
    }

    // Submit the form
    const submitButton = authenticatedPage.locator(
      'button[type="submit"], button:has-text("Create")'
    ).first();
    await submitButton.click();

    // Wait for redirect to edit page or links list
    await authenticatedPage.waitForURL(
      /\/dashboard\/dynamic-links\/(edit\/\d+|$)/,
      { timeout: 10000 }
    );

    // Verify we're redirected
    const currentUrl = authenticatedPage.url();
    expect(
      currentUrl.includes('/dashboard/dynamic-links/edit/') ||
        currentUrl.includes('/dashboard/dynamic-links')
    ).toBeTruthy();

    // If redirected to edit page, verify link name is shown
    if (currentUrl.includes('/dashboard/dynamic-links/edit/')) {
      await expect(
        authenticatedPage.locator(`text=${linkName}`).first()
      ).toBeVisible({ timeout: 5000 });
    } else {
      // If redirected to links list, verify the link appears in the list
      await expect(
        authenticatedPage.locator(`text=${linkName}`).first()
      ).toBeVisible({ timeout: 5000 });
    }
  });

  test('should validate required fields when creating dynamic link', async ({
    authenticatedPage,
  }) => {
    // Navigate to create link page
    await authenticatedPage.goto('/dashboard/dynamic-links/create');
    await authenticatedPage.waitForLoadState('networkidle');

    // Try to submit without filling required fields
    const submitButton = authenticatedPage.locator(
      'button[type="submit"], button:has-text("Create")'
    ).first();

    await submitButton.click();

    // Check for validation errors or that form didn't submit
    const hasValidationError = await authenticatedPage
      .locator('text=/required|invalid|error/i')
      .first()
      .isVisible()
      .catch(() => false);

    // Either validation error is shown, or form didn't submit (still on create page)
    const stillOnCreatePage = authenticatedPage.url().includes('/dynamic-links/create');
    expect(hasValidationError || stillOnCreatePage).toBeTruthy();
  });

  test('should show created link in dynamic links list', async ({
    authenticatedPage,
  }) => {
    // Create an app first
    const appName = `Test App ${generateTestId('list-app')}`;
    const appSlug = `test-app-list-${Date.now()}`;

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

    await authenticatedPage
      .locator('button[type="submit"], button:has-text("Create")')
      .first()
      .click();

    await authenticatedPage.waitForURL(/\/dashboard\/apps\/edit\/\d+/, {
      timeout: 10000,
    });
    const appIdMatch = authenticatedPage.url().match(/\/edit\/(\d+)/);

    // Create a dynamic link
    const linkName = `Test Link ${generateTestId('list-link')}`;
    const linkSlug = `test-link-list-${Date.now()}`;
    const targetUrl = 'https://example.com/test-list';

    await authenticatedPage.goto(
      `/dashboard/dynamic-links/create?appId=${appIdMatch![1]}`
    );
    await authenticatedPage.waitForLoadState('networkidle');

    await authenticatedPage
      .locator('input[name="name"], input[placeholder*="name" i]')
      .first()
      .fill(linkName);
    await authenticatedPage
      .locator('input[name="slug"], input[placeholder*="slug" i]')
      .first()
      .fill(linkSlug);
    await authenticatedPage
      .locator('input[name="target_url"], input[placeholder*="target" i], input[placeholder*="url" i]')
      .first()
      .fill(targetUrl);

    await authenticatedPage
      .locator('button[type="submit"], button:has-text("Create")')
      .first()
      .click();

    // Wait for redirect
    await authenticatedPage.waitForURL(/\/dashboard\/dynamic-links/, {
      timeout: 10000,
    });

    // Navigate to links list
    await authenticatedPage.goto('/dashboard/dynamic-links');
    await authenticatedPage.waitForLoadState('networkidle');

    // Verify the link appears in the list
    await expect(
      authenticatedPage.locator(`text=${linkName}`).first()
    ).toBeVisible({ timeout: 5000 });
  });
});


