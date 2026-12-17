# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.test.js >> Auth API >> POST /api/auth/login returns token
- Location: tests\app.test.js:62:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 401
```

# Test source

```ts
  1   | // @ts-check
  2   | const { test, expect } = require('@playwright/test');
  3   | 
  4   | const BASE = 'http://localhost:3001';
  5   | const EMAIL = 'admin@tzmicha.com';
  6   | const PASSWORD = 'admin123';
  7   | 
  8   | // ── Helpers ───────────────────────────────────────────────────────────────────
  9   | async function login(page) {
  10  |   await page.goto(`${BASE}/`);
  11  |   await page.waitForSelector('input[name="email"]', { timeout: 15000 });
  12  |   await page.fill('input[name="email"]', EMAIL);
  13  |   await page.fill('input[name="password"]', PASSWORD);
  14  |   await page.click('button[type="submit"]');
  15  |   await page.waitForURL(`${BASE}/dashboard/home`, { timeout: 20000 });
  16  | }
  17  | 
  18  | async function checkPage(page, url, expectedText) {
  19  |   await page.goto(`${BASE}${url}`);
  20  |   await page.waitForLoadState('domcontentloaded');
  21  |   if (expectedText) {
  22  |     await expect(page.locator('body')).toContainText(expectedText, { timeout: 10000 });
  23  |   }
  24  |   // No console errors check
  25  |   const title = await page.title();
  26  |   expect(title).toBeTruthy();
  27  | }
  28  | 
  29  | // ── 1. LOGIN PAGE ─────────────────────────────────────────────────────────────
  30  | test.describe('Login Page', () => {
  31  |   test('renders login form', async ({ page }) => {
  32  |     await page.goto(BASE);
  33  |     await expect(page.locator('input[name="email"]')).toBeVisible();
  34  |     await expect(page.locator('input[name="password"]')).toBeVisible();
  35  |     await expect(page.locator('button[type="submit"]')).toBeVisible();
  36  |   });
  37  | 
  38  |   test('shows error on wrong credentials', async ({ page }) => {
  39  |     await page.goto(BASE);
  40  |     await page.fill('input[name="email"]', 'wrong@test.com');
  41  |     await page.fill('input[name="password"]', 'wrongpass');
  42  |     await page.click('button[type="submit"]');
  43  |     await expect(page.locator('body')).toContainText(/invalid|error|failed/i, { timeout: 10000 });
  44  |   });
  45  | 
  46  |   test('shows error on short password', async ({ page }) => {
  47  |     await page.goto(BASE);
  48  |     await page.fill('input[name="email"]', EMAIL);
  49  |     await page.fill('input[name="password"]', '123');
  50  |     await page.click('button[type="submit"]');
  51  |     await expect(page.locator('body')).toContainText(/6 characters/i, { timeout: 5000 });
  52  |   });
  53  | 
  54  |   test('successful login redirects to dashboard', async ({ page }) => {
  55  |     await login(page);
  56  |     await expect(page).toHaveURL(`${BASE}/dashboard/home`);
  57  |   });
  58  | });
  59  | 
  60  | // ── 2. AUTH API ───────────────────────────────────────────────────────────────
  61  | test.describe('Auth API', () => {
  62  |   test('POST /api/auth/login returns token', async ({ request }) => {
  63  |     const res = await request.post(`${BASE}/api/auth/login`, {
  64  |       data: { email: EMAIL, password: PASSWORD }
  65  |     });
> 66  |     expect(res.status()).toBe(200);
      |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  67  |     const body = await res.json();
  68  |     expect(body.success).toBe(true);
  69  |     expect(body.access_token).toBeTruthy();
  70  |     expect(body.user.email).toBe(EMAIL);
  71  |   });
  72  | 
  73  |   test('POST /api/auth/login rejects wrong password', async ({ request }) => {
  74  |     const res = await request.post(`${BASE}/api/auth/login`, {
  75  |       data: { email: EMAIL, password: 'wrongpassword' }
  76  |     });
  77  |     expect(res.status()).toBe(401);
  78  |     const body = await res.json();
  79  |     expect(body.success).toBe(false);
  80  |   });
  81  | 
  82  |   test('GET /api/auth/me returns 401 without token', async ({ request }) => {
  83  |     const res = await request.get(`${BASE}/api/auth/me`);
  84  |     expect(res.status()).toBe(401);
  85  |   });
  86  | });
  87  | 
  88  | // ── 3. DASHBOARD HOME ─────────────────────────────────────────────────────────
  89  | test.describe('Dashboard Home', () => {
  90  |   test.beforeEach(async ({ page }) => { await login(page); });
  91  | 
  92  |   test('renders home page with stats', async ({ page }) => {
  93  |     await expect(page.locator('body')).toContainText('Dashboard');
  94  |     await expect(page.locator('body')).toContainText('Total');
  95  |   });
  96  | 
  97  |   test('shows top tools section', async ({ page }) => {
  98  |     await expect(page.locator('body')).toContainText('Top Tools');
  99  |   });
  100 | 
  101 |   test('sidebar is visible', async ({ page }) => {
  102 |     await expect(page.locator('#sidebar')).toBeVisible();
  103 |   });
  104 | 
  105 |   test('header is visible', async ({ page }) => {
  106 |     await expect(page.locator('.app-header')).toBeVisible();
  107 |   });
  108 | });
  109 | 
  110 | // ── 4. ALL DASHBOARD PAGES ────────────────────────────────────────────────────
  111 | const DASHBOARD_PAGES = [
  112 |   { url: '/dashboard/home', text: 'Dashboard' },
  113 |   { url: '/dashboard/google-map-scraper', text: 'Google Map Scraper' },
  114 |   { url: '/dashboard/search-engine-scraper', text: 'Search Engine Scraper' },
  115 |   { url: '/dashboard/email-scraper', text: 'Email Scraper' },
  116 |   { url: '/dashboard/phone-no-scraper', text: 'Phone No. Scraper' },
  117 |   { url: '/dashboard/justdial-scraper', text: 'JustDial Scraper' },
  118 |   { url: '/dashboard/justdial-enquiry-scraper', text: 'JustDial Enquiry' },
  119 |   { url: '/dashboard/indiamart-scraper', text: 'IndiaMart Scraper' },
  120 |   { url: '/dashboard/indiamart-enquiry-scraper', text: 'IndiaMart Enquiry' },
  121 |   { url: '/dashboard/exportersindia-scraper', text: 'ExportersIndia' },
  122 |   { url: '/dashboard/tradeindia-scraper', text: 'TradeIndia' },
  123 |   { url: '/dashboard/sulekha-scraper', text: 'Sulekha' },
  124 |   { url: '/dashboard/business-directory-scraper', text: 'Business Directory' },
  125 |   { url: '/dashboard/global-directory-scraper', text: 'Global Directory' },
  126 |   { url: '/dashboard/linkedin-company-directory', text: 'LinkedIn' },
  127 |   { url: '/dashboard/facebook-ad-library-scraper', text: 'Facebook' },
  128 |   { url: '/dashboard/social-media-scraper', text: 'Social Media' },
  129 |   { url: '/dashboard/mlmdiary-scraper', text: 'MLM' },
  130 |   { url: '/dashboard/ecommerce-scraper', text: 'eCommerce' },
  131 |   { url: '/dashboard/job-portal-scraper', text: 'Job Portal' },
  132 |   { url: '/dashboard/real-estate-scraper', text: 'Real Estate' },
  133 |   { url: '/dashboard/gst-no-scraper', text: 'GST' },
  134 |   { url: '/dashboard/msme-company', text: 'MSME' },
  135 |   { url: '/dashboard/nse-bse-company', text: 'NSE' },
  136 |   { url: '/dashboard/pvt-ltd-scraper', text: 'Pvt. Ltd.' },
  137 |   { url: '/dashboard/dun-and-bradstreet', text: 'Dun' },
  138 |   { url: '/dashboard/company-contact-scraper', text: 'Company Contact' },
  139 |   { url: '/dashboard/website-data-scraper', text: 'Website Data' },
  140 |   { url: '/dashboard/live-website-scraping', text: 'Live Website Scraping' },
  141 |   { url: '/dashboard/live-website-data', text: 'Live Website Data' },
  142 |   { url: '/dashboard/live-website-checker', text: 'Live Website Checker' },
  143 |   { url: '/dashboard/image-data-scraper', text: 'Image Data' },
  144 |   { url: '/dashboard/document-data-scraper', text: 'Document' },
  145 |   { url: '/dashboard/whatsapp-number-scraper', text: 'WhatsApp Number' },
  146 |   { url: '/dashboard/whatsapp-group-scraper', text: 'WhatsApp Group' },
  147 |   { url: '/dashboard/email-verifier', text: 'Email Verifier' },
  148 |   { url: '/dashboard/phone-verifier', text: 'Phone Verifier' },
  149 |   { url: '/dashboard/whatsapp-verifier', text: 'WhatsApp Verifier' },
  150 |   { url: '/dashboard/verified-domains', text: 'Verified Domains' },
  151 |   { url: '/dashboard/whois-domains', text: 'WHOIS' },
  152 |   { url: '/dashboard/google-ad-leads', text: 'Google Ad' },
  153 |   { url: '/dashboard/meta-ad-leads', text: 'Meta Ad' },
  154 |   { url: '/dashboard/custom-leads', text: 'Custom Leads' },
  155 |   { url: '/dashboard/followup-history', text: 'Follow-up' },
  156 |   { url: '/dashboard/profile', text: 'Profile' },
  157 |   { url: '/dashboard/page-restricted', text: 'Restricted' },
  158 |   { url: '/dashboard/coming-soon', text: 'Coming Soon' },
  159 | ];
  160 | 
  161 | test.describe('All Dashboard Pages Load', () => {
  162 |   test.beforeEach(async ({ page }) => { await login(page); });
  163 | 
  164 |   for (const pg of DASHBOARD_PAGES) {
  165 |     test(`${pg.url} loads correctly`, async ({ page }) => {
  166 |       await page.goto(`${BASE}${pg.url}`);
```