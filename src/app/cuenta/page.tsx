'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/auth/AuthContext'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { ProductGrid } from '@/components/ProductGrid'
import { ProfileEditor } from '@/components/account/ProfileEditor'
import { AddressManager } from '@/components/account/AddressManager'
import { formatPrice } from '@/lib/format'
import { AlertIcon, BoxIcon, CardIcon, TruckIcon } from '@/components/icons'
import type { FulfillmentStatus, ProductWithCategory, UserRole } from '@/lib/types'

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

function QuickLinkCard({
  href,
  icon: Icon,
  title,
  description,
  stat,
}: {
  href: string
  icon: (props: { className?: string }) => React.JSX.Element
  title: string
  description: string
  stat?: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3.5 rounded-2xl border border-line bg-paper-raised p-4.5 transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <span className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-[10px] bg-purple-soft text-accent">
        <Icon className="h-4.5 w-4.5" />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="block text-xs text-ink-muted">{description}</span>
      </span>
      {stat && (
        <span className="shrink-0 font-mono text-sm font-bold text-accent tabular-nums">{stat}</span>
      )}
    </Link>
  )
}

type VendedorStats = { activeProductCount: number; weekSalesCents: number }
type AdminStats = { revenueToday: number }

export default function CuentaPage() {
  const router = useRouter()
  const { firebaseUser, role, name, pendingCount, loading, signOut } = useAuth()
  const [orders, setOrders] = useState<AccountOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [vendedorStats, setVendedorStats] = useState<VendedorStats | null>(null)
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null)
  const [emailVerified, setEmailVerified] = useState(true)
  const [verifySending, setVerifySending] = useState(false)
  const [verifySent, setVerifySent] = useState(false)
  const [verifyError, setVerifyError] = useState('')
  const [favorites, setFavorites] = useState<ProductWithCategory[]>([])
  const [recommendations, setRecommendations] = useState<ProductWithCategory[]>([])
  const [discoveryLoading, setDiscoveryLoading] = useState(true)
  const isStaff = role === 'admin' || role === 'vendedor'

  useEffect(() => {
    if (!loading && !firebaseUser) router.replace('/cuenta/iniciar-sesion')
  }, [loading, firebaseUser, router])

  useEffect(() => {
    // firebaseUser.emailVerified only reflects what was true when the
    // session's token was last issued — reload() re-checks it against
    // Firebase directly. Re-check on mount and whenever the tab regains
    // focus, so coming back after clicking the email link (often in a new
    // tab) clears the banner without needing a full logout/login.
    if (!firebaseUser) return
    let cancelled = false
    async function refresh() {
      try {
        await firebaseUser!.reload()
      } catch {
        // Best-effort — worst case the banner stays until next sign-in.
      }
      if (!cancelled) setEmailVerified(firebaseUser!.emailVerified)
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      cancelled = true
      window.removeEventListener('focus', refresh)
    }
  }, [firebaseUser])

  async function handleResendVerification() {
    if (!firebaseUser) return
    setVerifySending(true)
    setVerifyError('')
    setVerifySent(false)
    try {
      const token = await firebaseUser.getIdToken()
      const res = await fetch('/api/account/resend-verification', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo mandar el correo de verificación.')
      }
      setVerifySent(true)
    } catch (err) {
      setVerifyError(
        (err as Error).message || 'No pudimos conectar con el servidor. Revisa tu conexión a internet.'
      )
    } finally {
      setVerifySending(false)
    }
  }

  useEffect(() => {
    // Just the couple of numbers this page shows — not the full dashboard,
    // so a plain /cuenta visit stays a single cheap extra request.
    if (!firebaseUser || !role) return
    if (role !== 'vendedor' && role !== 'admin') return
    let cancelled = false
    const path = role === 'vendedor' ? '/api/account/stats' : '/api/admin/dashboard'
    firebaseUser
      .getIdToken()
      .then((token) => fetch(path, { headers: { Authorization: `Bearer ${token}` } }))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        if (role === 'vendedor') setVendedorStats(data)
        else setAdminStats(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [firebaseUser, role])

  useEffect(() => {
    // Staff accounts don't have personal orders — skip the fetch entirely.
    if (!firebaseUser || isStaff) return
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
  }, [firebaseUser, isStaff])

  useEffect(() => {
    // Staff accounts don't shop for themselves here — skip entirely.
    if (!firebaseUser || isStaff) return
    let cancelled = false
    firebaseUser
      .getIdToken()
      .then((token) => {
        const headers = { Authorization: `Bearer ${token}` }
        return Promise.all([
          fetch('/api/account/favorites', { headers }).then((r) => (r.ok ? r.json() : [])),
          fetch('/api/account/recommendations', { headers }).then((r) => (r.ok ? r.json() : [])),
        ])
      })
      .then(([favs, recs]) => {
        if (cancelled) return
        setFavorites(Array.isArray(favs) ? favs : [])
        setRecommendations(Array.isArray(recs) ? recs : [])
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setDiscoveryLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [firebaseUser, isStaff])

  if (loading || !firebaseUser) {
    return (
      <>
        <Header />
        <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8">
          <p className="text-ink-muted">Cargando...</p>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8">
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
        <ProfileEditor />

        {!emailVerified && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p className="font-semibold">Verifica tu correo electrónico</p>
            <p className="mt-0.5 text-amber-800">
              Te mandamos un enlace a {firebaseUser.email}.{' '}
              {verifySent && 'Te lo volvimos a mandar — revisa tu bandeja (y spam).'}
            </p>
            <button
              onClick={handleResendVerification}
              disabled={verifySending}
              className="mt-2 text-sm font-semibold text-amber-900 underline underline-offset-2 disabled:opacity-50"
            >
              {verifySending ? 'Enviando...' : 'Reenviar correo'}
            </button>
            {verifyError && (
              <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-error-soft px-3 py-2 text-xs text-error">
                <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {verifyError}
              </p>
            )}
          </div>
        )}

        {isStaff && typeof pendingCount === 'number' && (
          <p className="mt-4 rounded-xl bg-purple-soft px-4 py-3 text-sm font-medium text-accent">
            {pendingCount > 0
              ? role === 'admin'
                ? `Tienes ${pendingCount} pedido${pendingCount === 1 ? '' : 's'} por preparar.`
                : `${pendingCount} de tus ${pendingCount === 1 ? 'ventas sigue' : 'ventas siguen'} en preparación.`
              : role === 'admin'
                ? 'No hay pedidos pendientes por preparar ahora mismo.'
                : 'Ninguna de tus ventas está en preparación ahora mismo.'}
          </p>
        )}

        {isStaff ? (
          <div className="mt-8 flex flex-col gap-3">
            <h2 className="font-display text-lg font-bold">Accesos rápidos</h2>
            {role === 'admin' && (
              <QuickLinkCard
                href="/admin"
                icon={CardIcon}
                title="Resumen"
                description="Ventas, pedidos por estatus y envío"
                stat={adminStats ? formatPrice(adminStats.revenueToday) : undefined}
              />
            )}
            <QuickLinkCard
              href="/admin/pedidos"
              icon={TruckIcon}
              title={role === 'admin' ? 'Pedidos' : 'Tus ventas'}
              description={
                role === 'admin'
                  ? 'Actualiza estatus de envío y número de rastreo'
                  : 'Solo lectura — Movimax empaca y envía todo'
              }
              stat={
                role === 'vendedor' && vendedorStats
                  ? formatPrice(vendedorStats.weekSalesCents)
                  : undefined
              }
            />
            <QuickLinkCard
              href="/admin/productos"
              icon={BoxIcon}
              title={role === 'admin' ? 'Productos' : 'Mis productos'}
              description={
                role === 'admin'
                  ? 'Agrega, edita o borra productos del catálogo'
                  : 'Ve todo el catálogo; administra los tuyos'
              }
              stat={
                role === 'vendedor' && vendedorStats ? `${vendedorStats.activeProductCount} activos` : undefined
              }
            />
            <button
              onClick={() => signOut()}
              className="mt-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-red-600 transition hover:border-red-300"
            >
              Cerrar sesión
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 flex flex-col gap-3">
              <QuickLinkCard
                href="/rastreo"
                icon={TruckIcon}
                title="Rastrear un pedido"
                description="Consulta el estatus de envío con tu número de pedido"
              />
              <button
                onClick={() => signOut()}
                className="rounded-xl border border-line px-5 py-3 text-sm font-semibold text-red-600 transition hover:border-red-300"
              >
                Cerrar sesión
              </button>
            </div>

            {!discoveryLoading && recommendations.length > 0 && (
              <>
                <h2 className="mt-10 mb-4 font-display text-xl font-bold">Recomendados para ti</h2>
                <ProductGrid products={recommendations} />
              </>
            )}

            <h2 className="mt-10 mb-4 font-display text-xl font-bold">
              Favoritos {favorites.length > 0 && <span className="text-ink-muted">({favorites.length})</span>}
            </h2>
            {discoveryLoading ? (
              <p className="text-sm text-ink-muted">Cargando...</p>
            ) : favorites.length === 0 ? (
              <p className="text-sm text-ink-muted">
                Todavía no tienes favoritos — toca el corazón de un producto en el catálogo para guardarlo aquí.
              </p>
            ) : (
              <ProductGrid products={favorites} />
            )}

            <h2 className="mt-10 mb-4 font-display text-xl font-bold">Direcciones guardadas</h2>
            <AddressManager />

            <h2 className="mt-10 mb-4 font-display text-xl font-bold">Mis pedidos</h2>
            {ordersLoading ? (
              <p className="text-sm text-ink-muted">Cargando...</p>
            ) : orders.length === 0 ? (
              <p className="text-sm text-ink-muted">Todavía no tienes pedidos.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {orders.map((order) => (
                  <li key={order.id} className="rounded-2xl border border-line bg-paper-raised p-4.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-ink-muted">{order.id}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[order.status]}`}
                      >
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
          </>
        )}
      </main>
      <Footer />
    </>
  )
}
