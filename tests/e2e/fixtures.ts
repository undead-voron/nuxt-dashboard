import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

// ── Shared mock data ──────────────────────────────────────────────────────────

export const MOCK_USER = {
  id: 'e2e-user-1',
  email: 'e2e@test.com',
  name: 'E2E User',
}

export const MOCK_TASKS = [
  { id: 'task-1', title: 'Buy groceries', status: 'pending', created_at: '2026-01-01T10:00:00Z' },
  { id: 'task-2', title: 'Write tests', status: 'in_progress', created_at: '2026-01-02T10:00:00Z' },
  { id: 'task-3', title: 'Deploy app', status: 'done', created_at: '2026-01-03T10:00:00Z' },
]

export const MOCK_DASHBOARD_STATS = {
  tasksOverTime: [
    { date: 'Mon', value: 3 },
    { date: 'Tue', value: 6 },
    { date: 'Wed', value: 2 },
    { date: 'Thu', value: 8 },
  ],
  taskStatus: [
    { name: 'Completed', value: 12 },
    { name: 'In Progress', value: 5 },
    { name: 'Pending', value: 8 },
  ],
  teamActivity: [
    { name: 'Denis', tasks: 10 },
    { name: 'Alex', tasks: 7 },
  ],
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Intercept all auth and dashboard API calls so tests never hit a real backend.
 * Called before any navigation in authenticated flows.
 */
export async function setupAuthMocks(page: Page) {
  await page.route('/api/auth/me', route =>
    route.fulfill({ json: { user: MOCK_USER } }),
  )
  await page.route('/api/auth/login', route =>
    route.fulfill({ json: { user: MOCK_USER } }),
  )
  await page.route('/api/auth/logout', route =>
    route.fulfill({ json: {} }),
  )
  await page.route('/api/auth/refresh', route =>
    route.fulfill({ json: { user: MOCK_USER } }),
  )
  await page.route('/api/dashboard/stats', route =>
    route.fulfill({ json: MOCK_DASHBOARD_STATS }),
  )
  await page.route('/api/analytics', route =>
    route.fulfill({ json: [] }),
  )
}

/**
 * Mock the tasks collection endpoint.
 * GET  → returns `tasks`
 * POST → returns `newTask` (defaults to a minimal task object)
 */
export async function setupTasksMock(
  page: Page,
  tasks = MOCK_TASKS,
  newTask = { id: 'task-new', title: 'New task', status: 'pending', created_at: new Date().toISOString() },
) {
  await page.route('/api/tasks', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: tasks })
    } else {
      await route.fulfill({ json: newTask })
    }
  })
}

// ── Custom fixture ────────────────────────────────────────────────────────────

type Fixtures = {
  /** A page that is already logged in and sitting at /dashboard. */
  authenticatedPage: Page
}

export const test = base.extend<Fixtures>({
  authenticatedPage: async ({ page }, use) => {
    await setupAuthMocks(page)

    await page.goto('/login')
    await page.waitForLoadState('networkidle') // ensure Vue is hydrated before interacting
    await page.locator('input[type="email"]').fill(MOCK_USER.email)
    await page.locator('input[type="password"]').fill('password123')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await page.waitForURL('/dashboard')
    // Wait for the dashboard heading before handing the page to the test
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()

    await use(page)
  },
})

export { expect }
