import { NextRequest, NextResponse } from "next/server";
import { recordLoginSuccess } from "@/lib/login-throttle";

// Unauthenticated by nature — called right after the client's own
// signInWithEmailAndPassword call resolves, to clear this email's failed
// attempt count for next time.
export async function POST(req: NextRequest) {
  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  if (typeof body.email !== "string" || !body.email) {
    return NextResponse.json({ error: "Falta el correo." }, { status: 400 });
  }

  await recordLoginSuccess(body.email);
  return NextResponse.json({ ok: true });
}
