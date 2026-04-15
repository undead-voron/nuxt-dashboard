import { supabase } from '../../utils/supabase'
import { getUserFromEvent } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user: any = await getUserFromEvent(event)

  if (!user) {
    throw createError({ statusCode: 401 })
  }

  const body = await readBody(event)

  if (!body.title) {
    throw createError({
      statusCode: 400,
      message: 'Title is required',
    })
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      title: body.title,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) {
    throw createError({ statusCode: 500, message: error.message })
  }

  return data
})