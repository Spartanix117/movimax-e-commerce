import { NextRequest, NextResponse } from "next/server";
import { checkLoginAllowed } from "@/lib/login-throttle";

// Unauthenticated by nature — called BEFORE a sign-in attempt, so there's
// no token yet. Keyed only by the email the form has typed so far.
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

  const result = await checkLoginAllowed(body.email);
  if (!result.allowed) {
    return NextResponse.json(
      { allowed: false, retryAfterSeconds: result.retryAfterSeconds },
      { status: 429 }
    );
  }
  return NextResponse.json({ allowed: true });
}
