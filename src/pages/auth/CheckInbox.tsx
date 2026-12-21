import { useNavigation, useRoute } from "@react-navigation/native";
import { AuthHeader, Button, UIOTPInput } from "@src/components/shared";
import useAuthController from "@src/controllers/authController";
import { VerifyOtpInput } from "@src/interfaces/authInterface";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AuthNavigationProp, CheckInboxRouteProp } from "@src/utils/navigation";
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

const CheckInbox = () => {
  const loadingState = useLoading((state) => state.show);

  const route = useRoute<CheckInboxRouteProp>();
  const nav = useNavigation<AuthNavigationProp>();
  const insets = useSafeAreaInsets();
  const { control, handleSubmit } = useForm<VerifyOtpInput>({
    defaultValues: {
      otp: ["", "", "", "", "", ""],
    },
  });
  const { resendResetOtpService, verifyResetOtpService } = useAuthController();

  const onResend = () => {
    resendResetOtpService({ email: route.params.email });
  };

  const onSubmit = (data: VerifyOtpInput) => {
    Keyboard.dismiss();
    verifyResetOtpService({
      email: route.params.email,
      otp: data.otp,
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
        <AuthHeader onBack={() => nav.goBack()} />

        <View style={styles.headingContainer}>
          <View style={styles.heading}>
            <Text style={styles.title}>Enter reset{"\n"}code.</Text>

            <Image
              source={require("@src/assets/images/registerEmail.webp")}
              style={styles.registerEmail}
              contentFit="contain"
              contentPosition="center"
            />
          </View>

          <Text style={styles.subTitle}>
            Enter the six-digit code sent to{"\n"}
            {route.params.email}.
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Controller
            control={control}
            name="otp"
            rules={{
              validate: (val) =>
                !val.some((text) => text === "") || "Code must be filled!",
            }}
            render={({ field, fieldState: { error } }) => (
              <UIOTPInput
                field={field}
                label="Reset code"
                error={error}
                disabled={loadingState}
                onResend={onResend}
              />
            )}
          />
        </View>

        <View style={styles.footer}>
          <Button
            disabled={loadingState}
            isLoading={loadingState}
            label="Verify code"
            onPress={handleSubmit(onSubmit)}
          />

          <TouchableOpacity
            disabled={loadingState}
            hitSlop={10}
            style={styles.linkContainer}
            onPress={() => nav.goBack()}
          >
            <Text style={styles.link}>Try a different email</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default CheckInbox;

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
  registerEmail: {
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
    paddingTop: 65,
    flex: 1,
  },
  footer: {
    paddingTop: 24,
    gap: 12,
  },
  link: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  linkContainer: {
    alignSelf: "center",
    marginVertical: 15,
  },
});
