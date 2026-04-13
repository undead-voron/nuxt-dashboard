import { signToken } from '../../utils/jwt'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (body.email === 'test@test.com' && body.password === '123456') {
    const user = {
      id: 1,
      email: body.email,
      name: 'Denis',
    }

    const token = signToken(user)

    setCookie(event, 'auth_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // true in production
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return {
      user,
    }
  }

  throw createError({
    statusCode: 401,
    message: 'Invalid credentials',
  })
})