import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";
import type { Order } from "@/lib/types";

// Staff-only, best-effort count shown as a badge in the header and as a
// quick stat on /cuenta — "how many paid orders still need preparing" for
// admin (who ships everything), or "how many of MY OWN products are in
// orders still being prepared" for vendedor (read-only, informational).
async function getPendingCount(uid: string, role: "admin" | "vendedor"): Promise<number> {
  const snapshot = await getAdminDb().collection("orders").where("status", "==", "paid").get();
  const orders = snapshot.docs.map((doc) => doc.data() as Order);

  if (role === "admin") {
    return orders.filter((o) => o.fulfillmentStatus === "preparando").length;
  }
  return orders.filter(
    (o) => o.fulfillmentStatus === "preparando" && (o.items || []).some((item) => item.ownerId === uid)
  ).length;
}

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let name = "";
  let phone = "";
  try {
    const doc = await getAdminDb().collection("users").doc(user.uid).get();
    name = (doc.data()?.name as string) || "";
    phone = (doc.data()?.phone as string) || "";
  } catch {
    // Best-effort — the role from the token claim is already authoritative,
    // a Firestore hiccup here shouldn't block the account page from loading.
  }

  let pendingCount: number | undefined;
  if (user.role === "admin" || user.role === "vendedor") {
    try {
      pendingCount = await getPendingCount(user.uid, user.role);
    } catch {
      // Best-effort — never block login over a badge count.
    }
  }

  let favoriteIds: string[] = [];
  try {
    const favSnap = await getAdminDb().collection("users").doc(user.uid).collection("favorites").get();
    favoriteIds = favSnap.docs.map((d) => d.id);
  } catch {
    // Best-effort — an empty list just means the heart icons start unfilled.
  }

  return NextResponse.json({
    uid: user.uid,
    email: user.email ?? "",
    role: user.role,
    name,
    phone,
    pendingCount,
    favoriteIds,
  });
}

// Lets a signed-in user update their own display name/phone — never
// anyone else's, since the doc path is built from the verified token's
// uid, not from anything the client sends.
export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: { name?: string; phone?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  const update: Record<string, string> = {};
  if (typeof body.name === "string") {
    const name = body.name.trim();
    if (!name) {
      return NextResponse.json({ error: "El nombre no puede estar vacío." }, { status: 400 });
    }
    update.name = name;
  }
  if (typeof body.phone === "string") {
    update.phone = body.phone.trim();
  }
  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Nada que actualizar." }, { status: 400 });
  }

  try {
    await getAdminDb().collection("users").doc(user.uid).set(update, { merge: true });
  } catch {
    return NextResponse.json({ error: "No se pudo guardar. Intenta de nuevo." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
