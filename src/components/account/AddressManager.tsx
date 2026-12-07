'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth/AuthContext'
import type { Address } from '@/lib/types'

const emptyForm = { label: '', fullName: '', phone: '', street: '', city: '', state: '', zip: '', isDefault: false }

const inputClass =
  'w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20'
const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted'

export function AddressManager() {
  const { firebaseUser } = useAuth()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function authFetch(url: string, init: RequestInit = {}) {
    const token = await firebaseUser!.getIdToken()
    const headers = new Headers(init.headers)
    headers.set('Authorization', `Bearer ${token}`)
    if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
    return fetch(url, { ...init, headers })
  }

  async function load() {
    setLoading(true)
    const res = await authFetch('/api/account/addresses')
    const data = await res.json().catch(() => null)
    setAddresses(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (firebaseUser) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser])

  function startAdd() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setShowForm(true)
  }

  function startEdit(addr: Address) {
    setEditingId(addr.id)
    setForm({
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      zip: addr.zip,
      isDefault: addr.isDefault,
    })
    setError('')
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const url = editingId ? `/api/account/addresses/${editingId}` : '/api/account/addresses'
    const method = editingId ? 'PATCH' : 'POST'
    const res = await authFetch(url, { method, body: JSON.stringify(form) })

    setSaving(false)

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'No se pudo guardar.')
      return
    }

    setShowForm(false)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Borrar esta dirección?')) return
    await authFetch(`/api/account/addresses/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div>
      {error && !showForm && <p className="mb-2 text-sm font-medium text-red-600">{error}</p>}

      {loading ? (
        <p className="text-sm text-ink-muted">Cargando...</p>
      ) : (
        <div className="flex flex-col gap-3">
          {addresses.map((addr) => (
            <div key={addr.id} className="rounded-xl border border-line bg-paper-raised p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{addr.label}</span>
                {addr.isDefault && (
                  <span className="rounded-full bg-purple-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                    Predeterminada
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-ink-muted">{addr.fullName}</p>
              <p className="text-sm text-ink-muted">
                {addr.street}, {addr.city}, {addr.state} {addr.zip}
              </p>
              <p className="text-sm text-ink-muted">{addr.phone}</p>
              <div className="mt-2.5 flex gap-4 text-sm">
                <button onClick={() => startEdit(addr)} className="font-semibold text-accent hover:underline">
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(addr.id)}
                  className="font-semibold text-red-600 hover:underline"
                >
                  Borrar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!showForm && (
        <button
          onClick={startAdd}
          className="mt-3 text-sm font-semibold text-accent underline underline-offset-2"
        >
          + Agregar dirección
        </button>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-line bg-paper-raised p-4"
        >
          <div className="col-span-2">
            <label className={labelClass}>Etiqueta (ej. Casa, Oficina)</label>
            <input
              className={inputClass}
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              required
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Nombre completo</label>
            <input
              className={inputClass}
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Teléfono</label>
            <input
              className={inputClass}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Calle y número</label>
            <input
              className={inputClass}
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Ciudad</label>
            <input
              className={inputClass}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Estado</label>
            <input
              className={inputClass}
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              required
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Código postal</label>
            <input
              className={inputClass}
              value={form.zip}
              onChange={(e) => setForm({ ...form, zip: e.target.value })}
              required
            />
          </div>
          <label className="col-span-2 flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
            />
            Usar como predeterminada
          </label>

          {error && <p className="col-span-2 text-sm font-medium text-red-600">{error}</p>}

          <div className="col-span-2 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-ink-muted"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
