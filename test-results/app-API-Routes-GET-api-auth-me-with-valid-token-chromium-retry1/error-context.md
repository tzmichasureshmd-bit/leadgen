# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.test.js >> API Routes >> GET /api/auth/me with valid token
- Location: tests\app.test.js:341:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 401
```

# Test source

```ts
  245 |     await expect(page.locator('textarea')).toBeVisible();
  246 |     await expect(page.locator('button:has-text("Start Verification")')).toBeVisible();
  247 |   });
  248 | 
  249 |   test('WhatsApp Verifier has green start button', async ({ page }) => {
  250 |     await page.goto(`${BASE}/dashboard/whatsapp-verifier`);
  251 |     await expect(page.locator('button:has-text("Start Verification")')).toBeVisible();
  252 |   });
  253 | 
  254 |   test('Verified Domains has textarea', async ({ page }) => {
  255 |     await page.goto(`${BASE}/dashboard/verified-domains`);
  256 |     await expect(page.locator('textarea')).toBeVisible();
  257 |     await expect(page.locator('button:has-text("Start Checking")')).toBeVisible();
  258 |   });
  259 | 
  260 |   test('WHOIS Domains has textarea', async ({ page }) => {
  261 |     await page.goto(`${BASE}/dashboard/whois-domains`);
  262 |     await expect(page.locator('textarea')).toBeVisible();
  263 |     await expect(page.locator('button:has-text("Start WHOIS")')).toBeVisible();
  264 |   });
  265 | });
  266 | 
  267 | // ── 7. CRM PAGES UI TESTS ─────────────────────────────────────────────────────
  268 | test.describe('CRM Pages UI', () => {
  269 |   test.beforeEach(async ({ page }) => { await login(page); });
  270 | 
  271 |   test('Custom Leads has add form', async ({ page }) => {
  272 |     await page.goto(`${BASE}/dashboard/custom-leads`);
  273 |     await expect(page.locator('input[placeholder*="name"]')).toBeVisible();
  274 |     await expect(page.locator('button:has-text("Add Lead")')).toBeVisible();
  275 |   });
  276 | 
  277 |   test('Custom Leads form validation', async ({ page }) => {
  278 |     await page.goto(`${BASE}/dashboard/custom-leads`);
  279 |     await page.click('button:has-text("Add Lead")');
  280 |     await expect(page.locator('body')).toContainText(/required|Name and Phone/i, { timeout: 5000 });
  281 |   });
  282 | 
  283 |   test('Follow-up History shows summary cards', async ({ page }) => {
  284 |     await page.goto(`${BASE}/dashboard/followup-history`);
  285 |     await expect(page.locator('body')).toContainText('Total Follow-ups');
  286 |     await expect(page.locator('body')).toContainText('Upcoming');
  287 |     await expect(page.locator('body')).toContainText('Overdue');
  288 |   });
  289 | 
  290 |   test('Profile page has edit form', async ({ page }) => {
  291 |     await page.goto(`${BASE}/dashboard/profile`);
  292 |     await expect(page.locator('button:has-text("Save Changes")')).toBeVisible();
  293 |     await expect(page.locator('button:has-text("Sign Out")')).toBeVisible();
  294 |   });
  295 | });
  296 | 
  297 | // ── 8. NAVIGATION TESTS ───────────────────────────────────────────────────────
  298 | test.describe('Navigation', () => {
  299 |   test.beforeEach(async ({ page }) => { await login(page); });
  300 | 
  301 |   test('sidebar links navigate correctly', async ({ page }) => {
  302 |     await page.goto(`${BASE}/dashboard/home`);
  303 |     await page.click('a[href="/dashboard/google-map-scraper"]');
  304 |     await expect(page).toHaveURL(`${BASE}/dashboard/google-map-scraper`);
  305 |     await expect(page.locator('body')).toContainText('Google Map Scraper');
  306 |   });
  307 | 
  308 |   test('header shows user name', async ({ page }) => {
  309 |     await page.goto(`${BASE}/dashboard/home`);
  310 |     await expect(page.locator('.app-header')).toContainText('Admin');
  311 |   });
  312 | 
  313 |   test('dark mode toggle works', async ({ page }) => {
  314 |     await page.goto(`${BASE}/dashboard/home`);
  315 |     const html = page.locator('html');
  316 |     await page.click('.app-header button[class*="flex items-center justify-center"]');
  317 |     const cls = await html.getAttribute('class');
  318 |     expect(cls).toContain('dark');
  319 |   });
  320 | 
  321 |   test('sign out works', async ({ page }) => {
  322 |     await page.goto(`${BASE}/dashboard/home`);
  323 |     await page.click('.app-header button.hs-dropdown-toggle');
  324 |     await page.click('button:has-text("Sign Out")');
  325 |     await expect(page).toHaveURL(`${BASE}/`, { timeout: 10000 });
  326 |   });
  327 | });
  328 | 
  329 | // ── 9. API ROUTES TESTS ───────────────────────────────────────────────────────
  330 | test.describe('API Routes', () => {
  331 |   let authToken = '';
  332 | 
  333 |   test.beforeAll(async ({ request }) => {
  334 |     const res = await request.post(`${BASE}/api/auth/login`, {
  335 |       data: { email: EMAIL, password: PASSWORD }
  336 |     });
  337 |     const body = await res.json();
  338 |     authToken = body.access_token;
  339 |   });
  340 | 
  341 |   test('GET /api/auth/me with valid token', async ({ request }) => {
  342 |     const res = await request.get(`${BASE}/api/auth/me`, {
  343 |       headers: { Authorization: `Bearer ${authToken}` }
  344 |     });
> 345 |     expect(res.status()).toBe(200);
      |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  346 |     const body = await res.json();
  347 |     expect(body.email).toBe(EMAIL);
  348 |   });
  349 | 
  350 |   test('POST /api/common_searches_json returns array', async ({ request }) => {
  351 |     const res = await request.post(`${BASE}/api/common_searches_json`, {
  352 |       data: { folder: 'map_data' }
  353 |     });
  354 |     expect(res.status()).toBe(200);
  355 |     const body = await res.json();
  356 |     expect(Array.isArray(body)).toBe(true);
  357 |   });
  358 | 
  359 |   test('POST /api/update_usage returns response', async ({ request }) => {
  360 |     const res = await request.post(`${BASE}/api/update_usage`, { data: {} });
  361 |     expect([200, 201, 400, 500].includes(res.status())).toBe(true);
  362 |   });
  363 | 
  364 |   test('POST /api/city_finder returns data', async ({ request }) => {
  365 |     const res = await request.post(`${BASE}/api/city_finder`, {
  366 |       data: { countryISO: 'IN' }
  367 |     });
  368 |     expect([200, 201, 400, 500].includes(res.status())).toBe(true);
  369 |   });
  370 | 
  371 |   test('GET /api/auth/restricted/getcureentversion_details', async ({ request }) => {
  372 |     const res = await request.get(`${BASE}/api/auth/restricted/getcureentversion_details`);
  373 |     expect([200, 201].includes(res.status())).toBe(true);
  374 |   });
  375 | });
  376 | 
  377 | // ── 10. RESPONSIVE / MOBILE TESTS ────────────────────────────────────────────
  378 | test.describe('Responsive Design', () => {
  379 |   test.beforeEach(async ({ page }) => { await login(page); });
  380 | 
  381 |   test('home page renders on mobile viewport', async ({ page }) => {
  382 |     await page.setViewportSize({ width: 375, height: 812 });
  383 |     await page.goto(`${BASE}/dashboard/home`);
  384 |     await expect(page.locator('body')).toContainText('Dashboard');
  385 |   });
  386 | 
  387 |   test('google map scraper renders on tablet', async ({ page }) => {
  388 |     await page.setViewportSize({ width: 768, height: 1024 });
  389 |     await page.goto(`${BASE}/dashboard/google-map-scraper`);
  390 |     await expect(page.locator('body')).toContainText('Google Map Scraper');
  391 |   });
  392 | });
  393 | 
  394 | // ── 11. 404 PAGE ──────────────────────────────────────────────────────────────
  395 | test.describe('404 Page', () => {
  396 |   test('unknown route shows 404', async ({ page }) => {
  397 |     await page.goto(`${BASE}/this-page-does-not-exist`);
  398 |     await expect(page.locator('body')).toContainText(/404|not found/i, { timeout: 10000 });
  399 |   });
  400 | });
  401 | 
  402 | // ── 12. PERFORMANCE CHECKS ────────────────────────────────────────────────────
  403 | test.describe('Performance', () => {
  404 |   test.beforeEach(async ({ page }) => { await login(page); });
  405 | 
  406 |   test('home page loads under 5 seconds', async ({ page }) => {
  407 |     const start = Date.now();
  408 |     await page.goto(`${BASE}/dashboard/home`);
  409 |     await page.waitForLoadState('domcontentloaded');
  410 |     const elapsed = Date.now() - start;
  411 |     expect(elapsed).toBeLessThan(5000);
  412 |   });
  413 | 
  414 |   test('google map scraper loads under 5 seconds', async ({ page }) => {
  415 |     const start = Date.now();
  416 |     await page.goto(`${BASE}/dashboard/google-map-scraper`);
  417 |     await page.waitForLoadState('domcontentloaded');
  418 |     const elapsed = Date.now() - start;
  419 |     expect(elapsed).toBeLessThan(5000);
  420 |   });
  421 | });
  422 | 
```