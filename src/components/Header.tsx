"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart/CartContext";
import { useAuth } from "@/components/auth/AuthContext";
import {
  BoltIcon,
  BoxIcon,
  CartIcon,
  CloseIcon,
  MenuIcon,
  ShieldIcon,
  TruckIcon,
  UserIcon,
  WhatsAppIcon,
} from "@/components/icons";

const NAV_LINKS = [
  { href: "/catalogo", label: "Movilidad eléctrica" },
  { href: "/#ofertas", label: "Ofertas" },
  { href: "/#contacto", label: "Contacto" },
];

// Shown twice back to back in the ticker so the CSS scroll loop (translate
// -50%) lines up seamlessly — see .ticker-track in globals.css.
const PROMO_ITEMS = [
  { icon: TruckIcon, label: "Envíos a domicilio" },
  { icon: ShieldIcon, label: "Garantía de 30 días" },
  { icon: WhatsAppIcon, label: "Pedidos por WhatsApp" },
  { icon: BoxIcon, label: "Pago contra entrega disponible" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, open } = useCart();
  const { firebaseUser, role, pendingCount } = useAuth();
  const staffHref = role === "admin" ? "/admin" : role === "vendedor" ? "/admin/productos" : null;
  const staffLabel = role === "admin" ? "Panel Admin" : "Panel Vendedor";

  return (
    <header
      className="sticky z-40"
      style={{ top: "env(safe-area-inset-top, 0px)" }}
    >
      <div className="overflow-hidden bg-gold py-1.5 text-gold-ink">
        <div className="flex w-max ticker-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0" aria-hidden={copy === 1}>
              {PROMO_ITEMS.map(({ icon: Icon, label }, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1.5 px-5 font-mono text-[11px] font-bold uppercase tracking-wide whitespace-nowrap"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {label}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="brand-gradient border-b border-white/10 backdrop-blur">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <Link href="/" className="flex items-center gap-2.5">
              <BoltIcon className="bolt-glow h-6 w-5 shrink-0" />
              <span className="font-display text-2xl font-extrabold italic">
                <span className="text-gold">Movi</span>
                <span className="text-white">Max</span>
              </span>
            </Link>

            <nav className="hidden gap-7 sm:flex">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-[#D9CFEE] transition hover:text-gold"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              {staffHref && (
                <Link
                  href={staffHref}
                  className="hidden items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-xs font-bold text-gold-ink transition hover:brightness-105 sm:flex"
                >
                  {staffLabel}
                  {!!pendingCount && (
                    <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-gold-ink px-1 font-mono text-[10px] font-bold text-gold tabular-nums">
                      {pendingCount}
                    </span>
                  )}
                </Link>
              )}
              <Link
                href={firebaseUser ? "/cuenta" : "/cuenta/iniciar-sesion"}
                aria-label="Mi cuenta"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10"
              >
                <UserIcon className="h-4 w-4" />
              </Link>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Abrir menú"
                aria-expanded={menuOpen}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10 sm:hidden"
              >
                {menuOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
              </button>
              <button
                onClick={open}
                aria-label="Abrir carrito"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10"
              >
                <CartIcon className="h-4 w-4" />
                {count > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 font-mono text-[11px] font-bold text-gold-ink tabular-nums">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>

          {menuOpen && (
            <nav className="flex flex-col gap-1 border-t border-white/10 py-3 sm:hidden">
              {staffHref && (
                <Link
                  href={staffHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-1.5 rounded-lg px-1 py-2.5 text-sm font-bold text-gold"
                >
                  {staffLabel}
                  {!!pendingCount && (
                    <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-gold px-1 font-mono text-[10px] font-bold text-gold-ink tabular-nums">
                      {pendingCount}
                    </span>
                  )}
                </Link>
              )}
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-1 py-2.5 text-sm font-medium text-white hover:bg-white/10 hover:text-gold"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
