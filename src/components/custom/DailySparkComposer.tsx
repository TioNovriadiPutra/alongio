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
import { Controller, useForm, useWatch } from "react-hook-form";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Profile2User } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { SparkSpaceTab } from "@src/interfaces/sparkInterface";
import { colors } from "@src/styles/colors";

const MAX_ANSWER_LENGTH = 280;

type FormValues = {
  answer: string;
};

type DailySparkComposerProps = {
  mode: SparkSpaceTab;
  isPreConnection: boolean;
  partnerName: string;
  question: string;
  initialAnswer?: string;
  partnerAnswered?: boolean;
  isLoading?: boolean;
  bottomInset: number;
  onSubmit: (answer: string) => void;
};

const DailySparkComposer = ({
  mode,
  isPreConnection,
  partnerName,
  question,
  initialAnswer = "",
  partnerAnswered = false,
  isLoading = false,
  bottomInset,
  onSubmit,
}: DailySparkComposerProps) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      answer: initialAnswer,
    },
  });
  const answerValue = useWatch({ control, name: "answer" }) ?? "";

  const isShared = mode === "shared";
  const privacyNotice = !isShared
    ? "Saved privately in your personal space."
    : isPreConnection
      ? "Sealed until your partner joins and replies too."
      : `Your answer stays sealed until ${partnerName} replies too.`;

  const visibilityLabel = !isShared
    ? "Private to you"
    : isPreConnection
      ? "Sealed for your partner"
      : `Shared with ${partnerName}`;

  const ctaLabel = !isShared
    ? "Save today’s spark"
    : partnerAnswered
      ? "Lock & reveal answer"
      : "Seal my answer";

  const helperCopy = isShared
    ? "You can edit your answer anytime before both cards unlock."
    : "You can edit or save this reflection to Heart Diary anytime.";

  const handleFormSubmit = (data: FormValues) => {
    Keyboard.dismiss();
    onSubmit(data.answer.trim());
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(bottomInset, 20) + 12 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.promptCard}>
          <View style={styles.promptArt} pointerEvents="none">
            <Svg width={132} height={112} viewBox="0 0 132 112">
              <Circle cx={108} cy={22} r={54} fill={colors["yellow"]} />
              <Path
                d="M42 18 Q43 26 51 27 Q43 28 42 36 Q41 28 33 27 Q41 26 42 18 Z"
                fill={colors["cream"]}
              />
            </Svg>
          </View>

          <Text style={styles.eyebrow}>
            {isShared ? "TODAY · COUPLE SPARK" : "TODAY · PERSONAL SPARK"}
          </Text>

          <Text style={styles.question}>{question}</Text>

          <View style={styles.privacyPill}>
            <View pointerEvents="none">
              <Svg width={15} height={15} viewBox="0 0 20 20">
                <Path
                  d="M6.2 9.5 V6.3 C6.2 4.2 7.9 2.5 10 2.5 C12.1 2.5 13.8 4.2 13.8 6.3 V9.5"
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <Rect
                  x={4}
                  y={9.5}
                  width={12}
                  height={8.3}
                  rx={2.2}
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
            <Text style={styles.privacyText} numberOfLines={2}>
              {privacyNotice}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.answerCard,
            errors.answer && styles.answerCardError,
          ]}
        >
          <View style={styles.answerBody}>
            <Text style={styles.answerEyebrow}>YOUR ANSWER</Text>

            <Controller
              control={control}
              name="answer"
              rules={{
                validate: (val) =>
                  val.trim().length > 0 || "Write a short answer first.",
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={styles.input}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={
                    isShared
                      ? "Write something warm for the two of you..."
                      : "Write a short thought for today..."
                  }
                  placeholderTextColor={colors["muted"]}
                  multiline
                  maxLength={MAX_ANSWER_LENGTH}
                  textAlignVertical="top"
                  editable={!isLoading}
                />
              )}
            />
          </View>

          <View style={styles.answerFooter}>
            <View style={styles.visibilityPill}>
              {isShared ? (
                <Profile2User size={15} color={colors["ink"]} />
              ) : (
                <View pointerEvents="none">
                  <Svg width={14} height={14} viewBox="0 0 20 20">
                    <Path
                      d="M6.2 9.5 V6.3 C6.2 4.2 7.9 2.5 10 2.5 C12.1 2.5 13.8 4.2 13.8 6.3 V9.5"
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={1.8}
                      strokeLinecap="round"
                    />
                    <Rect
                      x={4}
                      y={9.5}
                      width={12}
                      height={8.3}
                      rx={2.2}
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={1.8}
                    />
                  </Svg>
                </View>
              )}
              <Text style={styles.visibilityText}>{visibilityLabel}</Text>
            </View>

            <Text style={styles.counter}>
              {`${answerValue.length} / ${MAX_ANSWER_LENGTH}`}
            </Text>
          </View>
        </View>

        {errors.answer?.message && (
          <Text style={styles.errorText}>{errors.answer.message}</Text>
        )}

        <View style={styles.spacer} />

        <Text style={styles.helperCopy}>{helperCopy}</Text>

        <PressableScale
          scaleTo={0.97}
          haptic={!isLoading}
          disabled={isLoading}
          style={[styles.submitButton, isLoading && styles.submitDisabled]}
          onPress={handleSubmit(handleFormSubmit)}
          accessibilityRole="button"
          accessibilityState={{ disabled: isLoading, busy: isLoading }}
          accessibilityLabel={ctaLabel}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={colors["cream"]} />
          ) : (
            <Text style={styles.submitText}>{ctaLabel}</Text>
          )}
        </PressableScale>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default DailySparkComposer;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 14,
  },
  promptCard: {
    position: "relative",
    borderRadius: 24,
    backgroundColor: colors["green"],
    padding: 18,
    overflow: "hidden",
    gap: 12,
  },
  promptArt: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  eyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  question: {
    fontFamily: "SpaceBold",
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: colors["ink"],
    paddingRight: 24,
  },
  privacyPill: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    borderRadius: 999,
    backgroundColor: colors["cream"],
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  privacyText: {
    flexShrink: 1,
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  answerCard: {
    minHeight: 210,
    borderRadius: 20,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    padding: 16,
    justifyContent: "space-between",
    gap: 12,
  },
  answerCardError: {
    borderColor: colors["pink"],
  },
  answerBody: {
    flex: 1,
    gap: 8,
  },
  answerEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["muted"],
  },
  input: {
    minHeight: 112,
    fontFamily: "DMRegular",
    fontSize: 16,
    lineHeight: 22,
    color: colors["ink"],
    padding: 0,
  },
  answerFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  visibilityPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  visibilityText: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  counter: {
    fontFamily: "DMMedium",
    fontSize: 12.5,
    color: colors["muted"],
  },
  errorText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["pink"],
    marginTop: -6,
  },
  spacer: {
    flex: 1,
    minHeight: 16,
  },
  helperCopy: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    lineHeight: 18,
    color: colors["muted"],
    textAlign: "center",
  },
  submitButton: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  submitDisabled: {
    opacity: 0.7,
  },
  submitText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
});
