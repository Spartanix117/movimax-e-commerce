import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { sendAccountVerificationEmail } from "@/lib/email-verification";
import { getRequestOrigin } from "@/lib/http";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public — anyone can register as a customer. Creates the Firebase Auth
// user and its "cliente" role here via the Admin SDK instead of letting the
// client create it directly, so the role claim is set atomically with the
// account (no window where a brand-new user has no role yet).
export async function POST(req: NextRequest) {
  let adminAuth;
  let adminDb;
  try {
    adminAuth = getAdminAuth();
    adminDb = getAdminDb();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  let body: { email?: string; password?: string; name?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: "El correo no es válido." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "La contraseña debe tener al menos 6 caracteres." }, { status: 400 });
  }

  let uid: string;
  try {
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: name || undefined,
    });
    uid = userRecord.uid;
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "auth/email-already-exists") {
      return NextResponse.json({ error: "Ya existe una cuenta con ese correo." }, { status: 409 });
    }
    if (code === "auth/invalid-password") {
      return NextResponse.json({ error: "La contraseña debe tener al menos 6 caracteres." }, { status: 400 });
    }
    return NextResponse.json({ error: "No se pudo crear la cuenta. Intenta de nuevo." }, { status: 500 });
  }

  try {
    await adminAuth.setCustomUserClaims(uid, { role: "cliente" });
    await adminDb.collection("users").doc(uid).set({
      email,
      name: name || "",
      role: "cliente",
    });
  } catch {
    // The Auth account exists but the role/profile step failed — remove it
    // rather than leave a signed-up user with no role and no Firestore
    // profile that they (or we) can't easily recover from.
    await adminAuth.deleteUser(uid).catch(() => {});
    return NextResponse.json({ error: "No se pudo terminar de crear la cuenta. Intenta de nuevo." }, { status: 500 });
  }

  // Fire-and-forget — a slow/failed verification email should never hold up
  // or break creating the account. Sent via Resend (our own sending domain)
  // instead of Firebase's default template, which providers like Outlook/
  // Hotmail/live.com are prone to drop silently.
  sendAccountVerificationEmail(adminAuth, email, `${getRequestOrigin(req)}/cuenta`).catch((err) => {
    console.error(`No se pudo mandar el correo de verificación a ${email}:`, err);
  });

  return NextResponse.json({ ok: true });
}
