import { Resend } from "resend";
import { formatPrice } from "@/lib/format";
import { STORE_NAME, STORE_CITY } from "@/lib/constants";

let cachedResend: Resend | null = null;
function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("Falta RESEND_API_KEY en .env.");
  if (!cachedResend) cachedResend = new Resend(apiKey);
  return cachedResend;
}

const FROM = process.env.RESEND_FROM_EMAIL || `${STORE_NAME} <onboarding@resend.dev>`;

// Every send here is best-effort: a misconfigured Resend account, or Resend
// itself being down, should never break a payment webhook or a shipping
// update — it just means that one notification didn't go out. Logged for
// whoever reads server logs, never thrown up the call stack.
async function sendEmail(to: string, subject: string, html: string) {
  try {
    const resend = getResend();
    const { error } = await resend.emails.send({ from: FROM, to, subject, html });
    if (error) console.error(`Resend no pudo mandar "${subject}" a ${to}:`, error);
  } catch (err) {
    console.error(`No se pudo mandar el correo "${subject}" a ${to}:`, err);
  }
}

function wrapperHtml(title: string, bodyHtml: string) {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; color: #1a1a1a;">
      <p style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #8a7bb0; margin-bottom: 4px;">${STORE_NAME}</p>
      <h1 style="font-size: 18px; margin: 0 0 16px;">${title}</h1>
      ${bodyHtml}
      <p style="margin-top: 28px; font-size: 12px; color: #888;">${STORE_NAME} — ${STORE_CITY}</p>
    </div>
  `;
}

export async function sendOrderConfirmationEmail(
  to: string,
  order: { id: string; items: { name: string; quantity: number }[]; totalCents: number }
) {
  const itemsHtml = order.items.map((i) => `<li>${i.quantity}× ${i.name}</li>`).join("");
  const html = wrapperHtml(
    "¡Gracias por tu compra!",
    `
      <p>Confirmamos tu pago. Este es tu pedido:</p>
      <ul>${itemsHtml}</ul>
      <p style="font-weight: bold;">Total: ${formatPrice(order.totalCents)}</p>
      <p>Número de pedido: <code>${order.id}</code> — guárdalo, lo puedes usar en
      "Rastrear pedido" dentro del sitio para ver el estatus de tu envío.</p>
    `
  );
  await sendEmail(to, `Confirmamos tu pedido en ${STORE_NAME}`, html);
}

export async function sendShippingEmail(
  to: string,
  order: { id: string; trackingCarrier?: string; trackingNumber?: string }
) {
  const trackingLine = order.trackingNumber
    ? `<p>${order.trackingCarrier ? `${order.trackingCarrier} — ` : ""}Número de rastreo: <strong>${order.trackingNumber}</strong></p>`
    : "";
  const html = wrapperHtml(
    "Tu pedido ya va en camino",
    `
      <p>Tu pedido <code>${order.id}</code> fue marcado como enviado.</p>
      ${trackingLine}
    `
  );
  await sendEmail(to, `Tu pedido de ${STORE_NAME} ya salió`, html);
}

export async function sendStaffLockoutAlertEmail(to: string, roleLabel: string, retryMinutes: number) {
  const when = new Date().toLocaleString("es-MX", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Mexico_City",
  });
  const html = wrapperHtml(
    "Se bloqueó el acceso a tu cuenta",
    `
      <p>Tu cuenta de ${roleLabel} de ${STORE_NAME} se bloqueó temporalmente el ${when} (hora de Ciudad de
      México) después de varios intentos fallidos de inicio de sesión.</p>
      <p>Se desbloquea sola en ${retryMinutes} minutos. Si no fuiste tú, cambia tu contraseña en cuanto
      puedas entrar de nuevo.</p>
    `
  );
  await sendEmail(to, `Alerta de seguridad: tu cuenta de ${STORE_NAME} se bloqueó temporalmente`, html);
}

// Unlike every other send in this file, this one is NOT best-effort: it's
// triggered directly by a customer clicking "Reenviar correo" (or right
// after signup), so the caller needs to know whether it actually went out
// to show real feedback — instead of the old Firebase-default-template
// flow, which silently reported success even when a provider like Outlook/
// Hotmail/live.com dropped the mail from Firebase's shared sending domain
// with no bounce. Routing it through Resend (the same pipeline already
// proven for order confirmations) uses our own sending domain instead.
export async function sendVerificationEmailOrThrow(to: string, verificationUrl: string) {
  const resend = getResend();
  const html = wrapperHtml(
    "Confirma tu correo",
    `
      <p>Gracias por crear tu cuenta en ${STORE_NAME}. Confirma que este correo es tuyo para activar
      todas las notificaciones de tus pedidos:</p>
      <p>
        <a href="${verificationUrl}"
           style="display:inline-block;background:#6d28d9;color:#ffffff;padding:11px 22px;
                  border-radius:10px;text-decoration:none;font-weight:bold;">
          Verificar mi correo
        </a>
      </p>
      <p style="font-size: 13px; color: #666;">
        Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
        <span style="word-break: break-all;">${verificationUrl}</span>
      </p>
    `
  );
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `Verifica tu correo para ${STORE_NAME}`,
    html,
  });
  if (error) throw new Error(error.message || "Resend rechazó el envío.");
}

export async function sendStaffLoginAlertEmail(to: string, roleLabel: string) {
  const when = new Date().toLocaleString("es-MX", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Mexico_City",
  });
  const html = wrapperHtml(
    "Nuevo inicio de sesión",
    `
      <p>Se inició sesión en tu cuenta de ${roleLabel} de ${STORE_NAME} el ${when} (hora de Ciudad de México).</p>
      <p>Si no fuiste tú, cambia tu contraseña lo antes posible.</p>
    `
  );
  await sendEmail(to, `Nuevo inicio de sesión en tu cuenta de ${STORE_NAME}`, html);
}
