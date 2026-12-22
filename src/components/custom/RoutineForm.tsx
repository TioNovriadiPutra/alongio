import { useState } from "react";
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
import Svg, { Path } from "react-native-svg";
import {
  ArrowRight2,
  ArrowSwapHorizontal,
  Clock,
  Lock,
  Pause,
  Profile2User,
} from "iconsax-react-nativejs";
import {
  PressableScale,
  RepeatPickerSheet,
  ScreenHeader,
  TimePickerSheet,
  VisibilityPickerSheet,
} from "@src/components/shared";
import {
  formatRepeatShort,
  type RepeatSchedule,
} from "@src/components/shared/RepeatPickerSheet";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import type {
  CreateRoutineInput,
  RoutineCompletionMode,
} from "@src/interfaces/routineInterface";
import { useCoupleSpace } from "@src/controllers/coupleController";
import { colors } from "@src/styles/colors";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useToast } from "@src/stores/pageStore";
import { AppNavigationProp } from "@src/utils/navigation";
import SharedCompletionModal from "./SharedCompletionModal";

export type RoutineFormValues = CreateRoutineInput;

type RoutineFormProps = {
  headerTitle: string;
  submitLabel: string;
  isEdit?: boolean;
  isPaused?: boolean;
  initialValues?: Partial<RoutineFormValues>;
  onSubmit: (values: RoutineFormValues) => void;
  onPause?: () => void;
  onDelete?: () => void;
};

type ActiveSheet = "repeat" | "time" | "visibility" | "completion" | null;

const RoutineForm = ({
  headerTitle,
  submitLabel,
  isEdit = false,
  isPaused = false,
  initialValues,
  onSubmit,
  onPause,
  onDelete,
}: RoutineFormProps) => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);

  const mode = useAuthStore((state) => state.profile?.mode ?? "personal");
  const isLoading = useLoading((state) => state.show);
  const showToast = useToast((state) => state.showToast);

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const { coupleId, isConnected } = useCoupleSpace();
  const isPersonalMode = mode === "personal";
  const hasPartner = isConnected && Boolean(coupleId);
  const canShare =
    hasPartner && (!isPersonalMode || initialValues?.visibility === "Shared");
  const { control, handleSubmit, setValue, watch } =
    useForm<RoutineFormValues>({
      defaultValues: {
        title: initialValues?.title ?? "",
        repeats: initialValues?.repeats ?? { mode: "daily", days: [] },
        time:
          initialValues?.time !== undefined ? initialValues.time : "8:00 AM",
        visibility: canShare
          ? (initialValues?.visibility ?? "Personal")
          : "Personal",
        completion: canShare
          ? (initialValues?.completion ?? null)
          : null,
      },
    });

  const [title, repeats, time, visibility, completion] = watch([
    "title",
    "repeats",
    "time",
    "visibility",
    "completion",
  ]);
  const effectiveVisibility: VisibilityOptionValue = canShare
    ? visibility
    : "Personal";
  const isReady = title.trim().length > 0;
  const isSubmitDisabled = !isReady || isLoading;
  const isShared = effectiveVisibility === "Shared";
  const isVisibilityLocked = !canShare;
  const isVisibilityDisabled = isPersonalMode && isVisibilityLocked;
  const repeatLabel = formatRepeatShort(repeats);
  const helperText = isEdit
    ? isShared
      ? "Schedule changes apply to future dates. Your past check-ins stay in your history."
      : "Edits apply to future dates. Your private check-in history stays with you."
    : isShared
      ? "Both of you can see the routine and check in from your own account."
      : "Every planned date is added to your calendar.";

  const handleBack = () => {
    if (isLoading) return;
    nav.goBack();
  };

  const handleOpenSheet = (sheet: Exclude<ActiveSheet, null>) => {
    if (sheet === "visibility" && !canShare) {
      if (!isPersonalMode && !hasPartner) {
        showToast("info", "Connect with your partner in Us to share routines.");
      }
      return;
    }
    Keyboard.dismiss();
    setActiveSheet(sheet);
  };

  const handleCloseSheet = () => {
    setActiveSheet(null);
  };

  const handleConfirmRepeat = (nextSchedule: RepeatSchedule) => {
    setValue("repeats", nextSchedule, { shouldDirty: true });
  };

  const handleConfirmTime = (nextTime: string | null) => {
    setValue("time", nextTime, { shouldDirty: true });
  };

  const handleConfirmVisibility = (nextVisibility: VisibilityOptionValue) => {
    setValue("visibility", nextVisibility, { shouldDirty: true });
  };

  const handleConfirmCompletion = (nextMode: RoutineCompletionMode) => {
    setValue("completion", nextMode, { shouldDirty: true });
  };

  const handleSubmitForm = (values: RoutineFormValues) => {
    const nextVisibility = canShare ? values.visibility : "Personal";
    onSubmit({
      ...values,
      visibility: nextVisibility,
      completion:
        nextVisibility === "Shared"
          ? (values.completion ?? "Both partners")
          : null,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 44) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title={headerTitle}
          onBack={handleBack}
          style={styles.header}
        />

        <View style={styles.identityCard}>
          <Text style={styles.identityLabel}>Routine name</Text>

          <Controller
            control={control}
            name="title"
            rules={{ validate: (v) => v.trim().length > 0 }}
            render={({ field: { value, onChange, onBlur } }) => (
              <View style={styles.nameInputBox}>
                <View style={styles.nameIconWell}>
                  <ArrowSwapHorizontal size={18} color={colors["ink"]} />
                </View>

                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={
                    isPersonalMode
                      ? "e.g. Morning stretch"
                      : "e.g. Evening walk"
                  }
                  placeholderTextColor={colors["muted"]}
                  style={styles.nameInput}
                  returnKeyType="done"
                  accessibilityLabel="Routine name"
                />
              </View>
            )}
          />
        </View>

        <View style={styles.settingsList}>
          <PressableScale
            scaleTo={0.985}
            style={styles.settingRow}
            onPress={() => handleOpenSheet("repeat")}
            accessibilityRole="button"
            accessibilityLabel={`Repeats: ${repeatLabel}`}
          >
            <View
              style={[
                styles.settingIconWell,
                { backgroundColor: colors["yellow"] },
              ]}
            >
              <ArrowSwapHorizontal size={18} color={colors["ink"]} />
            </View>

            <View style={styles.settingMiddle}>
              <Text style={styles.settingLabel}>Repeats</Text>
              <Text style={styles.settingValue}>{repeatLabel}</Text>
            </View>

            <View style={styles.chevronWell}>
              <ArrowRight2 size={15} color={colors["ink"]} />
            </View>
          </PressableScale>

          <PressableScale
            scaleTo={0.985}
            style={styles.settingRow}
            onPress={() => handleOpenSheet("time")}
            accessibilityRole="button"
            accessibilityLabel={`Time: ${time ?? "No time"}`}
          >
            <View
              style={[
                styles.settingIconWell,
                { backgroundColor: colors["lavender"] },
              ]}
            >
              <Clock size={19} color={colors["ink"]} />
            </View>

            <View style={styles.settingMiddle}>
              <Text style={styles.settingLabel}>Time</Text>
              <Text style={styles.settingValue}>{time ?? "No time"}</Text>
            </View>

            <View style={styles.chevronWell}>
              <ArrowRight2 size={15} color={colors["ink"]} />
            </View>
          </PressableScale>

          <PressableScale
            scaleTo={0.985}
            disabled={isVisibilityDisabled}
            style={[
              styles.settingRow,
              isVisibilityLocked && styles.settingRowLocked,
            ]}
            onPress={() => handleOpenSheet("visibility")}
            accessibilityRole={isVisibilityDisabled ? "text" : "button"}
            accessibilityLabel={`Visibility: ${effectiveVisibility}`}
          >
            <View
              style={[
                styles.settingIconWell,
                {
                  backgroundColor: isShared
                    ? colors["green"]
                    : colors["lavender"],
                },
              ]}
            >
              {isShared ? (
                <Profile2User size={20} color={colors["ink"]} />
              ) : (
                <Lock size={19} color={colors["ink"]} />
              )}
            </View>

            <View style={styles.settingMiddle}>
              <Text style={styles.settingLabel}>Visibility</Text>
              <Text style={styles.settingValue}>{effectiveVisibility}</Text>
            </View>

            {!isVisibilityLocked && (
              <View style={styles.chevronWell}>
                <ArrowRight2 size={15} color={colors["ink"]} />
              </View>
            )}
          </PressableScale>

          {isShared && (
            <PressableScale
              scaleTo={0.985}
              style={styles.settingRow}
              onPress={() => handleOpenSheet("completion")}
              accessibilityRole="button"
              accessibilityLabel={`Completion: ${completion ?? "Both partners"}`}
            >
              <View
                style={[
                  styles.settingIconWell,
                  { backgroundColor: colors["pink"] },
                ]}
              >
                <Svg width={16} height={12} viewBox="0 0 18 13">
                  <Path
                    d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                    stroke={colors["ink"]}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              </View>

              <View style={styles.settingMiddle}>
                <Text style={styles.settingLabel}>Completion</Text>
                <Text style={styles.settingValue}>
                  {completion ?? "Both partners"}
                </Text>
              </View>

              <View style={styles.chevronWell}>
                <ArrowRight2 size={15} color={colors["ink"]} />
              </View>
            </PressableScale>
          )}

          {isEdit && onPause && (
            <PressableScale
              scaleTo={0.985}
              style={styles.settingRow}
              onPress={onPause}
              accessibilityRole="button"
              accessibilityLabel={`Pause routine: ${isPaused ? "Paused" : "Future dates"}`}
            >
              <View
                style={[
                  styles.settingIconWell,
                  { backgroundColor: colors["indigo"] },
                ]}
              >
                <Pause size={18} color={colors["ink"]} />
              </View>

              <View style={styles.settingMiddle}>
                <Text style={styles.settingLabel}>Pause routine</Text>
                <Text style={styles.settingValue}>
                  {isPaused ? "Paused" : "Future dates"}
                </Text>
              </View>

              <View style={styles.chevronWell}>
                <ArrowRight2 size={15} color={colors["ink"]} />
              </View>
            </PressableScale>
          )}
        </View>

        <Text
          style={[
            styles.helperText,
            isEdit && !isShared && styles.helperTextInk,
          ]}
        >
          {helperText}
        </Text>

        {onDelete && (
          <PressableScale
            scaleTo={0.96}
            haptic
            disabled={isLoading}
            style={[styles.deleteButton, isLoading && styles.disabledControl]}
            onPress={onDelete}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading }}
            accessibilityLabel="Delete routine"
          >
            <Text style={styles.deleteLabel}>Delete routine</Text>
          </PressableScale>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        <PressableScale
          scaleTo={0.97}
          haptic
          disabled={isSubmitDisabled}
          style={[
            styles.submitButton,
            isSubmitDisabled
              ? styles.submitButtonDisabled
              : styles.submitButtonReady,
          ]}
          onPress={handleSubmit(handleSubmitForm)}
          accessibilityRole="button"
          accessibilityState={{ disabled: isSubmitDisabled, busy: isLoading }}
          accessibilityLabel={submitLabel}
        >
          {isLoading ? (
            <ActivityIndicator size={18} color={colors["muted"]} />
          ) : (
            <View style={styles.submitIconWell}>
              <Svg width={20} height={20} viewBox="0 0 22 22">
                <Path
                  d="M11 1 C11 7 7 11 1 11 C7 11 11 15 11 21 C11 15 15 11 21 11 C15 11 11 7 11 1 Z"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            </View>
          )}

          <Text
            style={[
              styles.submitLabel,
              isSubmitDisabled
                ? styles.submitLabelDisabled
                : styles.submitLabelReady,
            ]}
          >
            {isLoading ? "Saving..." : submitLabel}
          </Text>
        </PressableScale>
      </View>

      {activeSheet === "repeat" && (
        <RepeatPickerSheet
          selectedSchedule={repeats}
          onConfirm={handleConfirmRepeat}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "time" && (
        <TimePickerSheet
          selectedTime={time}
          onConfirm={handleConfirmTime}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "visibility" && canShare && (
        <VisibilityPickerSheet
          selectedVisibility={effectiveVisibility}
          title="Routine visibility"
          subtitle="Choose who can see this routine."
          personalDescription="Only you can see this routine."
          onConfirm={handleConfirmVisibility}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "completion" && isShared && (
        <SharedCompletionModal
          selectedMode={completion ?? "Both partners"}
          onConfirm={handleConfirmCompletion}
          onClose={handleCloseSheet}
        />
      )}
    </KeyboardAvoidingView>
  );
};

export default RoutineForm;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 0,
    paddingBottom: 0,
    marginBottom: 16,
  },
  identityCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 8,
  },
  identityLabel: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  nameInputBox: {
    height: 52,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    borderWidth: 1,
    borderColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    gap: 8,
  },
  nameIconWell: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  nameInput: {
    flex: 1,
    paddingVertical: 0,
    fontFamily: "DMRegular",
    fontSize: 15,
    color: colors["ink"],
  },
  settingsList: {
    marginTop: 22,
    gap: 12,
  },
  settingRow: {
    height: 60,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    borderWidth: 1,
    borderColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },
  settingRowLocked: {
    paddingRight: 16,
  },
  settingIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  settingMiddle: {
    flex: 1,
    marginLeft: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  settingLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  settingValue: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["muted"],
  },
  chevronWell: {
    width: 20,
    height: 40,
    marginLeft: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  helperText: {
    marginTop: 20,
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["muted"],
  },
  helperTextInk: {
    color: colors["ink"],
  },
  deleteButton: {
    marginTop: 20,
    alignSelf: "flex-start",
    height: 48,
    paddingHorizontal: 22,
    borderRadius: 16,
    backgroundColor: colors["pink"],
    alignItems: "center",
    justifyContent: "center",
  },
  deleteLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  disabledControl: {
    opacity: 0.5,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors["cream"],
  },
  submitButton: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: colors["lavender"],
  },
  submitButtonReady: {
    backgroundColor: colors["yellow"],
  },
  submitIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  submitLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
  },
  submitLabelDisabled: {
    color: colors["muted"],
  },
  submitLabelReady: {
    color: colors["ink"],
  },
});
