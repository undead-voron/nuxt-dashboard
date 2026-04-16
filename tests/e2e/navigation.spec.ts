import { test, expect } from './fixtures'
import { setupTasksMock, MOCK_TASKS } from './fixtures'

test.describe('Navigation', () => {
  test.describe('Sidebar', () => {
    test('highlights the active link for /dashboard', async ({ authenticatedPage: page }) => {
      // Active links get "bg-gray-800 text-white"; inactive get "hover:bg-gray-800 hover:text-white".
      // Use "bg-gray-800 text-white" (space-separated, no hover: prefix) to distinguish the two.
      const dashboardLink = page.locator('nav').getByRole('link', { name: 'Dashboard' })

      await expect(dashboardLink).toHaveClass(/bg-gray-800 text-white/)
    })

    test('highlights the active link when navigating to /tasks', async ({ authenticatedPage: page }) => {
      await setupTasksMock(page, MOCK_TASKS)

      await page.locator('nav').getByRole('link', { name: 'Tasks' }).click()
      await page.waitForURL('/tasks')

      const tasksLink = page.locator('nav').getByRole('link', { name: 'Tasks' })
      const dashboardLink = page.locator('nav').getByRole('link', { name: 'Dashboard' })

      await expect(tasksLink).toHaveClass(/bg-gray-800 text-white/)
      await expect(dashboardLink).not.toHaveClass(/bg-gray-800 text-white/)
    })

    test('all sidebar links are present', async ({ authenticatedPage: page }) => {
      const nav = page.locator('nav')

      await expect(nav.getByRole('link', { name: 'Dashboard' })).toBeVisible()
      await expect(nav.getByRole('link', { name: 'Tasks' })).toBeVisible()
      await expect(nav.getByRole('link', { name: 'Analytics' })).toBeVisible()
      await expect(nav.getByRole('link', { name: 'Bitcoin' })).toBeVisible()
    })

    test('navigates to /tasks via the sidebar', async ({ authenticatedPage: page }) => {
      await setupTasksMock(page, MOCK_TASKS)

      await page.locator('nav').getByRole('link', { name: 'Tasks' }).click()

      await expect(page).toHaveURL('/tasks')
      await expect(page.getByRole('heading', { name: 'Tasks' })).toBeVisible()
    })

    test('navigates back to /dashboard via the sidebar', async ({ authenticatedPage: page }) => {
      await setupTasksMock(page, MOCK_TASKS)

      // Go to tasks first, then back to dashboard
      await page.locator('nav').getByRole('link', { name: 'Tasks' }).click()
      await page.waitForURL('/tasks')

      await page.locator('nav').getByRole('link', { name: 'Dashboard' }).click()
      await expect(page).toHaveURL('/dashboard')
      await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    })
  })

  test.describe('Topbar', () => {
    test('shows the logged-in user name', async ({ authenticatedPage: page }) => {
      await expect(page.getByRole('banner')).toContainText('E2E User')
    })

    test('opens a dropdown with user info on click', async ({ authenticatedPage: page }) => {
      await page.getByRole('banner').getByRole('button').click()

      await expect(page.getByRole('banner')).toContainText('e2e@test.com')
    })

    test('shows a logout button in the dropdown', async ({ authenticatedPage: page }) => {
      await page.getByRole('banner').getByRole('button').click()

      await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()
    })
  })
})
