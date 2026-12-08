'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { formatPrice } from '@/lib/format'
import { STORE_WHATSAPP } from '@/lib/constants'
import { AlertIcon, BoxIcon, CardIcon, CheckIcon, TruckIcon, WhatsAppIcon } from '@/components/icons'
import type { FulfillmentStatus } from '@/lib/types'

type TrackItem = { name: string; quantity: number; priceCents: number; imageUrl: string | null }

type TrackResult = {
  id: string
  status: 'pending' | 'paid' | 'failed'
  totalCents: number
  items: TrackItem[]
  fulfillmentStatus: FulfillmentStatus | null
  trackingCarrier: string | null
  trackingNumber: string | null
}

// "Confirmado" isn't its own field in Firestore — markOrderPaid sets
// fulfillmentStatus to "preparando" the instant status becomes "paid", so
// payment confirmation and the start of preparing always happen together.
// Showing it as its own, always-already-reached first step (rather than
// folding it into "Preparando") is what gives the stepper the same look as
// a big marketplace's: several stops already lit up, not just one.
const STEPS: { key: string; label: string; icon: (props: { className?: string }) => React.JSX.Element }[] = [
  { key: 'confirmado', label: 'Confirmado', icon: CardIcon },
  { key: 'preparando', label: 'Preparando', icon: BoxIcon },
  { key: 'enviado', label: 'Enviado', icon: TruckIcon },
  { key: 'entregado', label: 'Entregado', icon: CheckIcon },
]

export default function RastreoPage() {
  return (
    <Suspense fallback={<RastreoFallback />}>
      <RastreoInner />
    </Suspense>
  )
}

function RastreoFallback() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-xl flex-1 px-5 py-14 sm:px-8" />
      <Footer />
    </>
  )
}

function RastreoInner() {
  const searchParams = useSearchParams()
  const prefilledId = searchParams.get('id') ?? ''
  const [orderId, setOrderId] = useState(prefilledId)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<TrackResult | null>(null)

  async function runSearch(id: string) {
    const trimmed = id.trim()
    if (!trimmed) return

    setLoading(true)
    setError('')
    setResult(null)

    let res: Response
    try {
      res = await fetch(`/api/orders/${encodeURIComponent(trimmed)}/track`)
    } catch {
      // fetch() only throws for a network-level failure (offline, DNS) —
      // an unreachable-server response still resolves normally below.
      setLoading(false)
      setError('No pudimos conectar con el servidor. Revisa tu conexión a internet e intenta de nuevo.')
      return
    }

    let data: TrackResult | { error?: string }
    try {
      data = await res.json()
    } catch {
      setLoading(false)
      setError('No pudimos leer la respuesta del servidor. Intenta de nuevo.')
      return
    }

    setLoading(false)
    if (!res.ok) {
      setError(('error' in data && data.error) || 'No se pudo buscar tu pedido. Intenta de nuevo.')
      return
    }
    setResult(data as TrackResult)
  }

  // Coming straight from the success page with ?id=, show the result right
  // away instead of making the customer retype the order number they just saw.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (prefilledId.trim()) runSearch(prefilledId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    runSearch(orderId)
  }

  // fulfillmentStatus is only ever "preparando"/"enviado"/"entregado" once
  // status is "paid" (see markOrderPaid) — so this is always >= 1, meaning
  // "Confirmado" always renders as already reached, same as the reference.
  const fulfillmentIndex = ['preparando', 'enviado', 'entregado'].indexOf(result?.fulfillmentStatus ?? '')
  const activeStepIndex = fulfillmentIndex >= 0 ? fulfillmentIndex + 1 : 0

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-xl flex-1 px-5 py-14 sm:px-8">
        <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
          Movimax
        </span>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold">Rastrear pedido</h1>
        <p className="mt-2 text-ink-muted">
          Ingresa el número de pedido que te mostramos al finalizar tu compra.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
          <input
            className="flex-1 rounded-xl border border-line px-4 py-3 text-sm"
            placeholder="Número de pedido"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {error && (
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-error-soft px-4 py-3 text-sm text-error">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        {result && (
          <div className="mt-8 rounded-2xl border border-line bg-paper-raised p-6">
            {result.status === 'failed' ? (
              <p className="text-ink-muted">Este pedido no se completó — el pago no se concretó.</p>
            ) : result.status === 'pending' ? (
              <p className="text-ink-muted">
                Todavía estamos confirmando el pago de este pedido. Si pagaste en OXXO, puede tardar hasta
                unas horas en reflejarse.
              </p>
            ) : (
              <>
                <div className="flex items-center">
                  {STEPS.map((step, i) => {
                    const done = i <= activeStepIndex
                    const isCurrent = i === activeStepIndex
                    const Icon = step.icon
                    return (
                      <div key={step.key} className="contents">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                            done ? 'bg-brand text-white' : 'bg-paper text-ink-muted'
                          } ${isCurrent ? 'ring-4 ring-brand/20' : ''}`}
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        {i < STEPS.length - 1 && (
                          <span className={`h-0.5 flex-1 ${i < activeStepIndex ? 'bg-brand' : 'bg-line'}`} />
                        )}
                      </div>
                    )
                  })}
                </div>
                <div className="mt-1.5 flex">
                  {STEPS.map((step, i) => (
                    <span
                      key={step.key}
                      className={`flex-1 text-center text-[11px] font-semibold first:-ml-3 first:text-left last:-mr-3 last:text-right ${
                        i <= activeStepIndex ? 'text-ink' : 'text-ink-muted'
                      }`}
                    >
                      {step.label}
                    </span>
                  ))}
                </div>

                {result.trackingNumber && (
                  <p className="mt-5 text-sm text-ink-muted">
                    {result.trackingCarrier ? `${result.trackingCarrier} — ` : ''}
                    Número de rastreo: <span className="font-mono font-semibold">{result.trackingNumber}</span>
                  </p>
                )}
              </>
            )}

            <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4">
              {result.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-paper">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} width={48} height={48} className="h-full w-full object-contain" />
                    ) : (
                      <BoxIcon className="h-5 w-5 text-ink-muted" />
                    )}
                  </span>
                  <span className="flex-1 text-sm">
                    <span className="block font-medium text-ink">{item.name}</span>
                    <span className="block text-xs text-ink-muted">{item.quantity}× {formatPrice(item.priceCents)}</span>
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 border-t border-line pt-3 font-mono text-lg font-bold text-accent tabular-nums">
              {formatPrice(result.totalCents)}
            </p>

            <a
              href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(`Hola, tengo una duda sobre mi pedido ${result.id}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink-muted"
            >
              <WhatsAppIcon className="h-4 w-4" />
              ¿Necesitas ayuda? Escríbenos por WhatsApp
            </a>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
