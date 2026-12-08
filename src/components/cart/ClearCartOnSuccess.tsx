"use client";

import { useEffect } from "react";
import { useCart } from "./CartContext";

// This only renders on /pedido/exito, reached exclusively via Stripe's
// success_url right after a customer finishes checkout — so whatever is
// still in the cart was just bought and shouldn't keep showing up as "still
// in your cart" on the next visit to the catalog.
export function ClearCartOnSuccess() {
  const { clear, hydrated } = useCart();

  useEffect(() => {
    // CartProvider restores the cart from localStorage in its own effect,
    // which (children mount before parents) runs AFTER this one — clearing
    // before that finishes would just get overwritten by the restore. Wait
    // for `hydrated` to flip true, which happens exactly once, right after
    // that restore lands.
    if (!hydrated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  return null;
}
