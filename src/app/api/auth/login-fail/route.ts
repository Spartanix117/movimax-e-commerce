import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import { recordLoginFailure } from "@/lib/login-throttle";
import { sendStaffLockoutAlertEmail } from "@/lib/email";

const ROLE_LABEL = { admin: "administrador", vendedor: "vendedor" } as const;

// Unauthenticated by nature — called right after the client's own
// signInWithEmailAndPassword call rejects, so there's no token to verify.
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

  const result = await recordLoginFailure(body.email);

  // Only on the attempt that JUST triggered the lock — not on every
  // subsequent failed retry while already locked — and only for staff
  // accounts, same scoping as the existing login-alert email.
  if (result.locked && result.retryAfterSeconds) {
    try {
      const userRecord = await getAdminAuth().getUserByEmail(body.email);
      const role = userRecord.customClaims?.role;
      const retryMinutes = Math.round(result.retryAfterSeconds / 60);
      if (role === "admin") {
        await sendStaffLockoutAlertEmail(body.email, ROLE_LABEL.admin, retryMinutes);
      } else if (role === "vendedor") {
        await sendStaffLockoutAlertEmail(body.email, ROLE_LABEL.vendedor, retryMinutes);
      }
    } catch {
      // No such account, or Admin SDK unavailable — never let this block
      // the lockout response itself.
    }
  }

  return NextResponse.json(result);
}
