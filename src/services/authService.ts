import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  reload,
  signInWithEmailAndPassword,
} from "@react-native-firebase/auth";
import {
  ForgotPasswordDTO,
  ForgotPasswordInput,
  LoginDTO,
  LoginInput,
  RegisterDTO,
  RegisterInput,
  ResetPasswordInput,
  SetupProfileInput,
  VerifyOtpInput,
  VerifyResetOtpDTO,
  VerifyResetOtpInput,
} from "@src/interfaces/authInterface";
import { ResType } from "@src/interfaces/responseInterface";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NotificationPreferences,
  UserMode,
  UserProfile,
} from "@src/interfaces/stateInterface";
import { firebaseAuth, firebaseDb } from "@src/utils/firebase";
import {
  errorResponse,
  loginErrorResponse,
  registerErrorResponse,
  resendOtpErrorResponse,
  resetPasswordErrorResponse,
  sendResetOtpErrorResponse,
  successResponse,
  verifyOtpErrorResponse,
} from "@src/utils/serviceHelper";
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "@react-native-firebase/firestore";

const EXPECTED_AUTH_ERROR_CODES = new Set([
  "auth/invalid-credential",
  "auth/wrong-password",
  "auth/user-not-found",
  "auth/invalid-email",
  "auth/email-already-in-use",
  "auth/weak-password",
  "auth/too-many-requests",
]);

const logAuthError = (context: string, error: unknown) => {
  if (!__DEV__) return;
  const code = (error as { code?: unknown })?.code;
  if (typeof code === "string" && EXPECTED_AUTH_ERROR_CODES.has(code)) {
    console.log(`[authService] ${context} failed (${code})`);
    return;
  }
  console.error(`[authService] ${context} error:`, error);
};

export async function login(body: LoginInput): Promise<ResType<LoginDTO>> {
  try {
    const email = body.email.trim();

    if (__DEV__) {
      console.log("[authService] login request:", { email });
    }

    const response = await signInWithEmailAndPassword(
      firebaseAuth,
      email,
      body.password,
    );

    const user = response.user;

    if (!user.emailVerified) {
      await resendOtp().catch(() => null);

      if (__DEV__) {
        console.log("[authService] login nextStep: VerifyEmail", {
          uid: user.uid,
        });
      }

      return successResponse("Please verify your email first!", {
        email: user.email!,
        nextStep: "VerifyEmail",
      });
    }

    const profileSnap = await getDoc(doc(firebaseDb, "profiles", user.uid));
    const profile = profileSnap.data();

    if (!profile?.username?.trim()) {
      if (__DEV__) {
        console.log("[authService] login nextStep: ProfileSetup", {
          uid: user.uid,
        });
      }

      return successResponse("Let's finish setting up your profile!", {
        email: user.email!,
        nextStep: "ProfileSetup",
      });
    }

    if (!profile?.mode) {
      if (__DEV__) {
        console.log("[authService] login nextStep: SpaceSetup", {
          uid: user.uid,
        });
      }

      return successResponse("Let's finish setting up your space!", {
        email: user.email!,
        nextStep: "SpaceSetup",
      });
    }

    if (__DEV__) {
      console.log("[authService] login success:", { uid: user.uid });
    }

    return successResponse("Login success!", {
      email: user.email!,
      nextStep: undefined,
    });
  } catch (error) {
    logAuthError("login", error);

    throw loginErrorResponse(error);
  }
}

export async function register(
  body: RegisterInput,
): Promise<ResType<RegisterDTO>> {
  try {
    const trimmedEmail = body.email.trim().toLowerCase();

    if (__DEV__) {
      console.log("[authService] register request:", { email: trimmedEmail });
    }

    const response = await createUserWithEmailAndPassword(
      firebaseAuth,
      trimmedEmail,
      body.password,
    );

    const { uid, email } = response.user;
    const token = await response.user.getIdToken();
    const url = `${process.env.EXPO_PUBLIC_API_URL}/auth/send-otp`;

    try {
      if (__DEV__) {
        console.log("[authService] register send-otp request:", { url, uid });
      }

      const response2 = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await response2.json().catch(() => null);

      if (__DEV__) {
        console.log("[authService] register send-otp response:", {
          status: response2.status,
          ok: response2.ok,
          message: json?.message,
        });
      }

      if (!response2.ok) {
        return successResponse(
          "Account created, but we couldn't send the code. Tap Resend code.",
          {
            id: uid,
            email: email ?? trimmedEmail,
            otpSent: false,
          },
        );
      }

      return successResponse("Verification code sent!", {
        id: uid,
        email: email ?? trimmedEmail,
        otpSent: true,
      });
    } catch (otpError) {
      if (__DEV__) {
        console.error("[authService] register send-otp error:", otpError);
      }

      // Account already exists in Firebase; proceed to VerifyEmail so user can tap Resend.
      return successResponse(
        "Account created, but we couldn't send the code. Tap Resend code.",
        {
          id: uid,
          email: email ?? trimmedEmail,
          otpSent: false,
        },
      );
    }
  } catch (error) {
    logAuthError("register", error);

    throw registerErrorResponse(error);
  }
}

export async function resendOtp(): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    const token = await user.getIdToken();
    const url = `${process.env.EXPO_PUBLIC_API_URL}/auth/send-otp`;

    if (__DEV__) {
      console.log("[authService] resendOtp request:", { url, uid: user.uid });
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const json = await response.json().catch(() => null);

    if (__DEV__) {
      console.log("[authService] resendOtp response:", {
        status: response.status,
        ok: response.ok,
        message: json?.message,
      });
    }

    if (!response.ok) {
      throw { status: response.status, response: json };
    }

    return successResponse("Verification code resent!");
  } catch (error) {
    if (__DEV__) {
      console.error("[authService] resendOtp error:", error);
    }

    throw resendOtpErrorResponse(error);
  }
}

export async function sendResetOtp(
  body: ForgotPasswordInput,
): Promise<ResType<ForgotPasswordDTO>> {
  try {
    const email = body.email.trim().toLowerCase();
    const url = `${process.env.EXPO_PUBLIC_API_URL}/auth/send-reset-otp`;

    if (__DEV__) {
      console.log("[authService] sendResetOtp request:", { url, email });
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const json = await response.json().catch(() => null);

    if (__DEV__) {
      console.log("[authService] sendResetOtp response:", {
        status: response.status,
        ok: response.ok,
        message: json?.message,
      });
    }

    if (!response.ok) {
      throw { status: response.status, response: json };
    }

    return successResponse(
      json?.message ??
        "If an account with that email exists, a reset code has been sent.",
      { email },
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[authService] sendResetOtp error:", error);
    }

    throw sendResetOtpErrorResponse(error);
  }
}

export async function verifyResetOtp(
  body: VerifyResetOtpInput,
): Promise<ResType<VerifyResetOtpDTO>> {
  try {
    const email = body.email.trim().toLowerCase();
    const code = body.otp.join("");
    const url = `${process.env.EXPO_PUBLIC_API_URL}/auth/verify-reset-otp`;

    if (__DEV__) {
      console.log("[authService] verifyResetOtp request:", { url, email });
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, code }),
    });

    const json = await response.json().catch(() => null);

    if (__DEV__) {
      console.log("[authService] verifyResetOtp response:", {
        status: response.status,
        ok: response.ok,
        message: json?.message,
      });
    }

    if (!response.ok) {
      throw { status: response.status, response: json };
    }

    const token = json?.data?.token;
    if (typeof token !== "string" || !token) {
      throw new Error("Missing reset token from server.");
    }

    return successResponse(json?.message ?? "Reset code verified!", { token });
  } catch (error) {
    if (__DEV__) {
      console.error("[authService] verifyResetOtp error:", error);
    }

    throw verifyOtpErrorResponse(error);
  }
}

export async function resetPassword(
  body: ResetPasswordInput,
): Promise<ResType> {
  try {
    if (__DEV__) {
      console.log("[authService] resetPassword request: confirmPasswordReset");
    }

    await confirmPasswordReset(firebaseAuth, body.token, body.password);

    if (__DEV__) {
      console.log("[authService] resetPassword success");
    }

    return successResponse("Your new password is ready. Log in to continue.");
  } catch (error) {
    if (__DEV__) {
      console.error("[authService] resetPassword error:", error);
    }

    throw resetPasswordErrorResponse(error);
  }
}

export async function verifyOtp(body: VerifyOtpInput): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    const token = await user.getIdToken();
    const code = body.otp.join("");
    const url = `${process.env.EXPO_PUBLIC_API_URL}/auth/verify-otp`;

    if (__DEV__) {
      console.log("[authService] verifyOtp request:", { url, uid: user.uid });
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ code }),
    });

    const json = await response.json().catch(() => null);

    if (__DEV__) {
      console.log("[authService] verifyOtp response:", {
        status: response.status,
        ok: response.ok,
        message: json?.message,
      });
    }

    if (!response.ok) {
      throw { status: response.status, response: json };
    }

    await reload(user);
    await user.getIdToken(true);

    return successResponse("Email verified");
  } catch (error) {
    if (__DEV__) {
      console.error("[authService] verifyOtp error:", error);
    }

    throw verifyOtpErrorResponse(error);
  }
}

export async function setupProfile(body: SetupProfileInput): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    const username = body.username?.trim() ?? "";
    if (!username) {
      throw { message: "Display name must be filled!" };
    }

    let profileUrl: string | null = body.profile_pic ?? null;

    if (__DEV__) {
      console.log("[authService] setupProfile request:", {
        uid: user.uid,
        hasPhoto: Boolean(profileUrl),
      });
    }

    if (profileUrl && profileUrl.startsWith("data:")) {
      const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        throw new Error("Cloudinary upload is not configured.");
      }

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file: profileUrl,
            upload_preset: uploadPreset,
          }),
        },
      );

      const json = await uploadResponse.json().catch(() => null);

      if (__DEV__) {
        console.log("[authService] setupProfile cloudinary response:", {
          status: uploadResponse.status,
          ok: uploadResponse.ok,
          hasUrl: Boolean(json?.secure_url),
        });
      }

      if (!uploadResponse.ok || typeof json?.secure_url !== "string") {
        throw {
          status: uploadResponse.status,
          message: "Couldn't upload your profile photo. Please try again.",
        };
      }

      profileUrl = json.secure_url;
    }

    await setDoc(
      doc(firebaseDb, "profiles", user.uid),
      {
        email: user.email,
        username,
        profile_pic: profileUrl,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    if (__DEV__) {
      console.log("[authService] setupProfile saved:", {
        uid: user.uid,
        hasPhoto: Boolean(profileUrl),
      });
    }

    return successResponse("Profile saved!");
  } catch (error) {
    if (__DEV__) {
      console.error("[authService] setupProfile error:", error);
    }

    const errMsg = (error as { message?: unknown })?.message;
    const customMessage =
      typeof errMsg === "string" &&
      (errMsg.includes("profile photo") || errMsg.includes("Display name"))
        ? errMsg
        : "Couldn't save your profile. Please try again.";

    throw errorResponse(error, customMessage);
  }
}

export async function setupSpace(body: UserMode): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    if (body !== "personal" && body !== "couple") {
      throw { message: "Please select a space mode." };
    }

    if (__DEV__) {
      console.log("[authService] setupSpace request:", {
        uid: user.uid,
        mode: body,
      });
    }

    await setDoc(
      doc(firebaseDb, "profiles", user.uid),
      {
        mode: body,
        coupleId: null,
        activeInviteCode: null,
        notifications: DEFAULT_NOTIFICATION_PREFERENCES,
        personalizeSparks: true,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    if (__DEV__) {
      console.log("[authService] setupSpace saved:", {
        uid: user.uid,
        mode: body,
      });
    }

    return successResponse("Your space is ready!");
  } catch (error) {
    if (__DEV__) {
      console.error("[authService] setupSpace error:", error);
    }

    throw errorResponse(error, "Couldn't save your space. Please try again.");
  }
}

export function subscribeUserProfile(
  uid: string,
  onChange: (profile: UserProfile | null) => void,
): () => void {
  return onSnapshot(
    doc(firebaseDb, "profiles", uid),
    (snap) => {
      if (!snap.exists()) {
        onChange(null);
        return;
      }

      const data = snap.data();
      const mode: UserMode = data?.mode === "couple" ? "couple" : "personal";
      const rawNotifs = data?.notifications ?? {};
      const notifications: NotificationPreferences = {
        taskReminders:
          typeof rawNotifs.taskReminders === "boolean"
            ? rawNotifs.taskReminders
            : DEFAULT_NOTIFICATION_PREFERENCES.taskReminders,
        sharedActivity:
          typeof rawNotifs.sharedActivity === "boolean"
            ? rawNotifs.sharedActivity
            : DEFAULT_NOTIFICATION_PREFERENCES.sharedActivity,
        sharedDiary:
          typeof rawNotifs.sharedDiary === "boolean"
            ? rawNotifs.sharedDiary
            : DEFAULT_NOTIFICATION_PREFERENCES.sharedDiary,
        sparkReminders:
          typeof rawNotifs.sparkReminders === "boolean"
            ? rawNotifs.sparkReminders
            : DEFAULT_NOTIFICATION_PREFERENCES.sparkReminders,
        partnerUpdates:
          typeof rawNotifs.partnerUpdates === "boolean"
            ? rawNotifs.partnerUpdates
            : DEFAULT_NOTIFICATION_PREFERENCES.partnerUpdates,
        togetherGrowth:
          typeof rawNotifs.togetherGrowth === "boolean"
            ? rawNotifs.togetherGrowth
            : DEFAULT_NOTIFICATION_PREFERENCES.togetherGrowth,
      };

      onChange({
        email: typeof data?.email === "string" ? data.email : null,
        username: typeof data?.username === "string" ? data.username : null,
        profile_pic:
          typeof data?.profile_pic === "string" ? data.profile_pic : null,
        mode,
        coupleId: typeof data?.coupleId === "string" ? data.coupleId : null,
        activeInviteCode:
          typeof data?.activeInviteCode === "string"
            ? data.activeInviteCode
            : null,
        notifications,
        personalizeSparks:
          typeof data?.personalizeSparks === "boolean"
            ? data.personalizeSparks
            : true,
      });
    },
    (error) => {
      if (__DEV__) {
        console.error("[authService] subscribeUserProfile error:", error);
      }
      onChange(null);
    },
  );
}
