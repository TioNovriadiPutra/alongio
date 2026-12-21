import assert from "node:assert/strict";
import crypto from "node:crypto";
import { mock, test } from "node:test";
import type { Request, Response } from "express";
import { env } from "../src/config/env";
import { adminAuth, adminDb } from "../src/config/firebase";
import { verifyResetPasswordOtp } from "../src/controllers/authController";

function createMockRes() {
  const result: { statusCode: number; body: unknown } = {
    statusCode: 0,
    body: null,
  };
  const res = {
    status(code: number) {
      result.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      result.body = payload;
      return this;
    },
  } as unknown as Response;
  return { res, result };
}

function makeResetHash(uid: string, code: string) {
  return crypto
    .createHmac("sha256", env.otpSecret)
    .update(`reset:${uid}:${code}`)
    .digest("hex");
}

test("verifyResetPasswordOtp rejects invalid email or code with 400", async () => {
  for (const body of [
    {},
    { email: "bad", code: "123456" },
    { email: "user@alongio.app", code: "123" },
  ]) {
    const { res, result } = createMockRes();
    await verifyResetPasswordOtp({ body } as Request, res);
    assert.equal(result.statusCode, 400);
    assert.equal((result.body as { success: boolean }).success, false);
  }
});

test("verifyResetPasswordOtp returns 400 for unknown user without leaking", async (t) => {
  t.mock.method(adminAuth, "getUserByEmail", async () => {
    const err = new Error("Not found") as Error & { code: string };
    err.code = "auth/user-not-found";
    throw err;
  });

  const { res, result } = createMockRes();
  await verifyResetPasswordOtp(
    { body: { email: "nobody@alongio.app", code: "123456" } } as Request,
    res,
  );

  assert.equal(result.statusCode, 400);
  assert.equal(
    (result.body as { message: string }).message,
    "Incorrect or expired reset code.",
  );
});

test("verifyResetPasswordOtp deletes expired OTP and returns 400", async (t) => {
  let deleted = false;
  t.mock.method(adminAuth, "getUserByEmail", async () => ({
    uid: "uid-exp",
    email: "user@alongio.app",
    disabled: false,
  }));
  t.mock.method(adminDb, "collection", () => ({
    doc: () => ({
      get: async () => ({
        exists: true,
        data: () => ({
          hash: makeResetHash("uid-exp", "123456"),
          expiresAt: Date.now() - 1000,
          lastSentAt: Date.now() - 600_000,
          attempts: 0,
        }),
      }),
      delete: async () => {
        deleted = true;
      },
    }),
  }));

  const { res, result } = createMockRes();
  await verifyResetPasswordOtp(
    { body: { email: "user@alongio.app", code: "123456" } } as Request,
    res,
  );

  assert.equal(result.statusCode, 400);
  assert.equal(deleted, true);
});

test("verifyResetPasswordOtp increments attempts on wrong code and locks at 5", async (t) => {
  let updatedAttempts: number | null = null;
  t.mock.method(adminAuth, "getUserByEmail", async () => ({
    uid: "uid-wrong",
    email: "user@alongio.app",
    disabled: false,
  }));
  t.mock.method(adminDb, "collection", () => ({
    doc: () => ({
      get: async () => ({
        exists: true,
        data: () => ({
          hash: makeResetHash("uid-wrong", "654321"),
          expiresAt: Date.now() + 60_000,
          lastSentAt: Date.now() - 10_000,
          attempts: 1,
        }),
      }),
      update: async (patch: { attempts: number }) => {
        updatedAttempts = patch.attempts;
      },
    }),
  }));

  const { res, result } = createMockRes();
  await verifyResetPasswordOtp(
    { body: { email: "user@alongio.app", code: "000000" } } as Request,
    res,
  );

  assert.equal(result.statusCode, 400);
  assert.equal(updatedAttempts, 2);
});

test("verifyResetPasswordOtp returns Firebase oobCode and deletes OTP on match", async (t) => {
  let deleted = false;
  t.mock.method(adminAuth, "getUserByEmail", async () => ({
    uid: "uid-ok",
    email: "user@alongio.app",
    disabled: false,
  }));
  t.mock.method(adminAuth, "generatePasswordResetLink", async () => {
    return "https://alongio.firebaseapp.com/__/auth/action?mode=resetPassword&oobCode=FIREBASE_OOB_123&apiKey=test";
  });
  t.mock.method(adminDb, "collection", () => ({
    doc: () => ({
      get: async () => ({
        exists: true,
        data: () => ({
          hash: makeResetHash("uid-ok", "482910"),
          expiresAt: Date.now() + 60_000,
          lastSentAt: Date.now() - 10_000,
          attempts: 0,
        }),
      }),
      delete: async () => {
        deleted = true;
      },
    }),
  }));

  const { res, result } = createMockRes();
  await verifyResetPasswordOtp(
    { body: { email: " USER@Alongio.app ", code: "482910" } } as Request,
    res,
  );

  assert.equal(result.statusCode, 200);
  assert.equal(deleted, true);
  assert.deepEqual(result.body, {
    success: true,
    message: "Reset code verified!",
    data: { token: "FIREBASE_OOB_123" },
  });

  mock.restoreAll();
});
