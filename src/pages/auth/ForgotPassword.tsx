import { useNavigation } from "@react-navigation/native";
import { AuthHeader, Button, UITextInput } from "@src/components/shared";
import useAuthController from "@src/controllers/authController";
import { ForgotPasswordInput } from "@src/interfaces/authInterface";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AuthNavigationProp } from "@src/utils/navigation";
import { Image } from "expo-image";
import { Controller, useForm } from "react-hook-form";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ForgotPassword = () => {
  const loadingState = useLoading((state) => state.show);

  const nav = useNavigation<AuthNavigationProp>();
  const insets = useSafeAreaInsets();
  const { control, handleSubmit } = useForm<ForgotPasswordInput>({
    defaultValues: {
      email: "",
    },
  });
  const { sendResetOtpService } = useAuthController();

  const onSubmit = (data: ForgotPasswordInput) => {
    Keyboard.dismiss();
    sendResetOtpService(data);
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
        <AuthHeader onBack={() => nav.goBack()} />

        <View style={styles.headingContainer}>
          <View style={styles.heading}>
            <Text style={styles.title}>Forgot your{"\n"}password?</Text>

            <Image
              source={require("@src/assets/images/forgotPassword.webp")}
              style={styles.forgotPassword}
              contentFit="contain"
              contentPosition="center"
            />
          </View>

          <Text style={styles.subTitle}>
            Enter the email for your Alongio account. We’ll send you a reset
            code.
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Controller
            control={control}
            name="email"
            rules={{
              validate: (val) => {
                const trimmed = val.trim();
                if (!trimmed) return "Email must be filled!";
                return EMAIL_REGEX.test(trimmed) || "Invalid email format!";
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <UITextInput
                field={field}
                label="Email address"
                placeholder="Input your registered email address"
                type="email-address"
                error={error}
              />
            )}
          />
        </View>

        <View style={styles.footer}>
          <Button
            label="Send reset code"
            disabled={loadingState}
            isLoading={loadingState}
            onPress={handleSubmit(onSubmit)}
          />

          <TouchableOpacity
            style={styles.link}
            disabled={loadingState}
            hitSlop={10}
            onPress={() => nav.goBack()}
          >
            <Text style={styles.linkLabel}>Back to log in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ForgotPassword;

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
  forgotPassword: {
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
    paddingTop: 65,
  },
  footer: {
    paddingTop: 24,
    gap: 12,
  },
  link: {
    alignSelf: "center",
    marginVertical: 15,
  },
  linkLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
});
