import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

const REQUIRED_FIELDS = ["label", "fullName", "phone", "street", "city", "state", "zip"] as const;

// Scoped by users/{uid}/addresses/{id} — the uid comes from the verified
// token, never from the request, so there's no cross-user path to reach.

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  for (const field of REQUIRED_FIELDS) {
    if (!isNonEmptyString(body[field])) {
      return NextResponse.json({ error: `El campo "${field}" es obligatorio.` }, { status: 400 });
    }
  }

  const data = {
    label: (body.label as string).trim(),
    fullName: (body.fullName as string).trim(),
    phone: (body.phone as string).trim(),
    street: (body.street as string).trim(),
    city: (body.city as string).trim(),
    state: (body.state as string).trim(),
    zip: (body.zip as string).trim(),
    isDefault: body.isDefault === true,
  };

  try {
    const adminDb = getAdminDb();
    const addressesRef = adminDb.collection("users").doc(user.uid).collection("addresses");
    const ref = addressesRef.doc(id);

    if (data.isDefault) {
      const existingDefaults = await addressesRef.where("isDefault", "==", true).get();
      const batch = adminDb.batch();
      existingDefaults.docs.forEach((doc) => {
        if (doc.id !== id) batch.update(doc.ref, { isDefault: false });
      });
      batch.update(ref, data);
      await batch.commit();
    } else {
      await ref.update(data);
    }
  } catch (err) {
    if ((err as { code?: number }).code === 5) {
      return NextResponse.json({ error: "La dirección no existe." }, { status: 404 });
    }
    return NextResponse.json({ error: "No se pudo actualizar la dirección." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const { id } = await params;

  try {
    await getAdminDb().collection("users").doc(user.uid).collection("addresses").doc(id).delete();
  } catch {
    return NextResponse.json({ error: "No se pudo borrar la dirección." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
