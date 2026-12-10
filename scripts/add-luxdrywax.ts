// Corre esto con: npm run add:luxdrywax
//
// Da de alta la categoría "Lavado en seco" y los productos LuxDryWax
// (lavado y encerado sin agua), y sube sus fotos a Vercel Blob. Usa set()
// con merge (no create) para que sea seguro volver a correrlo si cambia el
// precio o el stock.
//
// "El Lujo Que Te Mereces" viene en 5 colores de botella sin aroma ni
// nombre propio por color (todos se llaman igual) — se dan de alta como
// 5 productos separados, uno por color, porque el catálogo solo admite
// una foto por producto.
import { readFileSync } from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { getAdminDb } from "../src/lib/firebase-admin";

const adminDb = getAdminDb();
const ASSETS_DIR = path.join(__dirname, "assets", "luxdrywax");

const category = { slug: "lavado-en-seco", name: "Lavado en seco" };

// Reemplazado por los 5 productos de color de "El Lujo Que Te Mereces" —
// se borra explícitamente por si ya existía de una corrida anterior.
const RETIRED_PRODUCT_SLUGS = ["luxdrywax-lujo-exterior"];

const lujoExteriorDescription =
  "Lavado y encerado en seco para exterior, sin necesidad de agua. Protege y conserva la pintura, fórmula biodegradable.";

const products = [
  {
    slug: "luxdrywax-elite-encerado",
    name: "LuxDryWax Élite en Encerado",
    description:
      "Lavado y encerado en seco de uso intensivo, sin necesidad de agua. Brillo duradero y protección avanzada, fácil aplicación.",
    spec: "Uso intensivo · 1L",
    priceCents: 54900,
    stock: 5,
    categoryId: category.slug,
    imageFile: "elite-encerado.jpg",
  },
  {
    slug: "luxdrywax-lujo-exterior-rojo",
    name: "LuxDryWax El Lujo Que Te Mereces",
    description: lujoExteriorDescription,
    spec: "Uso exterior · Rojo · 1L",
    priceCents: 54900,
    stock: 5,
    categoryId: category.slug,
    imageFile: "lujo-exterior-rojo.jpg",
  },
  {
    slug: "luxdrywax-lujo-exterior-rosa",
    name: "LuxDryWax El Lujo Que Te Mereces",
    description: lujoExteriorDescription,
    spec: "Uso exterior · Rosa · 1L",
    priceCents: 54900,
    stock: 5,
    categoryId: category.slug,
    imageFile: "lujo-exterior-rosa.jpg",
  },
  {
    slug: "luxdrywax-lujo-exterior-turquesa",
    name: "LuxDryWax El Lujo Que Te Mereces",
    description: lujoExteriorDescription,
    spec: "Uso exterior · Turquesa · 1L",
    priceCents: 54900,
    stock: 5,
    categoryId: category.slug,
    imageFile: "lujo-exterior-turquesa.jpg",
  },
  {
    slug: "luxdrywax-lujo-exterior-crema",
    name: "LuxDryWax El Lujo Que Te Mereces",
    description: lujoExteriorDescription,
    spec: "Uso exterior · Crema · 1L",
    priceCents: 54900,
    stock: 5,
    categoryId: category.slug,
    imageFile: "lujo-exterior-crema.jpg",
  },
  {
    slug: "luxdrywax-lujo-exterior-dorado",
    name: "LuxDryWax El Lujo Que Te Mereces",
    description: lujoExteriorDescription,
    spec: "Uso exterior · Dorado · 1L",
    priceCents: 54900,
    stock: 5,
    categoryId: category.slug,
    imageFile: "lujo-exterior-dorado.jpg",
  },
];

async function main() {
  const cleanupBatch = adminDb.batch();
  for (const slug of RETIRED_PRODUCT_SLUGS) {
    cleanupBatch.delete(adminDb.collection("products").doc(slug));
  }
  await cleanupBatch.commit();

  await adminDb.collection("categories").doc(category.slug).set(category, { merge: true });
  console.log(`Categoría lista: ${category.name}`);

  for (const { imageFile, ...product } of products) {
    const buffer = readFileSync(path.join(ASSETS_DIR, imageFile));
    const blob = await put(`productos/${product.slug}.jpg`, buffer, {
      access: "public",
      contentType: "image/jpeg",
      allowOverwrite: true,
    });

    await adminDb
      .collection("products")
      .doc(product.slug)
      .set({ ...product, imageUrl: blob.url, isActive: true }, { merge: true });

    console.log(`Producto listo: ${product.name} (${product.spec}, $${(product.priceCents / 100).toFixed(2)}, stock ${product.stock})`);
  }

  console.log("Listo.");
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
