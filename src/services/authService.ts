import {
  createUserWithEmailAndPassword,
  reload,
  signInWithEmailAndPassword,
} from "@react-native-firebase/auth";
import {
  LoginInput,
  RegisterDTO,
  RegisterInput,
  VerifyOtpInput,
} from "@src/interfaces/authInterface";
import { ResType } from "@src/interfaces/responseInterface";
import { firebaseAuth } from "@src/utils/firebase";
import {
  loginErrorResponse,
  registerErrorResponse,
  resendOtpErrorResponse,
  successResponse,
  verifyOtpErrorResponse,
} from "@src/utils/serviceHelper";

export async function login(body: LoginInput): Promise<ResType> {
  try {
    await signInWithEmailAndPassword(firebaseAuth, body.email, body.password);

    return successResponse("Login success!");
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
