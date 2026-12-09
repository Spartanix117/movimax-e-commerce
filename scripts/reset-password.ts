// Corre esto con: npm run reset:password -- correo@ejemplo.com nuevaContraseña [rol]
// rol es opcional — si se da, también confirma/corrige el custom claim (admin | vendedor | cliente).
//
// Sirve para dos cosas: 1) recuperar el acceso a una cuenta cuya contraseña
// ya no se recuerda, y 2) diagnosticar si el problema real es que el .env
// local apunta a un proyecto de Firebase distinto al que usa el sitio en
// Vercel — si después de esto el login en el sitio real sigue sin aceptar
// la nueva contraseña, es justamente eso.
import { getAdminAuth, getAdminDb } from "../src/lib/firebase-admin";

const [, , email, password, role] = process.argv;

const VALID_ROLES = ["admin", "vendedor", "cliente"];

// Mirrors firebase-admin.ts's own credential-loading logic, just to surface
// which Firebase project this script is actually talking to — the thing
// that matters when diagnosing "works locally, not on the live site".
function resolveProjectId(): string {
  const base64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (base64) {
    try {
      const parsed = JSON.parse(Buffer.from(base64, "base64").toString("utf-8"));
      return parsed.project_id || "(no se encontró project_id en el JSON decodificado)";
    } catch {
      return "(FIREBASE_SERVICE_ACCOUNT_BASE64 no se pudo decodificar)";
    }
  }
  return process.env.FIREBASE_PROJECT_ID || "(no configurado)";
}

async function main() {
  if (!email || !password) {
    console.error("Uso: npm run reset:password -- correo@ejemplo.com nuevaContraseña [rol]");
    process.exit(1);
  }
  if (role && !VALID_ROLES.includes(role)) {
    console.error(`rol debe ser uno de: ${VALID_ROLES.join(", ")}`);
    process.exit(1);
  }
  if (password.length < 6) {
    console.error("La contraseña debe tener al menos 6 caracteres.");
    process.exit(1);
  }

  const adminAuth = getAdminAuth();
  const normalizedEmail = email.trim().toLowerCase();

  const userRecord = await adminAuth.getUserByEmail(normalizedEmail);
  console.log(`Cuenta encontrada: uid=${userRecord.uid}`);
  console.log(`Proyecto de Firebase: ${resolveProjectId()}`);
  console.log(`Rol actual (custom claim): ${JSON.stringify(userRecord.customClaims)}`);

  await adminAuth.updateUser(userRecord.uid, { password });
  console.log("Contraseña actualizada.");

  if (role) {
    await adminAuth.setCustomUserClaims(userRecord.uid, { role });
    await getAdminDb().collection("users").doc(userRecord.uid).set({ role }, { merge: true });
    console.log(`Rol actualizado a: ${role}`);
  }
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
