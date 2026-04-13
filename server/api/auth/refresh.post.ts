import {
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
} from '../../utils/jwt'

import { setAuthCookies } from '../../utils/cookies'
import { COOKIE_NAMES } from '../../utils/constants'

export default defineEventHandler(async (event) => {
  // 1. Get refresh token from cookie
  const refreshToken = getCookie(event, COOKIE_NAMES.REFRESH_TOKEN)

  if (!refreshToken) {
    throw createError({
      statusCode: 401,
      message: 'Missing refresh token',
    })
  }

  // 2. Verify refresh token
  const decoded: any = verifyRefreshToken(refreshToken)

  if (!decoded) {
    throw createError({
      statusCode: 401,
      message: 'Invalid refresh token',
    })
  }

  // 3. Build new payload
  const user = {
    id: decoded.id,
    email: decoded.email,
    name: decoded.name || '',
  }

  // 4. Issue NEW tokens
  const newAccessToken = signAccessToken(user)
  const newRefreshToken = signRefreshToken(user) // rotation

  // 5. Set cookies (overwrite old ones)
  setAuthCookies(event, newAccessToken, newRefreshToken)

  return {
    success: true,
  }
})