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
  // Staff-only badge count (paid orders still "preparando" — all of them for
  // admin, only ones with one of the vendedor's own products for vendedor).
  // undefined for a cliente, or before the first /api/account/me response.
  pendingCount: number | undefined
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [role, setRole] = useState<UserRole | null>(null)
  const [name, setName] = useState('')
  const [pendingCount, setPendingCount] = useState<number | undefined>(undefined)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), async (user) => {
      setFirebaseUser(user)

      if (!user) {
        setRole(null)
        setName('')
        setPendingCount(undefined)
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
          setPendingCount(data.pendingCount)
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
      value={{
        firebaseUser,
        role,
        name,
        pendingCount,
        loading,
        signOut: () => firebaseSignOut(getFirebaseAuth()),
      }}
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
