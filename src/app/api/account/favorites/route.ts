import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";
import type { Category, Product, ProductWithCategory } from "@/lib/types";

// Returns the signed-in user's favorited products, fully enriched with
// their category (same shape ProductCard already expects everywhere
// else), so /cuenta can render them with the exact same component as the
// public catalog.
export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const adminDb = getAdminDb();
    const favSnap = await adminDb.collection("users").doc(user.uid).collection("favorites").get();
    const ids = favSnap.docs.map((d) => d.id);
    if (ids.length === 0) return NextResponse.json([]);

    const [productDocs, categoriesSnap] = await Promise.all([
      Promise.all(ids.map((id) => adminDb.collection("products").doc(id).get())),
      adminDb.collection("categories").get(),
    ]);

    const categoriesById = Object.fromEntries(
      categoriesSnap.docs.map((d) => [d.id, { id: d.id, ...(d.data() as Omit<Category, "id">) }])
    );

    const products: ProductWithCategory[] = productDocs
      .filter((d) => d.exists)
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Product, "id">) }))
      .filter((p) => categoriesById[p.categoryId])
      .map((p) => ({ ...p, category: categoriesById[p.categoryId] }));

    return NextResponse.json(products);
  } catch {
    return NextResponse.json({ error: "No se pudieron cargar tus favoritos." }, { status: 500 });
  }
}
