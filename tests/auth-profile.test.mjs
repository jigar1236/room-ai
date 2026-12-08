import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// Mock only server boundaries; use the actual credentials provider and action.
let user;
let findCalls = 0;
const project = new URL("../", import.meta.url).href;
const key = Symbol.for("roomai.test.auth.profile");
globalThis[key] = {
  prisma: {
    user: {
      async findUnique({ where }) {
        findCalls++;
        return user?.email === where.email ? user : null;
      },
      async update({ select }) {
        assert.deepEqual(select, { id: true, name: true, image: true });
        return Object.fromEntries(Object.keys(select).map((field) => [field, user[field]]));
      },
    },
  },
};
const fixtures = {
  "@/lib/constants": 'export const GOOGLE_PROVIDER = "google";',
  "@/lib/credits": "export const awardMonthlyCredits = () => {}; export const getUserCredits = () => 0;",
  "@/lib/logger": "export const logger = { info() {}, error() {} };",
  "@/lib/prisma": 'export const { prisma } = globalThis[Symbol.for("roomai.test.auth.profile")];',
  "@/lib/auth": 'export const requireUserId = () => "user-1";',
  "@/lib/validate": "export const UpdateUserProfileSchema = { parse: (data) => data };",
  "@/lib/services/user.service": "export const signUp = null, signIn = null, verifyEmail = null, resendVerificationEmail = null, forgotPassword = null, resetPassword = null;",
  "@auth/prisma-adapter": "export const PrismaAdapter = () => ({});",
  "@prisma/client": "export const CreditTransactionType = {};",
  bcryptjs: 'export const compareSync = (password, hash) => password === "fixture-password" && hash === "fixture-hash";',
  "next-auth": "export default (config) => ({ auth: config });",
  "next-auth/providers/credentials": "export default (config) => config;",
  "next-auth/providers/google": 'export default (config) => ({ ...config, id: "google" });',
  "next/cache": "export const revalidatePath = () => {};",
};
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.startsWith(project) && Object.hasOwn(fixtures, specifier)) {
      return { url: "data:text/javascript," + encodeURIComponent(fixtures[specifier]), shortCircuit: true };
    }
    return next(specifier, context);
  },
});
let auth, updateUserProfile;
try {
  ({ auth } = await import("../lib/auth-config.ts"));
  ({ updateUserProfile } = await import("../actions/user.ts"));
} finally {
  hook.deregister();
}

const fixtureUser = {
  id: "user-1",
  email: "fixture@example.test",
  password: "fixture-hash",
  name: "RoomAI Test",
  image: null,
  emailVerified: new Date("2025-01-01T00:00:00Z"),
};
const fixtureCredentials = { email: fixtureUser.email, password: "fixture-password" };

test("credentials sign-in requires verified email and returns only identity fields", async () => {
  const authorize = auth.providers[0].authorize;
  user = { ...fixtureUser, emailVerified: null };
  assert.equal(await authorize(fixtureCredentials), null);
  user = fixtureUser;
  assert.equal(await authorize({ ...fixtureCredentials, password: "wrong" }), null);
  const before = findCalls;
  assert.equal(await authorize({ email: [], password: "fixture-password" }), null);
  assert.equal(findCalls, before);
  assert.deepEqual(await authorize(fixtureCredentials), {
    id: fixtureUser.id,
    email: fixtureUser.email,
    name: fixtureUser.name,
    image: fixtureUser.image,
  });
  assert.equal(auth.providers[1].id, "google");
});

test("profile update selects only the profile fields it returns", async () => {
  user = fixtureUser;
  assert.deepEqual(await updateUserProfile({ name: user.name }), {
    success: true,
    user: { id: user.id, name: user.name, image: user.image },
  });
});
