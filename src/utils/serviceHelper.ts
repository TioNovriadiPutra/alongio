import { ResType } from "@src/interfaces/responseInterface";

export function successResponse<T = any>(
  message: string,
  data?: T,
): ResType<T> {
  return {
    success: true,
    message,
    data: data || null,
  };
}

type FirebaseLikeError = {
  code?: string;
  message?: string;
  nativeErrorCode?: string;
  nativeErrorMessage?: string;
  userInfo?: {
    code?: string;
    message?: string;
    nativeErrorCode?: string;
    nativeErrorMessage?: string;
  };
};

const getFirebaseErrorDetails = (error: unknown) => {
  const err = (error ?? {}) as FirebaseLikeError;
  const rawCode = (
    err.code ||
    err.userInfo?.code ||
    err.nativeErrorCode ||
    err.userInfo?.nativeErrorCode ||
    ""
  ).toLowerCase();
  const normalizedCode = rawCode
    .replace(/^auth\//, "")
    .replace(/^firestore\//, "")
    .replace(/^error_/, "")
    .replace(/_/g, "-");
  const rawMessage = [
    err.message,
    err.nativeErrorMessage,
    err.userInfo?.message,
    err.userInfo?.nativeErrorMessage,
  ]
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .join(" ")
    .toLowerCase();

  return { rawCode, normalizedCode, rawMessage };
};

export const mapLoginError = (error: unknown): string => {
  const { rawCode, normalizedCode, rawMessage } = getFirebaseErrorDetails(error);

  switch (normalizedCode) {
    case "invalid-credential":
    case "invalid-login-credentials":
    case "wrong-password":
    case "user-not-found":
      return "Email or password is incorrect.";
    case "invalid-email":
      return "Enter an email like name@example.com.";
    case "user-disabled":
      return "This account has been disabled.";
    case "too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "network-request-failed":
    case "unavailable":
      return "Check your connection and try again.";
    case "permission-denied":
      return "Couldn't load your profile. Please try again.";
  }

  // Firebase Android SDK often wraps credential/rate-limit errors under auth/internal-error or auth/unknown.
  if (
    rawMessage.includes("invalid_login_credentials") ||
    rawMessage.includes("invalid_credential") ||
    rawMessage.includes("invalid-credential") ||
    rawMessage.includes("wrong_password") ||
    rawMessage.includes("wrong-password") ||
    rawMessage.includes("user_not_found") ||
    rawMessage.includes("user-not-found") ||
    rawMessage.includes("supplied auth credential is incorrect") ||
    rawMessage.includes("supplied auth credential is malformed") ||
    rawMessage.includes("password is invalid") ||
    rawMessage.includes("no user record")
  ) {
    return "Email or password is incorrect.";
  }

  if (
    rawMessage.includes("invalid_email") ||
    rawMessage.includes("invalid-email") ||
    rawMessage.includes("badly formatted")
  ) {
    return "Enter an email like name@example.com.";
  }

  if (
    rawMessage.includes("user_disabled") ||
    rawMessage.includes("user-disabled") ||
    rawMessage.includes("has been disabled")
  ) {
    return "This account has been disabled.";
  }

  if (
    rawMessage.includes("too_many_attempts") ||
    rawMessage.includes("too_many_requests") ||
    rawMessage.includes("too-many-requests") ||
    rawMessage.includes("blocked all requests") ||
    rawMessage.includes("unusual activity")
  ) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  if (
    rawMessage.includes("network-request-failed") ||
    rawMessage.includes("network_error") ||
    rawMessage.includes("network error") ||
    rawMessage.includes("unable to resolve host") ||
    rawMessage.includes("timeout") ||
    rawMessage.includes("unavailable")
  ) {
    return "Check your connection and try again.";
  }

  if (
    rawMessage.includes("permission-denied") ||
    rawMessage.includes("permission_denied") ||
    rawMessage.includes("insufficient permissions")
  ) {
    return "Couldn't load your profile. Please try again.";
  }

  if (__DEV__) {
    console.warn("[Alongio] Unmapped login error:", {
      code: rawCode,
      message: rawMessage,
    });
  }

  return "Couldn't log in. Please try again.";
};

export const mapRegisterError = (error: unknown): string => {
  const { rawCode, normalizedCode, rawMessage } = getFirebaseErrorDetails(error);

  switch (normalizedCode) {
    case "email-already-in-use":
      return "This email is already registered.";
    case "invalid-email":
      return "Enter an email like name@example.com.";
    case "weak-password":
      return "Password is too weak. Use at least 8 characters.";
    case "operation-not-allowed":
      return "Sign-up is currently unavailable. Please try again later.";
    case "too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "network-request-failed":
      return "Check your connection and try again.";
  }

  if (
    rawMessage.includes("email_exists") ||
    rawMessage.includes("email-already-in-use") ||
    rawMessage.includes("already in use")
  ) {
    return "This email is already registered.";
  }

  if (
    rawMessage.includes("invalid_email") ||
    rawMessage.includes("invalid-email") ||
    rawMessage.includes("badly formatted")
  ) {
    return "Enter an email like name@example.com.";
  }

  if (rawMessage.includes("weak_password") || rawMessage.includes("weak-password")) {
    return "Password is too weak. Use at least 8 characters.";
  }

  if (
    rawMessage.includes("too_many_attempts") ||
    rawMessage.includes("too_many_requests") ||
    rawMessage.includes("too-many-requests")
  ) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  if (
    rawMessage.includes("network-request-failed") ||
    rawMessage.includes("network_error") ||
    rawMessage.includes("network error") ||
    rawMessage.includes("unable to resolve host") ||
    rawMessage.includes("timeout")
  ) {
    return "Check your connection and try again.";
  }

  if (__DEV__) {
    console.warn("[Alongio] Unmapped register error:", {
      code: rawCode,
      message: rawMessage,
    });
  }

  return "Couldn't create account. Please try again.";
};

export const mapResendOtpError = (error: unknown): string => {
  const err = error as { status?: number; code?: string; message?: string };

  switch (err?.status) {
    case 401:
      return "Your session has expired. Please log in again.";
    case 429:
      return "Please wait a moment before requesting a new code.";
    case 500:
    case 502:
      return "Couldn't send the code right now. Please try again.";
  }

  if (
    err?.code === "auth/network-request-failed" ||
    err?.message?.toLowerCase().includes("fetch") ||
    err?.message?.toLowerCase().includes("network")
  ) {
    return "Check your connection and try again.";
  }

  return "Couldn't resend code. Please try again.";
};

export const mapSendResetOtpError = (error: unknown): string => {
  const err = error as { status?: number; code?: string; message?: string };

  switch (err?.status) {
    case 400:
      return "Enter an email like name@example.com.";
    case 429:
      return "Please wait a moment before requesting a new code.";
    case 500:
    case 502:
      return "Couldn't send the reset code right now. Please try again.";
  }

  if (
    err?.code === "auth/network-request-failed" ||
    err?.message?.toLowerCase().includes("fetch") ||
    err?.message?.toLowerCase().includes("network")
  ) {
    return "Check your connection and try again.";
  }

  return "Couldn't send reset code. Please try again.";
};

export const mapVerifyOtpError = (error: unknown): string => {
  const err = error as { status?: number; code?: string; message?: string };

  switch (err?.status) {
    case 400:
      return "Incorrect verification code.";
    case 401:
      return "Your session has expired. Please log in again.";
    case 404:
      return "Code not found. Please request a new one.";
    case 410:
      return "Code has expired. Please request a new one.";
    case 429:
      return "Too many wrong attempts. Please request a new code.";
    case 500:
    case 502:
      return "Verification failed. Please try again.";
  }

  if (
    err?.code === "auth/network-request-failed" ||
    err?.message?.toLowerCase().includes("fetch") ||
    err?.message?.toLowerCase().includes("network")
  ) {
    return "Check your connection and try again.";
  }

  return "Verification failed. Please try again.";
};

export const mapResetPasswordError = (error: unknown): string => {
  const { rawCode, normalizedCode, rawMessage } = getFirebaseErrorDetails(error);

  switch (normalizedCode) {
    case "expired-action-code":
      return "Your reset session has expired. Please request a new code.";
    case "invalid-action-code":
      return "This reset session is invalid or has already been used.";
    case "weak-password":
      return "Password is too weak. Use at least 8 characters.";
    case "user-disabled":
      return "This account has been disabled.";
    case "user-not-found":
      return "Account not found.";
    case "too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "network-request-failed":
      return "Check your connection and try again.";
  }

  if (
    rawMessage.includes("expired_oob_code") ||
    rawMessage.includes("expired-action-code") ||
    rawMessage.includes("code has expired")
  ) {
    return "Your reset session has expired. Please request a new code.";
  }

  if (
    rawMessage.includes("invalid_oob_code") ||
    rawMessage.includes("invalid-action-code") ||
    rawMessage.includes("already been used")
  ) {
    return "This reset session is invalid or has already been used.";
  }

  if (rawMessage.includes("weak_password") || rawMessage.includes("weak-password")) {
    return "Password is too weak. Use at least 8 characters.";
  }

  if (
    rawMessage.includes("network-request-failed") ||
    rawMessage.includes("network_error") ||
    rawMessage.includes("network error") ||
    rawMessage.includes("timeout")
  ) {
    return "Check your connection and try again.";
  }

  if (__DEV__) {
    console.warn("[Alongio] Unmapped reset password error:", {
      code: rawCode,
      message: rawMessage,
    });
  }

  return "Couldn't reset your password. Please try again.";
};

export const mapError = (error: unknown, message: string): string => {
  const err = error as { status?: number; code?: string; message?: string };

  switch (err.status) {
    case 401:
      return "Your session has expired. Please log in again.";
    case 500:
      return "Something wrong with the system. Please try again later.";
  }

  return message;
};

export function loginErrorResponse(error: unknown) {
  return {
    success: false,
    message: mapLoginError(error),
    data: error,
  };
}

export function registerErrorResponse(error: unknown) {
  const err = error as { status?: number; response?: ResType };

  if (err?.response?.success === false) return err.response;

  return {
    success: false,
    message: mapRegisterError(error),
    data: error,
  };
}

export function resendOtpErrorResponse(error: unknown) {
  const err = error as { status?: number; response?: ResType };

  if (err?.response?.success === false) return err.response;

  return {
    success: false,
    message: mapResendOtpError(error),
    data: error,
  };
}

export function sendResetOtpErrorResponse(error: unknown) {
  const err = error as { status?: number; response?: ResType };

  if (err?.response?.success === false) return err.response;

  return {
    success: false,
    message: mapSendResetOtpError(error),
    data: error,
  };
}

export function verifyOtpErrorResponse(error: unknown) {
  const err = error as { status?: number; response?: ResType };

  if (err?.response?.success === false) return err.response;

  return {
    success: false,
    message: mapVerifyOtpError(error),
    data: error,
  };
}

export function resetPasswordErrorResponse(error: unknown) {
  return {
    success: false,
    message: mapResetPasswordError(error),
    data: error,
  };
}

export function errorResponse(error: unknown, message: string) {
  return {
    success: false,
    message: mapError(error, message),
    data: error,
  };
}
