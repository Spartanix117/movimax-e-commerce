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
  try {
    const doc = await getAdminDb().collection("users").doc(user.uid).get();
    name = (doc.data()?.name as string) || "";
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

  return NextResponse.json({ uid: user.uid, email: user.email ?? "", role: user.role, name, pendingCount });
}
