import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";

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

  return NextResponse.json({ uid: user.uid, email: user.email ?? "", role: user.role, name });
}
