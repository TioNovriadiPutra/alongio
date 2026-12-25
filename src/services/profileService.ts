import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut,
  updatePassword,
} from "@react-native-firebase/auth";
import {
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "@react-native-firebase/firestore";
import { ResType } from "@src/interfaces/responseInterface";
import {
  NotificationPreferences,
  UserMode,
} from "@src/interfaces/stateInterface";
import { firebaseAuth, firebaseDb } from "@src/utils/firebase";
import { mapError, successResponse } from "@src/utils/serviceHelper";

export type UpdateProfileInput = {
  username: string;
  profile_pic: string | null;
};

export type ChangeAccountPasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export async function updateExperienceMode(
  mode: UserMode,
): Promise<ResType<UserMode>> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    // Only update mode so partner connection (coupleId) remains untouched.
    await setDoc(
      doc(firebaseDb, "profiles", user.uid),
      {
        mode,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    return successResponse(
      mode === "personal"
        ? "Switched to Personal Mode"
        : "Switched to Couple Mode",
      mode,
    );
  } catch (error) {
    throw mapError(
      error,
      "Couldn't switch your experience mode. Please try again.",
    );
  }
}

export async function updateProfile(
  body: UpdateProfileInput,
  coupleId: string | null = null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    const trimmedName = body.username.trim();
    if (!trimmedName) {
      throw new Error("Enter a display name to save.");
    }

    let nextPhotoUrl = body.profile_pic;

    if (nextPhotoUrl && nextPhotoUrl.startsWith("data:")) {
      const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file: nextPhotoUrl,
            upload_preset: uploadPreset,
          }),
        },
      );

      const json = await response.json();
      if (!response.ok || !json?.secure_url) {
        throw new Error("Couldn't upload your profile photo.");
      }

      nextPhotoUrl = json.secure_url;
    }

    await setDoc(
      doc(firebaseDb, "profiles", user.uid),
      {
        username: trimmedName,
        ...(nextPhotoUrl !== undefined ? { profile_pic: nextPhotoUrl } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    if (coupleId) {
      try {
        await updateDoc(doc(firebaseDb, "couples", coupleId), {
          [`members.${user.uid}.name`]: trimmedName,
          ...(nextPhotoUrl !== undefined
            ? { [`members.${user.uid}.photo`]: nextPhotoUrl }
            : {}),
          updatedAt: serverTimestamp(),
        });
        if (__DEV__) {
          console.log("[profileService] synced profile to couple:", coupleId);
        }
      } catch (syncError) {
        // Non-blocking: couple may have just been disconnected while saving profile.
        if (__DEV__) {
          console.error(
            "[profileService] couple member sync skipped:",
            syncError,
          );
        }
      }
    }

    if (__DEV__) {
      console.log("[profileService] updateProfile ok");
    }

    return successResponse("Your profile changes are saved.");
  } catch (error) {
    if (__DEV__) {
      console.error("[profileService] updateProfile error:", error);
    }
    throw mapError(error, "Couldn't save your profile. Please try again.");
  }
}

export async function changeAccountPassword(
  body: ChangeAccountPasswordInput,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user || !user.email) throw { status: 401 };

    const credential = EmailAuthProvider.credential(
      user.email,
      body.currentPassword,
    );
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, body.newPassword);

    return successResponse("Your new password is ready to use.");
  } catch (error: any) {
    const code = error?.code;

    if (
      code === "auth/wrong-password" ||
      code === "auth/invalid-credential" ||
      code === "auth/invalid-login-credentials"
    ) {
      throw new Error("Your current password is incorrect.");
    }

    if (code === "auth/weak-password") {
      throw new Error("Use at least 8 characters for the new password.");
    }

    if (code === "auth/too-many-requests") {
      throw new Error("Too many attempts. Please try again later.");
    }

    throw mapError(error, "Couldn't update your password. Please try again.");
  }
}

export async function logoutAccount(): Promise<ResType> {
  try {
    await signOut(firebaseAuth);
    return successResponse("You’ve been signed out.");
  } catch (error) {
    throw mapError(error, "Couldn't sign out right now. Please try again.");
  }
}

export async function updateNotificationPreferences(
  notifications: NotificationPreferences,
): Promise<ResType<NotificationPreferences>> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    await setDoc(
      doc(firebaseDb, "profiles", user.uid),
      {
        notifications,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    return successResponse("Notification preferences updated.", notifications);
  } catch (error) {
    throw mapError(
      error,
      "Couldn't save your notification preferences. Please try again.",
    );
  }
}

export async function updatePersonalizeSparks(
  personalizeSparks: boolean,
): Promise<ResType<boolean>> {
  try {
    const user = firebaseAuth.currentUser;

    if (!user) throw { status: 401 };

    await setDoc(
      doc(firebaseDb, "profiles", user.uid),
      {
        personalizeSparks,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    if (__DEV__) {
      console.log("[profileService] updatePersonalizeSparks:", personalizeSparks);
    }

    return successResponse(
      "Spark personalization updated.",
      personalizeSparks,
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[profileService] updatePersonalizeSparks error:", error);
    }
    throw mapError(
      error,
      "Couldn't save your privacy preference. Please try again.",
    );
  }
}
