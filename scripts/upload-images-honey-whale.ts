// Corre esto con: npm run upload:imagenes
//
// Sube las fotos en scripts/assets/honeywhale/<slug>.png a Vercel Blob (ver
// README — Firebase Storage ya no sirve en el plan gratuito) y guarda la URL
// resultante en el campo imageUrl del producto con ese mismo slug. Usa
// allowOverwrite para poder volver a correrlo sobre un slug ya subido antes
// (misma ruta de archivo cada vez, en vez de una al azar), y update() en vez
// de set/merge — si el slug no existe truena en vez de crear un producto a
// medias.
//
// Este archivo se va reescribiendo con cada tanda de fotos nueva, igual
// que update-specs-honey-whale.ts — es seguro volver a correrlo.
import { readFileSync } from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { getAdminDb } from "../src/lib/firebase-admin";

const adminDb = getAdminDb();

const ASSETS_DIR = path.join(__dirname, "assets", "honeywhale");

// slug del producto -> nombre del archivo dentro de ASSETS_DIR
const rows: { slug: string; file: string }[] = [
  { slug: "patin-s2", file: "patin-s2.png" },
  { slug: "patin-s2max", file: "patin-s2max.png" },
  { slug: "patin-m1", file: "patin-m1.png" },
  { slug: "patin-m1-max", file: "patin-m1-max.png" },
  { slug: "patin-m1-elite", file: "patin-m1-elite.png" },
  { slug: "patin-e9pro-m2", file: "patin-e9pro-m2.png" },
  { slug: "patin-e9max-n", file: "patin-e9max-n.png" },
  { slug: "patin-s5", file: "patin-s5.png" },
  { slug: "patin-m4", file: "patin-m4.png" },
  { slug: "patin-c1pro", file: "patin-c1pro.png" },
  { slug: "patin-t1", file: "patin-t1.png" },
  { slug: "patin-h10", file: "patin-h10.png" },
  { slug: "patin-m5pro", file: "patin-m5pro.png" },
  { slug: "patin-t4a", file: "patin-t4a.png" },
  { slug: "patin-h3", file: "patin-h3.png" },
  { slug: "patin-t4d", file: "patin-t4d.png" },
  { slug: "patin-t4bn", file: "patin-t4bn.png" },
  { slug: "patin-t5", file: "patin-t5.png" },
  { slug: "patin-t8a", file: "patin-t8a.png" },
  { slug: "patin-t8max", file: "patin-t8max.png" },
  { slug: "patin-h2", file: "patin-h2.png" },
  { slug: "patin-h2d", file: "patin-h2d.png" },
  { slug: "patin-h4", file: "patin-h4.png" },
  { slug: "patin-discover", file: "patin-discover.png" },
  { slug: "patin-g2pro", file: "patin-g2pro.png" },
  { slug: "patin-g3pro", file: "patin-g3pro.png" },
  { slug: "patin-g4max", file: "patin-g4max.png" },
  { slug: "bicicleta-s6pro-s", file: "bicicleta-s6pro-s.png" },
  { slug: "bicicleta-b20", file: "bicicleta-b20.png" },
  { slug: "bicicleta-f6", file: "bicicleta-f6.png" },
  { slug: "bicicleta-f6pro-s", file: "bicicleta-f6pro-s.png" },
  { slug: "bicicleta-k6pro", file: "bicicleta-k6pro.png" },
  { slug: "bicicleta-k7", file: "bicicleta-k7.png" },
  { slug: "bicicleta-bk08", file: "bicicleta-bk08.png" },
  { slug: "bicicleta-bw02", file: "bicicleta-bw02.png" },
  { slug: "bicicleta-s9pro", file: "bicicleta-s9pro.png" },
  { slug: "bicicleta-s10", file: "bicicleta-s10.png" },
  { slug: "bicicleta-s8", file: "bicicleta-s8.png" },
  { slug: "bicicleta-s13", file: "bicicleta-s13.png" },
  { slug: "moto-bici-u1s", file: "moto-bici-u1s.png" },
  { slug: "moto-u3pro", file: "moto-u3pro.png" },
  { slug: "moto-u7s", file: "moto-u7s.png" },
  { slug: "moto-u9s", file: "moto-u9s.png" },
  { slug: "moto-kcpro", file: "moto-kcpro.png" },
  { slug: "moto-una", file: "moto-una.png" },
  { slug: "moto-zl", file: "moto-zl.png" },
  { slug: "moto-i009", file: "moto-i009.png" },
  { slug: "trimoto-hn-v1", file: "trimoto-hn-v1.png" },
  { slug: "trimoto-v1", file: "trimoto-v1.png" },
  { slug: "trimoto-v3", file: "trimoto-v3.png" },
  { slug: "trimoto-v4", file: "trimoto-v4.png" },
  { slug: "trimoto-v5", file: "trimoto-v5.png" },
  { slug: "trimoto-v6", file: "trimoto-v6.png" },
  { slug: "trimoto-hn-c80-pro", file: "trimoto-hn-c80-pro.png" },
  { slug: "trimoto-hn-n1", file: "trimoto-hn-n1.png" },
  { slug: "trimoto-hn-n2", file: "trimoto-hn-n2.png" },
  { slug: "trimoto-hn-n5", file: "trimoto-hn-n5.png" },
  { slug: "trimoto-hn-n7", file: "trimoto-hn-n7.png" },
  { slug: "trimoto-hn-n8", file: "trimoto-hn-n8.png" },
  { slug: "trimoto-hn-n9", file: "trimoto-hn-n9.png" },
  { slug: "moto-dm04", file: "moto-dm04.png" },
  { slug: "moto-dm05", file: "moto-dm05.png" },
  { slug: "moto-dm06", file: "moto-dm06.png" },
  { slug: "trimoto-h21", file: "trimoto-h21.png" },
  { slug: "trimoto-sz-110", file: "trimoto-sz-110.png" },
  { slug: "vehiculo-infantil-e2", file: "vehiculo-infantil-e2.png" },
  { slug: "vehiculo-infantil-e6", file: "vehiculo-infantil-e6.png" },
  { slug: "vehiculo-infantil-e8", file: "vehiculo-infantil-e8.png" },
  { slug: "vehiculo-infantil-e10s", file: "vehiculo-infantil-e10s.png" },
  { slug: "vehiculo-infantil-e11", file: "vehiculo-infantil-e11.png" },
  { slug: "vehiculo-infantil-bdq-009", file: "vehiculo-infantil-bdq-009.png" },
  { slug: "vehiculo-infantil-bdq-1206", file: "vehiculo-infantil-bdq-1206.png" },
  { slug: "vehiculo-infantil-bdq-1208", file: "vehiculo-infantil-bdq-1208.png" },
  { slug: "vehiculo-infantil-bdq-916", file: "vehiculo-infantil-bdq-916.png" },
  { slug: "vehiculo-infantil-bdq-6388", file: "vehiculo-infantil-bdq-6388.png" },
  { slug: "vehiculo-infantil-bdq-6688", file: "vehiculo-infantil-bdq-6688.png" },
  { slug: "vehiculo-infantil-bdq-6288", file: "vehiculo-infantil-bdq-6288.png" },
  { slug: "vehiculo-infantil-bdq-008", file: "vehiculo-infantil-bdq-008.png" },
  { slug: "vehiculo-infantil-bdq-6088", file: "vehiculo-infantil-bdq-6088.png" },
  { slug: "vehiculo-infantil-j2", file: "vehiculo-infantil-j2.png" },
  { slug: "vehiculo-infantil-nm1", file: "vehiculo-infantil-nm1.png" },
  { slug: "vehiculo-infantil-jl-005", file: "vehiculo-infantil-jl-005.png" },
  { slug: "vehiculo-infantil-jl-006", file: "vehiculo-infantil-jl-006.png" },
  { slug: "vehiculo-infantil-mz008", file: "vehiculo-infantil-mz008.png" },
  { slug: "vehiculo-infantil-mz007b", file: "vehiculo-infantil-mz007b.png" },
  { slug: "vehiculo-infantil-mz008b", file: "vehiculo-infantil-mz008b.png" },
  { slug: "vehiculo-infantil-mz008c", file: "vehiculo-infantil-mz008c.png" },
  // De la tanda de 36 productos sin foto (ver npm run list:sin-fotos) — de
  // esos, solo estos tres aparecen realmente en este catálogo de Honey
  // Whale (edición de 77 páginas); los otros 33 (F6S/K6/S3/S4 en
  // bicicletas; F160/KC-COOL/U3S/U4S/U8S/V11/V15/V16/ST03 en motos;
  // E9MAXS/E9T/F3/F4/F8/G2/H2D ULTRA/M5ELITE/T4B/T8B en patines; y los 10
  // BDQ-*/MZ007A de infantiles) no aparecen en ninguna página — son de
  // otro proveedor o de otra edición del catálogo, no de este PDF.
  { slug: "patin-yl-07", file: "patin-yl-07.png" },
  // p. 37 del catálogo (foto de producto individual, confirmada
  // visualmente — el modelo trae "BK05" impreso en el cuadro).
  { slug: "bicicleta-bk05", file: "bicicleta-bk05.png" },
  // Mismo modelo/foto que moto-bici-u1s (p. 40 del catálogo) — el único
  // "U1S" que existe en este documento; moto-bicicleta-u1s es, en los
  // datos, un producto aparte con el mismo nombre de modelo.
  { slug: "moto-bicicleta-u1s", file: "moto-bicicleta-u1s.png" },
];

async function main() {
  let updated = 0;
  let missing = 0;

  for (const row of rows) {
    const filePath = path.join(ASSETS_DIR, row.file);
    const buffer = readFileSync(filePath);

    const blob = await put(`productos/${row.slug}.png`, buffer, {
      access: "public",
      contentType: "image/png",
      allowOverwrite: true,
    });
    const url = blob.url;

    try {
      await adminDb.collection("products").doc(row.slug).update({ imageUrl: url });
      updated++;
    } catch (err) {
      if ((err as { code?: number }).code === 5) {
        console.warn(`  ⚠ No existe un producto con slug "${row.slug}" — se subió la imagen pero no se vinculó.`);
        missing++;
        continue;
      }
      throw err;
    }
  }

  console.log(`Fotos vinculadas: ${updated} productos, ${missing} slugs no encontrados.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
