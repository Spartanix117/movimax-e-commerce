import type { Auth } from "firebase-admin/auth";
import { sendVerificationEmailOrThrow } from "@/lib/email";

// Shared by /api/auth/signup (fire-and-forget, right after account
// creation) and /api/account/resend-verification (user-triggered, errors
// surfaced) — generating the link is the same Admin SDK call either way,
// only how the caller handles a failure differs.
export async function sendAccountVerificationEmail(adminAuth: Auth, email: string, continueUrl: string) {
  const link = await adminAuth.generateEmailVerificationLink(email, { url: continueUrl });
  await sendVerificationEmailOrThrow(email, link);
}
