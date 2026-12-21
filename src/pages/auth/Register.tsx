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
import { colors } from "@src/styles/colors";
import { AuthHeader, Button, UITextInput } from "@src/components/shared";
import { Image } from "expo-image";
import { useNavigation } from "@react-navigation/native";
import { AuthNavigationProp } from "@src/utils/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Sms } from "iconsax-react-nativejs";
import useAuthController from "@src/controllers/authController";
import { RegisterInput } from "@src/interfaces/authInterface";
import { useLoading } from "@src/stores/pageStore";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register = () => {
  const loadingState = useLoading((state) => state.show);

  const nav = useNavigation<AuthNavigationProp>();
  const insets = useSafeAreaInsets();
  const { control, handleSubmit } = useForm<RegisterInput>({
    defaultValues: {
      email: "",
      password: "",
      confirm_password: "",
    },
  });
  const password = useWatch({
    control,
    name: "password",
  });
  const { registerService } = useAuthController();

  const onSubmit = (data: RegisterInput) => {
    Keyboard.dismiss();
    registerService(data);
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
            <Text style={styles.title}>Create your{"\n"}account.</Text>

            <Image
              source={require("@src/assets/images/registerStar.webp")}
              style={styles.registerStar}
              contentFit="contain"
              contentPosition="center"
            />
          </View>

          <Text style={styles.subTitle}>
            Start with an email address and password.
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
                placeholder="Input your email address"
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
              minLength: {
                value: 8,
                message: "Password must at least 8 characters!",
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <UITextInput
                field={field}
                label="Password"
                placeholder="Create your password"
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
                placeholder="Input your password"
                mode="password"
                error={error}
              />
            )}
          />

          <View style={styles.box}>
            <Sms size={20} color={colors["ink"]} />

            <Text style={styles.boxDesc}>
              We’ll email you a code to verify your address.
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            label="Create account"
            disabled={loadingState}
            isLoading={loadingState}
            onPress={handleSubmit(onSubmit)}
          />

          <View style={styles.linkContainer}>
            <Text style={styles.link}>Already have an account? </Text>

            <TouchableOpacity
              disabled={loadingState}
              hitSlop={10}
              onPress={() => nav.replace("Login")}
            >
              <Text style={styles.link}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Register;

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
  registerStar: {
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
  box: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 15.5,
    paddingTop: 13,
    paddingRight: 13,
    paddingBottom: 9,
    backgroundColor: colors["lavender"],
    marginTop: 6,
    borderRadius: 16,
    gap: 12.5,
  },
  boxDesc: {
    flex: 1,
    fontFamily: "DMRegular",
    fontSize: 14,
    color: colors["ink"],
    lineHeight: 19,
  },
  footer: {
    paddingTop: 24,
    gap: 12,
  },
  linkContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
  },
  link: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
});
