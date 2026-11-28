export interface LoginInput {
  email: string;
  password: string;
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
