import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";

// Scoped entirely by the path users/{uid}/favorites/{productId}, where uid
// comes from the verified token — there's no way to touch anyone else's
// list, so no separate ownership check is needed.

export async function PUT(req: NextRequest, { params }: { params: Promise<{ productId: string }> }) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const { productId } = await params;

  try {
    await getAdminDb()
      .collection("users")
      .doc(user.uid)
      .collection("favorites")
      .doc(productId)
      .set({ addedAt: FieldValue.serverTimestamp() });
  } catch {
    return NextResponse.json({ error: "No se pudo guardar." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ productId: string }> }) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const { productId } = await params;

  try {
    await getAdminDb().collection("users").doc(user.uid).collection("favorites").doc(productId).delete();
  } catch {
    return NextResponse.json({ error: "No se pudo quitar." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
