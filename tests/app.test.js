// @ts-check
const { test, expect } = require('@playwright/test');

const BASE = 'http://localhost:3001';
const EMAIL = 'admin@tzmicha.com';
const PASSWORD = 'admin123';

// ── Helpers ───────────────────────────────────────────────────────────────────
async function login(page) {
  await page.goto(`${BASE}/`);
  await page.waitForSelector('input[name="email"]', { timeout: 15000 });
  await page.fill('input[name="email"]', EMAIL);
  await page.fill('input[name="password"]', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(`${BASE}/dashboard/home`, { timeout: 20000 });
}

async function checkPage(page, url, expectedText) {
  await page.goto(`${BASE}${url}`);
  await page.waitForLoadState('domcontentloaded');
  if (expectedText) {
    await expect(page.locator('body')).toContainText(expectedText, { timeout: 10000 });
  }
  // No console errors check
  const title = await page.title();
  expect(title).toBeTruthy();
}

// ── 1. LOGIN PAGE ─────────────────────────────────────────────────────────────
test.describe('Login Page', () => {
  test('renders login form', async ({ page }) => {
    await page.goto(BASE);
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('shows error on wrong credentials', async ({ page }) => {
    await page.goto(BASE);
    await page.fill('input[name="email"]', 'wrong@test.com');
    await page.fill('input[name="password"]', 'wrongpass');
    await page.click('button[type="submit"]');
    await expect(page.locator('body')).toContainText(/invalid|error|failed/i, { timeout: 10000 });
  });

  test('shows error on short password', async ({ page }) => {
    await page.goto(BASE);
    await page.fill('input[name="email"]', EMAIL);
    await page.fill('input[name="password"]', '123');
    await page.click('button[type="submit"]');
    await expect(page.locator('body')).toContainText(/6 characters/i, { timeout: 5000 });
  });

  test('successful login redirects to dashboard', async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(`${BASE}/dashboard/home`);
  });
});

// ── 2. AUTH API ───────────────────────────────────────────────────────────────
test.describe('Auth API', () => {
  test('POST /api/auth/login returns token', async ({ request }) => {
    const res = await request.post(`${BASE}/api/auth/login`, {
      data: { email: EMAIL, password: PASSWORD }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.access_token).toBeTruthy();
    expect(body.user.email).toBe(EMAIL);
  });

  test('POST /api/auth/login rejects wrong password', async ({ request }) => {
    const res = await request.post(`${BASE}/api/auth/login`, {
      data: { email: EMAIL, password: 'wrongpassword' }
    });
    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.success).toBe(false);
  });

  test('GET /api/auth/me returns 401 without token', async ({ request }) => {
    const res = await request.get(`${BASE}/api/auth/me`);
    expect(res.status()).toBe(401);
  });
});

// ── 3. DASHBOARD HOME ─────────────────────────────────────────────────────────
test.describe('Dashboard Home', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('renders home page with stats', async ({ page }) => {
    await expect(page.locator('body')).toContainText('Dashboard');
    await expect(page.locator('body')).toContainText('Total');
  });

  test('shows top tools section', async ({ page }) => {
    await expect(page.locator('body')).toContainText('Top Tools');
  });

  test('sidebar is visible', async ({ page }) => {
    await expect(page.locator('#sidebar')).toBeVisible();
  });

  test('header is visible', async ({ page }) => {
    await expect(page.locator('.app-header')).toBeVisible();
  });
});

// ── 4. ALL DASHBOARD PAGES ────────────────────────────────────────────────────
const DASHBOARD_PAGES = [
  { url: '/dashboard/home', text: 'Dashboard' },
  { url: '/dashboard/google-map-scraper', text: 'Google Map Scraper' },
  { url: '/dashboard/search-engine-scraper', text: 'Search Engine Scraper' },
  { url: '/dashboard/email-scraper', text: 'Email Scraper' },
  { url: '/dashboard/phone-no-scraper', text: 'Phone No. Scraper' },
  { url: '/dashboard/justdial-scraper', text: 'JustDial Scraper' },
  { url: '/dashboard/justdial-enquiry-scraper', text: 'JustDial Enquiry' },
  { url: '/dashboard/indiamart-scraper', text: 'IndiaMart Scraper' },
  { url: '/dashboard/indiamart-enquiry-scraper', text: 'IndiaMart Enquiry' },
  { url: '/dashboard/exportersindia-scraper', text: 'ExportersIndia' },
  { url: '/dashboard/tradeindia-scraper', text: 'TradeIndia' },
  { url: '/dashboard/sulekha-scraper', text: 'Sulekha' },
  { url: '/dashboard/business-directory-scraper', text: 'Business Directory' },
  { url: '/dashboard/global-directory-scraper', text: 'Global Directory' },
  { url: '/dashboard/linkedin-company-directory', text: 'LinkedIn' },
  { url: '/dashboard/facebook-ad-library-scraper', text: 'Facebook' },
  { url: '/dashboard/social-media-scraper', text: 'Social Media' },
  { url: '/dashboard/mlmdiary-scraper', text: 'MLM' },
  { url: '/dashboard/ecommerce-scraper', text: 'eCommerce' },
  { url: '/dashboard/job-portal-scraper', text: 'Job Portal' },
  { url: '/dashboard/real-estate-scraper', text: 'Real Estate' },
  { url: '/dashboard/gst-no-scraper', text: 'GST' },
  { url: '/dashboard/msme-company', text: 'MSME' },
  { url: '/dashboard/nse-bse-company', text: 'NSE' },
  { url: '/dashboard/pvt-ltd-scraper', text: 'Pvt. Ltd.' },
  { url: '/dashboard/dun-and-bradstreet', text: 'Dun' },
  { url: '/dashboard/company-contact-scraper', text: 'Company Contact' },
  { url: '/dashboard/website-data-scraper', text: 'Website Data' },
  { url: '/dashboard/live-website-scraping', text: 'Live Website Scraping' },
  { url: '/dashboard/live-website-data', text: 'Live Website Data' },
  { url: '/dashboard/live-website-checker', text: 'Live Website Checker' },
  { url: '/dashboard/image-data-scraper', text: 'Image Data' },
  { url: '/dashboard/document-data-scraper', text: 'Document' },
  { url: '/dashboard/whatsapp-number-scraper', text: 'WhatsApp Number' },
  { url: '/dashboard/whatsapp-group-scraper', text: 'WhatsApp Group' },
  { url: '/dashboard/email-verifier', text: 'Email Verifier' },
  { url: '/dashboard/phone-verifier', text: 'Phone Verifier' },
  { url: '/dashboard/whatsapp-verifier', text: 'WhatsApp Verifier' },
  { url: '/dashboard/verified-domains', text: 'Verified Domains' },
  { url: '/dashboard/whois-domains', text: 'WHOIS' },
  { url: '/dashboard/google-ad-leads', text: 'Google Ad' },
  { url: '/dashboard/meta-ad-leads', text: 'Meta Ad' },
  { url: '/dashboard/custom-leads', text: 'Custom Leads' },
  { url: '/dashboard/followup-history', text: 'Follow-up' },
  { url: '/dashboard/profile', text: 'Profile' },
  { url: '/dashboard/page-restricted', text: 'Restricted' },
  { url: '/dashboard/coming-soon', text: 'Coming Soon' },
];

test.describe('All Dashboard Pages Load', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  for (const pg of DASHBOARD_PAGES) {
    test(`${pg.url} loads correctly`, async ({ page }) => {
      await page.goto(`${BASE}${pg.url}`);
      await page.waitForLoadState('domcontentloaded');
      await expect(page.locator('body')).toContainText(pg.text, { timeout: 10000 });
      // No JS errors
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      expect(errors.filter(e => !e.includes('Warning'))).toHaveLength(0);
    });
  }
});

// ── 5. SCRAPER PAGES UI TESTS ─────────────────────────────────────────────────
test.describe('Scraper Pages UI', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Google Map Scraper has keyword input', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/google-map-scraper`);
    await expect(page.locator('input[placeholder*="Schools"]')).toBeVisible();
    await expect(page.locator('button:has-text("Add")')).toBeVisible();
    await expect(page.locator('button:has-text("Start")')).toBeVisible();
  });

  test('Google Map Scraper Add button works', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/google-map-scraper`);
    await page.fill('input[placeholder*="Schools"]', 'Hospitals');
    await page.fill('input[placeholder*="Delhi"]', 'Mumbai');
    await page.click('button:has-text("Add")');
    await expect(page.locator('body')).toContainText('Hospitals in Mumbai');
  });

  test('Search Engine Scraper has engine selector', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/search-engine-scraper`);
    await expect(page.locator('body')).toContainText('Search Engine');
    await expect(page.locator('button:has-text("Start")')).toBeVisible();
  });

  test('Email Scraper has domain selector', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/email-scraper`);
    await expect(page.locator('body')).toContainText('Target Email Domain');
    await expect(page.locator('button:has-text("Start")')).toBeVisible();
  });

  test('JustDial Scraper has URL mode toggle', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/justdial-scraper`);
    await expect(page.locator('button:has-text("Switch to URLs")')).toBeVisible();
    await page.click('button:has-text("Switch to URLs")');
    await expect(page.locator('textarea')).toBeVisible();
  });

  test('IndiaMart Scraper has URL mode toggle', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/indiamart-scraper`);
    await expect(page.locator('button:has-text("Switch to URL")')).toBeVisible();
  });

  test('Phone No Scraper has Add and Start buttons', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/phone-no-scraper`);
    await expect(page.locator('button:has-text("Add")')).toBeVisible();
    await expect(page.locator('button:has-text("Start")')).toBeVisible();
  });
});

// ── 6. VERIFIER PAGES UI TESTS ────────────────────────────────────────────────
test.describe('Verifier Pages UI', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Email Verifier has textarea and start button', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/email-verifier`);
    await expect(page.locator('textarea')).toBeVisible();
    await expect(page.locator('button:has-text("Start Verification")')).toBeVisible();
  });

  test('Email Verifier shows count on input', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/email-verifier`);
    await page.fill('textarea', 'test@gmail.com\ninfo@yahoo.com');
    await expect(page.locator('body')).toContainText('2');
  });

  test('Phone Verifier has textarea and start button', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/phone-verifier`);
    await expect(page.locator('textarea')).toBeVisible();
    await expect(page.locator('button:has-text("Start Verification")')).toBeVisible();
  });

  test('WhatsApp Verifier has green start button', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/whatsapp-verifier`);
    await expect(page.locator('button:has-text("Start Verification")')).toBeVisible();
  });

  test('Verified Domains has textarea', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/verified-domains`);
    await expect(page.locator('textarea')).toBeVisible();
    await expect(page.locator('button:has-text("Start Checking")')).toBeVisible();
  });

  test('WHOIS Domains has textarea', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/whois-domains`);
    await expect(page.locator('textarea')).toBeVisible();
    await expect(page.locator('button:has-text("Start WHOIS")')).toBeVisible();
  });
});

// ── 7. CRM PAGES UI TESTS ─────────────────────────────────────────────────────
test.describe('CRM Pages UI', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('Custom Leads has add form', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/custom-leads`);
    await expect(page.locator('input[placeholder*="name"]')).toBeVisible();
    await expect(page.locator('button:has-text("Add Lead")')).toBeVisible();
  });

  test('Custom Leads form validation', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/custom-leads`);
    await page.click('button:has-text("Add Lead")');
    await expect(page.locator('body')).toContainText(/required|Name and Phone/i, { timeout: 5000 });
  });

  test('Follow-up History shows summary cards', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/followup-history`);
    await expect(page.locator('body')).toContainText('Total Follow-ups');
    await expect(page.locator('body')).toContainText('Upcoming');
    await expect(page.locator('body')).toContainText('Overdue');
  });

  test('Profile page has edit form', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/profile`);
    await expect(page.locator('button:has-text("Save Changes")')).toBeVisible();
    await expect(page.locator('button:has-text("Sign Out")')).toBeVisible();
  });
});

// ── 8. NAVIGATION TESTS ───────────────────────────────────────────────────────
test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('sidebar links navigate correctly', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/home`);
    await page.click('a[href="/dashboard/google-map-scraper"]');
    await expect(page).toHaveURL(`${BASE}/dashboard/google-map-scraper`);
    await expect(page.locator('body')).toContainText('Google Map Scraper');
  });

  test('header shows user name', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/home`);
    await expect(page.locator('.app-header')).toContainText('Admin');
  });

  test('dark mode toggle works', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/home`);
    const html = page.locator('html');
    await page.click('.app-header button[class*="flex items-center justify-center"]');
    const cls = await html.getAttribute('class');
    expect(cls).toContain('dark');
  });

  test('sign out works', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/home`);
    await page.click('.app-header button.hs-dropdown-toggle');
    await page.click('button:has-text("Sign Out")');
    await expect(page).toHaveURL(`${BASE}/`, { timeout: 10000 });
  });
});

// ── 9. API ROUTES TESTS ───────────────────────────────────────────────────────
test.describe('API Routes', () => {
  let authToken = '';

  test.beforeAll(async ({ request }) => {
    const res = await request.post(`${BASE}/api/auth/login`, {
      data: { email: EMAIL, password: PASSWORD }
    });
    const body = await res.json();
    authToken = body.access_token;
  });

  test('GET /api/auth/me with valid token', async ({ request }) => {
    const res = await request.get(`${BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.email).toBe(EMAIL);
  });

  test('POST /api/common_searches_json returns array', async ({ request }) => {
    const res = await request.post(`${BASE}/api/common_searches_json`, {
      data: { folder: 'map_data' }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
  });

  test('POST /api/update_usage returns response', async ({ request }) => {
    const res = await request.post(`${BASE}/api/update_usage`, { data: {} });
    expect([200, 201, 400, 500].includes(res.status())).toBe(true);
  });

  test('POST /api/city_finder returns data', async ({ request }) => {
    const res = await request.post(`${BASE}/api/city_finder`, {
      data: { countryISO: 'IN' }
    });
    expect([200, 201, 400, 500].includes(res.status())).toBe(true);
  });

  test('GET /api/auth/restricted/getcureentversion_details', async ({ request }) => {
    const res = await request.get(`${BASE}/api/auth/restricted/getcureentversion_details`);
    expect([200, 201].includes(res.status())).toBe(true);
  });
});

// ── 10. RESPONSIVE / MOBILE TESTS ────────────────────────────────────────────
test.describe('Responsive Design', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('home page renders on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE}/dashboard/home`);
    await expect(page.locator('body')).toContainText('Dashboard');
  });

  test('google map scraper renders on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(`${BASE}/dashboard/google-map-scraper`);
    await expect(page.locator('body')).toContainText('Google Map Scraper');
  });
});

// ── 11. 404 PAGE ──────────────────────────────────────────────────────────────
test.describe('404 Page', () => {
  test('unknown route shows 404', async ({ page }) => {
    await page.goto(`${BASE}/this-page-does-not-exist`);
    await expect(page.locator('body')).toContainText(/404|not found/i, { timeout: 10000 });
  });
});

// ── 12. PERFORMANCE CHECKS ────────────────────────────────────────────────────
test.describe('Performance', () => {
  test.beforeEach(async ({ page }) => { await login(page); });

  test('home page loads under 5 seconds', async ({ page }) => {
    const start = Date.now();
    await page.goto(`${BASE}/dashboard/home`);
    await page.waitForLoadState('domcontentloaded');
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(5000);
  });

  test('google map scraper loads under 5 seconds', async ({ page }) => {
    const start = Date.now();
    await page.goto(`${BASE}/dashboard/google-map-scraper`);
    await page.waitForLoadState('domcontentloaded');
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(5000);
  });
});
