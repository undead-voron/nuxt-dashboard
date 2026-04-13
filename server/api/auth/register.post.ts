import { supabase } from '../../utils/supabase'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const { data, error } = await supabase.auth.admin.createUser({
    email: body.email,
    password: body.password,
    email_confirm: true,
    user_metadata: {
      name: body.name,
    },
  })

  if (error) {
    throw createError({
      statusCode: 400,
      message: error.message,
    })
  }

  return {
    user: data.user,
  }
})