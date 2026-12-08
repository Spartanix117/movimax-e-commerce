"use client";

import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useCart } from "@/components/cart/CartContext";
import { CloseIcon, WhatsAppIcon } from "@/components/icons";
import { STORE_WHATSAPP } from "@/lib/constants";

export default function PedidoCanceladoPage() {
  const { items, open } = useCart();

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-5 py-16 text-center sm:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-error-soft text-error">
          <CloseIcon className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold">Pago cancelado</h1>
        <p className="mt-3 max-w-[42ch] text-ink-muted">
          No se realizó ningún cargo.{" "}
          {items.length > 0
            ? "Tu carrito sigue guardado si quieres intentarlo de nuevo."
            : "Puedes volver cuando quieras para intentarlo de nuevo."}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {items.length > 0 && (
            <button
              onClick={open}
              className="rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Ver mi carrito
            </button>
          )}
          <Link
            href="/catalogo"
            className={`rounded-xl px-6 py-3.5 text-sm font-semibold transition ${
              items.length > 0
                ? "border border-line text-ink hover:border-ink-muted"
                : "bg-brand text-white hover:brightness-110"
            }`}
          >
            Volver al catálogo
          </Link>
        </div>

        <a
          href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(
            "Hola, tuve un problema al pagar en Movimax y quisiera ayuda."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex items-center justify-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
        >
          <WhatsAppIcon className="h-3.5 w-3.5" />
          ¿Tuviste un problema al pagar? Escríbenos por WhatsApp
        </a>
      </main>
      <Footer />
    </>
  );
}
