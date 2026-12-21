import { useNavigation } from "@react-navigation/native";
import {
  AuthHeader,
  Button,
  UIProfileImageInput,
  UITextInput,
} from "@src/components/shared";
import useAuthController from "@src/controllers/authController";
import { SetupProfileInput } from "@src/interfaces/authInterface";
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
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ProfileSetup = () => {
  const loadingState = useLoading((state) => state.show);

  const nav = useNavigation<AuthNavigationProp>();
  const insets = useSafeAreaInsets();
  const { control, handleSubmit } = useForm<SetupProfileInput>({
    defaultValues: {
      profile_pic: null,
      username: "",
    },
  });
  const { setupProfileService } = useAuthController();

  const onSubmit = (data: SetupProfileInput) => {
    Keyboard.dismiss();
    setupProfileService(data);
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
            <Text style={styles.title}>Make it yours.</Text>

            <Image
              source={require("@src/assets/images/registerLove.webp")}
              style={styles.registerLove}
              contentFit="contain"
              contentPosition="center"
            />
          </View>

          <Text style={styles.subTitle}>
            Choose the name you’d like to use in Alongio.
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Controller
            control={control}
            name="profile_pic"
            render={({ field }) => (
              <UIProfileImageInput field={field} disabled={loadingState} />
            )}
          />

          <Controller
            control={control}
            name="username"
            rules={{
              validate: (val) =>
                val.trim().length > 0 || "Display name must be filled!",
            }}
            render={({ field, fieldState: { error } }) => (
              <UITextInput
                field={field}
                label="Display name"
                placeholder="e.g. Mia"
                error={error}
              />
            )}
          />
        </View>

        <View style={styles.footer}>
          <Button
            label="Continue"
            onPress={handleSubmit(onSubmit)}
            disabled={loadingState}
            isLoading={loadingState}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ProfileSetup;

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
  registerLove: {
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
    paddingTop: 34,
    gap: 50,
  },
  footer: {
    paddingTop: 24,
  },
});
