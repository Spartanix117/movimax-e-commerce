'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { UserRole } from '@/lib/types'
import { AdminNav } from '@/components/admin/AdminNav'
import { useAdminGuard } from '@/components/admin/useAdminGuard'

type AppUserRow = {
  uid: string
  email: string
  name: string
  role: UserRole
  disabled: boolean
}

const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Administrador',
  vendedor: 'Vendedor',
  cliente: 'Cliente',
}

const ROLE_BADGE: Record<UserRole, string> = {
  admin: 'bg-zinc-900 text-white',
  vendedor: 'bg-amber-100 text-amber-900',
  cliente: 'bg-sky-100 text-sky-800',
}

const inputClass =
  'w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200'
const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500'

export default function AdminUsuariosPage() {
  const router = useRouter()
  const { ready, role, name, signOut, authFetch, uid: currentUid } = useAdminGuard()

  const [users, setUsers] = useState<AppUserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingUid, setSavingUid] = useState<string | null>(null)

  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState<UserRole>('vendedor')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  useEffect(() => {
    // User/role management is business-wide — only admin has any use for
    // it, same reasoning as the sales dashboard.
    if (ready && role !== 'admin') router.replace('/admin/pedidos')
  }, [ready, role, router])

  async function loadUsers() {
    setLoading(true)
    const res = await authFetch('/api/admin/users')
    const data = await res.json()
    setUsers(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (ready && role === 'admin') loadUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, role])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    setCreateError('')

    const res = await authFetch('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ email: newEmail, password: newPassword, name: newName, role: newRole }),
    })

    setCreating(false)

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setCreateError(data?.error || 'No se pudo crear la cuenta.')
      return
    }

    setNewEmail('')
    setNewPassword('')
    setNewName('')
    setNewRole('vendedor')
    loadUsers()
  }

  async function handleRoleChange(uid: string, nextRole: UserRole) {
    setSavingUid(uid)
    setError('')
    const res = await authFetch(`/api/admin/users/${uid}`, {
      method: 'PATCH',
      body: JSON.stringify({ role: nextRole }),
    })
    setSavingUid(null)
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'No se pudo cambiar el rol.')
      return
    }
    setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role: nextRole } : u)))
  }

  async function handleToggleDisabled(user: AppUserRow) {
    setSavingUid(user.uid)
    setError('')
    const res = await authFetch(`/api/admin/users/${user.uid}`, {
      method: 'PATCH',
      body: JSON.stringify({ disabled: !user.disabled }),
    })
    setSavingUid(null)
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'No se pudo cambiar el estado de la cuenta.')
      return
    }
    setUsers((prev) => prev.map((u) => (u.uid === user.uid ? { ...u, disabled: !u.disabled } : u)))
  }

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
          Cuentas
        </span>
        <h1 className="mt-1.5 text-3xl font-extrabold text-zinc-900">Usuarios y roles</h1>

        {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}

        <form
          onSubmit={handleCreate}
          className="mt-7 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-sm font-bold text-zinc-900">Crear cuenta de vendedor o administrador</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Para clientes, no hace falta esto — se registran solos desde la tienda.
          </p>

          {createError && <p className="mt-3 text-sm font-medium text-red-600">{createError}</p>}

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Nombre</label>
              <input
                className={inputClass}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Correo</label>
              <input
                type="email"
                className={inputClass}
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Contraseña</label>
              <input
                type="password"
                className={inputClass}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Rol</label>
              <select
                className={inputClass}
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
              >
                <option value="vendedor">Vendedor</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="mt-4 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
          >
            {creating ? 'Creando...' : 'Crear cuenta'}
          </button>
        </form>

        <h2 className="mt-9 mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Todas las cuentas ({users.length})
        </h2>

        {loading ? (
          <p className="text-zinc-500">Cargando...</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
                  <th className="px-4 py-3 font-semibold">Usuario</th>
                  <th className="px-4 py-3 font-semibold">Rol</th>
                  <th className="px-4 py-3 font-semibold">Cambiar rol</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.map((u) => {
                  const isSelf = u.uid === currentUid
                  const isBusy = savingUid === u.uid
                  return (
                    <tr key={u.uid} className="hover:bg-zinc-50/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-zinc-900">{u.name || 'Sin nombre'}</p>
                        <p className="text-xs text-zinc-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${ROLE_BADGE[u.role]}`}>
                          {ROLE_LABEL[u.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          disabled={isBusy || isSelf}
                          onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium disabled:opacity-50"
                        >
                          <option value="cliente">Cliente</option>
                          <option value="vendedor">Vendedor</option>
                          <option value="admin">Administrador</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          disabled={isBusy || isSelf}
                          onClick={() => handleToggleDisabled(u)}
                          className={`rounded-lg border px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${
                            u.disabled
                              ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          }`}
                        >
                          {isBusy ? 'Guardando...' : u.disabled ? 'Suspendida' : 'Activa'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
