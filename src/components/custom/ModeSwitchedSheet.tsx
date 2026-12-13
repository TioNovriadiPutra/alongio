import { useCallback, useRef } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReduceMotion, useReducedMotion } from "react-native-reanimated";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetView,
  TouchableOpacity as SheetTouchable,
  useBottomSheetTimingConfigs,
} from "@gorhom/bottom-sheet";
import Svg, { Path } from "react-native-svg";
import { PressableScale } from "@src/components/shared";
import { UserMode } from "@src/interfaces/stateInterface";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

type ModeSwitchedSheetProps = {
  mode?: UserMode;
  title?: string;
  notice?: string;
  buttonLabel?: string;
  onClose: () => void;
};

const ModeSwitchedSheet = ({
  mode,
  title: customTitle,
  notice: customNotice,
  buttonLabel = "Back to Me",
  onClose,
}: ModeSwitchedSheetProps) => {
  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: 360,
    easing: motion.easing.enter,
    reduceMotion: ReduceMotion.System,
  });

  const isPersonal = mode === "personal";
  const title = customTitle ?? (isPersonal ? "Personal Mode" : "Couple Mode");
  const notice =
    customNotice ??
    (isPersonal
      ? "You’re viewing your personal space."
      : "You’re viewing your shared space.");

  const handleClose = useCallback(() => {
    sheetRef.current?.close();
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.38}
        pressBehavior="close"
        style={[props.style, styles.backdrop]}
      />
    ),
    [],
  );

  const renderHandle = useCallback(
    () => (
      <View style={styles.header}>
        <View style={styles.handlePill} />

        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>{title}</Text>

          <SheetTouchable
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
          </SheetTouchable>
        </View>
      </View>
    ),
    [handleClose, title],
  );

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={handleClose}
    >
      <GestureHandlerRootView style={styles.modalRoot}>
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
              style={styles.primaryButton}
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel={buttonLabel}
            >
              <Text style={styles.primaryLabel}>{buttonLabel}</Text>
            </PressableScale>
          </BottomSheetView>
        </BottomSheet>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default ModeSwitchedSheet;

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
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
    alignItems: "center",
    justifyContent: "center",
  },
  primaryLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
});
