import { useCallback, useRef } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReduceMotion, useReducedMotion } from "react-native-reanimated";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetView,
  TouchableOpacity as SheetTouchable,
  useBottomSheetTimingConfigs,
} from "@gorhom/bottom-sheet";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { PressableScale } from "@src/components/shared";
import type { RoutineCompletionMode } from "@src/interfaces/routineInterface";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

type RoutineCheckInModalProps = {
  routineTitle: string;
  dateLabel: string;
  completionMode: RoutineCompletionMode;
  partnerName: string;
  isSaving: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

const RoutineCheckInModal = ({
  routineTitle,
  dateLabel,
  completionMode,
  partnerName,
  isSaving,
  onConfirm,
  onClose,
}: RoutineCheckInModalProps) => {
  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: 360,
    easing: motion.easing.enter,
    reduceMotion: ReduceMotion.System,
  });

  const isEitherMode = completionMode === "Either partner";

  const handleClose = useCallback(() => {
    if (isSaving) return;
    sheetRef.current?.close();
  }, [isSaving]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.28}
        pressBehavior={isSaving ? "none" : "close"}
        style={[props.style, styles.backdrop]}
      />
    ),
    [isSaving],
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
          <Text style={styles.headerTitle}>Your check-in</Text>

          <SheetTouchable
            style={[styles.closeButton, isSaving && styles.disabledControl]}
            onPress={handleClose}
            disabled={isSaving}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ disabled: isSaving }}
            accessibilityLabel="Close check-in sheet"
          >
            <View pointerEvents="none">
              <Svg width={14} height={14} viewBox="0 0 14 14">
                <Path
                  d="M1.5 1.5 L12.5 12.5 M12.5 1.5 L1.5 12.5"
                  stroke={colors["ink"]}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </Svg>
            </View>
          </SheetTouchable>
        </View>
      </View>
    ),
    [handleClose, isSaving],
  );

  const handleConfirm = () => {
    if (isSaving) return;
    onConfirm();
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      enableDynamicSizing
      enablePanDownToClose={!isSaving}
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
        <View style={styles.contextCard}>
          <View pointerEvents="none">
            <Svg width={84} height={68} viewBox="0 0 84 68">
              <Path
                d="M70 0 C70 3.5 71.8 5.3 75.3 5.3 C71.8 5.3 70 7.1 70 10.6 C70 7.1 68.2 5.3 64.7 5.3 C68.2 5.3 70 3.5 70 0 Z"
                fill={colors["ink"]}
              />

              <Path
                d="M30 42 Q40 36 50 42"
                stroke={colors["ink"]}
                strokeWidth={1.8}
                strokeLinecap="round"
                fill="none"
              />

              <Path
                d="M14 51 L10 62 M20 52 L18 63 M31 51 L34 62"
                stroke={colors["ink"]}
                strokeWidth={2}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx={21} cy={38} r={17} fill={colors["pink"]} />
              <Circle cx={15.5} cy={35.5} r={1.5} fill={colors["ink"]} />
              <Circle cx={26.5} cy={35.5} r={1.5} fill={colors["ink"]} />
              <Path
                d="M15 40 Q21 46 27 40"
                stroke={colors["ink"]}
                strokeWidth={1.8}
                strokeLinecap="round"
                fill="none"
              />

              <G transform="rotate(-6 62.5 41)">
                <Path
                  d="M56 55 L55 65 M70 55 L73 65"
                  stroke={colors["ink"]}
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
                <Rect
                  x={45}
                  y={24}
                  width={35}
                  height={34}
                  rx={10}
                  fill={colors["yellow"]}
                />
                <Circle cx={56.5} cy={37.5} r={1.5} fill={colors["ink"]} />
                <Circle cx={67.5} cy={36.5} r={1.5} fill={colors["ink"]} />
                <Path
                  d="M56 42 Q62 47.5 68 41.5"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  fill="none"
                />
              </G>
            </Svg>
          </View>

          <View style={styles.contextCopy}>
            <Text style={styles.eyebrow}>
              {isEitherMode ? "EITHER PARTNER" : "BOTH PARTNERS"}
            </Text>
            <Text style={styles.routineTitle} numberOfLines={2}>
              {`${routineTitle} · ${dateLabel}`}
            </Text>
            <Text style={styles.description}>
              {isEitherMode
                ? `Mark your part when you’re ready. Checking in completes today’s routine for both you and ${partnerName}.`
                : `Mark your part when you’re ready. ${partnerName} can check in separately.`}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <PressableScale
            scaleTo={0.97}
            haptic={!isSaving}
            disabled={isSaving}
            style={[
              styles.confirmCta,
              isSaving ? styles.confirmCtaSaving : styles.confirmCtaReady,
            ]}
            onPress={handleConfirm}
            accessibilityRole="button"
            accessibilityState={{ disabled: isSaving, busy: isSaving }}
            accessibilityLabel={isSaving ? "Saving" : "Confirm my check-in"}
          >
            {isSaving ? (
              <ActivityIndicator size={18} color={colors["muted"]} />
            ) : (
              <View style={styles.ctaIconWell}>
                <View pointerEvents="none">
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
              </View>
            )}

            <Text
              style={[
                styles.actionLabel,
                isSaving ? styles.actionLabelDisabled : styles.actionLabelReady,
              ]}
            >
              {isSaving ? "Saving..." : "Confirm my check-in"}
            </Text>
          </PressableScale>

          <PressableScale
            scaleTo={0.97}
            disabled={isSaving}
            style={[styles.cancelButton, isSaving && styles.disabledControl]}
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityState={{ disabled: isSaving }}
            accessibilityLabel="Not yet"
          >
            <Text style={styles.actionLabel}>Not yet</Text>
          </PressableScale>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default RoutineCheckInModal;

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
    backgroundColor: colors["green"],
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
    paddingTop: 16,
  },
  contextCard: {
    minHeight: 118,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingVertical: 16,
    paddingLeft: 14,
    paddingRight: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  contextCopy: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  routineTitle: {
    fontFamily: "SpaceBold",
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.4,
    color: colors["ink"],
  },
  description: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["ink"],
  },
  actions: {
    marginTop: 16,
    gap: 14,
  },
  confirmCta: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  confirmCtaReady: {
    backgroundColor: colors["green"],
  },
  confirmCtaSaving: {
    backgroundColor: colors["lavender"],
  },
  ctaIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  actionLabelReady: {
    color: colors["ink"],
  },
  actionLabelDisabled: {
    color: colors["muted"],
  },
  disabledControl: {
    opacity: 0.45,
  },
});
