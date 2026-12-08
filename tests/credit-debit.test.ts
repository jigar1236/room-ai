import assert from "node:assert/strict";
import { test } from "node:test";
import { Prisma } from "@prisma/client";
import { deductCredits, getCreditsRequired } from "../lib/credits";
import { prisma } from "../lib/prisma";

type CreditFixtureTx = {
  creditTransaction: {
    aggregate: () => Promise<{ _sum: { amount: number } }>;
    create: (input: { data: { amount: number; type: string } }) => Promise<{ id: string }>;
  };
};
type TxCallback = (tx: CreditFixtureTx) => Promise<unknown>;

test("debit retries serialization conflicts and re-checks the current balance", async (t) => {
  let attempts = 0;
  let writes = 0;
  t.mock.method(prisma, "$transaction", async (callback: TxCallback, options?: { isolationLevel?: string }) => {
    attempts++;
    assert.equal(options?.isolationLevel, Prisma.TransactionIsolationLevel.Serializable);
    if (attempts === 1) {
      throw new Prisma.PrismaClientKnownRequestError("Serialization conflict", { code: "P2034", clientVersion: "test" });
    }
    return callback({
      creditTransaction: {
        aggregate: async () => ({ _sum: { amount: 0 } }),
        create: async () => { writes++; return { id: "unexpected" }; },
      },
    });
  });

  assert.equal(getCreditsRequired(false, 1), 1);
  const result = await deductCredits("fixture-user", 1, "Design generation");
  assert.deepEqual(result, { success: false, newBalance: 0, error: "Insufficient credits" });
  assert.equal(attempts, 2);
  assert.equal(writes, 0);
});

test("debit records exactly one spent credit for one variation", async (t) => {
  t.mock.method(prisma, "$transaction", async (callback: TxCallback) => callback({
    creditTransaction: {
      aggregate: async () => ({ _sum: { amount: 5 } }),
      create: async ({ data }: { data: { amount: number; type: string } }) => {
        assert.equal(data.amount, -1);
        assert.equal(data.type, "SPENT");
        return { id: "txn" };
      },
    },
  }));
  assert.deepEqual(await deductCredits("fixture-user", getCreditsRequired(false, 1), "Design generation"), {
    success: true, newBalance: 4, transactionId: "txn",
  });
});
