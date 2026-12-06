import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { requireRole } from "@/lib/auth-server";
import type { UserRole } from "@/lib/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES: UserRole[] = ["admin", "vendedor", "cliente"];

// Admin-only — lists every account straight from Firebase Auth (the single
// source of truth for role/disabled, via custom claims), not Firestore, so
// there's no risk of the two drifting apart.
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const { users } = await getAdminAuth().listUsers(1000);
    const list = users
      .map((u) => {
        const role = u.customClaims?.role;
        return {
          uid: u.uid,
          email: u.email || "",
          name: u.displayName || "",
          role: (VALID_ROLES.includes(role as UserRole) ? role : "cliente") as UserRole,
          disabled: u.disabled,
        };
      })
      .sort((a, b) => a.email.localeCompare(b.email));
    return NextResponse.json(list);
  } catch {
    return NextResponse.json({ error: "No se pudo obtener la lista de usuarios." }, { status: 500 });
  }
}

// Admin-only — creating the very first admin account still goes through
// scripts/create-user.ts (direct Admin SDK, no HTTP route needed since no
// admin exists yet to call this one through).
export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  let adminAuth;
  let adminDb;
  try {
    adminAuth = getAdminAuth();
    adminDb = getAdminDb();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  let body: { email?: string; password?: string; name?: string; role?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const role = body.role as UserRole;

  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: "El correo no es válido." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "La contraseña debe tener al menos 6 caracteres." }, { status: 400 });
  }
  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: `role debe ser uno de: ${VALID_ROLES.join(", ")}.` }, { status: 400 });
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
    return NextResponse.json({ error: "No se pudo crear la cuenta. Intenta de nuevo." }, { status: 500 });
  }

  try {
    await adminAuth.setCustomUserClaims(uid, { role });
    await adminDb.collection("users").doc(uid).set({
      email,
      name: name || "",
      role,
    });
  } catch {
    await adminAuth.deleteUser(uid).catch(() => {});
    return NextResponse.json({ error: "No se pudo terminar de crear la cuenta. Intenta de nuevo." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, uid });
}
