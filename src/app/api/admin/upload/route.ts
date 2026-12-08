import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { requireRole } from "@/lib/auth-server";

const MAX_BYTES = 5 * 1024 * 1024;

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Product photos live in Vercel Blob, not Firebase Storage — Firebase Cloud
// Storage now requires the paid Blaze plan to provision or keep a bucket
// (see README), so this avoids a billing dependency just to show a product
// photo. Firestore (products, orders, users) is unaffected either way.
export async function POST(req: NextRequest) {
  // A vendedor needs this too, to add photos to their own products.
  const auth = await requireRole(req, ["admin", "vendedor"]);
  if (auth instanceof NextResponse) return auth;

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "Falta BLOB_READ_WRITE_TOKEN en .env — ver README (Fotos de producto)." },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "No se pudo leer el archivo." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta el archivo." }, { status: 400 });
  }

  const extension = EXTENSION_BY_MIME[file.type];
  if (!extension) {
    return NextResponse.json({ error: "Solo se aceptan imágenes JPG, PNG o WEBP." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "La imagen no debe pesar más de 5 MB." }, { status: 400 });
  }

  try {
    const blob = await put(`productos/${randomUUID()}.${extension}`, file, {
      access: "public",
      contentType: file.type,
    });
    return NextResponse.json({ url: blob.url });
  } catch {
    return NextResponse.json({ error: "No se pudo subir la imagen a Vercel Blob." }, { status: 500 });
  }
}
