import { useCallback, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Controller, useForm } from "react-hook-form";
import * as ImagePicker from "expo-image-picker";
import Svg, { Path } from "react-native-svg";
import { Camera, Warning2 } from "iconsax-react-nativejs";
import { BackButton, Button, PressableScale } from "@src/components/shared";
import {
  DiscardChangesSheet,
  MeProfileAvatar,
  NotificationPermissionSheet,
  PhotoSourceSheet,
} from "@src/components/custom";
import { PROFILE_PHOTO_PICKER_OPTIONS } from "@src/components/custom/PhotoSourceSheet";
import useProfileController from "@src/controllers/profileController";
import { UpdateProfileInput } from "@src/services/profileService";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

type ActiveSheet = "photo" | "cameraPermission" | "discard" | null;

const EditProfile = () => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);

  const profile = useAuthStore((state) => state.profile);
  const isLoading = useLoading((state) => state.show);
  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const { updateProfileService } = useProfileController();
  const allowLeaveRef = useRef(false);

  const initialName = profile?.username?.trim() ?? "";
  const initialPhoto = profile?.profile_pic ?? null;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { isDirty },
  } = useForm<UpdateProfileInput>({
    defaultValues: {
      username: initialName,
      profile_pic: initialPhoto,
    },
  });

  const watchedName = watch("username");
  const watchedPhoto = watch("profile_pic");

  const hasChanges =
    watchedName.trim() !== initialName || watchedPhoto !== initialPhoto;

  const handleBack = useCallback(() => {
    Keyboard.dismiss();

    if (hasChanges) {
      setActiveSheet("discard");
      return;
    }

    allowLeaveRef.current = true;
    nav.goBack();
  }, [hasChanges, nav]);

  const handleOpenPhotoSheet = useCallback(() => {
    Keyboard.dismiss();
    setActiveSheet("photo");
  }, []);

  const handleCloseSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const handlePickPhoto = useCallback(
    (dataUri: string) => {
      setValue("profile_pic", dataUri, { shouldDirty: true });
    },
    [setValue],
  );

  const handleRequestCameraAccess = useCallback(() => {
    setActiveSheet("cameraPermission");
  }, []);

  const handleAllowCamera = useCallback(async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showToast(
        "info",
        "Enable camera access in device settings to take a photo.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync(
      PROFILE_PHOTO_PICKER_OPTIONS,
    );
    if (!result.canceled && result.assets[0]?.base64) {
      const asset = result.assets[0];
      const mime = asset.mimeType ?? "image/jpeg";
      handlePickPhoto(`data:${mime};base64,${asset.base64}`);
    }
  }, [handlePickPhoto, showToast]);

  const handleFallbackToGallery = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showToast("info", "Photo library access is needed to pick a photo.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync(
      PROFILE_PHOTO_PICKER_OPTIONS,
    );
    if (!result.canceled && result.assets[0]?.base64) {
      const asset = result.assets[0];
      const mime = asset.mimeType ?? "image/jpeg";
      handlePickPhoto(`data:${mime};base64,${asset.base64}`);
    }
  }, [handlePickPhoto, showToast]);

  const handleConfirmDiscard = useCallback(() => {
    allowLeaveRef.current = true;
    setActiveSheet(null);
    nav.goBack();
  }, [nav]);

  const onSubmit = useCallback(
    (data: UpdateProfileInput) => {
      Keyboard.dismiss();
      updateProfileService(data);
    },
    [updateProfileService],
  );

  useEffect(() => {
    if (!profile || isDirty) return;

    reset({
      username: profile.username?.trim() ?? "",
      profile_pic: profile.profile_pic ?? null,
    });
  }, [isDirty, profile, reset]);

  useEffect(() => {
    return nav.addListener("beforeRemove", (e) => {
      if (
        !hasChanges ||
        allowLeaveRef.current ||
        e.data.action.type === "NAVIGATE"
      ) {
        return;
      }

      e.preventDefault();
      Keyboard.dismiss();
      setActiveSheet("discard");
    });
  }, [hasChanges, nav]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <View style={styles.header}>
        <BackButton onPress={handleBack} />
        <Text style={styles.headerTitle}>Edit profile</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.photoCard}>
            <View style={styles.avatarWrap}>
              <MeProfileAvatar photoUri={watchedPhoto} size={136} />
            </View>

            <View style={styles.photoActionCol}>
              <PressableScale
                scaleTo={0.96}
                haptic
                style={styles.changePhotoButton}
                onPress={handleOpenPhotoSheet}
                accessibilityRole="button"
                accessibilityLabel="Change photo"
              >
                <Camera size={19} color={colors["ink"]} />
                <Text style={styles.changePhotoLabel}>Change photo</Text>
              </PressableScale>
            </View>
          </View>

          <Controller
            control={control}
            name="username"
            rules={{
              validate: (value) =>
                value.trim().length > 0 || "Enter a display name to save.",
            }}
            render={({ field, fieldState: { error } }) => {
              const showClear = hasChanges && field.value.length > 0;

              return (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Display name</Text>

                  <View
                    style={[
                      styles.inputBox,
                      error && styles.inputBoxError,
                      showClear && styles.inputBoxWithClear,
                    ]}
                  >
                    <TextInput
                      value={field.value}
                      onChangeText={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Enter your name"
                      placeholderTextColor={
                        error ? colors["ink"] : colors["muted"]
                      }
                      autoCapitalize="words"
                      autoCorrect={false}
                      returnKeyType="done"
                      maxLength={40}
                      style={styles.input}
                      accessibilityLabel="Display name"
                    />

                    {showClear && (
                      <TouchableOpacity
                        style={styles.clearButton}
                        onPress={() => field.onChange("")}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel="Clear display name"
                      >
                        <Svg width={14} height={14} viewBox="0 0 14 14">
                          <Path
                            d="M1.5 1.5 L12.5 12.5 M12.5 1.5 L1.5 12.5"
                            stroke={colors["ink"]}
                            strokeWidth={2}
                            strokeLinecap="round"
                          />
                        </Svg>
                      </TouchableOpacity>
                    )}
                  </View>

                  {error ? (
                    <View style={styles.errorCard}>
                      <View style={styles.errorBadge}>
                        <Warning2 size={20} color={colors["ink"]} />
                      </View>

                      <Text style={styles.errorText}>{error.message}</Text>
                    </View>
                  ) : (
                    <Text style={styles.helperText}>
                      Choose the name you’d like people to see in Alongio.
                    </Text>
                  )}
                </View>
              );
            }}
          />
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 20) + 8 },
          ]}
        >
          <Button
            label={isLoading ? "Saving..." : "Save changes"}
            disabled={!hasChanges || isLoading}
            isLoading={isLoading}
            onPress={handleSubmit(onSubmit)}
          />
        </View>
      </KeyboardAvoidingView>

      {activeSheet === "photo" && (
        <PhotoSourceSheet
          onPickPhoto={handlePickPhoto}
          onRequestCameraAccess={handleRequestCameraAccess}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "cameraPermission" && (
        <NotificationPermissionSheet
          title="Allow camera access?"
          description="Your camera is used here to take a profile photo."
          allowLabel="Use camera"
          cancelLabel="Choose from gallery"
          onAllow={handleAllowCamera}
          onCancel={handleFallbackToGallery}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "discard" && (
        <DiscardChangesSheet
          onDiscard={handleConfirmDiscard}
          onClose={handleCloseSheet}
        />
      )}
    </View>
  );
};

export default EditProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  headerTitle: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 12,
  },
  photoCard: {
    position: "relative",
    minHeight: 152,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    justifyContent: "center",
  },
  avatarWrap: {
    position: "absolute",
    left: 14,
    top: 8,
  },
  photoActionCol: {
    paddingLeft: 164,
    paddingRight: 20,
    alignItems: "flex-start",
  },
  changePhotoButton: {
    minWidth: 166,
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  changePhotoLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  inputBox: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingLeft: 16,
    paddingRight: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inputBoxError: {
    backgroundColor: colors["pink"],
  },
  inputBoxWithClear: {
    paddingRight: 5,
  },
  input: {
    flex: 1,
    fontFamily: "DMRegular",
    fontSize: 16,
    color: colors["ink"],
    paddingVertical: 0,
  },
  clearButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  helperText: {
    marginTop: 4,
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["muted"],
  },
  errorCard: {
    marginTop: 4,
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["pink"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  errorBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
