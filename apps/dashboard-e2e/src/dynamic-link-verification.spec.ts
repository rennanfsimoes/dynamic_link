import { test, expect } from './fixtures';
import { generateTestId } from './test-utils';

test.describe('Dynamic Link Verification', () => {
  test('should resolve dynamic link and redirect correctly for web', async ({
    authenticatedPage,
  }) => {
    // Create an app first
    const appName = `Test App ${generateTestId('verify-app')}`;
    const appSlug = `test-app-verify-${Date.now()}`;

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
    const linkName = `Test Link ${generateTestId('verify-link')}`;
    const linkSlug = `test-link-verify-${Date.now()}`;
    const targetUrl = 'https://example.com/verify-test';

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

    // Wait for link creation
    await authenticatedPage.waitForURL(/\/dashboard\/dynamic-links/, {
      timeout: 10000,
    });

    // Now test the link resolution
    // The link server should be running on localhost:3000
    const linkServerUrl = process.env['LINK_SERVER_URL'] || 'http://localhost:3000';
    const linkUrl = `${linkServerUrl}/links/open/${linkSlug}`;

    // Open the link in a new context to test as a web user
    const response = await authenticatedPage.request.get(linkUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    // For web, it should redirect to the target URL
    // Check if response is a redirect or contains the target URL
    const status = response.status();
    const body = await response.text();

    // Link should either redirect (3xx status) or return HTML with redirect
    expect([200, 301, 302, 303, 307, 308]).toContain(status);

    // If it's HTML (for mobile), it should contain redirect logic
    // If it's a redirect, the Location header should point to target URL
    const location = response.headers()['location'];
    if (location) {
      expect(location).toContain(targetUrl);
    } else if (body) {
      // For web, it might return HTML with meta refresh or JavaScript redirect
      expect(
        body.includes(targetUrl) ||
          body.includes('window.location') ||
          body.includes('meta http-equiv="refresh"')
      ).toBeTruthy();
    }
  });

  test('should resolve dynamic link for iOS user agent', async ({
    authenticatedPage,
  }) => {
    // Create app and link (similar to previous test)
    const appName = `Test App ${generateTestId('ios-app')}`;
    const appSlug = `test-app-ios-${Date.now()}`;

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

    const linkName = `Test Link ${generateTestId('ios-link')}`;
    const linkSlug = `test-link-ios-${Date.now()}`;
    const targetUrl = 'https://example.com/ios-test';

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

    await authenticatedPage.waitForURL(/\/dashboard\/dynamic-links/, {
      timeout: 10000,
    });

    // Test link with iOS user agent
    const linkServerUrl = process.env['LINK_SERVER_URL'] || 'http://localhost:3000';
    const linkUrl = `${linkServerUrl}/links/open/${linkSlug}`;

    const response = await authenticatedPage.request.get(linkUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
      },
    });

    const status = response.status();
    const body = await response.text();

    // For iOS, it should return HTML with deep link handling
    expect(status).toBe(200);
    expect(body).toBeTruthy();
    // The HTML should contain iOS-specific redirect logic
    expect(
      body.includes('ios') ||
        body.includes('itunes') ||
        body.includes('deep link') ||
        body.includes('window.location')
    ).toBeTruthy();
  });

  test('should resolve dynamic link for Android user agent', async ({
    authenticatedPage,
  }) => {
    // Create app and link
    const appName = `Test App ${generateTestId('android-app')}`;
    const appSlug = `test-app-android-${Date.now()}`;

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

    const linkName = `Test Link ${generateTestId('android-link')}`;
    const linkSlug = `test-link-android-${Date.now()}`;
    const targetUrl = 'https://example.com/android-test';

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

    await authenticatedPage.waitForURL(/\/dashboard\/dynamic-links/, {
      timeout: 10000,
    });

    // Test link with Android user agent
    const linkServerUrl = process.env['LINK_SERVER_URL'] || 'http://localhost:3000';
    const linkUrl = `${linkServerUrl}/links/open/${linkSlug}`;

    const response = await authenticatedPage.request.get(linkUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 10; SM-G973F) AppleWebKit/537.36',
      },
    });

    const status = response.status();
    const body = await response.text();

    // For Android, it should return HTML with deep link handling
    expect(status).toBe(200);
    expect(body).toBeTruthy();
    // The HTML should contain Android-specific redirect logic
    expect(
      body.includes('android') ||
        body.includes('play.google.com') ||
        body.includes('deep link') ||
        body.includes('window.location')
    ).toBeTruthy();
  });

  test('should return 404 for non-existent link', async ({ authenticatedPage }) => {
    const linkServerUrl = process.env['LINK_SERVER_URL'] || 'http://localhost:3000';
    const nonExistentSlug = `non-existent-${Date.now()}`;
    const linkUrl = `${linkServerUrl}/links/open/${nonExistentSlug}`;

    const response = await authenticatedPage.request.get(linkUrl);

    // Should return 404 for non-existent link
    expect([404, 400]).toContain(response.status());
  });
});


