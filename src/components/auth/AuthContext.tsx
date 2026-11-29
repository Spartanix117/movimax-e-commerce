'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { onAuthStateChanged, signOut as firebaseSignOut, type User } from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase'
import type { UserRole } from '@/lib/types'

type AuthContextValue = {
  firebaseUser: User | null
  role: UserRole | null
  name: string
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [role, setRole] = useState<UserRole | null>(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), async (user) => {
      setFirebaseUser(user)

      if (!user) {
        setRole(null)
        setName('')
        setLoading(false)
        return
      }

      try {
        const token = await user.getIdToken()
        const res = await fetch('/api/account/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          setRole(data.role)
          setName(data.name || '')
        }
      } catch {
        // Role stays null — pages that need it treat that as "unknown", not
        // as an error that blocks rendering.
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  return (
    <AuthContext.Provider
      value={{ firebaseUser, role, name, loading, signOut: () => firebaseSignOut(getFirebaseAuth()) }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
