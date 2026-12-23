import { useCallback, useEffect, useRef } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Path } from "react-native-svg";
import { PressableScale } from "@src/components/shared";
import { UserMode } from "@src/interfaces/stateInterface";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

const SHEET_HIDDEN_OFFSET = 320;
const DISMISS_DRAG_THRESHOLD = 72;
const DISMISS_VELOCITY_THRESHOLD = 850;

type ModeSwitchedSheetProps = {
  mode?: UserMode;
  title?: string;
  notice?: string;
  buttonLabel?: string;
  buttonTone?: "ink" | "pink";
  onClose: () => void;
};

const ModeSwitchedSheet = ({
  mode,
  title: customTitle,
  notice: customNotice,
  buttonLabel = "Back to Me",
  buttonTone = "ink",
  onClose,
}: ModeSwitchedSheetProps) => {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const closingRef = useRef(false);
  const progress = useSharedValue(reducedMotion ? 1 : 0);
  const dragY = useSharedValue(0);

  const isPersonal = mode === "personal";
  const title = customTitle ?? (isPersonal ? "Personal Mode" : "Couple Mode");
  const notice =
    customNotice ??
    (isPersonal
      ? "You’re viewing your personal space."
      : "You’re viewing your shared space.");

  useEffect(() => {
    if (reducedMotion) {
      progress.value = 1;
      return;
    }
    progress.value = withTiming(1, {
      duration: motion.duration.sheetEnter,
      easing: motion.easing.enter,
    });
  }, [progress, reducedMotion]);

  const finishClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;

    if (reducedMotion) {
      finishClose();
      return;
    }

    progress.value = withTiming(
      0,
      {
        duration: motion.duration.sheetExit,
        easing: motion.easing.exit,
      },
      (finished) => {
        if (finished) {
          scheduleOnRN(finishClose);
        }
      },
    );
  }, [finishClose, progress, reducedMotion]);

  const panGesture = usePanGesture({
    maxPointers: 1,
    activeOffsetY: 8,
    failOffsetY: -10,
    onUpdate: (event) => {
      dragY.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      if (
        !event.canceled &&
        (event.translationY > DISMISS_DRAG_THRESHOLD ||
          event.velocityY > DISMISS_VELOCITY_THRESHOLD)
      ) {
        scheduleOnRN(handleClose);
        return;
      }

      dragY.value = withTiming(0, {
        duration: motion.duration.sheetExit,
        easing: motion.easing.enter,
      });
    },
  });

  const backdropAnimatedStyle = useAnimatedStyle(() => {
    const dragFade = interpolate(
      dragY.value,
      [0, 220],
      [1, 0],
      Extrapolation.CLAMP,
    );
    return {
      opacity: progress.value * 0.38 * dragFade,
    };
  });

  const sheetAnimatedStyle = useAnimatedStyle(() => {
    const enterY = interpolate(
      progress.value,
      [0, 1],
      [SHEET_HIDDEN_OFFSET, 0],
    );
    return {
      transform: [{ translateY: enterY + dragY.value }],
    };
  });

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={handleClose}
    >
      <GestureHandlerRootView style={styles.modalRoot}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss confirmation sheet"
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.backdrop,
              backdropAnimatedStyle,
            ]}
          />
        </Pressable>

        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[styles.sheetBackground, sheetAnimatedStyle]}
          >
            <View style={styles.header}>
              <View style={styles.handlePill} />

              <View style={styles.headerRow}>
                <Text style={styles.headerTitle}>{title}</Text>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={handleClose}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel="Close mode switched confirmation"
                >
                  <Svg width={14} height={14} viewBox="0 0 14 14">
                    <Path
                      d="M1.5 1.5 L12.5 12.5 M12.5 1.5 L1.5 12.5"
                      stroke={colors["ink"]}
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  </Svg>
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={[
                styles.body,
                { paddingBottom: Math.max(insets.bottom, 20) + 12 },
              ]}
            >
              <View style={styles.noticeCard}>
                <View style={styles.noticeBadge}>
                  <Svg width={18} height={14} viewBox="0 0 18 14">
                    <Path
                      d="M2 7.5 L6.8 12 L16 2"
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>

                <Text style={styles.noticeText}>{notice}</Text>
              </View>

              <PressableScale
                scaleTo={0.97}
                haptic
                style={[
                  styles.primaryButton,
                  buttonTone === "pink" && styles.primaryButtonPink,
                ]}
                onPress={handleClose}
                accessibilityRole="button"
                accessibilityLabel={buttonLabel}
              >
                {buttonTone === "pink" && (
                  <View style={styles.pinkButtonBadge} pointerEvents="none">
                    <Svg width={16} height={12} viewBox="0 0 18 13">
                      <Path
                        d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                        fill="none"
                        stroke={colors["ink"]}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  </View>
                )}
                <Text
                  style={[
                    styles.primaryLabel,
                    buttonTone === "pink" && styles.primaryLabelPink,
                  ]}
                >
                  {buttonLabel}
                </Text>
              </PressableScale>
            </View>
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default ModeSwitchedSheet;

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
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
    gap: 24,
  },
  noticeCard: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["green"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  noticeBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  noticeText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  primaryButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  primaryButtonPink: {
    backgroundColor: colors["pink"],
  },
  pinkButtonBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  primaryLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  primaryLabelPink: {
    color: colors["ink"],
  },
});
