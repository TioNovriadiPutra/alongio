import {
  createUserWithEmailAndPassword,
  reload,
  signInWithEmailAndPassword,
} from "@react-native-firebase/auth";
import {
  LoginDTO,
  LoginInput,
  RegisterDTO,
  RegisterInput,
  SetupProfileInput,
  VerifyOtpInput,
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
  mapError,
  registerErrorResponse,
  resendOtpErrorResponse,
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

export async function login(body: LoginInput): Promise<ResType<LoginDTO>> {
  try {
    const response = await signInWithEmailAndPassword(
      firebaseAuth,
      body.email,
      body.password,
    );

    const user = response.user;

    if (!user.emailVerified) {
      await resendOtp().catch(() => null);

      return successResponse("Please verify your email first!", {
        email: user.email!,
        nextStep: "VerifyEmail",
      });
    }

    const profileSnap = await getDoc(doc(firebaseDb, "profiles", user.uid));
    const profile = profileSnap.data();

    if (!profile?.username?.trim()) {
      return successResponse("Let's finish setting up your profile!", {
        email: user.email!,
        nextStep: "ProfileSetup",
      });
    }

    if (!profile?.mode) {
      return successResponse("Let's finish setting up your space!", {
        email: user.email!,
        nextStep: "SpaceSetup",
      });
    }

    return successResponse("Login success!", {
      email: user.email!,
      nextStep: undefined,
    });
  } catch (error) {
    throw loginErrorResponse(error);
  }
}

export async function register(
  body: RegisterInput,
): Promise<ResType<RegisterDTO>> {
  try {
    const response = await createUserWithEmailAndPassword(
      firebaseAuth,
      body.email.trim(),
      body.password,
    );

    const { uid, email } = response.user;

    const token = await response.user.getIdToken();

    const response2 = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/auth/send-otp`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const json = await response2.json();

    if (!response2.ok) throw json;

    return successResponse("Verification code sent!", {
      id: uid,
      email: email!,
    });
  } catch (error) {
    throw registerErrorResponse(error);
  }
}

export async function resendOtp(): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    const token = await user.getIdToken();

    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/auth/send-otp`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const json = await response.json();

    if (!response.ok) {
      throw { status: response.status, response: json };
    }

    return successResponse("Verification code resent!");
  } catch (error) {
    throw resendOtpErrorResponse(error);
  }
}

export async function verifyOtp(body: VerifyOtpInput): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    const token = await user.getIdToken();

    const code = body.otp.join("");

    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/auth/verify-otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code }),
      },
    );

    const json = await response.json();

    if (!response.ok) {
      throw { status: response.status, response: json };
    }

    await reload(user);

    return successResponse("Email verified");
  } catch (error) {
    throw verifyOtpErrorResponse(error);
  }
}

export async function setupProfile(body: SetupProfileInput): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    const formData = new FormData();

    formData.append("file", {
      uri: body.profile_pic,
      type: "image/jpeg",
      name: `profile_${user.uid}.jpg`,
    } as any);
    formData.append("upload_preset", uploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file: body.profile_pic,
          upload_preset: uploadPreset,
        }),
      },
    );

    const json = await response.json();

    await setDoc(
      doc(firebaseDb, "profiles", user.uid),
      {
        email: user.email,
        username: body.username.trim(),
        profile_pic: json.secure_url,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    return successResponse("Profile saved!");
  } catch (error) {
    throw errorResponse(error, "Couldn't save your profile. Please try again.");
  }
}

export async function setupSpace(body: string): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    await setDoc(
      doc(firebaseDb, "profiles", user.uid),
      {
        mode: body,
        coupleId: null,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    return successResponse("Your space is ready!");
  } catch (error) {
    throw mapError(error, "Couldn't save your space. Please try again.");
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
        mealReminders:
          typeof rawNotifs.mealReminders === "boolean"
            ? rawNotifs.mealReminders
            : DEFAULT_NOTIFICATION_PREFERENCES.mealReminders,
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
        notifications,
      });
    },
    () => {
      onChange(null);
    },
  );
}
