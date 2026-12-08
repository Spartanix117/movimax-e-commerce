import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { formatPrice } from "@/lib/format";
import { getAdminDb } from "@/lib/firebase-admin";
import { getStripe } from "@/lib/stripe";
import { markOrderPaid } from "@/lib/orders";
import { CheckIcon, ClockIcon, StoreIcon } from "@/components/icons";
import { ClearCartOnSuccess } from "@/components/cart/ClearCartOnSuccess";

type Order = { totalCents: number; status: string; stripeCheckoutSessionId?: string };

export default async function PedidoExitoPage({
  searchParams,
}: {
  searchParams: Promise<{ external_reference?: string }>;
}) {
  const { external_reference } = await searchParams;

  // Best-effort: this is a "thank you" page, so a lookup failure (missing
  // credentials, doc not found) should never stop it from confirming the
  // payment the customer just completed — just skip showing the total.
  let order: Order | null = null;
  try {
    const orderSnap = external_reference
      ? await getAdminDb().collection("orders").doc(external_reference).get()
      : null;
    order = orderSnap?.exists ? (orderSnap.data() as Order) : null;
  } catch {
    order = null;
  }

  // A "pending" order isn't necessarily an unpaid OXXO voucher — a card
  // payment lands here "pending" too for the few seconds before the
  // webhook catches up. Ask Stripe which payment method the customer
  // actually used instead of assuming OXXO, so a card customer doesn't see
  // a false "go pay at OXXO" message.
  let isPendingOxxo = false;
  let isPendingCard = false;
  if (order?.status === "pending" && order.stripeCheckoutSessionId && external_reference) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(order.stripeCheckoutSessionId, {
        expand: ["payment_intent.payment_method"],
      });
      const paymentIntent =
        typeof session.payment_intent === "object" ? session.payment_intent : null;
      const paymentMethod =
        paymentIntent && typeof paymentIntent.payment_method === "object"
          ? paymentIntent.payment_method
          : null;
      const isOxxo = paymentMethod?.type === "oxxo";

      if (session.payment_status === "paid") {
        // Stripe already captured the payment but the order is still
        // "pending" — the webhook either hasn't arrived yet or failed
        // outright (wrong signing secret, deploy hiccup, etc.). Confirm it
        // directly from this page too, so the money never sits
        // unreconciled in Firestore just because the webhook missed it.
        // markOrderPaid is idempotent, so this is safe even if the webhook
        // also lands a moment later.
        await markOrderPaid(external_reference, isOxxo ? "oxxo" : "card", {
          stripeCheckoutSessionId: session.id,
        });
        order = { ...order, status: "paid" };
      } else {
        isPendingOxxo = isOxxo;
        isPendingCard = !isOxxo;
      }
    } catch {
      // Stripe unreachable — fall through to the generic "confirming"
      // message below instead of guessing OXXO.
      isPendingCard = true;
    }
  }

  return (
    <>
      <ClearCartOnSuccess />
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-5 py-16 text-center sm:px-8">
        <span
          className={`flex h-16 w-16 items-center justify-center rounded-full ${
            isPendingOxxo || isPendingCard ? "bg-purple-soft text-accent" : "bg-success-soft text-success"
          }`}
        >
          {isPendingOxxo ? (
            <StoreIcon className="h-7 w-7" />
          ) : isPendingCard ? (
            <ClockIcon className="h-7 w-7" />
          ) : (
            <CheckIcon className="h-7 w-7" />
          )}
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold">
          {isPendingOxxo
            ? "Ficha OXXO generada"
            : isPendingCard
              ? "Confirmando tu pago…"
              : "¡Pago confirmado!"}
        </h1>
        <p className="mt-3 max-w-[46ch] text-ink-muted">
          {isPendingOxxo
            ? "Te enviamos por correo el comprobante para pagar en cualquier tienda OXXO. Tu pedido se confirma en cuanto se registre el pago."
            : isPendingCard
              ? "Tu pago se está procesando — la confirmación debería llegar en unos segundos. Si después de un minuto sigue igual, contáctanos por WhatsApp."
              : "Gracias por tu compra. Te enviamos la confirmación por correo y preparamos tu pedido para enviarlo."}
        </p>

        {order && (
          <p className="mt-6 font-mono text-2xl font-bold text-accent tabular-nums">
            {formatPrice(order.totalCents)}
          </p>
        )}

        {external_reference && (
          <p className="mt-3 text-sm text-ink-muted">
            Número de pedido:{" "}
            <span className="font-mono font-semibold text-ink">{external_reference}</span>
            <br />
            Guárdalo para rastrear tu pedido más adelante.
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {external_reference && (
            <Link
              href={`/rastreo?id=${encodeURIComponent(external_reference)}`}
              className="rounded-xl border border-line px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-ink-muted"
            >
              Rastrear mi pedido
            </Link>
          )}
          <Link
            href="/catalogo"
            className="rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Seguir comprando
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
