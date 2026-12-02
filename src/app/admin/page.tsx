'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatPrice } from '@/lib/format'
import { AdminNav } from '@/components/admin/AdminNav'
import { useAdminGuard } from '@/components/admin/useAdminGuard'

type DashboardData = {
  revenueToday: number
  revenueWeek: number
  revenueMonth: number
  revenueAllTime: number
  statusCounts: { pending: number; paid: number; failed: number }
  fulfillmentCounts: { preparando: number; enviado: number; entregado: number }
  totalOrders: number
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1.5 font-mono text-2xl font-bold text-zinc-900 tabular-nums">{value}</p>
    </div>
  )
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { ready, role, name, signOut, authFetch } = useAdminGuard()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // This dashboard is business-wide (all revenue, all orders) — a
    // vendedor only ever manages their own products/orders, so it has
    // nothing useful to show them.
    if (ready && role !== 'admin') router.replace('/admin/pedidos')
  }, [ready, role, router])

  useEffect(() => {
    if (!ready || role !== 'admin') return
    let cancelled = false
    authFetch('/api/admin/dashboard')
      .then((res) => res.json().then((body) => ({ ok: res.ok, body })))
      .then(({ ok, body }) => {
        if (cancelled) return
        if (!ok) {
          setError(body?.error || 'No se pudo cargar el resumen.')
          return
        }
        setData(body)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, role])

  if (!ready || role !== 'admin') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-5">
        <p className="text-zinc-500">Cargando...</p>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <AdminNav name={name} signOut={signOut} role={role} />
      <main className="mx-auto max-w-5xl px-6 py-10 sm:px-8">
        <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-zinc-500">
          Resumen
        </span>
        <h1 className="mt-1.5 text-3xl font-extrabold text-zinc-900">Cómo va el negocio</h1>

        {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}

        {loading ? (
          <p className="mt-7 text-zinc-500">Cargando...</p>
        ) : data ? (
          <>
            <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Ventas (pedidos pagados)
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <StatCard label="Hoy" value={formatPrice(data.revenueToday)} />
              <StatCard label="Esta semana" value={formatPrice(data.revenueWeek)} />
              <StatCard label="Este mes" value={formatPrice(data.revenueMonth)} />
              <StatCard label="Total histórico" value={formatPrice(data.revenueAllTime)} />
            </div>

            <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Pedidos por estatus ({data.totalOrders} en total)
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="Pendientes" value={String(data.statusCounts.pending)} />
              <StatCard label="Pagados" value={String(data.statusCounts.paid)} />
              <StatCard label="Fallidos" value={String(data.statusCounts.failed)} />
            </div>

            <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Envío (de los pagados)
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="Preparando" value={String(data.fulfillmentCounts.preparando)} />
              <StatCard label="Enviados" value={String(data.fulfillmentCounts.enviado)} />
              <StatCard label="Entregados" value={String(data.fulfillmentCounts.entregado)} />
            </div>
          </>
        ) : null}
      </main>
    </div>
  )
}
