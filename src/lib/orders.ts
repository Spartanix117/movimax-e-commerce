import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { sendOrderConfirmationEmail } from "@/lib/email";

// Marks the order paid exactly once even if the payment provider retries
// the notification, so stock is decremented only for the first successful
// update. Shared by the Mercado Pago and Stripe webhooks so both providers
// transition orders through Firestore the exact same way — only the
// provider-specific id fields in `extraFields` differ (e.g. mpPaymentId vs
// stripeCheckoutSessionId).
export async function markOrderPaid(
  orderId: string,
  paymentMethod: string | undefined,
  extraFields: Record<string, string>
) {
  const adminDb = getAdminDb();
  const orderRef = adminDb.collection("orders").doc(orderId);
  const transitioned = await adminDb.runTransaction(async (transaction) => {
    const order = await transaction.get(orderRef);
    if (!order.exists || order.data()?.status === "paid") return false;

    transaction.update(orderRef, {
      status: "paid",
      paymentMethod,
      fulfillmentStatus: "preparando",
      ...extraFields,
    });
    return true;
  });

  if (!transitioned) return;

  const order = await orderRef.get();
  if (!order.exists) return;
  const orderData = order.data();
  if (!orderData) return;

  for (const item of orderData.items) {
    await adminDb.collection("products").doc(item.productId).update({
      stock: FieldValue.increment(-item.quantity),
    });
  }

  // customerEmail only ever arrives through extraFields (see the Stripe
  // webhook) — a guest or test order with no email on file just skips this,
  // same as the rest of this function treats email as best-effort.
  const customerEmail = orderData.customerEmail;
  if (typeof customerEmail === "string" && customerEmail) {
    await sendOrderConfirmationEmail(customerEmail, {
      id: orderId,
      items: orderData.items,
      totalCents: orderData.totalCents,
    });
  }
}

export async function markOrderFailed(orderId: string, extraFields: Record<string, string>) {
  await getAdminDb().collection("orders").doc(orderId).update({
    status: "failed",
    ...extraFields,
  });
}
