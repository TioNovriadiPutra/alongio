import { useEffect } from "react";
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
import Svg, { Path } from "react-native-svg";
import { Add } from "iconsax-react-nativejs";
import { BackButton, PressableScale } from "@src/components/shared";
import { RoutinesHeroArt } from "@src/components/custom";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

type GrowthAchievementPreview = {
  id: string;
  title: string;
  subtitle: string;
};

type TogetherGrowthPreview = {
  level: number;
  monthLabel: string;
  completedCount: number;
  totalCount: number;
  achievements: GrowthAchievementPreview[];
};

// shortcut: static preview growth data for UI slicing, replace with routine/growth controller once wired
const PREVIEW_GROWTH: TogetherGrowthPreview = {
  level: 3,
  monthLabel: "November 2026",
  completedCount: 11,
  totalCount: 18,
  achievements: [
    {
      id: "oct-2026",
      title: "Perfect October",
      subtitle: "16 of 16 complete · Level 3 earned",
    },
  ],
};

const TogetherGrowth = () => {
  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const isFocused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const trackWidth = useSharedValue(0);
  const progress = useSharedValue(0);

  const percent =
    PREVIEW_GROWTH.totalCount > 0
      ? Math.min(
          100,
          Math.round(
            (PREVIEW_GROWTH.completedCount / PREVIEW_GROWTH.totalCount) * 100
          )
        )
      : 0;

  const progressFillStyle = useAnimatedStyle(() => ({
    opacity: trackWidth.value > 0 ? 1 : 0,
    transform: [{ translateX: -trackWidth.value * (1 - progress.value) }],
  }));

  const handleBack = () => {
    nav.goBack();
  };

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    trackWidth.value = event.nativeEvent.layout.width;
  };

  useEffect(() => {
    const target = percent / 100;

    if (!isFocused) {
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
      })
    );

    return () => {
      cancelAnimation(progress);
    };
  }, [isFocused, percent, progress, reducedMotion]);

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
        <View style={styles.header}>
          <BackButton onPress={handleBack} />
          <Text style={styles.headerTitle}>Together Growth</Text>
        </View>

        <Text style={styles.subtitle}>
          Little steps, shared with each other.
        </Text>

        <View style={styles.heroCard}>
          <RoutinesHeroArt showCorner={false} />

          <View style={styles.heroText}>
            <Text style={styles.heroEyebrow}>COUPLE LEVEL</Text>
            <Text style={styles.heroTitle}>{`Level ${PREVIEW_GROWTH.level}`}</Text>
            <Text style={styles.heroCopy}>
              {"Look how far you’ve\ngrown together."}
            </Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.progressMonth}>{PREVIEW_GROWTH.monthLabel}</Text>

          <View style={styles.progressNumbers}>
            <Text style={styles.progressPercent}>{`${percent}%`}</Text>
            <Text style={styles.progressCount}>
              {`${PREVIEW_GROWTH.completedCount} of ${PREVIEW_GROWTH.totalCount} shared occurrences complete`}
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

        <View style={styles.achievementList}>
          {PREVIEW_GROWTH.achievements.map((item) => (
            <PressableScale
              key={item.id}
              scaleTo={0.985}
              style={styles.achievementCard}
              onPress={() => {}}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}, ${item.subtitle}`}
            >
              <View style={styles.achievementIcon}>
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

              <View style={styles.achievementText}>
                <Text style={styles.achievementTitle}>{item.title}</Text>
                <Text style={styles.achievementSubtitle}>{item.subtitle}</Text>
              </View>
            </PressableScale>
          ))}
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
          style={styles.backCta}
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Back to routines"
        >
          <View style={styles.backCtaIconWell}>
            <Add size={18} color={colors["ink"]} />
          </View>
          <Text style={styles.backCtaLabel}>Back to routines</Text>
        </PressableScale>
      </View>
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
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  headerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  subtitle: {
    marginTop: 16,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 20,
    color: colors["muted"],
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
