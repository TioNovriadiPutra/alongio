import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Modal, StyleSheet, Text, View } from "react-native";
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
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import { PressableScale } from "@src/components/shared";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import DiaryMoodGlyph, { DiaryMoodValue } from "./DiaryMoodGlyph";

export type { DiaryMoodValue };

const MOOD_OPTIONS: readonly DiaryMoodValue[] = [
  "Soft",
  "Bright",
  "Tender",
  "Heavy",
  "Restless",
];

type Props = {
  selectedMood: DiaryMoodValue | null;
  title?: string;
  subtitle?: string;
  confirmLabel?: string;
  closeOnConfirm?: boolean;
  onConfirm: (mood: DiaryMoodValue) => void;
  onClose: () => void;
};

const DiaryMoodSheet = ({
  selectedMood,
  title = "How do you feel?",
  subtitle = "This mood will be part of this entry.",
  confirmLabel = "Set mood",
  closeOnConfirm = true,
  onConfirm,
  onClose,
}: Props) => {
  const [draft, setDraft] = useState<DiaryMoodValue>(selectedMood ?? "Soft");
  const isLoading = useLoading((state) => state.show);
  const busy = !closeOnConfirm && isLoading;

  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: 360,
    easing: motion.easing.enter,
    reduceMotion: ReduceMotion.System,
  });

  const handleClose = useCallback(() => {
    if (busy) return;
    sheetRef.current?.close();
  }, [busy]);

  const handleSelect = (value: DiaryMoodValue) => {
    if (busy || draft === value) return;
    Haptics.selectionAsync();
    setDraft(value);
  };

  const handleConfirm = () => {
    if (busy) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onConfirm(draft);
    if (closeOnConfirm) {
      sheetRef.current?.close();
    }
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.38}
        pressBehavior={busy ? "none" : "close"}
        style={[props.style, styles.backdrop]}
      />
    ),
    [busy],
  );

  const renderHandle = useCallback(
    () => (
      <View style={styles.header}>
        <View style={styles.handlePill} />

        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>{title}</Text>

          <SheetTouchable
            style={[styles.closeButton, busy && styles.disabledControl]}
            onPress={handleClose}
            disabled={busy}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ disabled: busy }}
            accessibilityLabel="Close mood picker"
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
    [busy, handleClose, title],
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
          enablePanDownToClose={!busy}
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
            <Text style={styles.subtitle}>{subtitle}</Text>

            <View style={styles.moodRow}>
              {MOOD_OPTIONS.map((mood) => {
                const isSelected = draft === mood;

                return (
                  <PressableScale
                    key={mood}
                    scaleTo={0.95}
                    disabled={busy}
                    containerStyle={styles.moodTileWrap}
                    style={[
                      styles.moodTile,
                      isSelected
                        ? styles.moodTileSelected
                        : styles.moodTileIdle,
                      busy && styles.disabledControl,
                    ]}
                    onPress={() => handleSelect(mood)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected, disabled: busy }}
                    accessibilityLabel={mood}
                  >
                    <DiaryMoodGlyph mood={mood} />
                    <Text style={styles.moodLabel} numberOfLines={1}>
                      {mood}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>

            <PressableScale
              scaleTo={0.97}
              haptic
              disabled={busy}
              style={[
                styles.confirmButton,
                busy && styles.confirmButtonDisabled,
              ]}
              onPress={handleConfirm}
              accessibilityRole="button"
              accessibilityState={{ disabled: busy, busy }}
              accessibilityLabel={confirmLabel}
            >
              {busy ? (
                <ActivityIndicator size={18} color={colors["muted"]} />
              ) : (
                <View style={styles.confirmIconWell} pointerEvents="none">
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
              )}
              <Text
                style={[
                  styles.confirmLabel,
                  busy && styles.confirmLabelDisabled,
                ]}
              >
                {confirmLabel}
              </Text>
            </PressableScale>
          </BottomSheetView>
        </BottomSheet>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default DiaryMoodSheet;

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
  },
  subtitle: {
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  moodRow: {
    marginTop: 16,
    flexDirection: "row",
    gap: 8,
  },
  moodTileWrap: {
    flex: 1,
  },
  moodTile: {
    height: 92,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 2,
  },
  moodTileIdle: {
    backgroundColor: colors["cream"],
    borderColor: colors["lavender"],
  },
  moodTileSelected: {
    backgroundColor: colors["lavender"],
    borderColor: colors["ink"],
  },
  moodLabel: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  confirmButton: {
    marginTop: 22,
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["pink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  confirmButtonDisabled: {
    backgroundColor: colors["lavender"],
  },
  confirmIconWell: {
    width: 32,
    height: 32,
    borderRadius: 16,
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
  disabledControl: {
    opacity: 0.45,
  },
});
