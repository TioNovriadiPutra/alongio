import { useEffect, useState } from "react";
import { LayoutChangeEvent, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { Add } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import {
  GrowthCelebrationModal,
  RoutinesHeroArt,
} from "@src/components/custom";
import { useTogetherGrowth } from "@src/controllers/routineController";
import type { GrowthAchievement } from "@src/interfaces/coupleInterface";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

const TogetherGrowth = () => {
  const [selectedAchievement, setSelectedAchievement] =
    useState<GrowthAchievement | null>(null);

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const isFocused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const {
    level,
    monthYearLabel,
    completedCount,
    totalCount,
    percent,
    achievements,
    isEmpty,
    newlyEarnedAchievement,
    clearNewlyEarnedAchievement,
  } = useTogetherGrowth({ live: true });
  const trackWidth = useSharedValue(0);
  const progress = useSharedValue(0);

  const progressFillStyle = useAnimatedStyle(() => ({
    opacity: trackWidth.value > 0 ? 1 : 0,
    transform: [{ translateX: -trackWidth.value * (1 - progress.value) }],
  }));

  const handleBack = () => {
    nav.goBack();
  };

  const handleBackToRoutines = () => {
    nav.navigate("MainApp", { screen: "Plans", params: { tab: "routines" } });
  };

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    trackWidth.value = event.nativeEvent.layout.width;
  };

  const handleOpenAchievement = (item: GrowthAchievement) => {
    setSelectedAchievement(item);
  };

  const handleCloseCelebration = () => {
    setSelectedAchievement(null);
    clearNewlyEarnedAchievement();
  };

  useEffect(() => {
    if (newlyEarnedAchievement) {
      setSelectedAchievement(newlyEarnedAchievement);
    }
  }, [newlyEarnedAchievement]);

  useEffect(() => {
    const target = percent / 100;

    if (!isFocused || isEmpty) {
      cancelAnimation(progress);
      progress.value = 0;
      return;
    }

    if (reducedMotion) {
      progress.value = target;
      return;
    }

    progress.value = 0;
    progress.value = withDelay(
      350,
      withTiming(target, {
        duration: 900,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      }),
    );

    return () => {
      cancelAnimation(progress);
    };
  }, [isEmpty, isFocused, percent, progress, reducedMotion]);

  if (isEmpty) {
    return (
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
            title="Together Growth"
            onBack={handleBack}
            style={styles.header}
          />

          <Text style={styles.subtitle}>
            Your shared routines grow this space.
          </Text>

          <View style={styles.emptyCard}>
            <View pointerEvents="none">
              <Svg width={174} height={126} viewBox="0 0 174 126">
                <Path
                  d="M142 12 C142 18.5 145.5 22 152 22 C145.5 22 142 25.5 142 32 C142 25.5 138.5 22 132 22 C138.5 22 142 18.5 142 12 Z"
                  fill={colors["ink"]}
                />
                <Path
                  d="M78 70 Q88 67 96 70"
                  stroke={colors["ink"]}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  fill="none"
                />
                <Path
                  d="M32 96 L24 109 M42 98 L38 112 M68 96 L72 111"
                  stroke={colors["ink"]}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  fill="none"
                />
                <Circle cx={52} cy={68} r={29} fill={colors["pink"]} />
                <Circle cx={42} cy={63} r={2.3} fill={colors["ink"]} />
                <Circle cx={62} cy={63} r={2.3} fill={colors["ink"]} />
                <Path
                  d="M42 71 Q52 80 62 71"
                  stroke={colors["ink"]}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                  fill="none"
                />
                <G transform="rotate(-7 120 79)">
                  <Path
                    d="M104 105 L102 117 M130 105 L134 117"
                    stroke={colors["ink"]}
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    fill="none"
                  />
                  <Rect
                    x={90}
                    y={50}
                    width={60}
                    height={57}
                    rx={16}
                    fill={colors["yellow"]}
                  />
                  <Circle cx={110} cy={73} r={2.3} fill={colors["ink"]} />
                  <Circle cx={130} cy={73} r={2.3} fill={colors["ink"]} />
                  <Path
                    d="M110 81 Q120 90 130 81"
                    stroke={colors["ink"]}
                    strokeWidth={2.3}
                    strokeLinecap="round"
                    fill="none"
                  />
                </G>
              </Svg>
            </View>

            <Text style={styles.emptyCardTitle}>Room to grow.</Text>
          </View>

          <Text style={styles.emptyBody}>
            There are no shared occurrences scheduled this month. Shared
            routines will show here once you schedule them.
          </Text>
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
            style={styles.emptyBackCta}
            onPress={handleBackToRoutines}
            accessibilityRole="button"
            accessibilityLabel="Back to routines"
          >
            <View style={styles.emptyBackCtaIconWell}>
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
            <Text style={styles.emptyBackCtaLabel}>Back to routines</Text>
          </PressableScale>
        </View>
      </View>
    );
  }

  return (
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
          title="Together Growth"
          onBack={handleBack}
          style={styles.header}
        />

        <Text style={styles.subtitle}>
          Little steps, shared with each other.
        </Text>

        <View style={styles.heroCard}>
          <RoutinesHeroArt showCorner={false} />

          <View style={styles.heroText}>
            <Text style={styles.heroEyebrow}>COUPLE LEVEL</Text>
            <Text style={styles.heroTitle}>{`Level ${level}`}</Text>
            <Text style={styles.heroCopy}>
              {"Look how far you’ve\ngrown together."}
            </Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.progressMonth}>{monthYearLabel}</Text>

          <View style={styles.progressNumbers}>
            <Text style={styles.progressPercent}>{`${percent}%`}</Text>
            <Text style={styles.progressCount}>
              {`${completedCount} of ${totalCount} shared occurrences complete`}
            </Text>
          </View>

          <View style={styles.progressTrack} onLayout={handleTrackLayout}>
            <Animated.View style={[styles.progressFill, progressFillStyle]} />
          </View>
        </View>

        <Text style={styles.ruleCopy}>
          A perfect month earns one level after the month ends. Your level never
          goes down.
        </Text>

        <Text style={styles.sectionTitle}>Monthly achievements</Text>

        {achievements.length > 0 ? (
          <View style={styles.achievementList}>
            {achievements.map((item) => {
              const title = `Perfect ${item.monthName}`;
              const subtitle = `${item.completedCount} of ${item.totalCount} complete · Level ${item.levelEarned} earned`;

              return (
                <PressableScale
                  key={item.monthKey}
                  scaleTo={0.985}
                  haptic
                  style={styles.achievementCard}
                  onPress={() => handleOpenAchievement(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`${title}, ${subtitle}`}
                >
                  <View style={styles.achievementIcon}>
                    <View pointerEvents="none">
                      <Svg width={22} height={22} viewBox="0 0 22 22">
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

                  <View style={styles.achievementText}>
                    <Text style={styles.achievementTitle}>{title}</Text>
                    <Text style={styles.achievementSubtitle}>{subtitle}</Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>
        ) : (
          <View style={styles.noAchievementsCard}>
            <Text style={styles.noAchievementsText}>
              Complete all scheduled shared routines in a month to earn your
              first badge.
            </Text>
          </View>
        )}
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
          style={styles.backCta}
          onPress={handleBackToRoutines}
          accessibilityRole="button"
          accessibilityLabel="Back to routines"
        >
          <View style={styles.backCtaIconWell}>
            <Add size={18} color={colors["ink"]} />
          </View>
          <Text style={styles.backCtaLabel}>Back to routines</Text>
        </PressableScale>
      </View>

      {selectedAchievement && (
        <GrowthCelebrationModal
          achievement={selectedAchievement}
          onClose={handleCloseCelebration}
        />
      )}
    </View>
  );
};

export default TogetherGrowth;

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
    marginTop: 16,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 20,
    color: colors["muted"],
  },
  emptyCard: {
    marginTop: 28,
    width: "100%",
    minHeight: 266,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 24,
    paddingTop: 34,
    paddingBottom: 38,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  emptyCardTitle: {
    fontFamily: "SpaceBold",
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    color: colors["ink"],
    textAlign: "center",
  },
  emptyBody: {
    marginTop: 28,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 22,
    color: colors["ink"],
  },
  emptyBackCta: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyBackCtaIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  emptyBackCtaLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  heroCard: {
    marginTop: 23,
    width: "100%",
    minHeight: 178,
    borderRadius: 24,
    backgroundColor: colors["green"],
    overflow: "hidden",
    paddingHorizontal: 16,
    paddingVertical: 17,
  },
  heroText: {
    maxWidth: "60%",
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  heroTitle: {
    marginTop: 11,
    fontFamily: "SpaceBold",
    fontSize: 35,
    lineHeight: 41,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  heroCopy: {
    marginTop: 12,
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  progressCard: {
    marginTop: 17,
    width: "100%",
    minHeight: 116,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "space-between",
  },
  progressMonth: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  progressNumbers: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  progressPercent: {
    fontFamily: "SpaceBold",
    fontSize: 30,
    color: colors["ink"],
  },
  progressCount: {
    flexShrink: 1,
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["ink"],
  },
  progressTrack: {
    marginTop: 10,
    width: "100%",
    height: 10,
    borderRadius: 6,
    backgroundColor: colors["cream"],
    overflow: "hidden",
  },
  progressFill: {
    width: "100%",
    height: "100%",
    borderRadius: 6,
    backgroundColor: colors["green"],
  },
  ruleCopy: {
    marginTop: 24,
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["muted"],
  },
  sectionTitle: {
    marginTop: 26,
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  achievementList: {
    marginTop: 9,
    gap: 12,
  },
  achievementCard: {
    width: "100%",
    minHeight: 104,
    borderRadius: 19,
    backgroundColor: colors["yellow"],
    paddingLeft: 10,
    paddingRight: 16,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  achievementIcon: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
  },
  achievementText: {
    flex: 1,
    gap: 10,
  },
  achievementTitle: {
    fontFamily: "DMBold",
    fontSize: 16,
    lineHeight: 21,
    color: colors["ink"],
  },
  achievementSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["ink"],
  },
  noAchievementsCard: {
    marginTop: 10,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  noAchievementsText: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors["cream"],
  },
  backCta: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  backCtaIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  backCtaLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
});
