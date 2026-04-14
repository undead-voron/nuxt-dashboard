export default defineNuxtRouteMiddleware(async (to, from) => {
  const { user, fetchUserWithRefresh } = useAuth()

  if (!user.value) {
    await fetchUserWithRefresh()
  }

  if (!user.value) {
    return navigateTo('/login')
  }
})