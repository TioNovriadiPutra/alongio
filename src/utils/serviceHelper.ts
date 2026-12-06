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

export const mapLoginError = (error: unknown): string => {
  const code = (error as { code?: string })?.code ?? "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password is incorrect.";
    case "auth/invalid-email":
      return "Enter an email like name@example.com.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Check your connection and try again.";
    default:
      return "Couldn't log in. Please try again.";
  }
};

export const mapRegisterError = (error: unknown): string => {
  const code = (error as { code?: string })?.code ?? "";

  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already registered.";
    case "auth/invalid-email":
      return "Enter an email like name@example.com.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 8 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Check your connection and try again.";
    default:
      return "Couldn't create account. Please try again.";
  }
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

export function verifyOtpErrorResponse(error: unknown) {
  const err = error as { status?: number; response?: ResType };

  if (err?.response?.success === false) return err.response;

  return {
    success: false,
    message: mapVerifyOtpError(error),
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
