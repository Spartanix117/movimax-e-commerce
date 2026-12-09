// Corre esto con: npm run list:sin-fotos
//
// Lista los productos del catálogo que todavía no tienen imageUrl (o lo
// tienen vacío) — útil para saber exactamente qué fotos faltan subir
// después de una carga masiva parcial (ver upload-images-honey-whale.ts).
import { getAdminDb } from "../src/lib/firebase-admin";
import type { Product } from "../src/lib/types";

async function main() {
  const adminDb = getAdminDb();
  const snap = await adminDb.collection("products").get();

  const missing: { slug: string; name: string }[] = [];
  snap.forEach((doc) => {
    const data = doc.data() as Product;
    if (!data.imageUrl) {
      missing.push({ slug: data.slug || doc.id, name: data.name });
    }
  });

  console.log(`Total de productos: ${snap.size}`);
  console.log(`Sin foto: ${missing.length}\n`);
  missing
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .forEach((p) => console.log(`${p.slug}  —  ${p.name}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
