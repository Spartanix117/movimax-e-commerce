import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireRole, type AuthenticatedUser } from "@/lib/auth-server";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

// Admin can touch any product; a vendedor only their own (ownerId set at
// creation time — see POST /api/admin/products). Returns null to mean "go
// ahead", or a 403/404 response to return as-is. A missing doc returns
// null here on purpose — the caller's own update()/delete() already
// handles "doesn't exist" the way each one needs to.
async function checkOwnership(id: string, auth: AuthenticatedUser): Promise<NextResponse | null> {
  if (auth.role !== "vendedor") return null;
  const doc = await getAdminDb().collection("products").doc(id).get();
  if (doc.exists && doc.data()?.ownerId !== auth.uid) {
    return NextResponse.json({ error: "No tienes permiso para modificar este producto." }, { status: 403 });
  }
  return null;
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, ["admin", "vendedor"]);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const ownershipError = await checkOwnership(id, auth);
  if (ownershipError) return ownershipError;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  const { name, categoryId, priceCents, stock, spec, description, imageUrl } = body;

  if (!isNonEmptyString(name)) {
    return NextResponse.json({ error: "El nombre es obligatorio." }, { status: 400 });
  }
  if (!isNonEmptyString(categoryId) || categoryId.includes("/")) {
    return NextResponse.json({ error: "La categoría es obligatoria." }, { status: 400 });
  }

  const price = Number(priceCents);
  if (priceCents === "" || priceCents == null || !Number.isInteger(price) || price <= 0) {
    return NextResponse.json({ error: "El precio debe ser un entero positivo en centavos." }, { status: 400 });
  }
  const stockNumber = Number(stock);
  if (stock === "" || stock == null || !Number.isInteger(stockNumber) || stockNumber < 0) {
    return NextResponse.json({ error: "El stock debe ser un entero mayor o igual a 0." }, { status: 400 });
  }
  if (imageUrl != null && typeof imageUrl !== "string") {
    return NextResponse.json({ error: "imageUrl debe ser texto." }, { status: 400 });
  }

  try {
    const adminDb = getAdminDb();
    const category = await adminDb.collection("categories").doc(categoryId).get();
    if (!category.exists) {
      return NextResponse.json({ error: "La categoría no existe." }, { status: 400 });
    }

    // update() falla si el documento no existe — evita crear uno nuevo por accidente
    // si el id ya no existiera.
    await adminDb.collection("products").doc(id).update({
      name: name.trim(),
      categoryId,
      priceCents: price,
      stock: stockNumber,
      spec: typeof spec === "string" ? spec.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      imageUrl: typeof imageUrl === "string" ? imageUrl.trim() : "",
    });
  } catch (err) {
    if ((err as { code?: number }).code === 5) {
      // gRPC NOT_FOUND
      return NextResponse.json({ error: "El producto no existe." }, { status: 404 });
    }
    return NextResponse.json({ error: "No se pudo actualizar el producto." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, ["admin", "vendedor"]);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const ownershipError = await checkOwnership(id, auth);
  if (ownershipError) return ownershipError;

  try {
    await getAdminDb().collection("products").doc(id).delete();
  } catch {
    return NextResponse.json({ error: "No se pudo borrar el producto." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}