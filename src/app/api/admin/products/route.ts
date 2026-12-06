import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireRole } from "@/lib/auth-server";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Accepts an integer number or a plain-digits string; rejects booleans,
// arrays, "" and anything Number() would coerce loosely.
function parseInteger(value: unknown): number | null {
  if (typeof value === "number") return Number.isSafeInteger(value) ? value : null;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    const n = Number(value);
    return Number.isSafeInteger(n) ? n : null;
  }
  return null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function POST(req: NextRequest) {
  // A vendedor can create products too, but only ever manages their own —
  // see the forced ownerId below and checkOwnership in [id]/route.ts.
  const auth = await requireRole(req, ["admin", "vendedor"]);
  if (auth instanceof NextResponse) return auth;

  let adminDb;
  try {
    adminDb = getAdminDb();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  const { name, slug, categoryId, priceCents, stock, spec, description, imageUrl } = body;

  if (!isNonEmptyString(name)) {
    return NextResponse.json({ error: "El nombre es obligatorio." }, { status: 400 });
  }
  // The slug is used as the document id, so it must be URL/ID safe
  // (no "/", no spaces, no leading/trailing dashes).
  if (typeof slug !== "string" || !SLUG_REGEX.test(slug)) {
    return NextResponse.json(
      { error: "El slug es obligatorio y solo puede contener minúsculas, números y guiones." },
      { status: 400 }
    );
  }
  if (!isNonEmptyString(categoryId) || categoryId.includes("/")) {
    return NextResponse.json({ error: "La categoría es obligatoria." }, { status: 400 });
  }

  const price = parseInteger(priceCents);
  if (price === null || price <= 0) {
    return NextResponse.json(
      { error: "El precio debe ser un entero positivo en centavos." },
      { status: 400 }
    );
  }
  const stockNumber = parseInteger(stock);
  if (stockNumber === null || stockNumber < 0) {
    return NextResponse.json({ error: "El stock debe ser un entero mayor o igual a 0." }, { status: 400 });
  }
  if ((spec != null && typeof spec !== "string") || (description != null && typeof description !== "string")) {
    return NextResponse.json({ error: "spec y description deben ser texto." }, { status: 400 });
  }
  if (imageUrl != null && typeof imageUrl !== "string") {
    return NextResponse.json({ error: "imageUrl debe ser texto." }, { status: 400 });
  }

  try {
    const category = await adminDb.collection("categories").doc(categoryId).get();
    if (!category.exists) {
      return NextResponse.json({ error: "La categoría no existe." }, { status: 400 });
    }

    // create() fails if the document already exists, unlike set(), which
    // would silently overwrite an existing product with the same slug.
    await adminDb
      .collection("products")
      .doc(slug)
      .create({
        name: name.trim(),
        slug,
        categoryId,
        priceCents: price,
        stock: stockNumber,
        spec: spec?.trim() || "",
        description: description?.trim() || "",
        imageUrl: imageUrl?.trim() || "",
        isActive: true,
        // Forced server-side, never taken from the request body — a
        // vendedor could otherwise claim someone else's product by setting
        // any ownerId it wants. Admin-created products stay unowned
        // (general catalog).
        ...(auth.role === "vendedor" ? { ownerId: auth.uid } : {}),
      });
  } catch (err) {
    // gRPC ALREADY_EXISTS
    if ((err as { code?: number }).code === 6) {
      return NextResponse.json({ error: "Ya existe un producto con ese slug." }, { status: 409 });
    }
    return NextResponse.json({ error: "No se pudo guardar el producto." }, { status: 500 });
  }

  return NextResponse.json({ id: slug }, { status: 201 });
}

export async function GET(req: NextRequest) {
  // The catalog is shared — every vendedor sees the SAME full list (same as
  // admin), including the general catalog and every other vendedor's
  // products. What stays exclusive to each vendedor is editing/deleting
  // (enforced in [id]/route.ts's checkOwnership, not here) — this is a
  // browse-everything view, not a per-vendedor silo.
  const auth = await requireRole(req, ["admin", "vendedor"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection("products").get();
    // doc.data() alone omits the Firestore document id — the admin UI needs
    // it (as React key, and as the id in PUT/DELETE /api/admin/products/[id])
    // and no product field stores it, so it must come from doc.id here.
    const products = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as (Record<string, unknown> & {
      id: string;
      ownerId?: string;
    })[];

    // Resolve each distinct ownerId to a display name once, instead of per
    // product, so the UI can show "de quién" is each listing instead of a
    // raw uid.
    const ownerIds = Array.from(new Set(products.map((p) => p.ownerId).filter((id): id is string => !!id)));
    const ownerNames: Record<string, string> = {};
    if (ownerIds.length > 0) {
      const ownerDocs = await Promise.all(ownerIds.map((id) => adminDb.collection("users").doc(id).get()));
      ownerDocs.forEach((doc, i) => {
        ownerNames[ownerIds[i]] = (doc.data()?.name as string) || "Vendedor";
      });
    }

    const enriched = products.map((p) => ({
      ...p,
      ownerName: p.ownerId ? ownerNames[p.ownerId] ?? "Vendedor" : null,
    }));

    return NextResponse.json(enriched);
  } catch {
    return NextResponse.json({ error: "No se pudo obtener la lista de productos." }, { status: 500 });
  }
}
