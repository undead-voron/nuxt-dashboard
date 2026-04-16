import { describe, it, expect, vi } from 'vitest'
import { useAuth } from '../../../app/composables/useAuth'

const MOCK_USER = { id: 'u1', email: 'test@example.com', name: 'Test User' }

describe('useAuth', () => {
  describe('initial state', () => {
    it('user starts as null', () => {
      const { user } = useAuth()
      expect(user.value).toBeNull()
    })
  })

  describe('login', () => {
    it('sets user state on success', async () => {
      (globalThis as any).$fetch.mockResolvedValueOnce({ user: MOCK_USER })

      const { user, login } = useAuth()
      await login({ email: MOCK_USER.email, password: 'password' })

      expect(user.value).toEqual(MOCK_USER)
    })

    it('calls the correct endpoint with POST', async () => {
      (globalThis as any).$fetch.mockResolvedValueOnce({ user: MOCK_USER })

      const { login } = useAuth()
      await login({ email: MOCK_USER.email, password: 'secret' })

      expect((globalThis as any).$fetch).toHaveBeenCalledWith('/api/auth/login', {
        method: 'POST',
        body: { email: MOCK_USER.email, password: 'secret' },
      })
    })

    it('propagates errors so the caller can handle them', async () => {
      (globalThis as any).$fetch.mockRejectedValueOnce(new Error('Invalid credentials'))

      const { login } = useAuth()
      await expect(login({ email: 'x@x.com', password: 'bad' })).rejects.toThrow(
        'Invalid credentials',
      )
    })
  })

  describe('logout', () => {
    it('clears user state', async () => {
      (globalThis as any).$fetch.mockResolvedValueOnce({})

      const { user, logout } = useAuth()
      user.value = MOCK_USER
      await logout()

      expect(user.value).toBeNull()
    })

    it('redirects to /login', async () => {
      (globalThis as any).$fetch.mockResolvedValueOnce({})

      const { logout } = useAuth()
      await logout()

      expect((globalThis as any).navigateTo).toHaveBeenCalledWith('/login')
    })

    it('calls the logout endpoint with POST', async () => {
      (globalThis as any).$fetch.mockResolvedValueOnce({})

      const { logout } = useAuth()
      await logout()

      expect((globalThis as any).$fetch).toHaveBeenCalledWith('/api/auth/logout', {
        method: 'POST',
      })
    })
  })

  describe('fetchUser', () => {
    it('sets user on a successful response', async () => {
      (globalThis as any).$fetch.mockResolvedValueOnce({ user: MOCK_USER })

      const { user, fetchUser } = useAuth()
      await fetchUser()

      expect(user.value).toEqual(MOCK_USER)
    })

    it('sets user to null when the request fails (e.g. 401)', async () => {
      (globalThis as any).$fetch.mockRejectedValueOnce(new Error('Unauthorized'))

      const { user, fetchUser } = useAuth()
      user.value = MOCK_USER  // pre-set to confirm it gets cleared
      await fetchUser()

      expect(user.value).toBeNull()
    })
  })

  describe('fetchUserWithRefresh', () => {
    it('falls back to refresh token when /me returns 401', async () => {
      // First call (/api/auth/me) fails, second (/api/auth/refresh) succeeds
      (globalThis as any).$fetch
        .mockRejectedValueOnce(new Error('Unauthorized'))
        .mockResolvedValueOnce({ user: MOCK_USER })

      const { user, fetchUserWithRefresh } = useAuth()
      await fetchUserWithRefresh()

      expect(user.value).toEqual(MOCK_USER)
    })

    it('leaves user null when both /me and /refresh fail', async () => {
      (globalThis as any).$fetch
        .mockRejectedValueOnce(new Error('Unauthorized'))
        .mockRejectedValueOnce(new Error('Refresh expired'))

      const { user, fetchUserWithRefresh } = useAuth()
      await fetchUserWithRefresh()

      expect(user.value).toBeNull()
    })

    it('skips the refresh call when /me succeeds', async () => {
      ;(globalThis as any).$fetch.mockResolvedValueOnce({ user: MOCK_USER })

      const { fetchUserWithRefresh } = useAuth()
      await fetchUserWithRefresh()

      // Only one $fetch call should have been made
      expect((globalThis as any).$fetch).toHaveBeenCalledTimes(1)
    })
  })

  describe('register', () => {
    it('calls register then logs in automatically', async () => {
      // First call: register, second call: login
      (globalThis as any).$fetch
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({ user: MOCK_USER })

      const { user, register } = useAuth()
      await register({ name: 'Test', email: MOCK_USER.email, password: 'pass' })

      expect((globalThis as any).$fetch).toHaveBeenCalledTimes(2)
      expect((globalThis as any).$fetch).toHaveBeenNthCalledWith(
        1,
        '/api/auth/register',
        expect.objectContaining({ method: 'POST' }),
      )
      expect((globalThis as any).$fetch).toHaveBeenNthCalledWith(
        2,
        '/api/auth/login',
        expect.objectContaining({ method: 'POST' }),
      )
      expect(user.value).toEqual(MOCK_USER)
    })
  })
})
