import {
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
} from '../../utils/jwt'

import { setAuthCookies } from '../../utils/cookies'
import { COOKIE_NAMES } from '../../utils/constants'

export default defineEventHandler(async (event) => {
  const refreshToken = getCookie(event, COOKIE_NAMES.REFRESH_TOKEN)

  if (!refreshToken) {
    throw createError({
      statusCode: 401,
      message: 'Missing refresh token',
    })
  }

  const decoded: any = await verifyRefreshToken(refreshToken)

  if (!decoded) {
    throw createError({
      statusCode: 401,
      message: 'Invalid refresh token',
    })
  }

  const user = {
    id: decoded.id,
    email: decoded.email,
    name: decoded.name || '',
  }

  const newAccessToken = await signAccessToken(user)
  const newRefreshToken = await signRefreshToken(user)

  setAuthCookies(event, newAccessToken, newRefreshToken)

  return { user }
})
