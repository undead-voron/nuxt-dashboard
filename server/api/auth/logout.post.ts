import { COOKIE_NAMES } from "~~/server/utils/constants"

export default defineEventHandler(async (event) => {
  deleteCookie(event, COOKIE_NAMES.ACCESS_TOKEN, {
    path: '/',
  })

  return { success: true }
})