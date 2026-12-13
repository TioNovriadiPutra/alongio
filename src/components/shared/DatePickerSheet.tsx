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
import {
  addDays,
  addMonths,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import { ArrowLeft2, ArrowRight2 } from "iconsax-react-nativejs";
import PressableScale from "./PressableScale";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

const WEEKDAY_LABELS = ["M", "Tu", "W", "Th", "F", "Sa", "Su"] as const;

type DatePickerSheetProps = {
  selectedDate: Date;
  markedDates?: Date[];
  onConfirm: (date: Date) => void;
  onClose: () => void;
};

const DatePickerSheet = ({
  selectedDate,
  markedDates,
  onConfirm,
  onClose,
}: DatePickerSheetProps) => {
  const [draftDate, setDraftDate] = useState<Date>(selectedDate);
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(selectedDate)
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
          <Text style={styles.headerTitle}>Choose a date</Text>

          <SheetTouchable
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close date picker"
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

  const gridStart = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 });
  const weeks = Array.from({ length: 6 }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, dayIndex) =>
      addDays(gridStart, weekIndex * 7 + dayIndex)
    )
  );

  const handleShiftMonth = (direction: -1 | 1) => {
    Haptics.selectionAsync();
    setViewMonth((prev) =>
      direction === -1 ? subMonths(prev, 1) : addMonths(prev, 1)
    );
  };

  const handleSelectDay = (day: Date) => {
    Haptics.selectionAsync();
    setDraftDate(day);
    if (!isSameMonth(day, viewMonth)) {
      setViewMonth(startOfMonth(day));
    }
  };

  const handleConfirm = () => {
    onConfirm(draftDate);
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
        <View style={styles.calendarWell}>
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.calendarWellBg]}
          />

          <View style={styles.monthHeader}>
            <Text style={styles.monthTitle}>
              {format(viewMonth, "MMMM yyyy")}
            </Text>

            <View style={styles.monthArrows}>
              <PressableScale
                scaleTo={0.92}
                style={styles.arrowButton}
                onPress={() => handleShiftMonth(-1)}
                accessibilityRole="button"
                accessibilityLabel="Previous month"
              >
                <ArrowLeft2 size={18} color={colors["ink"]} />
              </PressableScale>

              <PressableScale
                scaleTo={0.92}
                style={styles.arrowButton}
                onPress={() => handleShiftMonth(1)}
                accessibilityRole="button"
                accessibilityLabel="Next month"
              >
                <ArrowRight2 size={18} color={colors["ink"]} />
              </PressableScale>
            </View>
          </View>

          <View style={styles.weekdayRow}>
            {WEEKDAY_LABELS.map((label) => (
              <View key={label} style={styles.dayCol}>
                <Text style={styles.weekdayText}>{label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.grid}>
            {weeks.map((week, wIdx) => (
              <View key={wIdx} style={styles.weekRow}>
                {week.map((day) => {
                  const inMonth = isSameMonth(day, viewMonth);
                  const selected = isSameDay(day, draftDate);
                  const hasTasks = Boolean(
                    markedDates?.some((marked) => isSameDay(marked, day))
                  );

                  return (
                    <Pressable
                      key={day.toISOString()}
                      style={styles.dayTarget}
                      onPress={() => handleSelectDay(day)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={format(day, "EEEE, MMMM d")}
                    >
                      <View
                        style={[
                          styles.dayTile,
                          selected && styles.dayTileSelected,
                          !selected && inMonth && styles.dayTileInMonth,
                        ]}
                      >
                        {!selected && inMonth && (
                          <View
                            pointerEvents="none"
                            style={[
                              StyleSheet.absoluteFill,
                              styles.dayTileInMonthBg,
                            ]}
                          />
                        )}

                        {selected && (
                          <View
                            pointerEvents="none"
                            style={styles.daySelectedCorner}
                          />
                        )}

                        <Text
                          style={[
                            styles.dayText,
                            !inMonth && !selected && styles.dayTextMuted,
                            selected && styles.dayTextSelected,
                          ]}
                        >
                          {format(day, "d")}
                        </Text>

                        {hasTasks && <View style={styles.dayDot} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </View>

        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.confirmButton}
          onPress={handleConfirm}
          accessibilityRole="button"
          accessibilityLabel={`Use ${format(draftDate, "MMMM d")}`}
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

          <Text style={styles.confirmLabel}>
            {`Use ${format(draftDate, "MMMM d")}`}
          </Text>
        </PressableScale>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default DatePickerSheet;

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
  calendarWell: {
    width: "100%",
    borderRadius: 21,
    overflow: "hidden",
    paddingTop: 4,
    paddingBottom: 10,
  },
  calendarWellBg: {
    backgroundColor: colors["lavender"],
    opacity: 0.42,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 12,
    paddingRight: 2,
    marginBottom: 8,
  },
  monthTitle: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  monthArrows: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  arrowButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  dayCol: {
    flex: 1,
    alignItems: "center",
  },
  weekdayText: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 18,
    color: colors["muted"],
  },
  grid: {
    gap: 0,
  },
  weekRow: {
    flexDirection: "row",
  },
  dayTarget: {
    flex: 1,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  dayTile: {
    width: 44,
    height: 44,
    alignItems: "center",
    paddingTop: 6,
    overflow: "hidden",
  },
  dayTileInMonth: {
    borderRadius: 11,
  },
  dayTileInMonthBg: {
    backgroundColor: colors["lavender"],
    opacity: 0.55,
  },
  dayTileSelected: {
    borderRadius: 13,
    backgroundColor: colors["yellow"],
    borderWidth: 1,
    borderColor: colors["ink"],
  },
  daySelectedCorner: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 20,
    height: 14,
    borderTopLeftRadius: 14,
    backgroundColor: colors["ink"],
    opacity: 0.12,
  },
  dayText: {
    fontFamily: "DMMedium",
    fontSize: 15,
    color: colors["ink"],
  },
  dayTextMuted: {
    color: colors["muted"],
  },
  dayTextSelected: {
    fontFamily: "DMBold",
  },
  dayDot: {
    position: "absolute",
    bottom: 5,
    width: 4,
    height: 4,
    borderRadius: 2,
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
