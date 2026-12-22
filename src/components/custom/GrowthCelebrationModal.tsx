import { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import {
  MascotAnimation,
  PressableScale,
  ScreenHeader,
} from "@src/components/shared";
import type { GrowthAchievement } from "@src/interfaces/coupleInterface";
import { colors } from "@src/styles/colors";

const LEVEL_UP_ANIMATION = require("@src/assets/animations/planner-levelup-celebration.json");

type GrowthCelebrationModalProps = {
  achievement: GrowthAchievement;
  onClose: () => void;
};

const GrowthCelebrationModal = ({
  achievement,
  onClose,
}: GrowthCelebrationModalProps) => {
  const [step, setStep] = useState<"perfect" | "levelup">("perfect");

  const insets = useSafeAreaInsets();
  const isLevelUp = step === "levelup";

  const handleBack = () => {
    if (isLevelUp) {
      setStep("perfect");
      return;
    }
    onClose();
  };

  const handleNext = () => {
    if (!isLevelUp) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStep("levelup");
      return;
    }
    onClose();
  };

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
      onRequestClose={handleBack}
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
            title={isLevelUp ? "Level up" : "Perfect month"}
            onBack={handleBack}
            style={styles.header}
          />

          <View
            style={[
              styles.heroCard,
              isLevelUp ? styles.heroCardLevelUp : styles.heroCardPerfect,
            ]}
          >
            {isLevelUp ? (
              <MascotAnimation
                source={LEVEL_UP_ANIMATION}
                aspectRatio={350 / 304}
                borderRadius={24}
                isActive
                tapToReplay
              />
            ) : (
              <View style={StyleSheet.absoluteFill} pointerEvents="none">
                <Svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 350 304"
                  preserveAspectRatio="xMidYMid slice"
                >
                  <Path
                    d="M0 202 C68 202 126 244 150 304 L0 304 Z"
                    fill={colors["yellow"]}
                  />
                  <Path
                    d="M222 304 C236 228 286 178 350 174 L350 304 Z"
                    fill={colors["pink"]}
                  />
                  <Circle cx={224} cy={126} r={46} fill={colors["lavender"]} />
                  <Path
                    d="M84 52 C84 62 89 67 99 67 C89 67 84 72 84 82 C84 72 79 67 69 67 C79 67 84 62 84 52 Z"
                    fill={colors["yellow"]}
                  />
                  <Path
                    d="M99 66 C99 73 103 77 110 77 C103 77 99 81 99 88 C99 81 95 77 88 77 C95 77 99 73 99 66 Z"
                    fill={colors["yellow"]}
                  />
                  <Path
                    d="M262 64 C262 74 267 79 277 79 C267 79 262 84 262 94 C262 84 257 79 247 79 C257 79 262 74 262 64 Z"
                    fill={colors["ink"]}
                  />
                  <Path
                    d="M148 184 Q174 172 200 184"
                    stroke={colors["ink"]}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    fill="none"
                  />
                  <Path
                    d="M100 205 L91 221 M112 208 L108 224 M134 206 L139 223"
                    stroke={colors["ink"]}
                    strokeWidth={3}
                    strokeLinecap="round"
                    fill="none"
                  />
                  <Circle cx={120} cy={176} r={32} fill={colors["pink"]} />
                  <Circle cx={109} cy={170} r={2.5} fill={colors["ink"]} />
                  <Circle cx={131} cy={170} r={2.5} fill={colors["ink"]} />
                  <Path
                    d="M109 179 Q120 189 131 179"
                    stroke={colors["ink"]}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    fill="none"
                  />
                  <G transform="rotate(-7 234 192)">
                    <Path
                      d="M216 220 L214 234 M244 220 L248 234"
                      stroke={colors["ink"]}
                      strokeWidth={3}
                      strokeLinecap="round"
                      fill="none"
                    />
                    <Rect
                      x={198}
                      y={160}
                      width={68}
                      height={64}
                      rx={18}
                      fill={colors["yellow"]}
                    />
                    <Circle cx={220} cy={186} r={2.5} fill={colors["ink"]} />
                    <Circle cx={242} cy={186} r={2.5} fill={colors["ink"]} />
                    <Path
                      d="M220 195 Q231 205 242 195"
                      stroke={colors["ink"]}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      fill="none"
                    />
                  </G>
                </Svg>
              </View>
            )}

            <Text style={styles.heroMonth}>
              {achievement.monthYearLabel.toUpperCase()}
            </Text>

            <View style={styles.heroCornerBadge} pointerEvents="none">
              {isLevelUp ? (
                <Svg width={22} height={20} viewBox="0 0 20 19">
                  <Path
                    d="M10 17.5 L10 9 M10 12.5 C4.5 12.5 2 9.5 2 4.5 C7 4.5 10 7.2 10 12.5 Z M10 10 C15.5 10 18 7 18 2 C13 2 10 4.7 10 10 Z"
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              ) : (
                <Svg width={20} height={15} viewBox="0 0 18 13">
                  <Path
                    d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                    stroke={colors["ink"]}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              )}
            </View>
          </View>

          <Text style={styles.title}>
            {isLevelUp
              ? `You’re Level ${achievement.levelEarned}!`
              : "A perfect month."}
          </Text>

          <Text style={styles.body}>
            {isLevelUp
              ? `Your perfect ${achievement.monthName} earned one shared level after the month closed.`
              : `You completed all ${achievement.totalCount} scheduled shared occurrences in ${achievement.monthName}.`}
          </Text>

          <View
            style={[
              styles.pillBadge,
              isLevelUp ? styles.pillBadgeLavender : styles.pillBadgeGreen,
            ]}
          >
            <View pointerEvents="none">
              {isLevelUp ? (
                <Svg width={18} height={17} viewBox="0 0 20 19">
                  <Path
                    d="M10 17.5 L10 9 M10 12.5 C4.5 12.5 2 9.5 2 4.5 C7 4.5 10 7.2 10 12.5 Z M10 10 C15.5 10 18 7 18 2 C13 2 10 4.7 10 10 Z"
                    stroke={colors["ink"]}
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              ) : (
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
              )}
            </View>

            <Text style={styles.pillLabel}>
              {isLevelUp
                ? `Level ${achievement.levelBefore} → Level ${achievement.levelEarned}`
                : `${achievement.completedCount} of ${achievement.totalCount} complete`}
            </Text>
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
            style={styles.primaryCta}
            onPress={handleNext}
            accessibilityRole="button"
            accessibilityLabel={
              isLevelUp ? "Back to Together Growth" : "See level-up"
            }
          >
            <View style={styles.ctaIconWell}>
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

            <Text style={styles.ctaLabel}>
              {isLevelUp ? "Back to Together Growth" : "See level-up"}
            </Text>
          </PressableScale>
        </View>
      </View>
    </Modal>
  );
};

export default GrowthCelebrationModal;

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
  heroCard: {
    marginTop: 22,
    width: "100%",
    aspectRatio: 350 / 304,
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
  },
  heroCardPerfect: {
    backgroundColor: colors["green"],
  },
  heroCardLevelUp: {
    backgroundColor: colors["indigo"],
  },
  heroMonth: {
    position: "absolute",
    top: 22,
    left: 20,
    fontFamily: "DMBold",
    fontSize: 12,
    letterSpacing: 0.6,
    color: colors["ink"],
  },
  heroCornerBadge: {
    position: "absolute",
    top: 18,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    marginTop: 28,
    fontFamily: "SpaceBold",
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  body: {
    marginTop: 12,
    fontFamily: "DMRegular",
    fontSize: 16,
    lineHeight: 23,
    color: colors["ink"],
  },
  pillBadge: {
    marginTop: 24,
    alignSelf: "flex-start",
    height: 44,
    borderRadius: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pillBadgeGreen: {
    backgroundColor: colors["green"],
  },
  pillBadgeLavender: {
    backgroundColor: colors["lavender"],
  },
  pillLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors["cream"],
  },
  primaryCta: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  ctaLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
