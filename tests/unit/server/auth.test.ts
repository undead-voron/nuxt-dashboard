import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getUserFromEvent } from '../../../server/utils/auth'
import { signAccessToken } from '../../../server/utils/jwt'

const PAYLOAD = { id: 'user-abc', email: 'auth@example.com' }

beforeEach(() => {
  process.env.JWT_SECRET = 'test-access-secret-must-be-at-least-32-chars!!'
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-must-be-at-least-32-chars!!'
})

describe('getUserFromEvent', () => {
  it('returns null when no auth_token cookie is present', async () => {
    vi.stubGlobal('getCookie', vi.fn().mockReturnValue(undefined))

    const event = {} as any
    expect(await getUserFromEvent(event)).toBeNull()
  })

  it('returns the decoded payload for a valid access token', async () => {
    const token = await signAccessToken(PAYLOAD)
    vi.stubGlobal('getCookie', vi.fn().mockReturnValue(token))

    const event = {} as any
    const user = await getUserFromEvent(event)

    expect(user?.id).toBe(PAYLOAD.id)
    expect(user?.email).toBe(PAYLOAD.email)
  })

  it('reads the cookie from the correct key', async () => {
    const getCookieMock = vi.fn().mockReturnValue(undefined)
    vi.stubGlobal('getCookie', getCookieMock)

    await getUserFromEvent({} as any)

    expect(getCookieMock).toHaveBeenCalledWith(expect.anything(), 'auth_token')
  })

  it('returns null when the token is expired or invalid', async () => {
    vi.stubGlobal('getCookie', vi.fn().mockReturnValue('invalid.token.value'))

    expect(await getUserFromEvent({} as any)).toBeNull()
  })
})
