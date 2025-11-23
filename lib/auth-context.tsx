"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface AuthContextType {
  userId: string | null
  xHandle: string | null
  accessKey: string | null
  login: (xHandle: string, accessKey: string, userId: string) => void
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null)
  const [xHandle, setXHandle] = useState<string | null>(null)
  const [accessKey, setAccessKey] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("yapsweep_auth")
    if (stored) {
      const { userId, xHandle, accessKey } = JSON.parse(stored)
      setUserId(userId)
      setXHandle(xHandle)
      setAccessKey(accessKey)
    }
    setIsLoading(false)
  }, [])

  const login = (xHandle: string, accessKey: string, userId: string) => {
    setUserId(userId)
    setXHandle(xHandle)
    setAccessKey(accessKey)
    localStorage.setItem("yapsweep_auth", JSON.stringify({ userId, xHandle, accessKey }))
  }

  const logout = () => {
    setUserId(null)
    setXHandle(null)
    setAccessKey(null)
    localStorage.removeItem("yapsweep_auth")
  }

  return (
    <AuthContext.Provider value={{ userId, xHandle, accessKey, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
