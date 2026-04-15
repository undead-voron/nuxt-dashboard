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

  const decoded = accessToken && await verifyAccessToken(accessToken)
  if (decoded) return

  if (!refreshToken) return

  const refreshDecoded: any = await verifyRefreshToken(refreshToken)
  if (!refreshDecoded) return

  const user = {
    id: refreshDecoded.id,
    email: refreshDecoded.email,
    name: refreshDecoded.name || '',
  }

  const newAccessToken = await signAccessToken(user)
  const newRefreshToken = await signRefreshToken(user)

  setAuthCookies(event, newAccessToken, newRefreshToken)
})
