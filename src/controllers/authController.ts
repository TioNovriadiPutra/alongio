import { useNavigation } from "@react-navigation/native";
import {
  LoginInput,
  RegisterInput,
  SetupProfileInput,
  VerifyOtpInput,
} from "@src/interfaces/authInterface";
import {
  login,
  register,
  resendOtp,
  setupProfile,
  setupSpace,
  verifyOtp,
} from "@src/services/authService";
import { useLoading, useToast } from "@src/stores/pageStore";
import { AuthNavigationProp } from "@src/utils/navigation";
import { useMutation } from "@tanstack/react-query";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuthStore } from "@src/stores/authStore";

function useAuthController() {
  const { showLoading, hideLoading } = useLoading();
  const showToast = useToast((state) => state.showToast);
  const setReady = useAuthStore((state) => state.setReady);

  const nav = useNavigation<AuthNavigationProp>();

  const loginMutation = useMutation({
    mutationKey: ["login"],
    mutationFn: (body: LoginInput) => login(body),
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
    mutationFn: (body: RegisterInput) => register(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => {
      showToast("success", response.message);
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
      nav.navigate("EmailVerified");
    },
  });

  const setupProfileMutation = useMutation({
    mutationKey: ["setupProfile"],
    mutationFn: (body: SetupProfileInput) => setupProfile(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      showToast("success", response.message);
      nav.navigate("SpaceSetup");
    },
    onError: (error) => showToast("failed", error.message),
  });

  const setupSpaceMutation = useMutation({
    mutationKey: ["setupSpace"],
    mutationFn: (body: string) => setupSpace(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  return {
    loginService: (body: any) => loginMutation.mutate(body),
    registerService: (body: any) => registerMutation.mutate(body),
    resendOtpService: () => resendOtpMutation.mutate(),
    verifyOtpService: (body: any) => verifyOtpMutation.mutate(body),
    setupProfileService: (body: any) => setupProfileMutation.mutate(body),
    setupSpaceService: (body: string) => setupSpaceMutation.mutate(body),
  };
}

export default useAuthController;
