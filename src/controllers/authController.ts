import { useNavigation } from "@react-navigation/native";
import {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  SetupProfileInput,
  VerifyOtpInput,
  VerifyResetOtpInput,
} from "@src/interfaces/authInterface";
import { UserMode } from "@src/interfaces/stateInterface";
import {
  login,
  register,
  resendOtp,
  resetPassword,
  sendResetOtp,
  setupProfile,
  setupSpace,
  verifyOtp,
  verifyResetOtp,
} from "@src/services/authService";
import { useLoading, useToast } from "@src/stores/pageStore";
import { AuthNavigationProp } from "@src/utils/navigation";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@src/stores/authStore";

function useAuthController() {
  const { showLoading, hideLoading } = useLoading();
  const showToast = useToast((state) => state.showToast);
  const setReady = useAuthStore((state) => state.setReady);

  const nav = useNavigation<AuthNavigationProp>();

  const loginMutation = useMutation({
    mutationKey: ["login"],
    mutationFn: async (body: LoginInput) => {
      await setReady(false);
      return login(body);
    },
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => {
      if (response.data!.nextStep) {
        showToast("info", response.message);

        if (response.data!.nextStep === "VerifyEmail") {
          nav.navigate("VerifyEmail", {
            email: response.data!.email,
          });
        } else if (response.data!.nextStep === "ProfileSetup") {
          nav.navigate("ProfileSetup");
        } else if (response.data!.nextStep === "SpaceSetup") {
          nav.navigate("SpaceSetup");
        }
      } else {
        setReady(true);
        showToast("success", response.message);
      }
    },
  });

  const registerMutation = useMutation({
    mutationKey: ["register"],
    mutationFn: async (body: RegisterInput) => {
      await setReady(false);
      return register(body);
    },
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => {
      showToast(
        response.data!.otpSent ? "success" : "info",
        response.message,
      );
      nav.navigate("VerifyEmail", {
        email: response.data!.email,
      });
    },
  });

  const resendOtpMutation = useMutation({
    mutationKey: ["resendOtp"],
    mutationFn: () => resendOtp(),
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => {
      showToast("success", response.message);
    },
  });

  const verifyOtpMutation = useMutation({
    mutationKey: ["verifyOtp"],
    mutationFn: (body: VerifyOtpInput) => verifyOtp(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: () => {
      nav.replace("EmailVerified");
    },
  });

  const setupProfileMutation = useMutation({
    mutationKey: ["setupProfile"],
    mutationFn: (body: SetupProfileInput) => setupProfile(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      showToast("success", response.message);
      nav.replace("SpaceSetup");
    },
    onError: (error) => showToast("failed", error.message),
  });

  const setupSpaceMutation = useMutation({
    mutationKey: ["setupSpace"],
    mutationFn: (body: UserMode) => setupSpace(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      setReady(true);
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const sendResetOtpMutation = useMutation({
    mutationKey: ["sendResetOtp"],
    mutationFn: (body: ForgotPasswordInput) => sendResetOtp(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => {
      showToast("success", response.message);
      nav.navigate("CheckInbox", {
        email: response.data!.email,
      });
    },
  });

  const resendResetOtpMutation = useMutation({
    mutationKey: ["resendResetOtp"],
    mutationFn: (body: ForgotPasswordInput) => sendResetOtp(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => {
      showToast("success", response.message);
    },
  });

  const verifyResetOtpMutation = useMutation({
    mutationKey: ["verifyResetOtp"],
    mutationFn: (body: VerifyResetOtpInput) => verifyResetOtp(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => {
      showToast("success", response.message);
      nav.replace("ChangePassword", {
        token: response.data!.token,
      });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationKey: ["resetPassword"],
    mutationFn: (body: ResetPasswordInput) => resetPassword(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => {
      showToast("success", response.message);
      nav.replace("Login");
    },
  });

  return {
    loginService: (body: LoginInput) => loginMutation.mutate(body),
    registerService: (body: RegisterInput) => registerMutation.mutate(body),
    resendOtpService: () => resendOtpMutation.mutate(),
    verifyOtpService: (body: VerifyOtpInput) => verifyOtpMutation.mutate(body),
    setupProfileService: (body: SetupProfileInput) =>
      setupProfileMutation.mutate(body),
    setupSpaceService: (body: UserMode) => setupSpaceMutation.mutate(body),
    sendResetOtpService: (body: ForgotPasswordInput) =>
      sendResetOtpMutation.mutate(body),
    resendResetOtpService: (body: ForgotPasswordInput) =>
      resendResetOtpMutation.mutate(body),
    verifyResetOtpService: (body: VerifyResetOtpInput) =>
      verifyResetOtpMutation.mutate(body),
    resetPasswordService: (body: ResetPasswordInput) =>
      resetPasswordMutation.mutate(body),
  };
}

export default useAuthController;
