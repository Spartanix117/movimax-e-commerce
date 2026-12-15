import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { getStripe, describeStripeError } from "@/lib/stripe";
import { resolveLineItems, type CheckoutRequestItem } from "@/lib/checkout";
import { getRequestOrigin } from "@/lib/http";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { getNextOrderFolio } from "@/lib/orders";

export async function POST(req: NextRequest) {
  let stripe;
  let adminDb;
  try {
    stripe = getStripe();
    adminDb = getAdminDb();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  let body: { items?: CheckoutRequestItem[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }
  const requested = body.items ?? [];

  if (requested.length === 0) {
    return NextResponse.json({ error: "El carrito está vacío." }, { status: 400 });
  }

  const lineItems = await resolveLineItems(adminDb, requested);

  if (lineItems.length === 0) {
    return NextResponse.json(
      { error: "Ninguno de los productos del carrito sigue disponible." },
      { status: 400 }
    );
  }

  const totalCents = lineItems.reduce((sum, i) => sum + i.product.priceCents * i.quantity, 0);
  const origin = getRequestOrigin(req);

  // Guest checkout stays supported — a customer who isn't signed in just
  // gets an order with no userId, reachable only by its id (see
  // /api/orders/[id]/track). Signed-in customers get it linked to their
  // account so it shows up in their order history (/api/account/orders).
  const authedUser = await getAuthenticatedUser(req);

  // The folio doubles as the order's document id — a short, sequential,
  // human-readable number (MVX-000123) instead of Firestore's long random
  // auto-id, since this is what ends up on the success page, the tracking
  // page, the confirmation email and the admin panel.
  const folio = await getNextOrderFolio();
  const orderRef = adminDb.collection("orders").doc(folio);

  // Recorded as "pending" now — the webhook is what actually confirms
  // payment, especially for an OXXO ticket that can be paid days later.
  await orderRef.set({
    status: "pending",
    provider: "stripe",
    totalCents,
    items: lineItems.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      priceCents: product.priceCents,
      quantity,
      // Snapshot now — Product.ownerId can change hands or the listing can
      // be deleted later, but who sold THIS item at THIS price must stay
      // fixed for the vendedor's own sales history.
      ...(product.ownerId ? { ownerId: product.ownerId } : {}),
    })),
    createdAt: FieldValue.serverTimestamp(),
    ...(authedUser ? { userId: authedUser.uid } : {}),
  });

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "oxxo"],
      payment_method_options: {
        oxxo: { expires_after_days: 3 },
      },
      line_items: lineItems.map(({ product, quantity }) => ({
        quantity,
        price_data: {
          currency: "mxn",
          unit_amount: product.priceCents,
          product_data: { name: product.name },
        },
      })),
      // Mercado Pago's back_urls carry external_reference automatically —
      // this mirrors that so /pedido/exito works for either provider
      // without branching on which one sent the customer there.
      client_reference_id: orderRef.id,
      success_url: `${origin}/pedido/exito?external_reference=${orderRef.id}`,
      cancel_url: `${origin}/pedido/cancelado`,
    });

    if (!session.url) {
      throw new Error("Stripe no devolvió una URL de pago.");
    }

    await orderRef.update({
      stripeCheckoutSessionId: session.id,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    // Nothing to charge for if Stripe rejected the request (invalid
    // credentials, malformed items, etc.) — don't leave an orphaned
    // "pending" order behind.
    await orderRef.delete().catch(() => {});
    return NextResponse.json(
      { error: `Stripe rechazó la solicitud: ${describeStripeError(err)}` },
      { status: 502 }
    );
  }
}
