'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { UserRole } from '@/lib/types'

const STAFF_LINKS = [
  { href: '/admin/productos', label: 'Productos' },
  { href: '/admin/pedidos', label: 'Pedidos' },
]

export function AdminNav({
  name,
  signOut,
  role,
}: {
  name?: string
  signOut?: () => Promise<void>
  role?: UserRole | null
}) {
  const pathname = usePathname()
  // The sales dashboard and user/role management are business-wide — only
  // admin has any use for them, a vendedor only ever sees their own
  // products/orders.
  const links =
    role === 'admin'
      ? [{ href: '/admin', label: 'Resumen' }, ...STAFF_LINKS, { href: '/admin/usuarios', label: 'Usuarios' }]
      : STAFF_LINKS

  return (
    <header className="border-b border-zinc-800 bg-zinc-900">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-3.5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="text-lg font-extrabold text-white">Movimax</span>
          <span className="rounded-full border border-zinc-600 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
            Admin
          </span>
        </Link>

        <nav className="flex items-center gap-5">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-semibold transition ${
                pathname === link.href ? 'text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {signOut && (
            <>
              {name && <span className="text-sm text-zinc-400">{name}</span>}
              <button
                onClick={() => signOut()}
                className="text-sm font-semibold text-zinc-400 transition hover:text-white"
              >
                Cerrar sesión
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
