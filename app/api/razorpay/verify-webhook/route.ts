import { NextRequest, NextResponse } from "next/server";
import { reconcileCapturedPayment, verifyWebhookSignature } from "@/lib/razorpay-webhook";
import { prisma } from "@/lib/prisma";
import { addCredits } from "@/lib/credits";
import { CreditTransactionType, SubscriptionStatus } from "@prisma/client";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret?.trim()) {
      logger.error("Razorpay webhook secret is missing");
      return NextResponse.json({ error: "Webhook unavailable" }, { status: 503 });
    }

    const signature = request.headers.get("x-razorpay-signature");
    const body = new Uint8Array(await request.arrayBuffer());
    if (!signature || !verifyWebhookSignature(body, signature, secret)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    let payload;
    try {
      payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(body));
    } catch {
      return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
    }
    if (typeof payload?.event !== "string") {
      return NextResponse.json({ error: "Invalid webhook event" }, { status: 400 });
    }

    logger.info("Razorpay webhook received", {
      event: payload.event,
      entity: payload.payload?.entity?.id,
    });

    // Handle different webhook events
    switch (payload.event) {
      case "payment.authorized":
      case "payment.failed":
        // An individual payment attempt does not settle or close its order.
        break;

      case "payment.captured": {
        const payment = payload.payload?.payment?.entity;
        if (!payment || typeof payment !== "object") {
          return NextResponse.json({ error: "Invalid payment payload" }, { status: 400 });
        }
        await reconcileCapturedPayment(prisma, payment);
        break;
      }

      case "subscription.activated":
      case "subscription.charged":
        await handleSubscriptionActivated(payload.payload.subscription.entity);
        break;

      case "subscription.cancelled":
        await handleSubscriptionCancelled(payload.payload.subscription.entity);
        break;

      default:
        logger.warn("Unhandled webhook event", { event: payload.event });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Webhook processing error", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

async function handleSubscriptionActivated(subscription: any) {
  try {
    const dbSubscription = await prisma.subscription.findFirst({
      where: {
        razorpaySubscriptionId: subscription.id,
      },
    });

    if (dbSubscription) {
      // Determine monthly credits based on plan (would map from plan_id)
      const monthlyCredits = 100; // Default - would be based on plan

      await prisma.subscription.update({
        where: { id: dbSubscription.id },
        data: {
          status: SubscriptionStatus.ACTIVE,
          monthlyCredits,
          currentPeriodStart: new Date(subscription.current_start * 1000),
          currentPeriodEnd: new Date(subscription.current_end * 1000),
        },
      });

      // Award monthly credits
      await addCredits(
        dbSubscription.userId,
        monthlyCredits,
        CreditTransactionType.SUBSCRIPTION_BONUS,
        `Monthly subscription credits - ${subscription.id}`,
        dbSubscription.id
      );

      logger.info("Subscription activated, credits awarded", {
        subscriptionId: subscription.id,
        userId: dbSubscription.userId,
        credits: monthlyCredits,
      });
    }
  } catch (error) {
    logger.error("Error handling subscription activation", error);
  }
}

async function handleSubscriptionCancelled(subscription: any) {
  try {
    const dbSubscription = await prisma.subscription.findFirst({
      where: {
        razorpaySubscriptionId: subscription.id,
      },
    });

    if (dbSubscription) {
      await prisma.subscription.update({
        where: { id: dbSubscription.id },
        data: {
          status: SubscriptionStatus.CANCELLED,
          cancelledAt: new Date(),
        },
      });

      logger.info("Subscription cancelled", {
        subscriptionId: subscription.id,
        userId: dbSubscription.userId,
      });
    }
  } catch (error) {
    logger.error("Error handling subscription cancellation", error);
  }
}
