'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth/AuthContext'

const inputClass =
  'w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20'
const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted'

export function ProfileEditor() {
  const { firebaseUser, name, phone, refreshProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [formName, setFormName] = useState(name)
  const [formPhone, setFormPhone] = useState(phone)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!editing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormName(name)
      setFormPhone(phone)
    }
  }, [name, phone, editing])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!firebaseUser) return
    setSaving(true)
    setError('')

    const token = await firebaseUser.getIdToken()
    const res = await fetch('/api/account/me', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: formName, phone: formPhone }),
    })

    setSaving(false)

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'No se pudo guardar.')
      return
    }

    await refreshProfile()
    setEditing(false)
  }

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="mt-3 text-sm font-semibold text-accent underline underline-offset-2"
      >
        Editar perfil
      </button>
    )
  }

  return (
    <form onSubmit={handleSave} className="mt-3 flex flex-col gap-3 rounded-xl border border-line bg-paper-raised p-4">
      <div>
        <label className={labelClass}>Nombre</label>
        <input className={inputClass} value={formName} onChange={(e) => setFormName(e.target.value)} required />
      </div>
      <div>
        <label className={labelClass}>Teléfono</label>
        <input className={inputClass} value={formPhone} onChange={(e) => setFormPhone(e.target.value)} />
      </div>

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
        >
          {saving ? 'Guardando...' : 'Guardar'}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-ink-muted"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
