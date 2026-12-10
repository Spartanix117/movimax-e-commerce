// Corre esto con: npm run add:luxdrywax
//
// Da de alta la categoría "Lavado en seco" y los 2 productos LuxDryWax
// (lavado y encerado sin agua), y sube sus fotos a Vercel Blob. Usa set()
// con merge (no create) para que sea seguro volver a correrlo si cambia el
// precio o el stock.
import { readFileSync } from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { getAdminDb } from "../src/lib/firebase-admin";

const adminDb = getAdminDb();
const ASSETS_DIR = path.join(__dirname, "assets", "luxdrywax");

const category = { slug: "lavado-en-seco", name: "Lavado en seco" };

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
    contentType: "image/jpeg",
  },
  {
    slug: "luxdrywax-lujo-exterior",
    name: "LuxDryWax El Lujo Que Te Mereces",
    description:
      "Lavado y encerado en seco para exterior, sin necesidad de agua. Protege y conserva la pintura, fórmula biodegradable.",
    spec: "Uso exterior · 1L",
    priceCents: 54900,
    stock: 5,
    categoryId: category.slug,
    imageFile: "lujo-exterior.jpg",
    contentType: "image/jpeg",
  },
];

async function main() {
  await adminDb.collection("categories").doc(category.slug).set(category, { merge: true });
  console.log(`Categoría lista: ${category.name}`);

  for (const { imageFile, contentType, ...product } of products) {
    const buffer = readFileSync(path.join(ASSETS_DIR, imageFile));
    const blob = await put(`productos/${product.slug}.jpg`, buffer, {
      access: "public",
      contentType,
      allowOverwrite: true,
    });

    await adminDb
      .collection("products")
      .doc(product.slug)
      .set({ ...product, imageUrl: blob.url, isActive: true }, { merge: true });

    console.log(`Producto listo: ${product.name} ($${(product.priceCents / 100).toFixed(2)}, stock ${product.stock})`);
  }

  console.log("Listo.");
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
