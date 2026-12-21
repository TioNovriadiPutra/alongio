import { useNavigation } from "@react-navigation/native";
import { AuthHeader, Button, UITextInput } from "@src/components/shared";
import useAuthController from "@src/controllers/authController";
import { LoginInput } from "@src/interfaces/authInterface";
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

const Login = () => {
  const loadingState = useLoading((state) => state.show);

  const nav = useNavigation<AuthNavigationProp>();
  const insets = useSafeAreaInsets();
  const { control, handleSubmit } = useForm<LoginInput>({
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const { loginService } = useAuthController();

  const onSubmit = (data: LoginInput) => {
    Keyboard.dismiss();
    loginService(data);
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
        <AuthHeader onBack={() => nav.replace("Greeting")} />

        <View style={styles.headingContainer}>
          <View style={styles.heading}>
            <Text style={styles.title}>Hello again.</Text>

            <Image
              source={require("@src/assets/images/loginVector.webp")}
              style={styles.loginVector}
              contentFit="contain"
              contentPosition="center"
            />
          </View>

          <Text style={styles.subTitle}>
            Log in to pick up where you left off.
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
                placeholder="Input your email"
                type="email-address"
                error={error}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            rules={{
              required: "Password must be filled!",
            }}
            render={({ field, fieldState: { error } }) => (
              <UITextInput
                field={field}
                label="Password"
                placeholder="Input your password"
                mode="password"
                error={error}
              />
            )}
          />

          <TouchableOpacity
            style={styles.forgotButton}
            disabled={loadingState}
            hitSlop={10}
            onPress={() => nav.navigate("ForgotPassword")}
          >
            <Text style={styles.forgotLabel}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Button
            label="Log in"
            disabled={loadingState}
            isLoading={loadingState}
            onPress={handleSubmit(onSubmit)}
          />

          <View style={styles.registerContainer}>
            <Text style={styles.registerLabel}>New here? </Text>

            <TouchableOpacity
              disabled={loadingState}
              hitSlop={10}
              onPress={() => nav.navigate("Register")}
            >
              <Text style={styles.registerLabel}>Create an account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Login;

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
  loginVector: {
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
    paddingTop: 45,
    gap: 14,
  },
  forgotButton: {
    marginTop: 6,
    alignSelf: "flex-end",
  },
  forgotLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  footer: {
    paddingTop: 24,
    gap: 12,
  },
  registerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
  },
  registerLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
});
