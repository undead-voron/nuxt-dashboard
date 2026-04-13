import {
  verifyAccessToken,
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
} from '../utils/jwt'
import { setAuthCookies } from '../utils/cookies'
import { COOKIE_NAMES } from '../utils/constants'

export default defineEventHandler(async (event) => {
  const accessToken = getCookie(event, COOKIE_NAMES.ACCESS_TOKEN)
  const refreshToken = getCookie(event, COOKIE_NAMES.REFRESH_TOKEN)

  const decoded = accessToken && verifyAccessToken(accessToken)
  if (decoded) return

  if (!refreshToken) return

  const refreshDecoded: any = verifyRefreshToken(refreshToken)
  if (!refreshDecoded) return

  const user = {
    id: refreshDecoded.id,
    email: refreshDecoded.email,
    name: refreshDecoded.name || '',
  }

  const newAccessToken = signAccessToken(user)
  const newRefreshToken = signRefreshToken(user)

  setAuthCookies(event, newAccessToken, newRefreshToken)
})