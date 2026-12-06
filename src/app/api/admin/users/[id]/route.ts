import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { requireRole } from "@/lib/auth-server";
import type { UserRole } from "@/lib/types";

const VALID_ROLES: UserRole[] = ["admin", "vendedor", "cliente"];

// Admin-only — changes an existing account's role and/or whether it's
// disabled (Firebase Auth's own `disabled` flag: a disabled account's ID
// tokens stop working immediately, so this is a real suspension, not just a
// hidden UI flag). Never lets an admin act on their own account here, so
// nobody can lock themselves out or demote themselves by mistake.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;

  if (id === auth.uid) {
    return NextResponse.json(
      { error: "No puedes cambiar tu propia cuenta desde aquí." },
      { status: 400 }
    );
  }

  let body: { role?: string; disabled?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  if (body.role === undefined && body.disabled === undefined) {
    return NextResponse.json({ error: "Nada que actualizar." }, { status: 400 });
  }
  if (body.role !== undefined && !VALID_ROLES.includes(body.role as UserRole)) {
    return NextResponse.json(
      { error: `role debe ser uno de: ${VALID_ROLES.join(", ")}.` },
      { status: 400 }
    );
  }
  if (body.disabled !== undefined && typeof body.disabled !== "boolean") {
    return NextResponse.json({ error: "disabled debe ser true o false." }, { status: 400 });
  }

  const adminAuth = getAdminAuth();

  try {
    if (body.disabled !== undefined) {
      await adminAuth.updateUser(id, { disabled: body.disabled });
    }
    if (body.role !== undefined) {
      const role = body.role as UserRole;
      await adminAuth.setCustomUserClaims(id, { role });
      // Kept in sync for the rest of the app (e.g. /api/account/me reads
      // this doc for display info) — the Auth custom claim above is what
      // every permission check actually trusts.
      await getAdminDb().collection("users").doc(id).set({ role }, { merge: true });
    }
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "auth/user-not-found") {
      return NextResponse.json({ error: "La cuenta no existe." }, { status: 404 });
    }
    return NextResponse.json({ error: "No se pudo actualizar la cuenta." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
