import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireRole } from "@/lib/auth-server";
import type { Order } from "@/lib/types";

type OrderDoc = Order & { createdAt?: { toMillis(): number } };

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ["admin", "vendedor"]);
  if (auth instanceof NextResponse) return auth;

  try {
    // Pending/failed orders have no createdAt-independent reason to sort
    // differently — ordering by document creation (Firestore's natural
    // insertion order via orderBy on the id) would need an index, so we
    // just fetch and sort by createdAt in memory; this collection won't be
    // large enough for that to matter.
    const snapshot = await getAdminDb().collection("orders").get();
    const allOrders = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as OrderDoc);
    const sorted = allOrders.sort(
      (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
    );

    if (auth.role === "admin") {
      return NextResponse.json(sorted);
    }

    // vendedor — Movimax ships everything centrally (no per-vendedor
    // shipping), so a vendedor only gets a read-only look at which of
    // THEIR OWN products were sold. Orders with none of their items are
    // dropped entirely, and the ones kept are trimmed down to just their
    // own items plus their own subtotal — never another vendedor's items,
    // the customer's email, or their shipping address.
    const sellerOrders = sorted.flatMap((order) => {
      const items = (order.items || []).filter((item) => item.ownerId === auth.uid);
      if (items.length === 0) return [];
      const sellerSubtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
      return [
        {
          id: order.id,
          status: order.status,
          fulfillmentStatus: order.fulfillmentStatus,
          trackingCarrier: order.trackingCarrier,
          trackingNumber: order.trackingNumber,
          items,
          sellerSubtotalCents,
        },
      ];
    });

    return NextResponse.json(sellerOrders);
  } catch {
    return NextResponse.json({ error: "No se pudo obtener la lista de pedidos." }, { status: 500 });
  }
}
