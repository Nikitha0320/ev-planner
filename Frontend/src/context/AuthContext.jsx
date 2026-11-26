import { useCallback, useEffect, useState } from 'react'
import { AuthContext } from './useAuth'
import { getStoredToken, setStoredToken } from '../services/api'
import { getCurrentUser, loginUser, registerUser } from '../services/authService'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))

  const loadUser = useCallback(async () => {
    const token = getStoredToken()
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const profile = await getCurrentUser()
      setUser(profile)
    } catch {
      setStoredToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const token = getStoredToken()
    if (!token) return undefined

    getCurrentUser()
      .then((profile) => {
        if (active) setUser(profile)
      })
      .catch(() => {
        setStoredToken(null)
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    function handleExpired() {
      setUser(null)
    }
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const data = await loginUser({ email, password })
    setStoredToken(data.access_token)
    const profile = await getCurrentUser()
    setUser(profile)
    return profile
  }, [])

  const register = useCallback(async ({ email, password }) => {
    return registerUser({ email, password })
  }, [])

  const logout = useCallback(() => {
    setStoredToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        register,
        logout,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
