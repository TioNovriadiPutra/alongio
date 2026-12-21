import crypto from "crypto";
import { env } from "../config/env";
import { AuthenticatedRequest } from "../middlewares/verifyFirebaseToken";
import { Request, Response } from "express";
import { adminAuth, adminDb } from "../config/firebase";
import { resend } from "../config/resend";
import { renderOtpEmail } from "../templates/otpEmailTemplate";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 menit
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 detik
const MAX_ATTEMPTS = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_OTP_SENT_MESSAGE =
  "If an account with that email exists, a reset code has been sent.";

interface OtpDocument {
  hash: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

function hashOtp(uid: string, code: string, purpose?: "reset") {
  const payload = purpose ? `${purpose}:${uid}:${code}` : `${uid}:${code}`;
  return crypto
    .createHmac("sha256", env.otpSecret)
    .update(payload)
    .digest("hex");
}

function isFirebaseErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  );
}

export async function sendOtp(req: AuthenticatedRequest, res: Response) {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "User email not found!",
        data: {},
      });
    }

    const otpRef = adminDb.collection("emailOtps").doc(uid);
    const existing = await otpRef.get();

    if (existing.exists) {
      const lastSentAt = existing.data()?.lastSentAt as number;

      if (Date.now() - lastSentAt < RESEND_COOLDOWN_MS) {
        return res.status(429).json({
          success: false,
          message: "Please wait a moment before requesting a new code!",
          data: {},
        });
      }
    }

    const code = crypto.randomInt(100000, 1000000).toString();

    await otpRef.set({
      hash: hashOtp(uid, code),
      expiresAt: Date.now() + OTP_TTL_MS,
      lastSentAt: Date.now(),
      attempts: 0,
    });

    const emailContent = renderOtpEmail(code);

    const { error } = await resend.emails.send({
      from: env.resendFrom,
      to: [email],
      subject: `${code} is your Alongio verification code`,
      html: emailContent.html,
      text: emailContent.text,
    });

    if (error) {
      console.error("[Resend error]", error);
      return res.status(502).json({
        success: false,
        message: "Failed to send verification email!",
        data: {},
      });
    }

    return res.status(200).json({
      success: true,
      message: "Verification code sent!",
      data: {},
    });
  } catch (error) {
    console.error("[sendOtp error]", error);
    return res.status(500).json({
      success: false,
      message: "Could not send verification code.",
      data: {},
    });
  }
}

export async function verifyOtp(req: AuthenticatedRequest, res: Response) {
  try {
    const uid = req.user!.uid;

    const { code } = req.body as { code?: string };

    if (!code || !/^\d{6}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit code.",
        data: {},
      });
    }

    const otpRef = adminDb.collection("emailOtps").doc(uid);
    const snap = await otpRef.get();

    if (!snap.exists) {
      return res.status(400).json({
        success: false,
        message: "Code not found. Please request a new one.",
        data: {},
      });
    }

    const data = snap.data() as OtpDocument;

    if (Date.now() > data.expiresAt) {
      await otpRef.delete();

      return res.status(400).json({
        success: false,
        message: "Code has expired. Please request a new one.",
        data: {},
      });
    }

    if (data.attempts >= MAX_ATTEMPTS) {
      await otpRef.delete();

      return res.status(429).json({
        success: false,
        message: "Too many wrong attempts. Request a new code.",
        data: {},
      });
    }

    const incomingHash = Buffer.from(hashOtp(uid, code), "hex");
    const storedHash = Buffer.from(data.hash, "hex");
    const isMatch =
      incomingHash.length === storedHash.length &&
      crypto.timingSafeEqual(incomingHash, storedHash);

    if (!isMatch) {
      const nextAttempts = data.attempts + 1;
      if (nextAttempts >= MAX_ATTEMPTS) {
        await otpRef.delete();

        return res.status(429).json({
          success: false,
          message: "Too many wrong attempts. Request a new code.",
          data: {},
        });
      }

      await otpRef.update({ attempts: nextAttempts });

      return res.status(400).json({
        success: false,
        message: "Incorrect verification code.",
        data: {},
      });
    }

    await adminAuth.updateUser(uid, { emailVerified: true });
    await otpRef.delete();

    return res.status(200).json({
      success: true,
      message: "Email verified!",
      data: {},
    });
  } catch (error) {
    console.error("[verifyOtp error]", error);
    return res.status(500).json({
      success: false,
      message: "Verification failed. Please try again.",
      data: {},
    });
  }
}

export async function sendResetPasswordOtp(req: Request, res: Response) {
  try {
    const rawEmail = (req.body as { email?: unknown } | undefined)?.email;
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
        data: {},
      });
    }

    let user;
    try {
      user = await adminAuth.getUserByEmail(email);
    } catch (error) {
      if (isFirebaseErrorCode(error, "auth/user-not-found")) {
        return res.status(200).json({
          success: true,
          message: RESET_OTP_SENT_MESSAGE,
          data: {},
        });
      }
      throw error;
    }

    if (user.disabled) {
      return res.status(200).json({
        success: true,
        message: RESET_OTP_SENT_MESSAGE,
        data: {},
      });
    }

    const otpRef = adminDb.collection("passwordResetOtps").doc(user.uid);
    const existing = await otpRef.get();

    if (existing.exists) {
      const existingData = existing.data() as OtpDocument | undefined;

      if (existingData && Date.now() - existingData.lastSentAt < RESEND_COOLDOWN_MS) {
        return res.status(429).json({
          success: false,
          message: "Please wait a moment before requesting a new code!",
          data: {},
        });
      }
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const now = Date.now();

    const otpDoc: OtpDocument = {
      hash: hashOtp(user.uid, code, "reset"),
      expiresAt: now + OTP_TTL_MS,
      lastSentAt: now,
      attempts: 0,
    };

    await otpRef.set(otpDoc);

    const emailContent = renderOtpEmail(code, "reset-password");

    const { error } = await resend.emails.send({
      from: env.resendFrom,
      to: [user.email ?? email],
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    if (error) {
      console.error("[Resend reset OTP error]", error);
      return res.status(502).json({
        success: false,
        message: "Failed to send password reset email!",
        data: {},
      });
    }

    return res.status(200).json({
      success: true,
      message: RESET_OTP_SENT_MESSAGE,
      data: {},
    });
  } catch (error) {
    console.error("[sendResetPasswordOtp error]", error);
    return res.status(500).json({
      success: false,
      message: "Could not send password reset code.",
      data: {},
    });
  }
}

export async function verifyResetPasswordOtp(req: Request, res: Response) {
  try {
    const body = req.body as { email?: unknown; code?: unknown } | undefined;
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body?.code === "string" ? body.code.trim() : "";

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
        data: {},
      });
    }

    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit code.",
        data: {},
      });
    }

    let user;
    try {
      user = await adminAuth.getUserByEmail(email);
    } catch (error) {
      if (isFirebaseErrorCode(error, "auth/user-not-found")) {
        return res.status(400).json({
          success: false,
          message: "Incorrect or expired reset code.",
          data: {},
        });
      }
      throw error;
    }

    if (user.disabled) {
      return res.status(400).json({
        success: false,
        message: "Incorrect or expired reset code.",
        data: {},
      });
    }

    const otpRef = adminDb.collection("passwordResetOtps").doc(user.uid);
    const snap = await otpRef.get();

    if (!snap.exists) {
      return res.status(400).json({
        success: false,
        message: "Incorrect or expired reset code.",
        data: {},
      });
    }

    const data = snap.data() as OtpDocument;

    if (Date.now() > data.expiresAt) {
      await otpRef.delete();

      return res.status(400).json({
        success: false,
        message: "Code has expired. Please request a new one.",
        data: {},
      });
    }

    if (data.attempts >= MAX_ATTEMPTS) {
      await otpRef.delete();

      return res.status(429).json({
        success: false,
        message: "Too many wrong attempts. Please request a new code.",
        data: {},
      });
    }

    const incomingHash = Buffer.from(hashOtp(user.uid, code, "reset"), "hex");
    const storedHash = Buffer.from(data.hash, "hex");
    const isMatch =
      incomingHash.length === storedHash.length &&
      crypto.timingSafeEqual(incomingHash, storedHash);

    if (!isMatch) {
      const nextAttempts = data.attempts + 1;
      if (nextAttempts >= MAX_ATTEMPTS) {
        await otpRef.delete();

        return res.status(429).json({
          success: false,
          message: "Too many wrong attempts. Please request a new code.",
          data: {},
        });
      }

      await otpRef.update({ attempts: nextAttempts });

      return res.status(400).json({
        success: false,
        message: "Incorrect reset code.",
        data: {},
      });
    }

    const resetLink = await adminAuth.generatePasswordResetLink(
      user.email ?? email,
    );
    const oobCode = new URL(resetLink).searchParams.get("oobCode");

    if (!oobCode) {
      throw new Error("Missing oobCode in generated password reset link");
    }

    await otpRef.delete();

    return res.status(200).json({
      success: true,
      message: "Reset code verified!",
      data: { token: oobCode },
    });
  } catch (error) {
    console.error("[verifyResetPasswordOtp error]", error);
    return res.status(500).json({
      success: false,
      message: "Verification failed. Please try again.",
      data: {},
    });
  }
}
