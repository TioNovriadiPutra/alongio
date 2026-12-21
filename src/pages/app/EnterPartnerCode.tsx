import { ComponentRef, useCallback, useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Controller, useForm } from "react-hook-form";
import * as Haptics from "expo-haptics";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Profile2User, Warning2 } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import useCoupleController from "@src/controllers/coupleController";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

type EnterCodeFormValues = {
  code: string;
};

const CODE_LENGTH = 6;

const EnterPartnerCode = () => {
  const isLoading = useLoading((state) => state.show);

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const { lookupInviteService, lookupError, clearLookupError } =
    useCoupleController();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const { control, handleSubmit, reset, watch } = useForm<EnterCodeFormValues>({
    defaultValues: {
      code: "",
    },
  });

  const codeValue = watch("code");
  const isReady = codeValue.length === CODE_LENGTH;
  const hasError = lookupError !== null;
  const errorMessage = lookupError?.message ?? null;

  const handleBack = useCallback(() => {
    Keyboard.dismiss();
    nav.goBack();
  }, [nav]);

  const handleTryAnother = useCallback(() => {
    clearLookupError();
    reset({ code: "" });
    inputRef.current?.focus();
  }, [clearLookupError, reset]);

  const onSubmit = useCallback(
    ({ code }: EnterCodeFormValues) => {
      if (isLoading) return;
      Keyboard.dismiss();
      lookupInviteService(code);
    },
    [isLoading, lookupInviteService],
  );

  useEffect(() => {
    if (lookupError) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [lookupError]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader title="Enter a code" onBack={handleBack} />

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
          <View style={styles.illustrationCard}>
            <View pointerEvents="none">
              <Svg width={160} height={112} viewBox="118 0 160 112">
                <Circle cx={175} cy={54} r={52} fill={colors["yellow"]} />

                <Path
                  d="M179 74 L197 56 M177 81 L167 91 C157 98.33 148.33 98.33 141 91 C133.67 83.67 133.67 75.33 141 66 L159 49 C166.33 41.67 174 41.33 182 48 M191 51 L201 41 C210.33 33 218.67 32.67 226 40 C233.33 47.33 233.33 55.67 226 65 L210 81 C201.33 89 193 89.33 185 82"
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <Path
                  d="M258 36 C258 42 261 45 267 45 C261 45 258 48 258 54 C258 48 255 45 249 45 C255 45 258 42 258 36 Z"
                  fill={colors["ink"]}
                />
              </Svg>
            </View>
          </View>

          <Text style={styles.heading}>Connect with your partner</Text>

          <Text style={styles.copy}>
            Enter the six-character code from their Alongio invitation.
          </Text>

          <Text style={styles.fieldLabel}>Invitation code</Text>

          <Controller
            control={control}
            name="code"
            rules={{
              validate: (val) => val.length === CODE_LENGTH,
            }}
            render={({ field: { value, onChange, onBlur } }) => (
              <View style={[styles.inputBox, hasError && styles.inputBoxError]}>
                <View style={styles.keypadBadge}>
                  <View pointerEvents="none">
                    <Svg width={20} height={18} viewBox="0 0 20 18">
                      <Rect
                        x={1.5}
                        y={1.5}
                        width={17}
                        height={15}
                        rx={3}
                        stroke={colors["ink"]}
                        strokeWidth={1.7}
                        fill="none"
                      />
                      <Circle cx={6.2} cy={6.8} r={1.1} fill={colors["ink"]} />
                      <Circle cx={10} cy={6.8} r={1.1} fill={colors["ink"]} />
                      <Circle cx={13.8} cy={6.8} r={1.1} fill={colors["ink"]} />
                      <Circle cx={6.2} cy={11.2} r={1.1} fill={colors["ink"]} />
                      <Circle cx={10} cy={11.2} r={1.1} fill={colors["ink"]} />
                      <Circle
                        cx={13.8}
                        cy={11.2}
                        r={1.1}
                        fill={colors["ink"]}
                      />
                    </Svg>
                  </View>
                </View>

                <TextInput
                  ref={inputRef}
                  value={value}
                  onChangeText={(text) => {
                    const normalized = text
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                      .slice(0, CODE_LENGTH);
                    if (lookupError) clearLookupError();
                    onChange(normalized);
                  }}
                  onBlur={onBlur}
                  placeholder="e.g. W7MK3Q"
                  placeholderTextColor={colors["muted"]}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  editable={!isLoading}
                  maxLength={CODE_LENGTH}
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    if (isReady && !hasError && !isLoading) {
                      void handleSubmit(onSubmit)();
                    }
                  }}
                  style={styles.input}
                  accessibilityLabel="Invitation code"
                />
              </View>
            )}
          />

          {errorMessage && (
            <View style={styles.errorBanner}>
              <View style={styles.errorBadge}>
                <Warning2 size={20} color={colors["ink"]} />
              </View>

              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 20) + 8 },
          ]}
        >
          <PressableScale
            scaleTo={0.97}
            haptic={(isReady || hasError) && !isLoading}
            disabled={(!isReady && !hasError) || isLoading}
            style={[
              styles.ctaButton,
              (isReady || hasError) && !isLoading
                ? styles.ctaButtonReady
                : styles.ctaButtonDisabled,
            ]}
            onPress={hasError ? handleTryAnother : handleSubmit(onSubmit)}
            accessibilityRole="button"
            accessibilityState={{
              disabled: (!isReady && !hasError) || isLoading,
              busy: isLoading,
            }}
            accessibilityLabel={hasError ? "Try another code" : "Find partner"}
          >
            <View style={styles.ctaBadge}>
              {isLoading ? (
                <ActivityIndicator size="small" color={colors["ink"]} />
              ) : isReady || hasError ? (
                <View pointerEvents="none">
                  <Svg width={16} height={12} viewBox="0 0 18 14">
                    <Path
                      d="M2 7.2 L6.8 12 L16 2"
                      stroke={colors["ink"]}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </Svg>
                </View>
              ) : (
                <Profile2User size={18} color={colors["ink"]} />
              )}
            </View>

            <Text
              style={[
                styles.ctaLabel,
                (!isReady && !hasError) || isLoading
                  ? styles.ctaLabelDisabled
                  : null,
              ]}
            >
              {isLoading
                ? "Finding partner…"
                : hasError
                  ? "Try another code"
                  : "Find partner"}
            </Text>
          </PressableScale>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default EnterPartnerCode;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 16,
  },
  illustrationCard: {
    height: 136,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  copy: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  fieldLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  inputBox: {
    height: 60,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  inputBoxError: {
    backgroundColor: colors["pink"],
  },
  keypadBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 16,
    color: colors["ink"],
    paddingVertical: 0,
  },
  errorBanner: {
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
  ctaButton: {
    height: 56,
    borderRadius: 24,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaButtonDisabled: {
    backgroundColor: colors["lavender"],
  },
  ctaButtonReady: {
    backgroundColor: colors["green"],
  },
  ctaBadge: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  ctaLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  ctaLabelDisabled: {
    color: colors["muted"],
  },
});
