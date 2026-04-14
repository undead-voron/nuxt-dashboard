export const useApi = () => {
  const request = async (url: string, options: any = {}) => {
    const headers = useRequestHeaders(['cookie'])

    try {
      return await $fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      })
    } catch (err: any) {
      if (err?.response?.status === 401) {
        try {
          const resp = await $fetch.raw('/api/auth/refresh', {
            method: 'POST',
            headers, // also forward cookies here
          })

          return await $fetch(url, {
            ...options,
            headers: {...headers, cookie: resp.headers.getSetCookie()?.join('; ') },
          })
        } catch {
          await navigateTo('/login')
        }
      }

      throw err
    }
  }

  return { request }
}