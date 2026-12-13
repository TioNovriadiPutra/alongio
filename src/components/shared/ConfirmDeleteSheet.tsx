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
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import { Trash } from "iconsax-react-nativejs";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import PressableScale from "./PressableScale";

type ConfirmDeleteSheetProps = {
  title?: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  closeOnConfirm?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

const ConfirmDeleteSheet = ({
  title = "Delete task?",
  description,
  confirmLabel = "Delete task",
  cancelLabel = "Keep task",
  closeOnConfirm = true,
  onConfirm,
  onClose,
}: ConfirmDeleteSheetProps) => {
  const isLoading = useLoading((state) => state.show);

  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: 360,
    easing: motion.easing.enter,
    reduceMotion: ReduceMotion.System,
  });

  const handleClose = useCallback(() => {
    if (isLoading) return;
    sheetRef.current?.close();
  }, [isLoading]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.28}
        pressBehavior={isLoading ? "none" : "close"}
        style={[props.style, styles.backdrop]}
      />
    ),
    [isLoading]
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
          <Text style={styles.headerTitle}>{title}</Text>

          <SheetTouchable
            style={[styles.closeButton, isLoading && styles.disabledControl]}
            onPress={handleClose}
            disabled={isLoading}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading }}
            accessibilityLabel="Close delete confirmation"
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
    [handleClose, isLoading, title]
  );

  const handleConfirm = () => {
    if (isLoading) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    if (closeOnConfirm) {
      sheetRef.current?.close();
    }
    onConfirm();
  };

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
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
      >
        <View style={styles.explanationCard}>
          <View style={styles.explanationIconWell}>
            <Trash size={18} color={colors["ink"]} />
          </View>

          <Text style={styles.explanationText}>{description}</Text>
        </View>

        <View style={styles.actions}>
          <PressableScale
            scaleTo={0.97}
            disabled={isLoading}
            style={[
              styles.deleteButton,
              isLoading && styles.deleteButtonDisabled,
            ]}
            onPress={handleConfirm}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading, busy: isLoading }}
            accessibilityLabel={confirmLabel}
          >
            {isLoading ? (
              <ActivityIndicator size={18} color={colors["muted"]} />
            ) : (
              <View style={styles.deleteIconWell}>
                <Trash size={18} color={colors["ink"]} />
              </View>
            )}
            <Text
              style={[
                styles.actionLabel,
                isLoading && styles.actionLabelDisabled,
              ]}
            >
              {confirmLabel}
            </Text>
          </PressableScale>

          <PressableScale
            scaleTo={0.97}
            disabled={isLoading}
            style={[styles.keepButton, isLoading && styles.disabledControl]}
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading }}
            accessibilityLabel={cancelLabel}
          >
            <Text style={styles.actionLabel}>{cancelLabel}</Text>
          </PressableScale>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default ConfirmDeleteSheet;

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
    backgroundColor: colors["pink"],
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
    paddingTop: 14,
  },
  explanationCard: {
    minHeight: 112,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 14,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  explanationIconWell: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors["pink"],
    borderWidth: 1,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  explanationText: {
    flex: 1,
    fontFamily: "DMRegular",
    fontSize: 16,
    lineHeight: 22,
    color: colors["ink"],
  },
  actions: {
    marginTop: 22,
    gap: 14,
  },
  deleteButton: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["pink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  deleteButtonDisabled: {
    backgroundColor: colors["lavender"],
  },
  deleteIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  keepButton: {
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
  actionLabelDisabled: {
    color: colors["muted"],
  },
  disabledControl: {
    opacity: 0.45,
  },
});
