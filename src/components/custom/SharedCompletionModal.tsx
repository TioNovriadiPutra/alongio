import { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { Profile2User } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import type { RoutineCompletionMode } from "@src/interfaces/routineInterface";
import { colors } from "@src/styles/colors";

const COMPLETION_OPTIONS: readonly {
  value: RoutineCompletionMode;
  title: string;
  description: string;
  caption: string;
}[] = [
  {
    value: "Either partner",
    title: "Either partner",
    description: "One check-in completes it.",
    caption: "One check-in is enough for this routine.",
  },
  {
    value: "Both partners",
    title: "Both partners",
    description: "Each person checks in on their own.",
    caption: "A little effort from each of you.",
  },
];

type SharedCompletionModalProps = {
  selectedMode: RoutineCompletionMode;
  onConfirm: (mode: RoutineCompletionMode) => void;
  onClose: () => void;
};

const SharedCompletionModal = ({
  selectedMode,
  onConfirm,
  onClose,
}: SharedCompletionModalProps) => {
  const [draft, setDraft] = useState<RoutineCompletionMode>(selectedMode);

  const insets = useSafeAreaInsets();

  const activeCaption =
    COMPLETION_OPTIONS.find((option) => option.value === draft)?.caption ??
    COMPLETION_OPTIONS[1].caption;

  const handleSelectOption = (value: RoutineCompletionMode) => {
    if (draft === value) return;
    Haptics.selectionAsync();
    setDraft(value);
  };

  const handleSave = () => {
    onConfirm(draft);
    onClose();
  };

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.screen}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            { paddingTop: Math.max(insets.top, 44) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            title="Shared completion"
            onBack={onClose}
            style={styles.header}
          />

          <Text style={styles.subtitle}>
            Pick what counts as complete for each occurrence.
          </Text>

          <View style={styles.optionsList}>
            {COMPLETION_OPTIONS.map(({ value, title, description }) => {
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
                  onPress={() => handleSelectOption(value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={`${title}. ${description}`}
                >
                  <View style={styles.optionIconWell}>
                    {value === "Either partner" ? (
                      <View pointerEvents="none">
                        <Svg width={18} height={13} viewBox="0 0 18 13">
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
                    ) : (
                      <Profile2User size={20} color={colors["ink"]} />
                    )}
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

          <View style={styles.artCard}>
            <View pointerEvents="none">
              <Svg width={164} height={124} viewBox="0 0 164 124">
                <Circle cx={94} cy={54} r={42} fill={colors["lavender"]} />

                <Path
                  d="M124 14 C124 20.5 127.5 24 134 24 C127.5 24 124 27.5 124 34 C124 27.5 120.5 24 114 24 C120.5 24 124 20.5 124 14 Z"
                  fill={colors["ink"]}
                />

                <Path
                  d="M72 68 Q80 66 86 68"
                  stroke={colors["ink"]}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  fill="none"
                />

                <Path
                  d="M27 94 L19 107 M36 96 L32 109 M62 94 L66 109"
                  stroke={colors["ink"]}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  fill="none"
                />
                <Circle cx={46} cy={66} r={28} fill={colors["pink"]} />
                <Circle cx={36.5} cy={61} r={2.3} fill={colors["ink"]} />
                <Circle cx={55.5} cy={61} r={2.3} fill={colors["ink"]} />
                <Path
                  d="M36.5 68.5 Q46 77.5 55.5 68.5"
                  stroke={colors["ink"]}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                  fill="none"
                />

                <G transform="rotate(-7 110 78)">
                  <Path
                    d="M95 103 L93 115 M120 103 L124 115"
                    stroke={colors["ink"]}
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    fill="none"
                  />
                  <Rect
                    x={81}
                    y={49}
                    width={58}
                    height={56}
                    rx={16}
                    fill={colors["yellow"]}
                  />
                  <Circle cx={100} cy={72} r={2.3} fill={colors["ink"]} />
                  <Circle cx={119} cy={72} r={2.3} fill={colors["ink"]} />
                  <Path
                    d="M100 79.5 Q109.5 88.5 119 79.5"
                    stroke={colors["ink"]}
                    strokeWidth={2.3}
                    strokeLinecap="round"
                    fill="none"
                  />
                </G>
              </Svg>
            </View>

            <Text style={styles.artCaption}>{activeCaption}</Text>
          </View>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <PressableScale
            scaleTo={0.97}
            haptic
            style={styles.saveButton}
            onPress={handleSave}
            accessibilityRole="button"
            accessibilityLabel="Save completion mode"
          >
            <View style={styles.saveIconWell}>
              <View pointerEvents="none">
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
            </View>

            <Text style={styles.saveLabel}>Save completion mode</Text>
          </PressableScale>
        </View>
      </View>
    </Modal>
  );
};

export default SharedCompletionModal;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  subtitle: {
    marginTop: 18,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 22,
    color: colors["muted"],
  },
  optionsList: {
    marginTop: 24,
    gap: 14,
  },
  optionCard: {
    minHeight: 76,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 14,
    paddingRight: 18,
    paddingVertical: 14,
  },
  optionCardIdle: {
    backgroundColor: colors["lavender"],
  },
  optionCardSelected: {
    backgroundColor: colors["yellow"],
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
    fontSize: 16,
    lineHeight: 21,
    color: colors["ink"],
  },
  optionDescription: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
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
  artCard: {
    marginTop: 32,
    width: "100%",
    minHeight: 224,
    borderRadius: 24,
    backgroundColor: colors["green"],
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
  },
  artCaption: {
    fontFamily: "DMBold",
    fontSize: 17,
    lineHeight: 23,
    color: colors["ink"],
    textAlign: "center",
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors["cream"],
  },
  saveButton: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  saveLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
