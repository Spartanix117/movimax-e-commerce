import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireRole } from "@/lib/auth-server";
import { sendShippingEmail } from "@/lib/email";
import type { FulfillmentStatus } from "@/lib/types";

const VALID_STATUSES: FulfillmentStatus[] = ["preparando", "enviado", "entregado"];

// Admin-only — Movimax ships everything centrally, so a vendedor never
// touches shipping status/tracking, even for orders that include their own
// products (see GET /api/admin/orders for their read-only view of those).
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  const { fulfillmentStatus, trackingCarrier, trackingNumber } = body;

  if (!VALID_STATUSES.includes(fulfillmentStatus as FulfillmentStatus)) {
    return NextResponse.json(
      { error: `fulfillmentStatus debe ser uno de: ${VALID_STATUSES.join(", ")}.` },
      { status: 400 }
    );
  }
  if (
    (trackingCarrier != null && typeof trackingCarrier !== "string") ||
    (trackingNumber != null && typeof trackingNumber !== "string")
  ) {
    return NextResponse.json({ error: "trackingCarrier y trackingNumber deben ser texto." }, { status: 400 });
  }

  try {
    const adminDb = getAdminDb();
    const orderRef = adminDb.collection("orders").doc(id);
    const order = await orderRef.get();
    if (!order.exists) {
      return NextResponse.json({ error: "El pedido no existe." }, { status: 404 });
    }
    // Shipping status only makes sense once the order is actually paid —
    // an unpaid or failed order has nothing to prepare or ship.
    if (order.data()?.status !== "paid") {
      return NextResponse.json(
        { error: "Solo se puede actualizar el envío de un pedido ya pagado." },
        { status: 400 }
      );
    }

    const trimmedCarrier = typeof trackingCarrier === "string" ? trackingCarrier.trim() : "";
    const trimmedNumber = typeof trackingNumber === "string" ? trackingNumber.trim() : "";
    await orderRef.update({
      fulfillmentStatus,
      trackingCarrier: trimmedCarrier,
      trackingNumber: trimmedNumber,
    });

    // Only on the transition into "enviado" — re-saving tracking info while
    // it's already "enviado" shouldn't re-send the same email every time.
    const previousData = order.data();
    const customerEmail = previousData?.customerEmail;
    if (
      fulfillmentStatus === "enviado" &&
      previousData?.fulfillmentStatus !== "enviado" &&
      typeof customerEmail === "string" &&
      customerEmail
    ) {
      await sendShippingEmail(customerEmail, {
        id,
        trackingCarrier: trimmedCarrier,
        trackingNumber: trimmedNumber,
      });
    }
  } catch {
    return NextResponse.json({ error: "No se pudo actualizar el pedido." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
