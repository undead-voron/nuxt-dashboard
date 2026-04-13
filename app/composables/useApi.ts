export const useApi = () => {
  const request = async (url: string, options: any = {}) => {
    try {
      return await $fetch(url, options)
    } catch (err: any) {
      // If access token expired
      if (err?.response?.status === 401) {
        try {
          // Try refresh
          await $fetch('/api/auth/refresh', {
            method: 'POST',
          })

          // Retry original request
          return await $fetch(url, options)
        } catch (refreshError) {
          // Refresh failed. logout
          await navigateTo('/login')
        }
      }

      throw err
    }
  }

  return { request }
}