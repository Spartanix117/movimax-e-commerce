import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

const REQUIRED_FIELDS = ["label", "fullName", "phone", "street", "city", "state", "zip"] as const;

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const snap = await getAdminDb().collection("users").doc(user.uid).collection("addresses").get();
    return NextResponse.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  } catch {
    return NextResponse.json({ error: "No se pudieron cargar tus direcciones." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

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

    if (data.isDefault) {
      // Firestore has no cross-document uniqueness constraint, so "only one
      // default" is enforced here: unset every other address's flag in the
      // same batch that creates the new one.
      const existingDefaults = await addressesRef.where("isDefault", "==", true).get();
      const batch = adminDb.batch();
      existingDefaults.docs.forEach((doc) => batch.update(doc.ref, { isDefault: false }));
      const newRef = addressesRef.doc();
      batch.set(newRef, data);
      await batch.commit();
      return NextResponse.json({ id: newRef.id }, { status: 201 });
    }

    const newRef = await addressesRef.add(data);
    return NextResponse.json({ id: newRef.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "No se pudo guardar la dirección." }, { status: 500 });
  }
}
