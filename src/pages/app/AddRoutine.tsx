import { useState } from "react";
import {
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
  Profile2User,
} from "iconsax-react-nativejs";
import {
  BackButton,
  PressableScale,
  RepeatPickerSheet,
  TimePickerSheet,
  VisibilityPickerSheet,
} from "@src/components/shared";
import {
  formatRepeatShort,
  type RepeatSchedule,
} from "@src/components/shared/RepeatPickerSheet";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

type AddRoutineFormValues = {
  title: string;
  repeats: RepeatSchedule;
  time: string | null;
  visibility: VisibilityOptionValue;
  completion: "Both partners" | "Either partner";
};

type ActiveSheet = "repeat" | "time" | "visibility" | null;

const AddRoutine = () => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const { control, handleSubmit, setValue, watch } =
    useForm<AddRoutineFormValues>({
      defaultValues: {
        title: "",
        repeats: { mode: "daily", days: [0, 2, 3] },
        time: "8:00 AM",
        visibility: "Personal",
        completion: "Both partners",
      },
    });

  const [title, repeats, time, visibility, completion] = watch([
    "title",
    "repeats",
    "time",
    "visibility",
    "completion",
  ]);
  const isReady = title.trim().length > 0;
  const isShared = visibility === "Shared";
  const repeatLabel = formatRepeatShort(repeats);

  const handleBack = () => {
    nav.goBack();
  };

  const handleOpenSheet = (sheet: Exclude<ActiveSheet, null>) => {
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

  const handleCreateRoutine = (_values: AddRoutineFormValues) => {};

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
        <View style={styles.header}>
          <BackButton onPress={handleBack} />
          <Text style={styles.headerTitle}>New routine</Text>
        </View>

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
                  placeholder="e.g. Evening walk"
                  placeholderTextColor={colors["muted"]}
                  style={styles.nameInput}
                  returnKeyType="done"
                  accessibilityLabel="Routine name"
                />
              </View>
            )}
          />
        </View>

        {/* shortcut: Completion row stays no-op until its picker sheet is sliced */}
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
            style={styles.settingRow}
            onPress={() => handleOpenSheet("visibility")}
            accessibilityRole="button"
            accessibilityLabel={`Visibility: ${visibility}`}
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
              <Text style={styles.settingValue}>{visibility}</Text>
            </View>

            <View style={styles.chevronWell}>
              <ArrowRight2 size={15} color={colors["ink"]} />
            </View>
          </PressableScale>

          {isShared && (
            <PressableScale
              scaleTo={0.985}
              style={styles.settingRow}
              onPress={() => {}}
              accessibilityRole="button"
              accessibilityLabel={`Completion: ${completion}`}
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
                <Text style={styles.settingValue}>{completion}</Text>
              </View>

              <View style={styles.chevronWell}>
                <ArrowRight2 size={15} color={colors["ink"]} />
              </View>
            </PressableScale>
          )}
        </View>

        <Text style={styles.helperText}>
          {isShared
            ? "Both of you can see the routine and check in from your own account."
            : "Every planned date is added to your calendar."}
        </Text>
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
          disabled={!isReady}
          style={[
            styles.submitButton,
            isReady ? styles.submitButtonReady : styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit(handleCreateRoutine)}
          accessibilityRole="button"
          accessibilityState={{ disabled: !isReady }}
          accessibilityLabel="Create routine"
        >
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

          <Text
            style={[
              styles.submitLabel,
              isReady ? styles.submitLabelReady : styles.submitLabelDisabled,
            ]}
          >
            Create routine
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

      {activeSheet === "visibility" && (
        <VisibilityPickerSheet
          selectedVisibility={visibility}
          title="Routine visibility"
          subtitle="Choose who can see this routine."
          personalDescription="Only you can see this routine."
          onConfirm={handleConfirmVisibility}
          onClose={handleCloseSheet}
        />
      )}
    </KeyboardAvoidingView>
  );
};

export default AddRoutine;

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
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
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
