import { useNavigation, useRoute } from "@react-navigation/native";
import { AuthHeader, Button, UITextInput } from "@src/components/shared";
import useAuthController from "@src/controllers/authController";
import { ChangePasswordInput } from "@src/interfaces/authInterface";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import {
  AuthNavigationProp,
  ChangePasswordRouteProp,
} from "@src/utils/navigation";
import { Image } from "expo-image";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ChangePassword = () => {
  const loadingState = useLoading((state) => state.show);

  const route = useRoute<ChangePasswordRouteProp>();
  const nav = useNavigation<AuthNavigationProp>();
  const insets = useSafeAreaInsets();
  const { control, handleSubmit } = useForm<ChangePasswordInput>({
    defaultValues: {
      password: "",
      confirm_password: "",
    },
  });
  const password = useWatch({
    control,
    name: "password",
  });
  const { resetPasswordService } = useAuthController();

  const onSubmit = (data: ChangePasswordInput) => {
    Keyboard.dismiss();
    resetPasswordService({
      token: route.params.token,
      password: data.password,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 47),
            paddingBottom: Math.max(insets.bottom + 16, 37),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AuthHeader onBack={() => nav.replace("Login")} />

        <View style={styles.headingContainer}>
          <View style={styles.heading}>
            <Text style={styles.title}>Choose a new{"\n"}password.</Text>

            <Image
              source={require("@src/assets/images/changePassword.webp")}
              style={styles.changePassword}
              contentFit="contain"
              contentPosition="center"
            />
          </View>

          <Text style={styles.subTitle}>Use a password you can remember.</Text>
        </View>

        <View style={styles.formContainer}>
          <Controller
            control={control}
            name="password"
            rules={{
              required: "Password must be filled!",
              minLength: {
                value: 8,
                message: "Password must at least 8 characters!",
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <UITextInput
                field={field}
                label="New password"
                placeholder="Enter a new password"
                mode="password"
                error={error}
              />
            )}
          />

          <Controller
            control={control}
            name="confirm_password"
            rules={{
              required: "Password confirmation must be filled!",
              validate: (val) =>
                val === password || "Password confirmation failed!",
            }}
            render={({ field, fieldState: { error } }) => (
              <UITextInput
                field={field}
                label="Confirm password"
                placeholder="Re-enter your password"
                mode="password"
                error={error}
              />
            )}
          />

          <Text style={styles.caption}>Use at least 8 characters.</Text>
        </View>

        <View style={styles.footer}>
          <Button
            label="Reset password"
            disabled={loadingState}
            isLoading={loadingState}
            onPress={handleSubmit(onSubmit)}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ChangePassword;

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  container: {
    flexGrow: 1,
    backgroundColor: colors["cream"],
    paddingHorizontal: 20,
  },
  headingContainer: {
    paddingTop: 37,
    gap: 8,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 36,
    color: colors["ink"],
    lineHeight: 39,
    letterSpacing: -1.18,
  },
  changePassword: {
    width: 76,
    height: 76,
  },
  subTitle: {
    fontFamily: "DMRegular",
    fontSize: 16,
    color: colors["muted"],
    lineHeight: 22,
  },
  formContainer: {
    flex: 1,
    paddingTop: 60,
    gap: 14,
  },
  caption: {
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["muted"],
    lineHeight: 18,
  },
  footer: {
    paddingTop: 24,
  },
});
