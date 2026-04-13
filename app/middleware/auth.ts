export default defineNuxtRouteMiddleware(async () => {
  const { user, fetchUser } = useAuth()

  if (!user.value) {
    const headers = useRequestHeaders(['cookie'])
    await $fetch('/api/auth/refresh', {
      method: 'POST',
      headers,
    })
    await fetchUser()
  }

  if (!user.value) {
    return navigateTo('/login')
  }
})