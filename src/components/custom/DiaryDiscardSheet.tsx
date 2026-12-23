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
import { Heart, Trash, Warning2 } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

type Props = {
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  closeOnConfirm?: boolean;
  onDiscard: () => void;
  onClose: () => void;
};

const DiaryDiscardSheet = ({
  title = "Discard this draft?",
  description = "Your changes will be lost if you leave without saving.",
  confirmLabel = "Discard draft",
  cancelLabel = "Keep writing",
  closeOnConfirm = true,
  onDiscard,
  onClose,
}: Props) => {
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

  const handleDiscard = useCallback(() => {
    if (isLoading) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    if (closeOnConfirm) {
      sheetRef.current?.close();
    }
    onDiscard();
  }, [closeOnConfirm, isLoading, onDiscard]);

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
            accessibilityLabel={`Close ${title}`}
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

        <View style={styles.warningBanner}>
          <View style={styles.warningIconWell}>
            <Warning2 size={20} color={colors["ink"]} />
          </View>
          <Text style={styles.warningText}>This cannot be undone.</Text>
        </View>

        <View style={styles.actions}>
          <PressableScale
            scaleTo={0.97}
            disabled={isLoading}
            style={[
              styles.discardButton,
              isLoading && styles.discardButtonDisabled,
            ]}
            onPress={handleDiscard}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading, busy: isLoading }}
            accessibilityLabel={confirmLabel}
          >
            {isLoading ? (
              <ActivityIndicator size={18} color={colors["muted"]} />
            ) : (
              <View style={styles.actionIconWell}>
                <Trash size={17} color={colors["ink"]} />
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
            <View style={styles.actionIconWell}>
              <Heart size={17} color={colors["ink"]} />
            </View>
            <Text style={styles.actionLabel}>{cancelLabel}</Text>
          </PressableScale>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default DiaryDiscardSheet;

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
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  warningBanner: {
    marginTop: 14,
    minHeight: 60,
    borderRadius: 16,
    backgroundColor: colors["pink"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  warningIconWell: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  warningText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  actions: {
    marginTop: 22,
    gap: 12,
  },
  discardButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["pink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  discardButtonDisabled: {
    backgroundColor: colors["lavender"],
  },
  keepButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  actionIconWell: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors["cream"],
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
