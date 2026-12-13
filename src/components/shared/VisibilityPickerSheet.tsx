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
import { Lock, Profile2User } from "iconsax-react-nativejs";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import PressableScale from "./PressableScale";

export type VisibilityOptionValue = "Personal" | "Shared";

const VISIBILITY_OPTIONS: readonly {
  value: VisibilityOptionValue;
  title: string;
  description: string;
  Icon: typeof Lock;
}[] = [
  {
    value: "Personal",
    title: "Personal",
    description: "Only you can see this task.",
    Icon: Lock,
  },
  {
    value: "Shared",
    title: "Shared",
    description: "You and your connected partner can see it.",
    Icon: Profile2User,
  },
];

type VisibilityPickerSheetProps = {
  selectedVisibility: VisibilityOptionValue;
  title?: string;
  subtitle?: string;
  personalDescription?: string;
  onConfirm: (visibility: VisibilityOptionValue) => void;
  onClose: () => void;
};

const VisibilityPickerSheet = ({
  selectedVisibility,
  title = "Task visibility",
  subtitle = "Choose who can see this task.",
  personalDescription = "Only you can see this task.",
  onConfirm,
  onClose,
}: VisibilityPickerSheetProps) => {
  const [draft, setDraft] = useState<VisibilityOptionValue>(selectedVisibility);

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
          <Text style={styles.headerTitle}>{title}</Text>

          <SheetTouchable
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close visibility picker"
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
    [handleClose, title]
  );

  const handleSelectOption = (value: VisibilityOptionValue) => {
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
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.optionsList}>
          {VISIBILITY_OPTIONS.map(({ value, title, description, Icon }) => {
            const isSelected = draft === value;
            const resolvedDescription =
              value === "Personal" ? personalDescription : description;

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
                accessibilityLabel={`${title}. ${resolvedDescription}`}
              >
                <View style={styles.optionIconWell}>
                  <Icon size={20} color={colors["ink"]} />
                </View>

                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{title}</Text>
                  <Text style={styles.optionDescription}>
                    {resolvedDescription}
                  </Text>
                </View>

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
          accessibilityLabel="Save visibility"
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

          <Text style={styles.confirmLabel}>Save visibility</Text>
        </PressableScale>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default VisibilityPickerSheet;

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
    marginBottom: 16,
  },
  optionsList: {
    gap: 8,
  },
  optionCard: {
    minHeight: 76,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 16,
    paddingVertical: 12,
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
  optionText: {
    flex: 1,
    marginHorizontal: 12,
    gap: 3,
  },
  optionTitle: {
    fontFamily: "DMBold",
    fontSize: 15,
    lineHeight: 21,
    color: colors["ink"],
  },
  optionDescription: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 17,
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
