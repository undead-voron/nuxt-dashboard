import { describe, it, expect, beforeEach } from 'vitest'
import {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../../server/utils/jwt'

const ACCESS_SECRET = 'test-access-secret-must-be-at-least-32-chars!!'
const REFRESH_SECRET = 'test-refresh-secret-must-be-at-least-32-chars!!'
const PAYLOAD = { id: 'user-123', email: 'test@example.com' }

beforeEach(() => {
  process.env.JWT_SECRET = ACCESS_SECRET
  process.env.JWT_REFRESH_SECRET = REFRESH_SECRET
})

describe('signAccessToken / verifyAccessToken', () => {
  it('round-trips a valid payload', async () => {
    const token = await signAccessToken(PAYLOAD)
    expect(typeof token).toBe('string')

    const decoded = await verifyAccessToken(token)
    expect(decoded?.id).toBe(PAYLOAD.id)
    expect(decoded?.email).toBe(PAYLOAD.email)
  })

  it('returns null for a tampered token', async () => {
    const token = await signAccessToken(PAYLOAD)
    const tampered = token.slice(0, -4) + 'xxxx'
    expect(await verifyAccessToken(tampered)).toBeNull()
  })

  it('returns null for a completely invalid string', async () => {
    expect(await verifyAccessToken('not.a.jwt')).toBeNull()
  })

  it('returns null when verified with the wrong secret', async () => {
    const token = await signAccessToken(PAYLOAD)
    process.env.JWT_SECRET = 'completely-different-secret-same-length-yes!!'
    expect(await verifyAccessToken(token)).toBeNull()
  })
})

describe('signRefreshToken / verifyRefreshToken', () => {
  it('round-trips a valid payload', async () => {
    const token = await signRefreshToken(PAYLOAD)

    const decoded = await verifyRefreshToken(token)
    expect(decoded?.id).toBe(PAYLOAD.id)
    expect(decoded?.email).toBe(PAYLOAD.email)
  })

  it('returns null for an invalid token', async () => {
    expect(await verifyRefreshToken('garbage')).toBeNull()
  })

  it('access token cannot be verified as a refresh token', async () => {
    // Different secrets — cross-token verification must fail
    const accessToken = await signAccessToken(PAYLOAD)
    expect(await verifyRefreshToken(accessToken)).toBeNull()
  })

  it('refresh token cannot be verified as an access token', async () => {
    const refreshToken = await signRefreshToken(PAYLOAD)
    expect(await verifyAccessToken(refreshToken)).toBeNull()
  })
})
