import { useCallback, useRef } from "react";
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
import { Button, PressableScale } from "@src/components/shared";
import { UserMode } from "@src/interfaces/stateInterface";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

type SwitchModeSheetProps = {
  targetMode: UserMode;
  onConfirm: (mode: UserMode) => void;
  onClose: () => void;
};

const SwitchModeSheet = ({
  targetMode,
  onConfirm,
  onClose,
}: SwitchModeSheetProps) => {
  const isLoading = useLoading((state) => state.show);

  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: 360,
    easing: motion.easing.enter,
    reduceMotion: ReduceMotion.System,
  });

  const isTargetPersonal = targetMode === "personal";
  const title = isTargetPersonal ? "Use Personal Mode?" : "Use Couple Mode?";
  const description = isTargetPersonal
    ? "Personal Mode brings your private space forward. Manage your partner connection separately in Us."
    : "Couple Mode brings your shared space forward. Manage your partner connection separately in Us.";
  const confirmLabel = isTargetPersonal
    ? "Use Personal Mode"
    : "Use Couple Mode";
  const cancelLabel = isTargetPersonal
    ? "Keep Couple Mode"
    : "Keep Personal Mode";

  const handleClose = useCallback(() => {
    if (isLoading) return;
    sheetRef.current?.close();
  }, [isLoading]);

  const handleConfirm = useCallback(() => {
    if (isLoading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onConfirm(targetMode);
  }, [isLoading, onConfirm, targetMode]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.38}
        pressBehavior={isLoading ? "none" : "close"}
        style={[props.style, styles.backdrop]}
      />
    ),
    [isLoading],
  );

  const renderHandle = useCallback(
    () => (
      <View style={styles.header}>
        <View style={styles.handlePill} />

        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>{title}</Text>

          <SheetTouchable
            style={[styles.closeButton, isLoading && styles.disabledControl]}
            onPress={handleClose}
            disabled={isLoading}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading }}
            accessibilityLabel="Close mode confirmation"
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
    [handleClose, isLoading, title],
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      enableDynamicSizing
      enablePanDownToClose={!isLoading}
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
          { paddingBottom: Math.max(insets.bottom, 20) + 12 },
        ]}
      >
        <Text style={styles.description}>{description}</Text>

        <View style={styles.actions}>
          <Button
            label={confirmLabel}
            disabled={isLoading}
            isLoading={isLoading}
            onPress={handleConfirm}
          />

          <PressableScale
            scaleTo={0.97}
            disabled={isLoading}
            style={[styles.secondaryButton, isLoading && styles.disabledControl]}
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading }}
            accessibilityLabel={cancelLabel}
          >
            <Text style={styles.secondaryLabel}>{cancelLabel}</Text>
          </PressableScale>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default SwitchModeSheet;

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: colors["ink"],
  },
  sheetBackground: {
    backgroundColor: colors["cream"],
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handlePill: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 4,
    backgroundColor: colors["muted"],
  },
  headerRow: {
    marginTop: 10,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerTitle: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  closeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  description: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  actions: {
    marginTop: 40,
    gap: 16,
  },
  secondaryButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  disabledControl: {
    opacity: 0.45,
  },
});
