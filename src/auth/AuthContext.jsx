import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  getCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
  updateCurrentUser,
} from '../api/auth.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((result) => {
        if (active) setUser(result.user)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function signIn(credentials) {
    const result = await loginAccount(credentials)
    setUser(result.user)
    return result.user
  }

  async function signUp(details) {
    const result = await registerAccount(details)
    setUser(result.user)
    return result.user
  }

  async function signOut() {
    await logoutAccount()
    setUser(null)
  }

  async function saveProfile(details) {
    const result = await updateCurrentUser(details)
    setUser(result.user)
    return result.user
  }

  const value = useMemo(() => ({
    user, loading, signIn, signUp, signOut, saveProfile,
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
