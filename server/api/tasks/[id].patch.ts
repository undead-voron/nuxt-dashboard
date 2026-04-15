import { supabase } from '../../utils/supabase'
import { getUserFromEvent } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user: any = await getUserFromEvent(event)

  if (!user) {
    throw createError({ statusCode: 401 })
  }

  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  console.log('updating ', id, body)
  const { data, error } = await supabase
    .from('tasks')
    .update(body)
    .eq('id', id)
    .eq('user_id', user.id) // 🔐 security
    .select()
    .single()

  if (error) {
    throw createError({ statusCode: 500, message: error.message })
  }
  

  return data
})