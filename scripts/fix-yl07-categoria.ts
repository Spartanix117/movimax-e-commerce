// Corre esto con: npm run fix:yl07
//
// Migración de una sola vez: el YL-07 se importó bajo "moto-bicicleta-yl-07"
// / categoría "moto-bici" a partir de la lista de precios, pero el catálogo
// real de Honey Whale lo muestra dentro de Scooters (es un scooter de
// movilidad con asiento, hasta 6 km/h — nada que ver con una moto
// bicicleta). Mueve el documento al slug/categoría correctos sin perder
// precio ni stock. Seguro de volver a correr: si ya no existe el doc viejo,
// no hace nada.
import { getAdminDb } from "../src/lib/firebase-admin";

const OLD_SLUG = "moto-bicicleta-yl-07";
const NEW_SLUG = "patin-yl-07";

async function main() {
  const adminDb = getAdminDb();
  const oldRef = adminDb.collection("products").doc(OLD_SLUG);
  const oldSnap = await oldRef.get();

  if (!oldSnap.exists) {
    console.log(`"${OLD_SLUG}" no existe — no hay nada que migrar.`);
    return;
  }

  const newRef = adminDb.collection("products").doc(NEW_SLUG);
  if ((await newRef.get()).exists) {
    throw new Error(`"${NEW_SLUG}" ya existe — revisa a mano antes de migrar.`);
  }

  const old = oldSnap.data()!;
  await newRef.create({
    ...old,
    name: "Patín YL-07",
    slug: NEW_SLUG,
    categoryId: "patines-electricos",
    spec: "Motor 250-300W, hasta 6 km/h, autonomía 28 km, batería 24V/20Ah",
    description:
      "Este equipo está diseñado pensando en quienes necesitan un apoyo extra, ofreciendo facilidad de uso y una velocidad segura para ayudar en la movilidad diaria.\n\nSoporte: 130 KG · Llantas: 8 Pulg · Material: Acero",
  });
  await oldRef.delete();

  console.log(`Migrado: "${OLD_SLUG}" → "${NEW_SLUG}" (categoría patines-electricos).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
