'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { AuthLayout } from '@/components/auth/AuthLayout'

const inputClass =
  'w-full rounded-xl border border-line bg-paper-raised px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20'
const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted'

export default function IniciarSesionPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Checked before even trying Firebase — a locked-out email shouldn't
    // get another real attempt against it until the cooldown passes.
    const guardRes = await fetch('/api/auth/login-guard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    if (!guardRes.ok) {
      const data = await guardRes.json().catch(() => null)
      const minutes = Math.ceil((data?.retryAfterSeconds ?? 0) / 60)
      setError(`Demasiados intentos fallidos. Intenta de nuevo en ${minutes} minuto${minutes === 1 ? '' : 's'}.`)
      setLoading(false)
      return
    }

    try {
      const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password)
      // Fire-and-forget — neither of these should hold up or break getting
      // the customer into their account.
      fetch('/api/auth/login-success', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      }).catch(() => {})
      credential.user
        .getIdToken()
        .then((token) =>
          fetch('/api/auth/login-alert', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
          })
        )
        .catch(() => {})
      router.push('/cuenta')
    } catch {
      const failRes = await fetch('/api/auth/login-fail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const failData = await failRes.json().catch(() => null)
      if (failData?.locked) {
        const minutes = Math.ceil((failData.retryAfterSeconds ?? 0) / 60)
        setError(`Correo o contraseña incorrectos. Por seguridad, bloqueamos esta cuenta ${minutes} minutos.`)
      } else {
        setError('Correo o contraseña incorrectos.')
      }
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <AuthLayout
        title="Bienvenido de vuelta."
        subtitle="Entra a tu cuenta para ver tus pedidos, favoritos y más."
      >
        <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
          Movimax
        </span>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold">Iniciar sesión</h1>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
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
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-5 text-sm text-ink-muted">
          ¿No tienes cuenta?{' '}
          <Link href="/cuenta/registro" className="font-semibold text-accent">
            Regístrate
          </Link>
        </p>
      </AuthLayout>
      <Footer />
    </>
  )
}
