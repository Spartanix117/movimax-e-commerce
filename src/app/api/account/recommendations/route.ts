import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";
import type { Category, Order, Product, ProductWithCategory } from "@/lib/types";

// "Recomendados para ti" on /cuenta — favors whichever category the
// customer has actually bought from most, falling back to any other
// active product so the row is never empty even with no order history.
// Never recommends something they already have, or something sold out.
export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const adminDb = getAdminDb();
    const [ordersSnap, productsSnap, categoriesSnap] = await Promise.all([
      adminDb.collection("orders").where("userId", "==", user.uid).get(),
      adminDb.collection("products").where("isActive", "==", true).get(),
      adminDb.collection("categories").get(),
    ]);

    const purchasedProductIds = new Set<string>();
    ordersSnap.docs.forEach((doc) => {
      const data = doc.data() as Order;
      if (data.status !== "paid") return;
      (data.items || []).forEach((item) => purchasedProductIds.add(item.productId));
    });

    const products = productsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product);
    const categoriesById = Object.fromEntries(
      categoriesSnap.docs.map((d) => [d.id, { id: d.id, ...(d.data() as Omit<Category, "id">) }])
    );

    const categoryByProductId = new Map(products.map((p) => [p.id, p.categoryId]));
    const categoryCounts = new Map<string, number>();
    purchasedProductIds.forEach((pid) => {
      const categoryId = categoryByProductId.get(pid);
      if (categoryId) categoryCounts.set(categoryId, (categoryCounts.get(categoryId) ?? 0) + 1);
    });
    const topCategoryId = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

    const available = products.filter((p) => !purchasedProductIds.has(p.id) && p.stock > 0);
    const fromTopCategory = topCategoryId ? available.filter((p) => p.categoryId === topCategoryId) : [];
    const rest = available.filter((p) => !fromTopCategory.includes(p));

    const recommendations: ProductWithCategory[] = [...fromTopCategory, ...rest]
      .filter((p) => categoriesById[p.categoryId])
      .slice(0, 4)
      .map((p) => ({ ...p, category: categoriesById[p.categoryId] }));

    return NextResponse.json(recommendations);
  } catch {
    return NextResponse.json({ error: "No se pudieron calcular recomendaciones." }, { status: 500 });
  }
}
