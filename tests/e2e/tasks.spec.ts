import { test, expect } from './fixtures'
import { MOCK_TASKS, setupTasksMock } from './fixtures'

test.describe('Tasks', () => {
  // Navigate to /tasks from the sidebar before each test.
  // Task mocks are set up per-test so each test controls its own data.
  async function goToTasks(page: any, tasks = MOCK_TASKS) {
    await setupTasksMock(page, tasks)
    await page.locator('nav').getByRole('link', { name: 'Tasks' }).click()
    await page.waitForURL('/tasks')
    await expect(page.getByRole('heading', { name: 'Tasks' })).toBeVisible()
  }

  // ── Displaying tasks ────────────────────────────────────────────────────────

  test('renders the task list', async ({ authenticatedPage: page }) => {
    await goToTasks(page)

    await expect(page.getByText('Buy groceries')).toBeVisible()
    await expect(page.getByText('Write tests')).toBeVisible()
    await expect(page.getByText('Deploy app')).toBeVisible()
  })

  test('shows an empty state when there are no tasks', async ({ authenticatedPage: page }) => {
    await goToTasks(page, [])

    await expect(page.getByText('No tasks yet')).toBeVisible()
  })

  // ── Creating tasks ──────────────────────────────────────────────────────────

  test('creates a task and prepends it to the list', async ({ authenticatedPage: page }) => {
    const created = {
      id: 'task-new',
      title: 'New E2E task',
      status: 'pending',
      created_at: new Date().toISOString(),
    }
    await setupTasksMock(page, MOCK_TASKS, created)
    await page.locator('nav').getByRole('link', { name: 'Tasks' }).click()
    await page.waitForURL('/tasks')

    await page.locator('input[placeholder="New task..."]').fill('New E2E task')
    await page.getByRole('button', { name: 'Add' }).click()

    // New task should appear at the top
    const items = page.locator('.space-y-3 > div')
    await expect(items.first().getByText('New E2E task')).toBeVisible()
  })

  test('clears the input field after creating a task', async ({ authenticatedPage: page }) => {
    await goToTasks(page)

    const input = page.locator('input[placeholder="New task..."]')
    await input.fill('Quick task')
    await page.getByRole('button', { name: 'Add' }).click()

    await expect(input).toHaveValue('')
  })

  test('does not create a task when the input is empty', async ({ authenticatedPage: page }) => {
    await goToTasks(page)

    const initialCount = await page.locator('.space-y-3 > div').count()
    await page.getByRole('button', { name: 'Add' }).click()

    // List length should be unchanged
    await expect(page.locator('.space-y-3 > div')).toHaveCount(initialCount)
  })

  // ── Deleting tasks ──────────────────────────────────────────────────────────

  test('removes a task from the list on delete (optimistic)', async ({ authenticatedPage: page }) => {
    await page.route('/api/tasks/*', route => route.fulfill({ json: { success: true } }))
    await goToTasks(page)

    await expect(page.getByText('Buy groceries')).toBeVisible()

    // Click the Delete button on the first task row
    const firstRow = page.locator('.space-y-3 > div').first()
    await firstRow.getByRole('button', { name: 'Delete' }).click()

    await expect(page.getByText('Buy groceries')).not.toBeVisible()
  })

  test('rolls back a deleted task if the API call fails', async ({ authenticatedPage: page }) => {
    await page.route('/api/tasks/*', route =>
      route.fulfill({ status: 500, json: { message: 'Server error' } }),
    )
    await goToTasks(page)

    const firstRow = page.locator('.space-y-3 > div').first()
    await firstRow.getByRole('button', { name: 'Delete' }).click()

    // Optimistically removed, then rolled back
    await expect(page.getByText('Buy groceries')).toBeVisible()
  })

  // ── Filtering tasks ─────────────────────────────────────────────────────────

  test('filters to show only pending tasks', async ({ authenticatedPage: page }) => {
    await goToTasks(page)

    await page.locator('select.rounded-lg').selectOption('pending')

    await expect(page.getByText('Buy groceries')).toBeVisible()
    await expect(page.getByText('Write tests')).not.toBeVisible()
    await expect(page.getByText('Deploy app')).not.toBeVisible()
  })

  test('filters to show only done tasks', async ({ authenticatedPage: page }) => {
    await goToTasks(page)

    await page.locator('select.rounded-lg').selectOption('done')

    await expect(page.getByText('Deploy app')).toBeVisible()
    await expect(page.getByText('Buy groceries')).not.toBeVisible()
  })

  test('restores all tasks when "All" filter is selected', async ({ authenticatedPage: page }) => {
    await goToTasks(page)

    await page.locator('select.rounded-lg').selectOption('done')
    await page.locator('select.rounded-lg').selectOption('all')

    await expect(page.getByText('Buy groceries')).toBeVisible()
    await expect(page.getByText('Write tests')).toBeVisible()
    await expect(page.getByText('Deploy app')).toBeVisible()
  })

  // ── Updating task status ────────────────────────────────────────────────────

  test('updates task status via the inline dropdown (optimistic)', async ({ authenticatedPage: page }) => {
    await page.route('/api/tasks/*', route =>
      route.fulfill({ json: { ...MOCK_TASKS[0], status: 'done' } }),
    )
    await goToTasks(page)

    // Change the status of the first task row
    const firstRow = page.locator('.space-y-3 > div').first()
    await firstRow.getByRole('combobox').selectOption('done')

    // The select should reflect the new status immediately (optimistic update)
    await expect(firstRow.getByRole('combobox')).toHaveValue('done')
  })
})
