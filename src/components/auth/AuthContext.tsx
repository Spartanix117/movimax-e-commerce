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
  phone: string
  // Staff-only badge count (paid orders still "preparando" — all of them for
  // admin, only ones with one of the vendedor's own products for vendedor).
  // undefined for a cliente, or before the first /api/account/me response.
  pendingCount: number | undefined
  favoriteIds: Set<string>
  toggleFavorite: (productId: string) => Promise<void>
  refreshProfile: () => Promise<void>
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [role, setRole] = useState<UserRole | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [pendingCount, setPendingCount] = useState<number | undefined>(undefined)
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  async function loadProfile(user: User) {
    const token = await user.getIdToken()
    const res = await fetch('/api/account/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      const data = await res.json()
      setRole(data.role)
      setName(data.name || '')
      setPhone(data.phone || '')
      setPendingCount(data.pendingCount)
      setFavoriteIds(new Set(Array.isArray(data.favoriteIds) ? data.favoriteIds : []))
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), async (user) => {
      setFirebaseUser(user)

      if (!user) {
        setRole(null)
        setName('')
        setPhone('')
        setPendingCount(undefined)
        setFavoriteIds(new Set())
        setLoading(false)
        return
      }

      try {
        await loadProfile(user)
      } catch {
        // Role stays null — pages that need it treat that as "unknown", not
        // as an error that blocks rendering.
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  async function refreshProfile() {
    if (!firebaseUser) return
    try {
      await loadProfile(firebaseUser)
    } catch {
      // Best-effort — the page keeps whatever it already had.
    }
  }

  async function toggleFavorite(productId: string) {
    if (!firebaseUser) return
    const alreadyFavorite = favoriteIds.has(productId)
    // Optimistic — flips right away, and rolls back only if the request
    // itself fails (not worth a loading state for a heart icon).
    setFavoriteIds((prev) => {
      const next = new Set(prev)
      if (alreadyFavorite) next.delete(productId)
      else next.add(productId)
      return next
    })
    try {
      const token = await firebaseUser.getIdToken()
      const res = await fetch(`/api/account/favorites/${productId}`, {
        method: alreadyFavorite ? 'DELETE' : 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('request failed')
    } catch {
      setFavoriteIds((prev) => {
        const next = new Set(prev)
        if (alreadyFavorite) next.add(productId)
        else next.delete(productId)
        return next
      })
    }
  }

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        role,
        name,
        phone,
        pendingCount,
        favoriteIds,
        toggleFavorite,
        refreshProfile,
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
