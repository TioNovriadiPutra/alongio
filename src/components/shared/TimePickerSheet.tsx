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
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import PressableScale from "./PressableScale";
import TimeWheelColumn from "./TimeWheelColumn";

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

type Period = "AM" | "PM";

type ParsedTime = {
  hour: number;
  minute: number;
  period: Period;
};

const parseTimeValue = (value: string | null): ParsedTime => {
  if (value) {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(value.trim());
    if (match) {
      const hour = Math.min(12, Math.max(1, Number(match[1])));
      const minute = Math.min(59, Math.max(0, Number(match[2])));
      const period = match[3].toUpperCase() as Period;
      return { hour, minute, period };
    }
  }
  const now = new Date();
  const h24 = now.getHours();
  return {
    hour: h24 % 12 || 12,
    minute: 0,
    period: h24 >= 12 ? "PM" : "AM",
  };
};

type TimePickerSheetProps = {
  selectedTime: string | null;
  onConfirm: (time: string | null) => void;
  onClose: () => void;
};

const TimePickerSheet = ({
  selectedTime,
  onConfirm,
  onClose,
}: TimePickerSheetProps) => {
  const [draft, setDraft] = useState<ParsedTime>(() =>
    parseTimeValue(selectedTime)
  );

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
          <Text style={styles.headerTitle}>Choose a time</Text>

          <SheetTouchable
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close time picker"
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

  const formattedTime = `${draft.hour}:${String(draft.minute).padStart(2, "0")} ${draft.period}`;

  const handleSelectPeriod = (period: Period) => {
    if (draft.period === period) return;
    Haptics.selectionAsync();
    setDraft((prev) => ({ ...prev, period }));
  };

  const handleClearTime = () => {
    Haptics.selectionAsync();
    onConfirm(null);
    sheetRef.current?.close();
  };

  const handleConfirm = () => {
    onConfirm(formattedTime);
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
        <View style={styles.timePanel}>
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.timePanelBg]}
          />

          <View style={styles.columns}>
            <TimeWheelColumn
              values={HOURS}
              selectedValue={draft.hour}
              onSelect={(hour) => setDraft((prev) => ({ ...prev, hour }))}
              accessibilityLabel="Hour"
            />

            <Text style={styles.colon}>:</Text>

            <TimeWheelColumn
              values={MINUTES}
              selectedValue={draft.minute}
              onSelect={(minute) => setDraft((prev) => ({ ...prev, minute }))}
              accessibilityLabel="Minute"
            />

            <View style={styles.periodColumn}>
              {(["AM", "PM"] as const).map((period) => {
                const isActive = draft.period === period;

                return (
                  <PressableScale
                    key={period}
                    scaleTo={0.95}
                    style={[
                      styles.periodPill,
                      isActive
                        ? styles.periodPillActive
                        : styles.periodPillIdle,
                    ]}
                    onPress={() => handleSelectPeriod(period)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    accessibilityLabel={period}
                  >
                    <Text style={styles.periodLabel}>{period}</Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>
        </View>

        <PressableScale
          scaleTo={0.96}
          style={styles.clearButton}
          onPress={handleClearTime}
          accessibilityRole="button"
          accessibilityLabel="Clear time"
        >
          <Text style={styles.clearLabel}>Clear time</Text>
        </PressableScale>

        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.confirmButton}
          onPress={handleConfirm}
          accessibilityRole="button"
          accessibilityLabel={`Use ${formattedTime}`}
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

          <Text style={styles.confirmLabel}>{`Use ${formattedTime}`}</Text>
        </PressableScale>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default TimePickerSheet;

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
    paddingTop: 12,
  },
  timePanel: {
    width: "100%",
    borderRadius: 20,
    overflow: "hidden",
    paddingVertical: 11,
    paddingRight: 12,
  },
  timePanelBg: {
    backgroundColor: colors["lavender"],
    opacity: 0.48,
  },
  columns: {
    flexDirection: "row",
    alignItems: "center",
  },
  colon: {
    width: 14,
    textAlign: "center",
    fontFamily: "SpaceBold",
    fontSize: 20,
    color: colors["ink"],
  },
  periodColumn: {
    flex: 1,
    marginLeft: 14,
    gap: 7,
  },
  periodPill: {
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  periodPillIdle: {
    backgroundColor: colors["lavender"],
  },
  periodPillActive: {
    backgroundColor: colors["yellow"],
  },
  periodLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  clearButton: {
    marginTop: 12,
    alignSelf: "flex-start",
    height: 48,
    paddingHorizontal: 28,
    borderRadius: 15,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  clearLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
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
