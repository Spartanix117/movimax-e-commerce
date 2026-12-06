import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireRole } from "@/lib/auth-server";
import type { Order } from "@/lib/types";

const MEXICO_OFFSET_MS = -6 * 60 * 60 * 1000;

// Same Mexico-City calendar math as /api/admin/dashboard, just the one
// boundary this needs — "esta semana" starting Monday, not the server's UTC
// clock.
function startOfWeekMs(): number {
  const shifted = new Date(Date.now() + MEXICO_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = shifted.getUTCMonth();
  const d = shifted.getUTCDate();
  const weekday = shifted.getUTCDay(); // 0=Sun..6=Sat
  const daysSinceMonday = (weekday + 6) % 7;
  return Date.UTC(y, m, d - daysSinceMonday) - MEXICO_OFFSET_MS;
}

// Vendedor-only — the couple of live numbers /cuenta shows so it feels like
// an actual storefront summary instead of two bare links. Admin instead
// reuses /api/admin/dashboard, which already has business-wide figures.
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ["vendedor"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const adminDb = getAdminDb();
    const [productsSnap, ordersSnap] = await Promise.all([
      adminDb.collection("products").where("ownerId", "==", auth.uid).get(),
      adminDb.collection("orders").where("status", "==", "paid").get(),
    ]);

    const activeProductCount = productsSnap.docs.filter((d) => d.data().isActive !== false).length;

    const weekStartMs = startOfWeekMs();
    let weekSalesCents = 0;
    for (const doc of ordersSnap.docs) {
      const data = doc.data() as Order & { createdAt?: { toMillis(): number } };
      const createdAtMs = data.createdAt?.toMillis();
      if (createdAtMs == null || createdAtMs < weekStartMs) continue;
      for (const item of data.items || []) {
        if (item.ownerId === auth.uid) {
          weekSalesCents += item.priceCents * item.quantity;
        }
      }
    }

    return NextResponse.json({ activeProductCount, weekSalesCents });
  } catch {
    return NextResponse.json({ error: "No se pudo calcular tus estadísticas." }, { status: 500 });
  }
}
