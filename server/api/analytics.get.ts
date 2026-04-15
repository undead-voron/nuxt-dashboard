import { supabase } from '../utils/supabase'
import { getUserFromEvent } from '../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)

  if (!user) {
    throw createError({ statusCode: 401 })
  }

  const { data, error } = await supabase.rpc('get_task_analytics', { p_user_id: (user as any).id })

  if (error) {
    throw createError({
      statusCode: 500,
      message: error.message,
    })
  }

  return data
})