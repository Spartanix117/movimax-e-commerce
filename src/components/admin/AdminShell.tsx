'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import type { UserRole } from '@/lib/types'

const STAFF_LINKS = [
  { href: '/admin/productos', label: 'Productos' },
  { href: '/admin/pedidos', label: 'Pedidos' },
]

function navLinksFor(role?: UserRole | null) {
  // Business-wide tools — only admin has any use for them, a vendedor only
  // ever sees their own products/orders.
  if (role === 'admin') {
    return [{ href: '/admin', label: 'Resumen' }, ...STAFF_LINKS, { href: '/admin/usuarios', label: 'Usuarios' }]
  }
  return STAFF_LINKS
}

// Replaces the old flat top-bar (AdminNav) with a sidebar-based workspace,
// closer to how a real back-office tool reads than a stack of plain pages —
// a fixed sidebar on desktop (where staff actually do this work), falling
// back to the old top-bar style on mobile rather than a hamburger drawer,
// to keep this a low-risk layout swap instead of a second nav system to
// maintain.
export function AdminShell({
  name,
  role,
  signOut,
  children,
}: {
  name?: string
  role?: UserRole | null
  signOut?: () => Promise<void>
  children: ReactNode
}) {
  const pathname = usePathname()
  const links = navLinksFor(role)
  const roleLabel = role === 'admin' ? 'Admin' : 'Vendedor'

  return (
    <div className="min-h-screen bg-zinc-50 lg:flex">
      <aside className="hidden w-60 shrink-0 flex-col justify-between bg-zinc-900 px-5 py-6 lg:flex">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg font-extrabold text-white">Movimax</span>
          </Link>
          <span className="mt-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
            Panel {roleLabel}
          </span>

          <nav className="mt-8 flex flex-col gap-1">
            {links.map((link) => {
              const active = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    active ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>

        {signOut && (
          <div className="border-t border-zinc-800 pt-4">
            {name && <p className="mb-2 truncate text-sm text-zinc-400">{name}</p>}
            <button
              onClick={() => signOut()}
              className="text-sm font-semibold text-zinc-400 transition hover:text-white"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </aside>

      <header className="border-b border-zinc-800 bg-zinc-900 lg:hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="text-lg font-extrabold text-white">Movimax</span>
            <span className="rounded-full border border-zinc-600 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
              {roleLabel}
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
              <button
                onClick={() => signOut()}
                className="text-sm font-semibold text-zinc-400 transition hover:text-white"
              >
                Salir
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 px-6 py-10 sm:px-8 lg:px-10">{children}</main>
    </div>
  )
}
