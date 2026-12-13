import { useCallback, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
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
import { Clock, Notification } from "iconsax-react-nativejs";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import PressableScale from "./PressableScale";

export type ReminderOptionValue =
  | "None"
  | "At task time"
  | "15 min before"
  | "30 min before"
  | "1 hour before";

const REMINDER_OPTIONS: readonly {
  value: ReminderOptionValue;
  label: string;
  icon: "none" | "bell" | "clock";
}[] = [
  { value: "None", label: "No reminder", icon: "none" },
  { value: "At task time", label: "At the task time", icon: "bell" },
  { value: "15 min before", label: "15 minutes before", icon: "clock" },
  { value: "30 min before", label: "30 minutes before", icon: "clock" },
  { value: "1 hour before", label: "1 hour before", icon: "clock" },
];

type ReminderPickerSheetProps = {
  selectedReminder: ReminderOptionValue;
  onConfirm: (reminder: ReminderOptionValue) => void;
  onClose: () => void;
};

const ReminderPickerSheet = ({
  selectedReminder,
  onConfirm,
  onClose,
}: ReminderPickerSheetProps) => {
  const [draft, setDraft] = useState<ReminderOptionValue>(selectedReminder);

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
        <Svg
          width={114}
          height={82}
          viewBox="0 0 114 82"
          style={styles.headerCorner}
          pointerEvents="none"
        >
          <Path
            d="M0 0 L114 0 L114 82 L58 82 C59.6 44.6 35.8 10.9 0 0 Z"
            fill={colors["lavender"]}
          />
        </Svg>

        <View style={styles.handlePill} />

        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Set a reminder</Text>

          <SheetTouchable
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close reminder picker"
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

  const handleSelectOption = (value: ReminderOptionValue) => {
    if (draft === value) return;
    Haptics.selectionAsync();
    setDraft(value);
  };

  const handleConfirm = () => {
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
          Reminders follow the task’s scheduled time.
        </Text>

        <View style={styles.optionsList}>
          {REMINDER_OPTIONS.map(({ value, label, icon }) => {
            const isSelected = draft === value;

            return (
              <PressableScale
                key={value}
                scaleTo={0.985}
                style={[
                  styles.optionCard,
                  isSelected
                    ? styles.optionCardSelected
                    : styles.optionCardIdle,
                ]}
                onPress={() => handleSelectOption(value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={label}
              >
                <View style={styles.optionIconWell}>
                  {icon === "none" && (
                    <Svg width={14} height={14} viewBox="0 0 14 14">
                      <Path
                        d="M2 2 L12 12 M12 2 L2 12"
                        stroke={colors["ink"]}
                        strokeWidth={1.8}
                        strokeLinecap="round"
                      />
                    </Svg>
                  )}
                  {icon === "bell" && (
                    <Notification size={18} color={colors["ink"]} />
                  )}
                  {icon === "clock" && (
                    <Clock size={19} color={colors["ink"]} />
                  )}
                </View>

                <Text style={styles.optionLabel}>{label}</Text>

                <View style={styles.radioOuter}>
                  {isSelected && <View style={styles.radioInner} />}
                </View>
              </PressableScale>
            );
          })}
        </View>

        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.confirmButton}
          onPress={handleConfirm}
          accessibilityRole="button"
          accessibilityLabel="Save reminder"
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

          <Text style={styles.confirmLabel}>Save reminder</Text>
        </PressableScale>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default ReminderPickerSheet;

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
  optionsList: {
    gap: 8,
  },
  optionCard: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 16,
  },
  optionCardIdle: {
    backgroundColor: colors["lavender"],
    borderColor: colors["muted"],
  },
  optionCardSelected: {
    backgroundColor: colors["yellow"],
    borderColor: colors["ink"],
  },
  optionIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  optionLabel: {
    flex: 1,
    marginLeft: 12,
    fontFamily: "DMBold",
    fontSize: 15,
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
  confirmButton: {
    marginTop: 18,
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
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
});
