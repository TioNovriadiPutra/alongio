import { useNavigation } from "@react-navigation/native";
import {
  LoginInput,
  RegisterInput,
  VerifyOtpInput,
} from "@src/interfaces/authInterface";
import {
  login,
  register,
  resendOtp,
  verifyOtp,
} from "@src/services/authService";
import { useLoading, useToast } from "@src/stores/pageStore";
import { AuthNavigationProp } from "@src/utils/navigation";
import { useMutation } from "@tanstack/react-query";

function useAuthController() {
  const { showLoading, hideLoading } = useLoading();
  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AuthNavigationProp>();

  const loginMutation = useMutation({
    mutationKey: ["login"],
    mutationFn: (body: LoginInput) => login(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onError: (error) => showToast("failed", error.message),
    onSuccess: (response) => showToast("success", response.message),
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

  return {
    loginService: (body: any) => loginMutation.mutate(body),
    registerService: (body: any) => registerMutation.mutate(body),
    resendOtpService: () => resendOtpMutation.mutate(),
    verifyOtpService: (body: any) => verifyOtpMutation.mutate(body),
  };
}

export default useAuthController;
