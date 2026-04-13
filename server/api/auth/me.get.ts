import { COOKIE_NAMES } from '~~/server/utils/constants'
import { verifyAccessToken } from '../../utils/jwt'

export default defineEventHandler((event) => {
  const token = getCookie(event, COOKIE_NAMES.ACCESS_TOKEN)

  if (!token) {
    throw createError({ statusCode: 401 })
  }

  const user = verifyAccessToken(token)

  if (!user) {
    throw createError({ statusCode: 401 })
  }

  return { user }
})