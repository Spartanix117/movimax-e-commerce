import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let adminDb;
  try {
    adminDb = getAdminDb();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  try {
    // Equality filter only (no orderBy) — same reason as /api/admin/orders:
    // adding orderBy on a different field would need a composite Firestore
    // index. Sorted by createdAt in memory instead.
    const snapshot = await adminDb.collection("orders").where("userId", "==", user.uid).get();
    const orders = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          status: data.status,
          totalCents: data.totalCents,
          items: data.items,
          fulfillmentStatus: data.fulfillmentStatus ?? null,
          trackingCarrier: data.trackingCarrier || null,
          trackingNumber: data.trackingNumber || null,
          createdAtMs: (data.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: "No se pudo obtener tu historial de pedidos." }, { status: 500 });
  }
}
