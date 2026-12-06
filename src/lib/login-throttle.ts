import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MINUTES = 15;

const COLLECTION = "loginAttempts";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

type AttemptDoc = { failCount?: number; lockedUntil?: Timestamp | null };

// Keyed by email, not by IP/device — this is specifically about protecting
// one account from password guessing, regardless of where the attempts come
// from. The tradeoff (anyone who knows an email can lock that account out
// for 15 minutes by failing it on purpose) is the standard one every
// account-lockout scheme makes; accepted here rather than adding IP-based
// throttling on top, which Firebase's own abuse detection already covers
// for the "many emails from one source" case.
//
// Fails open on any Firestore error — if this check itself is unavailable,
// a real login must still be allowed to proceed rather than locking
// everyone out because of an infrastructure hiccup.
export async function checkLoginAllowed(
  email: string
): Promise<{ allowed: true } | { allowed: false; retryAfterSeconds: number }> {
  try {
    const snap = await getAdminDb().collection(COLLECTION).doc(normalizeEmail(email)).get();
    const data = snap.data() as AttemptDoc | undefined;
    const lockedUntilMs = data?.lockedUntil?.toMillis() ?? 0;
    const now = Date.now();
    if (lockedUntilMs > now) {
      return { allowed: false, retryAfterSeconds: Math.ceil((lockedUntilMs - now) / 1000) };
    }
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}

// Called after a failed sign-in attempt. Returns whether THIS failure is
// the one that triggered a new lockout, so the caller can decide whether to
// fire the staff lockout alert email.
export async function recordLoginFailure(
  email: string
): Promise<{ locked: boolean; retryAfterSeconds?: number }> {
  try {
    const adminDb = getAdminDb();
    const ref = adminDb.collection(COLLECTION).doc(normalizeEmail(email));
    return await adminDb.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const data = snap.data() as AttemptDoc | undefined;
      const now = Date.now();
      // An expired lock resets the count — a fresh five attempts, not an
      // instant re-lock the moment the old one lifts.
      const stillLocked = (data?.lockedUntil?.toMillis() ?? 0) > now;
      const nextCount = (stillLocked ? data?.failCount ?? 0 : 0) + 1;

      if (nextCount >= MAX_FAILED_ATTEMPTS) {
        const lockedUntil = Timestamp.fromMillis(now + LOCKOUT_MINUTES * 60_000);
        tx.set(ref, { failCount: 0, lockedUntil }, { merge: true });
        return { locked: true, retryAfterSeconds: LOCKOUT_MINUTES * 60 };
      }

      tx.set(ref, { failCount: nextCount, lockedUntil: null }, { merge: true });
      return { locked: false };
    });
  } catch {
    // Best-effort — never block the user-facing "wrong password" flow over
    // a Firestore hiccup here.
    return { locked: false };
  }
}

export async function recordLoginSuccess(email: string): Promise<void> {
  try {
    await getAdminDb().collection(COLLECTION).doc(normalizeEmail(email)).delete();
  } catch {
    // Best-effort — a stale attempts doc just means the next failure starts
    // counting from a higher number than it should, never a real problem.
  }
}
