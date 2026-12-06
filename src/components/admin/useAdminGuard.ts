'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthContext'

// Both /admin/productos and /admin/pedidos let in the same two roles — only
// what each page lets you *do* once inside differs (see role === 'admin'
// checks in those pages). Redirects anyone else to the login page.
export function useAdminGuard() {
  const router = useRouter()
  const { firebaseUser, role, name, loading, signOut } = useAuth()
  const allowed = role === 'admin' || role === 'vendedor'

  useEffect(() => {
    if (loading) return
    if (!firebaseUser || !allowed) router.replace('/cuenta/iniciar-sesion')
  }, [loading, firebaseUser, allowed, router])

  async function authFetch(input: string, init: RequestInit = {}) {
    const token = await firebaseUser!.getIdToken()
    const headers = new Headers(init.headers)
    headers.set('Authorization', `Bearer ${token}`)
    if (!(init.body instanceof FormData) && init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    return fetch(input, { ...init, headers })
  }

  return {
    ready: !loading && !!firebaseUser && allowed,
    role,
    name,
    uid: firebaseUser?.uid,
    signOut,
    authFetch,
  }
}
