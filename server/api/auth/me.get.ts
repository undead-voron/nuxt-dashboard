import { verifyToken } from '../../utils/jwt'

export default defineEventHandler((event) => {
  const token = getCookie(event, 'auth_token')

  if (!token) {
    throw createError({ statusCode: 401 })
  }

  const user = verifyToken(token)

  if (!user) {
    throw createError({ statusCode: 401 })
  }

  return { user }
})