import { supabase } from '../../utils/supabase'
import { getUserFromEvent } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user: any = await getUserFromEvent(event)

  if (!user) {
    throw createError({ statusCode: 401 })
  }

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    throw createError({ statusCode: 500, message: error.message })
  }

  return data
})