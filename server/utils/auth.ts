import { verifyAccessToken } from './jwt'

export const getUserFromEvent = async (event: any) => {
  const token = getCookie(event, 'auth_token')

  if (!token) return null

  return verifyAccessToken(token)
}
