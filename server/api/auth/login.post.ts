import { supabase } from '../../utils/supabase'
import { signAccessToken, signRefreshToken } from '../../utils/jwt'
import { setAuthCookies } from '../../utils/cookies'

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
    email: data.user.email || '',
    name: data.user.user_metadata.name || '',
  }

  const accessToken = await signAccessToken(user)
  const refreshToken = await signRefreshToken(user)

  setAuthCookies(event, accessToken, refreshToken)

  return { user }
})
