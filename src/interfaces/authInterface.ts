import { AuthStackParamList } from "@src/utils/navigation";

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  nextStep?: Extract<
    keyof AuthStackParamList,
    "VerifyEmail" | "ProfileSetup" | "SpaceSetup"
  >;
}

export interface RegisterInput {
  email: string;
  password: string;
  confirm_password: string;
}

export interface RegisterDTO {
  id: string;
  email: string;
}

export interface VerifyOtpInput {
  otp: string[];
}

export interface SetupProfileInput {
  profile_pic: string | null;
  username: string;
}
