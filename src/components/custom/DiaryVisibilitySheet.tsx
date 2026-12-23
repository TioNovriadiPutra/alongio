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
import { Eye } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

type Props = {
  selectedVisibility: VisibilityOptionValue;
  partnerFirstName: string;
  onConfirm: (visibility: VisibilityOptionValue) => void;
  onClose: () => void;
};

const DiaryVisibilitySheet = ({
  selectedVisibility,
  partnerFirstName,
  onConfirm,
  onClose,
}: Props) => {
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

  const handleSelect = (value: VisibilityOptionValue) => {
    if (draft === value) return;
    Haptics.selectionAsync();
    setDraft(value);
  };

  const handleConfirm = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onConfirm(draft);
    sheetRef.current?.close();
  };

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
          <Text style={styles.headerTitle}>Who can see this?</Text>

          <SheetTouchable
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close visibility picker"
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
    [handleClose],
  );

  const options: readonly {
    value: VisibilityOptionValue;
    title: string;
    description: string;
  }[] = [
    {
      value: "Personal",
      title: "Private",
      description: "Only you can open this entry.",
    },
    {
      value: "Shared",
      title: `Share with ${partnerFirstName}`,
      description: `You and ${partnerFirstName} can see this memory.`,
    },
  ];

  const ctaLabel =
    draft === "Shared" ? `Share with ${partnerFirstName}` : "Keep it private";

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
          { paddingBottom: Math.max(insets.bottom, 20) + 12 },
        ]}
      >
        <Text style={styles.subtitle}>
          You choose who can open this entry and its attachments.
        </Text>

        <View style={styles.optionsList}>
          {options.map(({ value, title, description }) => {
            const isSelected = draft === value;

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
                onPress={() => handleSelect(value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`${title}. ${description}`}
              >
                <View style={styles.optionIconWell}>
                  <Eye size={20} color={colors["ink"]} />
                </View>

                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{title}</Text>
                  <Text style={styles.optionDescription}>{description}</Text>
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
          accessibilityLabel={ctaLabel}
        >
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
          <Text style={styles.confirmLabel}>{ctaLabel}</Text>
        </PressableScale>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default DiaryVisibilitySheet;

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
  subtitle: {
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  optionsList: {
    marginTop: 16,
    gap: 12,
  },
  optionCard: {
    minHeight: 76,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 16,
    paddingVertical: 12,
    gap: 12,
  },
  optionCardIdle: {
    backgroundColor: colors["lavender"],
  },
  optionCardSelected: {
    backgroundColor: colors["pink"],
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
    gap: 3,
  },
  optionTitle: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  optionDescription: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 17,
    color: colors["ink"],
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.6,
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
    marginTop: 20,
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["pink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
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
});
