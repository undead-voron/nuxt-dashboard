export const useAuth = () => {
  const user = useState<any>('user', () => null)

  const fetchUser = async () => {
    try {
      const headers = useRequestHeaders(['cookie'])

      const res = await $fetch('/api/auth/me', {
        headers,
      })

      user.value = res.user
    } catch {
      user.value = null
    }
  }

  const login = async (data: { email: string; password: string }) => {
    const res = await $fetch('/api/auth/login', {
      method: 'POST',
      body: data,
    })

    user.value = res.user
  }

  const register = async (data: {
    name: string
    email: string
    password: string
  }) => {
    // 1. create user
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: data,
    })

    // 2. login immediately
    await login({
      email: data.email,
      password: data.password,
    })
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  return {
    user,
    fetchUser,
    login,
    register,
    logout,
  }
}