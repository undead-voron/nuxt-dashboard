import { verifyToken } from '../../utils/jwt'

export default defineEventHandler((event) => {
  const token = getCookie(event, 'auth_token')

  if (!token) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const user = verifyToken(token)

  if (!user) {
    throw createError({ statusCode: 401, message: 'Invalid token' })
  }

  return { user }
})