// Corre esto con: npm run fix:v-trimotos
//
// Migración de una sola vez: V1, V3, V4, V5 y V6 se importaron bajo
// "moto-v1".."moto-v6" / categoría "motos" a partir de la lista de precios,
// pero el catálogo real de Honey Whale los muestra como triciclos de 3
// ruedas (mismo tipo de error que YL-07, ver fix-yl07-categoria.ts). Mueve
// cada documento a su slug/categoría correctos sin perder precio ni stock.
// Seguro de volver a correr: si un doc viejo ya no existe, lo salta.
import { getAdminDb } from "../src/lib/firebase-admin";

const MOVES: { oldSlug: string; newSlug: string; model: string }[] = [
  { oldSlug: "moto-v1", newSlug: "trimoto-v1", model: "V1" },
  { oldSlug: "moto-v3", newSlug: "trimoto-v3", model: "V3" },
  { oldSlug: "moto-v4", newSlug: "trimoto-v4", model: "V4" },
  { oldSlug: "moto-v5", newSlug: "trimoto-v5", model: "V5" },
  { oldSlug: "moto-v6", newSlug: "trimoto-v6", model: "V6" },
];

async function main() {
  const adminDb = getAdminDb();
  let migrated = 0;
  let skipped = 0;

  for (const { oldSlug, newSlug, model } of MOVES) {
    const oldRef = adminDb.collection("products").doc(oldSlug);
    const oldSnap = await oldRef.get();

    if (!oldSnap.exists) {
      console.log(`"${oldSlug}" no existe — no hay nada que migrar.`);
      skipped++;
      continue;
    }

    const newRef = adminDb.collection("products").doc(newSlug);
    if ((await newRef.get()).exists) {
      throw new Error(`"${newSlug}" ya existe — revisa a mano antes de migrar.`);
    }

    const old = oldSnap.data()!;
    await newRef.create({
      ...old,
      name: `Trimoto ${model}`,
      slug: newSlug,
      categoryId: "trimotos",
    });
    await oldRef.delete();
    migrated++;
    console.log(`Migrado: "${oldSlug}" → "${newSlug}" (categoría trimotos).`);
  }

  console.log(`Listo: ${migrated} migrados, ${skipped} saltados.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
