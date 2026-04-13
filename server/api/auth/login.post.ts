import { supabase } from '../../utils/supabase'
import { signToken } from '../../utils/jwt'
import { COOKIE_NAMES } from '~~/server/utils/constants'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const { data, error } = await supabase.auth.signInWithPassword({
    email: body.email,
    password: body.password,
  })

  if (error || !data.user) {
    throw createError({
      statusCode: 401,
      message: 'Invalid credentials',
    })
  }

  const user = {
    id: data.user.id,
    email: data.user.email,
    name: data.user.user_metadata.name || '',
  }

  const token = signToken(user)

  setCookie(event, COOKIE_NAMES.ACCESS_TOKEN, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })

  return { user }
})