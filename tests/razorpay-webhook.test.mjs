import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { reconcileCapturedPayment, verifyWebhookSignature } from "../lib/razorpay-webhook.ts";

const secret = "synthetic-test-secret";
const body = Buffer.from('{ "event": "test", "label": "₹" }');
const signature = createHmac("sha256", secret).update(body).digest("hex");

test("webhook signatures require a secret and exact body bytes", () => {
  assert.equal(verifyWebhookSignature(body, signature, secret), true);
  assert.equal(verifyWebhookSignature(body, signature.toUpperCase(), secret), true);
  for (const missingSecret of [undefined, "", " "]) {
    assert.equal(verifyWebhookSignature(body, signature, missingSecret), false);
  }
  assert.equal(verifyWebhookSignature(body, "bad", secret), false);
  assert.equal(verifyWebhookSignature(body, "0".repeat(64), secret), false);
  assert.equal(verifyWebhookSignature(Buffer.from(body.toString().replace(" ", "")), signature, secret), false);
});

const order = {
  id: "local-order",
  userId: "local-user",
  razorpayOrderId: "test-order",
  amount: 4500,
  credits: 12,
  status: "pending",
};
const payment = { id: "test-payment", order_id: "test-order", amount: 4500, status: "captured", currency: "INR" };

function store(overrides = {}, shouldFail = () => false) {
  let current = { ...order, ...overrides };
  const credits = [];
  const prisma = {
    async $transaction(fn) {
      let pending = { ...current };
      const changes = [];
      const tx = {
        order: {
          async findUnique({ where }) {
            return where.razorpayOrderId === pending.razorpayOrderId ? { ...pending } : null;
          },
          async updateMany({ where, data }) {
            if (where.id !== pending.id || !where.status.in.includes(pending.status)) return { count: 0 };
            pending = { ...pending, ...data };
            return { count: 1 };
          },
        },
        creditTransaction: {
          async create({ data }) {
            if (shouldFail()) throw new Error("synthetic ledger outage");
            changes.push(data);
          },
        },
      };
      await fn(tx);
      current = pending;
      credits.push(...changes);
    },
  };
  return { prisma, get order() { return { ...current }; }, credits };
}

test("matching capture records payment and one credit grant across retries", async () => {
  const db = store({ status: "failed" });
  await reconcileCapturedPayment(db.prisma, payment);
  await reconcileCapturedPayment(db.prisma, payment);
  assert.equal(db.order.status, "completed");
  assert.equal(db.order.razorpayPaymentId, payment.id);
  assert.equal(db.credits.length, 1);
  assert.equal(db.credits[0].amount, order.credits);
  assert.equal(db.credits[0].userId, order.userId);
  assert.equal(db.credits[0].relatedId, order.id);
});

test("wrong amount, wrong currency, and uncaptured payments cannot grant credits", async () => {
  for (const invalid of [{ amount: 50 }, { currency: "USD" }, { status: "authorized" }]) {
    const db = store();
    await assert.rejects(reconcileCapturedPayment(db.prisma, { ...payment, ...invalid }), /does not match/);
    assert.equal(db.order.status, "pending");
    assert.deepEqual(db.credits, []);
  }
});

test("ledger failure propagates without completing order; signed retry can settle", async () => {
  let fail = true;
  const db = store({}, () => fail);
  await assert.rejects(reconcileCapturedPayment(db.prisma, payment), /synthetic ledger outage/);
  assert.equal(db.order.status, "pending");
  fail = false;
  await reconcileCapturedPayment(db.prisma, payment);
  assert.equal(db.order.status, "completed");
  assert.equal(db.credits.length, 1);
});
