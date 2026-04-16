import { test, expect } from '@playwright/test'
import { MOCK_USER, setupAuthMocks } from './fixtures'

// Ensure the auth plugin's /api/auth/me call resolves quickly on every test,
// so networkidle is reached before we start interacting with the page.
// Tests that need an authenticated user call setupAuthMocks() which overrides
// this with a MOCK_USER response (Playwright routes are LIFO).
test.beforeEach(async ({ page }) => {
  await page.route('/api/auth/me', route =>
    route.fulfill({ status: 401, json: {} }),
  )
})

// ── Helpers ───────────────────────────────────────────────────────────────────

async function gotoAndWait(page: any, url: string) {
  await page.goto(url)
  await page.waitForLoadState('networkidle')
}

// ── Login ─────────────────────────────────────────────────────────────────────

test.describe('Login page', () => {
  test('renders the login form', async ({ page }) => {
    await gotoAndWait(page, '/login')

    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
  })

  // The Sign in button is disabled when password is empty (by design).
  // Fill only the password to enable submission, then submit without an email
  // to confirm the "fill in all fields" validation fires.
  test('shows a validation error when email is missing', async ({ page }) => {
    await gotoAndWait(page, '/login')

    await page.locator('input[type="password"]').fill('somepassword')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByText('Please fill in all fields')).toBeVisible()
    await expect(page).toHaveURL('/login')
  })

  test('shows an error message on invalid credentials', async ({ page }) => {
    await page.route('/api/auth/login', route =>
      route.fulfill({ status: 401, json: { message: 'Invalid credentials' } }),
    )

    await gotoAndWait(page, '/login')
    await page.locator('input[type="email"]').fill('wrong@example.com')
    await page.locator('input[type="password"]').fill('wrongpassword')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByText('Invalid credentials')).toBeVisible()
    await expect(page).toHaveURL('/login')
  })

  test('redirects to /dashboard on successful login', async ({ page }) => {
    await setupAuthMocks(page)

    await gotoAndWait(page, '/login')
    await page.locator('input[type="email"]').fill(MOCK_USER.email)
    await page.locator('input[type="password"]').fill('password123')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL('/dashboard')
  })

  test('shows a loading state while signing in', async ({ page }) => {
    await setupAuthMocks(page) // sets up /api/dashboard/stats and all other mocks
    // Override login with a 300 ms delay so the loading indicator is briefly visible
    await page.route('/api/auth/login', async route => {
      await new Promise(r => setTimeout(r, 300))
      await route.fulfill({ json: { user: MOCK_USER } })
    })

    await gotoAndWait(page, '/login')
    await page.locator('input[type="email"]').fill(MOCK_USER.email)
    await page.locator('input[type="password"]').fill('password123')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByText('Signing in...')).toBeVisible()
  })

  test('has a link to the register page', async ({ page }) => {
    await gotoAndWait(page, '/login')
    await page.getByRole('link', { name: 'Sign up' }).click()

    await expect(page).toHaveURL('/register')
  })
})

// ── Register ──────────────────────────────────────────────────────────────────

test.describe('Register page', () => {
  test('renders all required fields', async ({ page }) => {
    await gotoAndWait(page, '/register')

    await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible()
    await expect(page.locator('input[placeholder="Your name"]')).toBeVisible()
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toHaveCount(2)
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeVisible()
  })

  test('shows an error when required fields are empty', async ({ page }) => {
    await gotoAndWait(page, '/register')
    await page.getByRole('button', { name: 'Sign up' }).click()

    await expect(page.getByText('All fields are required')).toBeVisible()
  })

  test('shows an error when passwords do not match', async ({ page }) => {
    await gotoAndWait(page, '/register')
    await page.locator('input[placeholder="Your name"]').fill('Test User')
    await page.locator('input[type="email"]').fill('new@example.com')
    await page.locator('input[type="password"]').nth(0).fill('password123')
    await page.locator('input[type="password"]').nth(1).fill('different456')
    await page.getByRole('button', { name: 'Sign up' }).click()

    await expect(page.getByText('Passwords do not match')).toBeVisible()
    await expect(page).toHaveURL('/register')
  })

  test('redirects to /dashboard on successful registration', async ({ page }) => {
    await setupAuthMocks(page)
    await page.route('/api/auth/register', route =>
      route.fulfill({ json: { user: MOCK_USER } }),
    )

    await gotoAndWait(page, '/register')
    await page.locator('input[placeholder="Your name"]').fill('Test User')
    await page.locator('input[type="email"]').fill('new@example.com')
    await page.locator('input[type="password"]').nth(0).fill('password123')
    await page.locator('input[type="password"]').nth(1).fill('password123')
    await page.getByRole('button', { name: 'Sign up' }).click()

    await expect(page).toHaveURL('/dashboard')
  })

  test('has a link back to the login page', async ({ page }) => {
    await gotoAndWait(page, '/register')
    await page.getByRole('link', { name: 'Sign in' }).click()

    await expect(page).toHaveURL('/login')
  })
})

// ── Auth guard ────────────────────────────────────────────────────────────────

test.describe('Protected routes', () => {
  test('redirects /dashboard to /login when unauthenticated', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL('/login')
  })

  test('redirects /tasks to /login when unauthenticated', async ({ page }) => {
    await page.goto('/tasks')
    await expect(page).toHaveURL('/login')
  })

  test('redirects / to /login when unauthenticated', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL('/login')
  })
})

// ── Logout ────────────────────────────────────────────────────────────────────

test.describe('Logout', () => {
  test('clears the session and redirects to /login', async ({ page }) => {
    await setupAuthMocks(page)

    await gotoAndWait(page, '/login')
    await page.locator('input[type="email"]').fill(MOCK_USER.email)
    await page.locator('input[type="password"]').fill('password123')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await page.waitForURL('/dashboard')

    await page.getByRole('banner').getByRole('button').click()
    await page.getByRole('button', { name: 'Logout' }).click()

    await expect(page).toHaveURL('/login')
  })
})
