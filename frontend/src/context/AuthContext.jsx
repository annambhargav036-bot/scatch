
import { createContext, useContext, useEffect, useState } from 'react'
import {
  getUserProfile,
  loginUser,
  logoutUser
} from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check whether a user is already logged in.
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await getUserProfile()
        setUser(data)
      } catch (error) {
        console.log('No active login session:', error.message)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  // Login user and retrieve profile.
  const login = async (credentials) => {
    await loginUser(credentials)

    const data = await getUserProfile()
    setUser(data)

    return data
  }

  // Logout user.
  const logout = async () => {
    try {
      await logoutUser()
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
