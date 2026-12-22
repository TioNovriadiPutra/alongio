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
import { format } from "date-fns";
import Svg, { Path } from "react-native-svg";
import {
  ArrowRight2,
  Calendar,
  Clock,
  Edit2,
  Lock,
  Notification,
  Profile2User,
} from "iconsax-react-nativejs";
import {
  DatePickerSheet,
  PressableScale,
  ReminderPickerSheet,
  ScreenHeader,
  TimePickerSheet,
  VisibilityPickerSheet,
} from "@src/components/shared";
import type { ReminderOptionValue } from "@src/components/shared/ReminderPickerSheet";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { useCoupleSpace } from "@src/controllers/coupleController";
import { colors } from "@src/styles/colors";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useToast } from "@src/stores/pageStore";
import { AppNavigationProp } from "@src/utils/navigation";
import CreateTaskBanner from "./CreateTaskBanner";

export type PlanFormValues = {
  title: string;
  date: Date;
  time: string | null;
  reminder: ReminderOptionValue;
  visibility: VisibilityOptionValue;
  notes: string;
};

type PlanFormProps = {
  headerTitle: string;
  submitLabel: string;
  initialValues?: Partial<PlanFormValues>;
  onSubmit: (values: PlanFormValues) => void;
  onDelete?: () => void;
};

type ActiveSheet = "date" | "time" | "reminder" | "visibility" | null;

const PlanForm = ({
  headerTitle,
  submitLabel,
  initialValues,
  onSubmit,
  onDelete,
}: PlanFormProps) => {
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
  const { control, handleSubmit, setValue, watch } = useForm<PlanFormValues>({
    defaultValues: {
      title: initialValues?.title ?? "",
      date: initialValues?.date ?? new Date(),
      time: initialValues?.time ?? null,
      reminder: initialValues?.reminder ?? "None",
      visibility: canShare
        ? (initialValues?.visibility ?? "Personal")
        : "Personal",
      notes: initialValues?.notes ?? "",
    },
  });

  const [title, date, time, reminder, visibility] = watch([
    "title",
    "date",
    "time",
    "reminder",
    "visibility",
  ]);
  const effectiveVisibility: VisibilityOptionValue = canShare
    ? visibility
    : "Personal";
  const isShared = effectiveVisibility === "Shared";
  const isVisibilityLocked = !canShare;
  const isReady = title.trim().length > 0;

  const isSubmitDisabled = !isReady || isLoading;

  const handleBack = () => {
    if (isLoading) return;
    nav.goBack();
  };

  const handleOpenSheet = (sheet: Exclude<ActiveSheet, null>) => {
    if (sheet === "visibility" && !canShare) {
      if (!isPersonalMode && !hasPartner) {
        showToast("info", "Connect with your partner in Us to share tasks.");
      }
      return;
    }
    Keyboard.dismiss();
    setActiveSheet(sheet);
  };

  const handleCloseSheet = () => {
    setActiveSheet(null);
  };

  const handleConfirmDate = (nextDate: Date) => {
    setValue("date", nextDate, { shouldDirty: true });
  };

  const handleConfirmTime = (nextTime: string | null) => {
    setValue("time", nextTime, { shouldDirty: true });
  };

  const handleConfirmReminder = (nextReminder: ReminderOptionValue) => {
    setValue("reminder", nextReminder, { shouldDirty: true });
  };

  const handleConfirmVisibility = (nextVisibility: VisibilityOptionValue) => {
    setValue("visibility", nextVisibility, { shouldDirty: true });
  };

  const handleSubmitForm = (values: PlanFormValues) => {
    onSubmit({
      ...values,
      visibility: canShare ? values.visibility : "Personal",
    });
  };

  const settingRows = [
    {
      key: "date",
      label: "Date",
      value: format(date, "EEE, MMM d"),
      wellColor: colors["yellow"],
      Icon: Calendar,
      locked: false,
      onPress: () => handleOpenSheet("date"),
    },
    {
      key: "time",
      label: "Time",
      value: time ?? "No time",
      wellColor: colors["lavender"],
      Icon: Clock,
      locked: false,
      onPress: () => handleOpenSheet("time"),
    },
    {
      key: "reminder",
      label: "Reminder",
      value: reminder,
      wellColor: colors["pink"],
      Icon: Notification,
      locked: false,
      onPress: () => handleOpenSheet("reminder"),
    },
    {
      key: "visibility",
      label: "Visibility",
      value: effectiveVisibility,
      wellColor: isShared ? colors["green"] : colors["lavender"],
      Icon: isShared ? Profile2User : Lock,
      locked: isVisibilityLocked,
      disabled: isPersonalMode && isVisibilityLocked,
      onPress: () => handleOpenSheet("visibility"),
    },
  ];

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

        <CreateTaskBanner />

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Task name</Text>

          <Controller
            control={control}
            name="title"
            rules={{ validate: (v) => v.trim().length > 0 }}
            render={({ field: { value, onChange, onBlur } }) => (
              <View style={styles.nameInputBox}>
                <View style={styles.nameIconWell}>
                  <Edit2 size={18} color={colors["ink"]} />
                </View>

                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="e.g. Pick up groceries"
                  placeholderTextColor={colors["muted"]}
                  style={styles.nameInput}
                  returnKeyType="next"
                  accessibilityLabel="Task name"
                />
              </View>
            )}
          />
        </View>

        <View style={styles.settingsList}>
          {settingRows.map(
            ({
              key,
              label,
              value,
              wellColor,
              Icon,
              locked,
              disabled = false,
              onPress,
            }) => (
              <PressableScale
                key={key}
                scaleTo={0.985}
                disabled={disabled}
                style={[styles.settingRow, locked && styles.settingRowLocked]}
                onPress={onPress}
                accessibilityRole={disabled ? "text" : "button"}
                accessibilityLabel={`${label}: ${value}`}
              >
                <View
                  pointerEvents="none"
                  style={[StyleSheet.absoluteFill, styles.settingRowBg]}
                />

                <View
                  style={[
                    styles.settingIconWell,
                    { backgroundColor: wellColor },
                  ]}
                >
                  <Icon size={18} color={colors["ink"]} />
                </View>

                <View style={styles.settingMiddle}>
                  <Text style={styles.settingLabel}>{label}</Text>
                  <Text style={styles.settingValue}>{value}</Text>
                </View>

                {!locked && (
                  <View style={styles.chevronWell}>
                    <ArrowRight2 size={15} color={colors["ink"]} />
                  </View>
                )}
              </PressableScale>
            )
          )}
        </View>

        <View style={styles.notesGroup}>
          <Text style={styles.label}>Notes (optional)</Text>

          <Controller
            control={control}
            name="notes"
            render={({ field: { value, onChange, onBlur } }) => (
              <View style={styles.notesCard}>
                <View style={styles.notesFold} pointerEvents="none">
                  <Svg width={32} height={32} viewBox="0 0 32 32">
                    <Path d="M0 0 L32 0 L32 32 Z" fill={colors["indigo"]} />
                  </Svg>
                </View>

                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Add a detail to remember"
                  placeholderTextColor={colors["ink"]}
                  multiline
                  textAlignVertical="top"
                  style={styles.notesInput}
                  accessibilityLabel="Notes"
                />
              </View>
            )}
          />
        </View>

        {onDelete && (
          <PressableScale
            scaleTo={0.96}
            haptic
            disabled={isLoading}
            style={[styles.deleteButton, isLoading && styles.disabledControl]}
            onPress={onDelete}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading }}
            accessibilityLabel="Delete task"
          >
            <Text style={styles.deleteLabel}>Delete task</Text>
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

      {activeSheet === "date" && (
        <DatePickerSheet
          selectedDate={date}
          onConfirm={handleConfirmDate}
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

      {activeSheet === "reminder" && (
        <ReminderPickerSheet
          selectedReminder={reminder}
          onConfirm={handleConfirmReminder}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "visibility" && canShare && (
        <VisibilityPickerSheet
          selectedVisibility={effectiveVisibility}
          onConfirm={handleConfirmVisibility}
          onClose={handleCloseSheet}
        />
      )}
    </KeyboardAvoidingView>
  );
};

export default PlanForm;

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
    marginBottom: 8,
  },
  fieldGroup: {
    marginTop: 12,
    gap: 8,
  },
  label: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  nameInputBox: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    gap: 12,
  },
  nameIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["yellow"],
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
    marginTop: 14,
    gap: 5,
  },
  settingRow: {
    height: 50,
    borderRadius: 12,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 8,
    paddingRight: 12,
  },
  settingRowLocked: {
    paddingRight: 16,
  },
  settingRowBg: {
    backgroundColor: colors["lavender"],
    opacity: 0.28,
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
    lineHeight: 20,
    color: colors["ink"],
  },
  settingValue: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  chevronWell: {
    width: 20,
    height: 32,
    marginLeft: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  notesGroup: {
    marginTop: 22,
    gap: 8,
  },
  notesCard: {
    height: 96,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  notesFold: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  notesInput: {
    flex: 1,
    paddingRight: 20,
    paddingTop: 0,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 21,
    color: colors["ink"],
  },
  deleteButton: {
    marginTop: 19,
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
  disabledControl: {
    opacity: 0.5,
  },
});
