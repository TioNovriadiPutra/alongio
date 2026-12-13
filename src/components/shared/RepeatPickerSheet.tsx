import { useCallback, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReduceMotion, useReducedMotion } from "react-native-reanimated";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetView,
  TouchableOpacity as SheetTouchable,
  useBottomSheetTimingConfigs,
} from "@gorhom/bottom-sheet";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import {
  ArrowSwapHorizontal,
  Calendar,
  Category,
} from "iconsax-react-nativejs";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import PressableScale from "./PressableScale";

export type RepeatMode = "daily" | "weekly" | "selected";

export type RepeatSchedule = {
  mode: RepeatMode;
  days: number[];
};

const SHORT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const FULL_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const MODE_OPTIONS: readonly {
  mode: RepeatMode;
  title: string;
  subtitle: string;
  Icon: typeof Calendar;
}[] = [
  {
    mode: "daily",
    title: "Daily",
    subtitle: "Every day",
    Icon: ArrowSwapHorizontal,
  },
  {
    mode: "weekly",
    title: "Weekly",
    subtitle: "Once a week on a chosen weekday",
    Icon: Calendar,
  },
  {
    mode: "selected",
    title: "Selected days",
    subtitle: "On specific days each week",
    Icon: Category,
  },
];

export const formatRepeatShort = (schedule: RepeatSchedule): string => {
  if (schedule.mode === "daily") return "Every day";
  const sorted = [...schedule.days].sort((a, b) => a - b);
  if (schedule.mode === "weekly") {
    const dayIdx = sorted[0] ?? 6;
    return `Every ${SHORT_DAYS[dayIdx]}`;
  }
  if (sorted.length === 0) return "Select days";
  return sorted.map((idx) => SHORT_DAYS[idx]).join(", ");
};

const formatRepeatSummary = (schedule: RepeatSchedule): string => {
  const sorted = [...schedule.days].sort((a, b) => a - b);
  if (schedule.mode === "weekly") {
    return `Every ${FULL_DAYS[sorted[0] ?? 6]}`;
  }
  if (sorted.length === 0) return "Choose at least one day";
  const plurals = sorted.map((idx) => `${FULL_DAYS[idx]}s`);
  if (plurals.length === 1) return plurals[0];
  if (plurals.length === 2) return `${plurals[0]} and ${plurals[1]}`;
  return `${plurals.slice(0, -1).join(", ")}, and ${plurals[plurals.length - 1]}`;
};

const getTodayWeekdayIndex = (): number => (new Date().getDay() + 6) % 7;

type RepeatPickerSheetProps = {
  selectedSchedule: RepeatSchedule;
  onConfirm: (schedule: RepeatSchedule) => void;
  onClose: () => void;
};

const RepeatPickerSheet = ({
  selectedSchedule,
  onConfirm,
  onClose,
}: RepeatPickerSheetProps) => {
  const [draft, setDraft] = useState<RepeatSchedule>(selectedSchedule);

  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: 360,
    easing: motion.easing.enter,
    reduceMotion: ReduceMotion.System,
  });

  const handleClose = useCallback(() => {
    sheetRef.current?.close();
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.28}
        pressBehavior="close"
        style={[props.style, styles.backdrop]}
      />
    ),
    []
  );

  const renderHandle = useCallback(
    () => (
      <View style={styles.headerBand}>
        <View style={styles.headerCorner} pointerEvents="none">
          <Svg width={114} height={82} viewBox="0 0 114 82">
            <Path
              d="M0 0 L114 0 L114 82 L58 82 C59.6 44.6 35.8 10.9 0 0 Z"
              fill={colors["lavender"]}
            />
          </Svg>
        </View>

        <View style={styles.handlePill} />

        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Repeat routine</Text>

          <SheetTouchable
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close repeat picker"
          >
            <Svg width={14} height={14} viewBox="0 0 14 14">
              <Path
                d="M1.5 1.5 L12.5 12.5 M12.5 1.5 L1.5 12.5"
                stroke={colors["ink"]}
                strokeWidth={2}
                strokeLinecap="round"
              />
            </Svg>
          </SheetTouchable>
        </View>
      </View>
    ),
    [handleClose]
  );

  const canSave = draft.mode === "daily" || draft.days.length > 0;

  const handleSelectMode = (mode: RepeatMode) => {
    if (draft.mode === mode) return;
    Haptics.selectionAsync();
    if (mode === "daily") {
      setDraft({ mode, days: [] });
      return;
    }
    if (mode === "weekly") {
      setDraft({ mode, days: [getTodayWeekdayIndex()] });
      return;
    }
    setDraft({ mode, days: [] });
  };

  const handleToggleDay = (dayIdx: number) => {
    Haptics.selectionAsync();
    setDraft((prev) => {
      if (prev.mode === "weekly") {
        return { ...prev, days: [dayIdx] };
      }
      const exists = prev.days.includes(dayIdx);
      const nextDays = exists
        ? prev.days.filter((d) => d !== dayIdx)
        : [...prev.days, dayIdx].sort((a, b) => a - b);
      return { ...prev, days: nextDays };
    });
  };

  const handleConfirm = () => {
    if (!canSave) return;
    onConfirm(draft);
    sheetRef.current?.close();
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      enableDynamicSizing
      enablePanDownToClose
      animateOnMount={!reducedMotion}
      animationConfigs={animationConfigs}
      backdropComponent={renderBackdrop}
      handleComponent={renderHandle}
      backgroundStyle={styles.sheetBackground}
      onClose={onClose}
    >
      <BottomSheetView
        style={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
      >
        <Text style={styles.subtitle}>
          Choose the days this routine appears in your calendar.
        </Text>

        <View style={styles.modeList}>
          {MODE_OPTIONS.map(({ mode, title, subtitle, Icon }) => {
            const isSelected = draft.mode === mode;

            return (
              <PressableScale
                key={mode}
                scaleTo={0.985}
                style={[
                  styles.modeCard,
                  isSelected ? styles.modeCardSelected : styles.modeCardIdle,
                ]}
                onPress={() => handleSelectMode(mode)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`${title}. ${subtitle}`}
              >
                <View style={styles.modeIconWell}>
                  <Icon size={18} color={colors["ink"]} />
                </View>

                <View style={styles.modeText}>
                  <Text style={styles.modeTitle}>{title}</Text>
                  <Text style={styles.modeSubtitle}>{subtitle}</Text>
                </View>

                <View style={styles.radioOuter}>
                  {isSelected && <View style={styles.radioInner} />}
                </View>
              </PressableScale>
            );
          })}
        </View>

        {draft.mode === "daily" ? (
          <View style={styles.dailyBanner}>
            <Calendar size={20} color={colors["ink"]} />
            <Text style={styles.dailyBannerText}>
              This routine repeats daily.
            </Text>
          </View>
        ) : (
          <View style={styles.weekdaySection}>
            <Text style={styles.weekdayHeading}>REPEAT ON</Text>

            <View style={styles.weekdayRow}>
              {SHORT_DAYS.map((label, idx) => {
                const active = draft.days.includes(idx);

                return (
                  <Pressable
                    key={label}
                    style={[
                      styles.weekdayPill,
                      active
                        ? styles.weekdayPillActive
                        : styles.weekdayPillIdle,
                    ]}
                    onPress={() => handleToggleDay(idx)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={FULL_DAYS[idx]}
                  >
                    <Text style={styles.weekdayLabel}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.weekdaySummary}>
              {formatRepeatSummary(draft)}
            </Text>
          </View>
        )}

        <PressableScale
          scaleTo={0.97}
          haptic
          disabled={!canSave}
          style={[
            styles.confirmButton,
            !canSave && styles.confirmButtonDisabled,
          ]}
          onPress={handleConfirm}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSave }}
          accessibilityLabel="Save repeat schedule"
        >
          <View style={styles.confirmIconWell}>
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
              styles.confirmLabel,
              !canSave && styles.confirmLabelDisabled,
            ]}
          >
            Save repeat schedule
          </Text>
        </PressableScale>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default RepeatPickerSheet;

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: colors["ink"],
  },
  sheetBackground: {
    backgroundColor: colors["cream"],
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  headerBand: {
    height: 82,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors["yellow"],
    overflow: "hidden",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerCorner: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  handlePill: {
    alignSelf: "center",
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors["ink"],
  },
  headerRow: {
    marginTop: 10,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 28,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  closeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 6,
  },
  subtitle: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["muted"],
    marginBottom: 14,
  },
  modeList: {
    gap: 10,
  },
  modeCard: {
    minHeight: 72,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 16,
    paddingVertical: 12,
  },
  modeCardIdle: {
    backgroundColor: colors["lavender"],
  },
  modeCardSelected: {
    backgroundColor: colors["yellow"],
  },
  modeIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  modeText: {
    flex: 1,
    marginHorizontal: 12,
    gap: 3,
  },
  modeTitle: {
    fontFamily: "DMBold",
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  modeSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors["ink"],
  },
  dailyBanner: {
    marginTop: 18,
    minHeight: 72,
    borderRadius: 18,
    backgroundColor: colors["green"],
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  dailyBannerText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  weekdaySection: {
    marginTop: 18,
  },
  weekdayHeading: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
    marginBottom: 10,
  },
  weekdayRow: {
    flexDirection: "row",
    gap: 4,
  },
  weekdayPill: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  weekdayPillIdle: {
    backgroundColor: colors["lavender"],
  },
  weekdayPillActive: {
    backgroundColor: colors["yellow"],
  },
  weekdayLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  weekdaySummary: {
    marginTop: 12,
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  confirmButton: {
    marginTop: 20,
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  confirmButtonDisabled: {
    backgroundColor: colors["lavender"],
  },
  confirmIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  confirmLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  confirmLabelDisabled: {
    color: colors["muted"],
  },
});
