import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireRole } from "@/lib/auth-server";

const MEXICO_OFFSET_MS = -6 * 60 * 60 * 1000;

// Boundaries in America/Mexico_City's calendar (fixed UTC-6 — the whole
// country dropped DST in 2022), not the server's own UTC clock, so "hoy"
// matches what the store owner actually means by "today".
function mexicoBoundaries() {
  const shifted = new Date(Date.now() + MEXICO_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = shifted.getUTCMonth();
  const d = shifted.getUTCDate();
  const toUtc = (localMidnightUtcMs: number) => new Date(localMidnightUtcMs - MEXICO_OFFSET_MS);

  const startOfToday = toUtc(Date.UTC(y, m, d));
  const weekday = shifted.getUTCDay(); // 0=Sun..6=Sat
  const daysSinceMonday = (weekday + 6) % 7;
  const startOfWeek = toUtc(Date.UTC(y, m, d - daysSinceMonday));
  const startOfMonth = toUtc(Date.UTC(y, m, 1));

  return { startOfToday, startOfWeek, startOfMonth };
}

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  let adminDb;
  try {
    adminDb = getAdminDb();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  try {
    const snapshot = await adminDb.collection("orders").get();
    const { startOfToday, startOfWeek, startOfMonth } = mexicoBoundaries();

    let revenueToday = 0;
    let revenueWeek = 0;
    let revenueMonth = 0;
    let revenueAllTime = 0;
    const statusCounts = { pending: 0, paid: 0, failed: 0 };
    const fulfillmentCounts = { preparando: 0, enviado: 0, entregado: 0 };

    for (const doc of snapshot.docs) {
      const data = doc.data();
      const status = data.status as keyof typeof statusCounts | undefined;
      if (status && status in statusCounts) statusCounts[status]++;
      if (status !== "paid") continue;

      const totalCents = typeof data.totalCents === "number" ? data.totalCents : 0;
      revenueAllTime += totalCents;

      const fulfillment = data.fulfillmentStatus as keyof typeof fulfillmentCounts | undefined;
      if (fulfillment && fulfillment in fulfillmentCounts) fulfillmentCounts[fulfillment]++;

      const createdAtMs = (data.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.();
      if (createdAtMs == null) continue;
      if (createdAtMs >= startOfToday.getTime()) revenueToday += totalCents;
      if (createdAtMs >= startOfWeek.getTime()) revenueWeek += totalCents;
      if (createdAtMs >= startOfMonth.getTime()) revenueMonth += totalCents;
    }

    return NextResponse.json({
      revenueToday,
      revenueWeek,
      revenueMonth,
      revenueAllTime,
      statusCounts,
      fulfillmentCounts,
      totalOrders: snapshot.size,
    });
  } catch {
    return NextResponse.json({ error: "No se pudo calcular el resumen." }, { status: 500 });
  }
}
