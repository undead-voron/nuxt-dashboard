import { COOKIE_NAMES } from './constants'

export const setAuthCookies = (
  event: any,
  accessToken: string,
  refreshToken: string
) => {
  setCookie(event, COOKIE_NAMES.ACCESS_TOKEN, accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 20,
  })

  setCookie(event, COOKIE_NAMES.REFRESH_TOKEN, refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
}

export const clearAuthCookies = (event: any) => {
  deleteCookie(event, COOKIE_NAMES.ACCESS_TOKEN, { path: '/' })
  deleteCookie(event, COOKIE_NAMES.REFRESH_TOKEN, { path: '/' })
}