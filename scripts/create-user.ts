// Corre esto con: npm run create:user -- correo@ejemplo.com contraseña rol ["Nombre"]
// rol debe ser: admin | vendedor | cliente
//
// Es el mecanismo para crear la primera cuenta de admin (no hay panel
// todavía para esto — una vez que exista alguien con rol admin, ese puede
// usar /api/admin/users para crear al resto). También sirve para dar de
// alta vendedores sin pasar por un formulario.
import { getAdminAuth, getAdminDb } from "../src/lib/firebase-admin";

const [, , email, password, role, name] = process.argv;

const VALID_ROLES = ["admin", "vendedor", "cliente"];

async function main() {
  if (!email || !password || !role) {
    console.error('Uso: npm run create:user -- correo@ejemplo.com contraseña rol ["Nombre"]');
    console.error("rol debe ser: admin | vendedor | cliente");
    process.exit(1);
  }
  if (!VALID_ROLES.includes(role)) {
    console.error(`rol debe ser uno de: ${VALID_ROLES.join(", ")}`);
    process.exit(1);
  }
  if (password.length < 6) {
    console.error("La contraseña debe tener al menos 6 caracteres.");
    process.exit(1);
  }

  const adminAuth = getAdminAuth();
  const adminDb = getAdminDb();

  const userRecord = await adminAuth.createUser({
    email: email.trim().toLowerCase(),
    password,
    displayName: name || undefined,
  });

  await adminAuth.setCustomUserClaims(userRecord.uid, { role });
  await adminDb.collection("users").doc(userRecord.uid).set({
    email: email.trim().toLowerCase(),
    name: name || "",
    role,
  });

  console.log(`Cuenta creada: ${email} (${role}) — uid: ${userRecord.uid}`);
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
