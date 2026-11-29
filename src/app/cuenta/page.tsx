'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/auth/AuthContext'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import type { UserRole } from '@/lib/types'

const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Administrador',
  vendedor: 'Vendedor',
  cliente: 'Cliente',
}

export default function CuentaPage() {
  const router = useRouter()
  const { firebaseUser, role, name, loading, signOut } = useAuth()

  useEffect(() => {
    if (!loading && !firebaseUser) router.replace('/cuenta/iniciar-sesion')
  }, [loading, firebaseUser, router])

  if (loading || !firebaseUser) {
    return (
      <>
        <Header />
        <main className="mx-auto w-full max-w-sm flex-1 px-5 py-14 sm:px-8">
          <p className="text-ink-muted">Cargando...</p>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-sm flex-1 px-5 py-14 sm:px-8">
        <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
          Mi cuenta
        </span>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold">{name || firebaseUser.email}</h1>
        <p className="mt-2 text-ink-muted">{firebaseUser.email}</p>
        {role && (
          <span className="mt-3 inline-block rounded-full bg-purple-soft px-3 py-1 text-xs font-semibold text-accent">
            {ROLE_LABEL[role]}
          </span>
        )}

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/rastreo"
            className="rounded-xl border border-line px-5 py-3 text-center text-sm font-semibold text-ink transition hover:border-ink-muted"
          >
            Rastrear un pedido
          </Link>
          <button
            onClick={() => signOut()}
            className="rounded-xl border border-line px-5 py-3 text-sm font-semibold text-red-600 transition hover:border-red-300"
          >
            Cerrar sesión
          </button>
        </div>
      </main>
      <Footer />
    </>
  )
}
