import { useCallback, useState } from "react";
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
import { Eye, EyeSlash, Lock, Warning2 } from "iconsax-react-nativejs";
import { BackButton, Button } from "@src/components/shared";
import useProfileController from "@src/controllers/profileController";
import { ChangeAccountPasswordInput } from "@src/services/profileService";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

type VisibilityState = {
  currentPassword: boolean;
  newPassword: boolean;
  confirmPassword: boolean;
};

const PASSWORD_FIELDS = [
  {
    name: "currentPassword",
    label: "Current password",
    placeholder: "Enter your current password",
  },
  {
    name: "newPassword",
    label: "New password",
    placeholder: "Choose a new password",
  },
  {
    name: "confirmPassword",
    label: "Confirm password",
    placeholder: "Re-enter your new password",
  },
] as const;

const AccountPassword = () => {
  const [visible, setVisible] = useState<VisibilityState>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const isLoading = useLoading((state) => state.show);

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const {
    changePasswordService,
    changePasswordError,
    clearChangePasswordError,
  } = useProfileController();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ChangeAccountPasswordInput>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const currentPassword = watch("currentPassword");
  const newPassword = watch("newPassword");
  const confirmPassword = watch("confirmPassword");

  const canSubmit =
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    confirmPassword.length > 0;

  const firstError =
    errors.currentPassword?.message ||
    errors.newPassword?.message ||
    errors.confirmPassword?.message ||
    changePasswordError;

  const handleBack = useCallback(() => {
    Keyboard.dismiss();
    nav.goBack();
  }, [nav]);

  const handleToggleVisibility = useCallback((field: keyof VisibilityState) => {
    setVisible((prev) => ({ ...prev, [field]: !prev[field] }));
  }, []);

  const onSubmit = useCallback(
    (data: ChangeAccountPasswordInput) => {
      Keyboard.dismiss();
      changePasswordService(data);
    },
    [changePasswordService],
  );

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <View style={styles.header}>
        <BackButton onPress={handleBack} />
        <Text style={styles.headerTitle}>Change password</Text>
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
          <View style={styles.introCard}>
            <View style={styles.introBadge}>
              <Lock size={20} color={colors["ink"]} />
            </View>
            <Text style={styles.introTitle}>Update your password</Text>
          </View>

          {PASSWORD_FIELDS.map(({ name, label, placeholder }) => {
            const isShown = visible[name];
            const rules =
              name === "currentPassword"
                ? { required: "Enter your current password." }
                : name === "newPassword"
                  ? {
                      required: "Choose a new password.",
                      minLength: {
                        value: 8,
                        message: "Use at least 8 characters for the new password.",
                      },
                    }
                  : {
                      required: "Re-enter your new password.",
                      validate: (val: string) =>
                        val === newPassword ||
                        "The new passwords don’t match.",
                    };

            return (
              <Controller
                key={name}
                control={control}
                name={name}
                rules={rules}
                render={({ field, fieldState: { error } }) => {
                  const hasFieldError =
                    Boolean(error) ||
                    (name === "currentPassword" && Boolean(changePasswordError));

                  return (
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>{label}</Text>

                      <View
                        style={[
                          styles.inputBox,
                          hasFieldError && styles.inputBoxError,
                        ]}
                      >
                        <TextInput
                          value={field.value}
                          onChangeText={(text) => {
                            if (changePasswordError) clearChangePasswordError();
                            field.onChange(text);
                          }}
                          onBlur={field.onBlur}
                          placeholder={placeholder}
                          placeholderTextColor={colors["muted"]}
                          secureTextEntry={!isShown}
                          autoCapitalize="none"
                          autoCorrect={false}
                          style={styles.input}
                          accessibilityLabel={label}
                        />

                        <TouchableOpacity
                          style={styles.eyeButton}
                          onPress={() => handleToggleVisibility(name)}
                          activeOpacity={0.7}
                          accessibilityRole="button"
                          accessibilityLabel={
                            isShown ? `Hide ${label}` : `Show ${label}`
                          }
                        >
                          {isShown ? (
                            <EyeSlash size={20} color={colors["muted"]} />
                          ) : (
                            <Eye size={20} color={colors["muted"]} />
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                }}
              />
            );
          })}

          <Text style={styles.helperText}>
            Use at least 8 characters for the new password.
          </Text>

          {firstError && (
            <View style={styles.errorCard}>
              <View style={styles.errorBadge}>
                <Warning2 size={20} color={colors["ink"]} />
              </View>
              <Text style={styles.errorText}>{firstError}</Text>
            </View>
          )}
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 20) + 8 },
          ]}
        >
          <Button
            label="Change password"
            disabled={!canSubmit || isLoading}
            isLoading={isLoading}
            onPress={handleSubmit(onSubmit)}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default AccountPassword;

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
  introCard: {
    minHeight: 72,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  introBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors["indigo"],
    alignItems: "center",
    justifyContent: "center",
  },
  introTitle: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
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
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors["muted"],
    backgroundColor: colors["cream"],
    paddingLeft: 16,
    paddingRight: 3,
    flexDirection: "row",
    alignItems: "center",
  },
  inputBoxError: {
    borderWidth: 1.5,
    borderColor: colors["pink"],
  },
  input: {
    flex: 1,
    fontFamily: "DMRegular",
    fontSize: 16,
    color: colors["ink"],
    paddingVertical: 0,
  },
  eyeButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  helperText: {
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
