import type { NextRequest } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import type { UserRole } from "@/lib/types";

export type AuthenticatedUser = {
  uid: string;
  email: string | undefined;
  role: UserRole;
};

// Verifies the Firebase ID token the client sends as "Authorization: Bearer
// <token>" and reads the role back out of its custom claims — the claim is
// set server-side (see /api/auth/signup and /api/admin/users) and signed by
// Firebase, so a client can't forge a higher role for itself by editing a
// local value.
export async function getAuthenticatedUser(req: NextRequest): Promise<AuthenticatedUser | null> {
  const header = req.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;
  if (!token) return null;

  try {
    const decoded = await getAdminAuth().verifyIdToken(token);
    const role = decoded.role;
    return {
      uid: decoded.uid,
      email: decoded.email,
      role: role === "admin" || role === "vendedor" ? role : "cliente",
    };
  } catch {
    return null;
  }
}
