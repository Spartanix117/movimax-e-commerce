import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { sendStaffLoginAlertEmail } from "@/lib/email";

const ROLE_LABEL = { admin: "administrador", vendedor: "vendedor" } as const;

// Called once from the login form right after signInWithEmailAndPassword
// succeeds — never from onAuthStateChanged, which also fires on every page
// load/refresh for an already-open session and would turn this into a
// notification on every reload instead of only on an actual new sign-in.
// Silently does nothing for a cliente account — this alert is a staff
// security feature, not something every customer login should trigger.
export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  if ((user.role === "admin" || user.role === "vendedor") && user.email) {
    await sendStaffLoginAlertEmail(user.email, ROLE_LABEL[user.role]);
  }

  return NextResponse.json({ ok: true });
}
