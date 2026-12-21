import assert from "node:assert/strict";
import { mock, test } from "node:test";
import type { Request, Response } from "express";
import { renderOtpEmail } from "../src/templates/otpEmailTemplate";
import { sendResetPasswordOtp } from "../src/controllers/authController";
import { adminAuth, adminDb } from "../src/config/firebase";
import { resend } from "../src/config/resend";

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

test("renderOtpEmail renders reset-password copy and strips non-digits", () => {
  const verify = renderOtpEmail("123456");
  assert.match(verify.subject, /123456 is your Alongio verification code/);
  assert.match(verify.html, /Verify Email/);

  const reset = renderOtpEmail("<script>654321</script>", "reset-password");
  assert.equal(reset.subject, "654321 is your Alongio password reset code");
  assert.match(reset.html, /Reset Password/);
  assert.match(reset.text, /654321/);
  assert.doesNotMatch(reset.html, /<script>/);
});

test("sendResetPasswordOtp rejects missing or invalid email with 400", async () => {
  for (const body of [undefined, {}, { email: "not-an-email" }]) {
    const { res, result } = createMockRes();
    await sendResetPasswordOtp({ body } as Request, res);
    assert.equal(result.statusCode, 400);
    assert.equal((result.body as { success: boolean }).success, false);
  }
});

test("sendResetPasswordOtp returns 200 without sending for unknown user", async (t) => {
  t.mock.method(adminAuth, "getUserByEmail", async () => {
    const err = new Error("Not found") as Error & { code: string };
    err.code = "auth/user-not-found";
    throw err;
  });
  const sendMock = t.mock.method(resend.emails, "send", async () => ({
    data: { id: "unused" },
    error: null,
  }));

  const { res, result } = createMockRes();
  await sendResetPasswordOtp({ body: { email: "nobody@alongio.app" } } as Request, res);

  assert.equal(result.statusCode, 200);
  assert.equal((result.body as { success: boolean }).success, true);
  assert.equal(sendMock.mock.callCount(), 0);
});

test("sendResetPasswordOtp enforces 60s cooldown with 429", async (t) => {
  t.mock.method(adminAuth, "getUserByEmail", async () => ({
    uid: "uid-1",
    email: "user@alongio.app",
    disabled: false,
  }));
  t.mock.method(adminDb, "collection", () => ({
    doc: () => ({
      get: async () => ({
        exists: true,
        data: () => ({ lastSentAt: Date.now() - 10_000 }),
      }),
    }),
  }));

  const { res, result } = createMockRes();
  await sendResetPasswordOtp({ body: { email: "user@alongio.app" } } as Request, res);

  assert.equal(result.statusCode, 429);
});

test("sendResetPasswordOtp stores hashed OTP in passwordResetOtps and sends email", async (t) => {
  let savedCollection = "";
  let savedDocId = "";
  let savedDoc: Record<string, unknown> | null = null;

  t.mock.method(adminAuth, "getUserByEmail", async () => ({
    uid: "uid-2",
    email: "user@alongio.app",
    disabled: false,
  }));
  t.mock.method(adminDb, "collection", (name: string) => {
    savedCollection = name;
    return {
      doc: (id: string) => {
        savedDocId = id;
        return {
          get: async () => ({ exists: false }),
          set: async (doc: Record<string, unknown>) => {
            savedDoc = doc;
          },
        };
      },
    };
  });
  const sendMock = t.mock.method(resend.emails, "send", async () => ({
    data: { id: "email-1" },
    error: null,
  }));

  const { res, result } = createMockRes();
  await sendResetPasswordOtp({ body: { email: "  USER@Alongio.app " } } as Request, res);

  assert.equal(result.statusCode, 200);
  assert.equal(savedCollection, "passwordResetOtps");
  assert.equal(savedDocId, "uid-2");
  assert.ok(savedDoc);
  assert.match(String((savedDoc as { hash: string }).hash), /^[a-f0-9]{64}$/);
  assert.equal((savedDoc as { attempts: number }).attempts, 0);
  assert.equal(sendMock.mock.callCount(), 1);
  const sentPayload = sendMock.mock.calls[0].arguments[0] as {
    to: string[];
    subject: string;
    html: string;
    text: string;
  };
  assert.deepEqual(sentPayload.to, ["user@alongio.app"]);
  assert.match(sentPayload.subject, /^\d{6} is your Alongio password reset code$/);
  assert.match(sentPayload.html, /Reset Password/);
  assert.match(sentPayload.text, /password reset code/);

  mock.restoreAll();
});
