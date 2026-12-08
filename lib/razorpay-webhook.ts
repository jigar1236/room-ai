import { createHmac, timingSafeEqual } from "node:crypto";
import type { PrismaClient } from "@prisma/client";

export function verifyWebhookSignature(
  payload: Uint8Array,
  signature: string,
  secret: string | undefined
): boolean {
  if (!secret?.trim() || !/^[a-fA-F0-9]{64}$/.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(payload).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

type Payment = {
  id?: unknown;
  order_id?: unknown;
  status?: unknown;
  amount?: unknown;
  currency?: unknown;
};

export async function reconcileCapturedPayment(
  prisma: Pick<PrismaClient, "$transaction">,
  payment: Payment
): Promise<void> {
  const { id, order_id, status, amount, currency } = payment;

  // Razorpay can send captures for payments not related to a local credit pack.
  if (typeof order_id !== "string" || !order_id) return;

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { razorpayOrderId: order_id } });
    if (!order || order.status === "completed") return;

    if (
      typeof id !== "string" || !id ||
      status !== "captured" ||
      currency !== "INR" ||
      amount !== order.amount ||
      order.amount <= 0 ||
      order.credits <= 0
    ) {
      throw new Error("Captured payment does not match the stored credit-pack order");
    }

    // The conditional update is the claim: concurrent deliveries observe a
    // completed order (or update zero rows), so only one can write the credit.
    const claimed = await tx.order.updateMany({
      where: { id: order.id, status: { in: ["pending", "failed"] } },
      data: { status: "completed", razorpayPaymentId: id },
    });
    if (claimed.count !== 1) return;

    await tx.creditTransaction.create({
      data: {
        userId: order.userId,
        amount: order.credits,
        type: "PURCHASED",
        description: `Credit pack purchase - Order ${order.razorpayOrderId}`,
        relatedId: order.id,
      },
    });
  });
}
