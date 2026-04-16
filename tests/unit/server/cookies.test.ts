import { describe, it, expect, vi } from 'vitest'
import { setAuthCookies, clearAuthCookies } from '../../../server/utils/cookies'
import { COOKIE_NAMES } from '../../../server/utils/constants'

describe('setAuthCookies', () => {
  it('sets both access and refresh cookies', () => {
    const setCookieMock = vi.fn()
    vi.stubGlobal('setCookie', setCookieMock)

    const event = {} as any
    setAuthCookies(event, 'access-token', 'refresh-token')

    expect(setCookieMock).toHaveBeenCalledTimes(2)

    const [accessCall, refreshCall] = setCookieMock.mock.calls
    expect(accessCall[1]).toBe(COOKIE_NAMES.ACCESS_TOKEN)
    expect(accessCall[2]).toBe('access-token')
    expect(refreshCall[1]).toBe(COOKIE_NAMES.REFRESH_TOKEN)
    expect(refreshCall[2]).toBe('refresh-token')
  })

  it('sets access cookie with httpOnly and correct maxAge', () => {
    const setCookieMock = vi.fn()
    vi.stubGlobal('setCookie', setCookieMock)

    setAuthCookies({} as any, 'access-token', 'refresh-token')

    const [, , , accessOptions] = setCookieMock.mock.calls[0]
    expect(accessOptions.httpOnly).toBe(true)
    expect(accessOptions.maxAge).toBe(60 * 20) // 20 minutes
    expect(accessOptions.sameSite).toBe('lax')
  })

  it('sets refresh cookie with a longer maxAge than access cookie', () => {
    const setCookieMock = vi.fn()
    vi.stubGlobal('setCookie', setCookieMock)

    setAuthCookies({} as any, 'access-token', 'refresh-token')

    const [, , , accessOptions] = setCookieMock.mock.calls[0]
    const [, , , refreshOptions] = setCookieMock.mock.calls[1]
    expect(refreshOptions.maxAge).toBeGreaterThan(accessOptions.maxAge)
  })
})

describe('clearAuthCookies', () => {
  it('deletes both access and refresh cookies', () => {
    const deleteCookieMock = vi.fn()
    vi.stubGlobal('deleteCookie', deleteCookieMock)

    clearAuthCookies({} as any)

    expect(deleteCookieMock).toHaveBeenCalledTimes(2)
    const names = deleteCookieMock.mock.calls.map(([, name]) => name)
    expect(names).toContain(COOKIE_NAMES.ACCESS_TOKEN)
    expect(names).toContain(COOKIE_NAMES.REFRESH_TOKEN)
  })
})
