import { COOKIE_NAMES } from '~~/server/utils/constants'
import { verifyAccessToken } from '../../utils/jwt'

export default defineEventHandler(async (event) => {
  const token = getCookie(event, COOKIE_NAMES.ACCESS_TOKEN)

  if (!token) {
    throw createError({ statusCode: 401 })
  }

  const user = await verifyAccessToken(token)

  if (!user) {
    throw createError({ statusCode: 401 })
  }

  return { user }
})
