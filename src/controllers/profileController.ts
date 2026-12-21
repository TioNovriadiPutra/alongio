import { useNavigation } from "@react-navigation/native";
import { useMutation } from "@tanstack/react-query";
import {
  NotificationPreferences,
  UserMode,
} from "@src/interfaces/stateInterface";
import {
  changeAccountPassword,
  ChangeAccountPasswordInput,
  logoutAccount,
  updateExperienceMode,
  updateNotificationPreferences,
  updateProfile,
  UpdateProfileInput,
} from "@src/services/profileService";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useToast } from "@src/stores/pageStore";
import { AppNavigationProp } from "@src/utils/navigation";
import {
  cancelAllRoutineReminders,
  cancelAllTaskReminders,
} from "@src/utils/notificationHelper";
import { queryClient } from "@src/utils/queryClient";

function useProfileController() {
  const { showLoading, hideLoading } = useLoading();
  const showToast = useToast((state) => state.showToast);
  const setReady = useAuthStore((state) => state.setReady);
  const setProfile = useAuthStore((state) => state.setProfile);

  const nav = useNavigation<AppNavigationProp>();

  const updateModeMutation = useMutation({
    mutationKey: ["updateExperienceMode"],
    mutationFn: (mode: UserMode) => updateExperienceMode(mode),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response, mode) => {
      nav.navigate("MainApp", {
        screen: "Me",
        params: { switchedMode: response.data ?? mode },
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const updateProfileMutation = useMutation({
    mutationKey: ["updateProfile"],
    mutationFn: (body: UpdateProfileInput) => updateProfile(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: () => {
      nav.navigate("MainApp", {
        screen: "Me",
        params: { profileUpdated: true },
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const changePasswordMutation = useMutation({
    mutationKey: ["changeAccountPassword"],
    mutationFn: (body: ChangeAccountPasswordInput) =>
      changeAccountPassword(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: () => {
      nav.navigate("AccountSettings", { passwordUpdated: true });
    },
  });

  const logoutMutation = useMutation({
    mutationKey: ["logoutAccount"],
    mutationFn: () => logoutAccount(),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: () => {
      void cancelAllTaskReminders();
      void cancelAllRoutineReminders();
      queryClient.clear();
      setProfile(null);
      setReady(false);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const updateNotificationsMutation = useMutation({
    mutationKey: ["updateNotificationPreferences"],
    mutationFn: (notifications: NotificationPreferences) =>
      updateNotificationPreferences(notifications),
    onSuccess: (_response, notifications) => {
      if (!notifications.taskReminders) {
        void cancelAllTaskReminders();
        void cancelAllRoutineReminders();
      }
    },
    onError: (error) => showToast("failed", error.message),
  });

  return {
    updateModeService: (mode: UserMode) => updateModeMutation.mutate(mode),
    updateProfileService: (body: UpdateProfileInput) =>
      updateProfileMutation.mutate(body),
    changePasswordService: (body: ChangeAccountPasswordInput) =>
      changePasswordMutation.mutate(body),
    changePasswordError: changePasswordMutation.error?.message ?? null,
    clearChangePasswordError: changePasswordMutation.reset,
    logoutService: () => logoutMutation.mutate(),
    updateNotificationsService: (notifications: NotificationPreferences) =>
      updateNotificationsMutation.mutate(notifications),
  };
}

export default useProfileController;
