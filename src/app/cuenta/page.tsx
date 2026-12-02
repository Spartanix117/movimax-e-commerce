'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/auth/AuthContext'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { formatPrice } from '@/lib/format'
import type { FulfillmentStatus, UserRole } from '@/lib/types'

const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Administrador',
  vendedor: 'Vendedor',
  cliente: 'Cliente',
}

const STATUS_LABEL: Record<'pending' | 'paid' | 'failed', string> = {
  pending: 'Pendiente',
  paid: 'Pagado',
  failed: 'Fallido',
}

const STATUS_BADGE: Record<'pending' | 'paid' | 'failed', string> = {
  pending: 'bg-paper text-ink-muted',
  paid: 'bg-success-soft text-success',
  failed: 'bg-red-100 text-red-700',
}

const FULFILLMENT_LABEL: Record<FulfillmentStatus, string> = {
  preparando: 'Preparando',
  enviado: 'Enviado',
  entregado: 'Entregado',
}

type AccountOrder = {
  id: string
  status: 'pending' | 'paid' | 'failed'
  totalCents: number
  items: { name: string; quantity: number }[]
  fulfillmentStatus: FulfillmentStatus | null
}

export default function CuentaPage() {
  const router = useRouter()
  const { firebaseUser, role, name, loading, signOut } = useAuth()
  const [orders, setOrders] = useState<AccountOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)

  useEffect(() => {
    if (!loading && !firebaseUser) router.replace('/cuenta/iniciar-sesion')
  }, [loading, firebaseUser, router])

  useEffect(() => {
    if (!firebaseUser) return
    let cancelled = false
    firebaseUser
      .getIdToken()
      .then((token) => fetch('/api/account/orders', { headers: { Authorization: `Bearer ${token}` } }))
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setOrders(Array.isArray(data) ? data : [])
      })
      .finally(() => {
        if (!cancelled) setOrdersLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [firebaseUser])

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

        <h2 className="mt-10 mb-4 font-display text-xl font-bold">Mis pedidos</h2>
        {ordersLoading ? (
          <p className="text-sm text-ink-muted">Cargando...</p>
        ) : orders.length === 0 ? (
          <p className="text-sm text-ink-muted">Todavía no tienes pedidos.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {orders.map((order) => (
              <li key={order.id} className="rounded-xl border border-line bg-paper-raised p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-ink-muted">{order.id}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[order.status]}`}>
                    {order.status === 'paid' && order.fulfillmentStatus
                      ? FULFILLMENT_LABEL[order.fulfillmentStatus]
                      : STATUS_LABEL[order.status]}
                  </span>
                </div>
                <ul className="mt-2 list-inside list-disc text-xs text-ink-muted">
                  {order.items.map((item, i) => (
                    <li key={i}>
                      {item.quantity}× {item.name}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 font-mono text-sm font-bold text-accent tabular-nums">
                  {formatPrice(order.totalCents)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </>
  )
}
