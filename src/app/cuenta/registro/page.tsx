'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { sendEmailVerification, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { AuthLayout } from '@/components/auth/AuthLayout'

const inputClass =
  'w-full rounded-xl border border-line bg-paper-raised px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20'
const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted'

export default function RegistroPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'No se pudo crear la cuenta.')
      setLoading(false)
      return
    }

    try {
      const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password)
      // Fire-and-forget — a slow/failed verification email should never
      // hold up or break getting the customer into their new account.
      sendEmailVerification(credential.user, { url: `${window.location.origin}/cuenta` }).catch(() => {})
      router.push('/cuenta')
    } catch {
      setError('Tu cuenta se creó, pero no se pudo iniciar sesión automáticamente. Intenta iniciar sesión.')
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <AuthLayout
        title="Únete a Movimax."
        subtitle="Crea tu cuenta para rastrear tus pedidos y comprar más rápido la próxima vez."
      >
        <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
          Movimax
        </span>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold">Crear cuenta</h1>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label className={labelClass}>Nombre</label>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Correo</label>
            <input
              type="email"
              required
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Contraseña</label>
            <input
              type="password"
              required
              minLength={6}
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-sm font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="mt-5 text-sm text-ink-muted">
          ¿Ya tienes cuenta?{' '}
          <Link href="/cuenta/iniciar-sesion" className="font-semibold text-accent">
            Inicia sesión
          </Link>
        </p>
      </AuthLayout>
      <Footer />
    </>
  )
}
