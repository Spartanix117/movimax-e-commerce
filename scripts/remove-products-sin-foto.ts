// Corre esto con: npm run remove:sin-fotos
//
// Borra del catálogo los productos que npm run list:sin-fotos reportó sin
// imageUrl y que se confirmó que NO aparecen en el catálogo de Honey Whale
// (ver upload-images-honey-whale.ts) — decisión del dueño de la tienda de
// quitarlos en vez de dejarlos sin foto indefinidamente. Los pedidos ya
// hechos no se ven afectados: cada uno guarda su propia copia de
// nombre/precio por artículo, no una referencia viva al producto.
import { getAdminDb } from "../src/lib/firebase-admin";

const SLUGS_A_BORRAR = [
  "bicicleta-f6s",
  "bicicleta-k6",
  "bicicleta-s3",
  "bicicleta-s4",
  "moto-bicicleta-st03",
  "moto-f160",
  "moto-kc-cool",
  "moto-u3s",
  "moto-u4s",
  "moto-u8s",
  "moto-v11",
  "moto-v15",
  "moto-v16",
  "patin-e9maxs",
  "patin-e9t",
  "patin-f3",
  "patin-f4",
  "patin-f8",
  "patin-g2",
  "patin-h2d-ultra",
  "patin-m5elite",
  "patin-t4b",
  "patin-t8b",
  "vehiculo-infantil-bdq-018",
  "vehiculo-infantil-bdq-0818",
  "vehiculo-infantil-bdq-1200",
  "vehiculo-infantil-bdq-6988",
  "vehiculo-infantil-bdq-8",
  "vehiculo-infantil-bdq-8110",
  "vehiculo-infantil-bdq-9",
  "vehiculo-infantil-bdq-k1",
  "vehiculo-infantil-bdq-s08",
  "vehiculo-infantil-mz007a",
];

async function main() {
  const adminDb = getAdminDb();

  let borrados = 0;
  let noExistian = 0;

  for (const slug of SLUGS_A_BORRAR) {
    const ref = adminDb.collection("products").doc(slug);
    const snap = await ref.get();
    if (!snap.exists) {
      console.warn(`  ⚠ No existe un producto con slug "${slug}" — nada que borrar.`);
      noExistian++;
      continue;
    }
    await ref.delete();
    borrados++;
  }

  console.log(`\nProductos borrados: ${borrados}, slugs no encontrados: ${noExistian}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
