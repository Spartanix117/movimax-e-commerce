import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { getRequestOrigin } from "@/lib/http";
import { sendAccountVerificationEmail } from "@/lib/email-verification";

// Unlike the fire-and-forget send in /api/auth/signup, this one is a direct
// response to a customer clicking "Reenviar correo" — they need to know
// whether it actually went out, so errors are returned instead of swallowed.
export async function POST(req: NextRequest) {
  const authedUser = await getAuthenticatedUser(req);
  if (!authedUser) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  if (!authedUser.email) {
    return NextResponse.json({ error: "Tu cuenta no tiene un correo asociado." }, { status: 400 });
  }

  let adminAuth;
  try {
    adminAuth = getAdminAuth();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  try {
    await sendAccountVerificationEmail(adminAuth, authedUser.email, `${getRequestOrigin(req)}/cuenta`);
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "auth/too-many-requests") {
      return NextResponse.json(
        { error: "Mandaste muchas solicitudes seguidas — espera unos minutos e intenta de nuevo." },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { error: `No se pudo mandar el correo de verificación: ${(err as Error).message}` },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
