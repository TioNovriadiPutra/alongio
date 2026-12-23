import { useCallback, useEffect, useState } from "react";
import {
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsFocused, useNavigation, useRoute } from "@react-navigation/native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import {
  ArrowRight,
  ArrowRight2,
  Link2,
  Lock,
  Profile2User,
} from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { CoupleHeroArt, UsModuleTileArt } from "@src/components/custom";
import { useCoupleSpace } from "@src/controllers/coupleController";
import { useTogetherGrowth } from "@src/controllers/routineController";
import { getFirstName } from "@src/interfaces/coupleInterface";
import { useAuthStore } from "@src/stores/authStore";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp, UsRouteProp } from "@src/utils/navigation";

const Us = () => {
  const [showDisconnectedNotice, setShowDisconnectedNotice] = useState(false);

  const profile = useAuthStore((state) => state.profile);
  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<UsRouteProp>();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const { isConnected, partnerFirstName } = useCoupleSpace();
  const {
    level: growthLevel,
    monthName: growthMonthLabel,
    completedCount: growthCompletedCount,
    totalCount: growthTotalCount,
  } = useTogetherGrowth({ live: isConnected });
  const trackWidth = useSharedValue(0);
  const progress = useSharedValue(0);

  const progressFillStyle = useAnimatedStyle(() => ({
    opacity: trackWidth.value > 0 ? 1 : 0,
    transform: [{ translateX: -trackWidth.value * (1 - progress.value) }],
  }));

  const firstName = getFirstName(profile?.username, "You");
  const partnerName = partnerFirstName;
  const growthRatio =
    growthTotalCount > 0
      ? Math.min(1, growthCompletedCount / growthTotalCount)
      : 0;
  const growthMetaLabel =
    growthTotalCount > 0
      ? `${growthMonthLabel} · ${growthCompletedCount} of ${growthTotalCount} complete`
      : `${growthMonthLabel} · No shared routines yet`;

  const handleOpenConnection = useCallback(() => {
    nav.navigate("PartnerConnection");
  }, [nav]);

  const handleOpenGrowth = useCallback(() => {
    nav.navigate("TogetherGrowth");
  }, [nav]);

  const handleOpenSharedPlans = useCallback(() => {
    nav.navigate("SharedPlans");
  }, [nav]);

  const handleOpenSharedDiary = useCallback(() => {
    nav.navigate("HeartDiary", { tab: "shared" });
  }, [nav]);

  // shortcut: shows info toast until Little Kitchen is implemented
  const handleComingSoon = useCallback(
    (feature: string) => {
      showToast("info", `${feature} is coming soon.`);
    },
    [showToast],
  );

  const handleOpenInvite = useCallback(() => {
    nav.navigate("InvitePartner");
  }, [nav]);

  const handleOpenEnterCode = useCallback(() => {
    nav.navigate("EnterPartnerCode");
  }, [nav]);

  const handleTrackLayout = useCallback(
    (event: LayoutChangeEvent) => {
      trackWidth.value = event.nativeEvent.layout.width;
    },
    [trackWidth],
  );

  useEffect(() => {
    if (route.params?.disconnected) {
      setShowDisconnectedNotice(true);
      nav.setParams({ disconnected: undefined });
    }
  }, [nav, route.params?.disconnected]);

  useEffect(() => {
    if (isConnected) {
      setShowDisconnectedNotice(false);
    }
  }, [isConnected]);

  useEffect(() => {
    if (!isConnected || !isFocused) {
      cancelAnimation(progress);
      progress.value = 0;
      return;
    }

    if (reducedMotion) {
      progress.value = growthRatio;
      return;
    }

    progress.value = 0;
    progress.value = withDelay(
      220,
      withTiming(growthRatio, {
        duration: 720,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      }),
    );

    return () => {
      cancelAnimation(progress);
    };
  }, [growthRatio, isConnected, isFocused, progress, reducedMotion]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 8, 57) }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Us</Text>

        {isConnected && (
          <PressableScale
            scaleTo={0.96}
            haptic
            style={styles.connectionPill}
            onPress={handleOpenConnection}
            accessibilityRole="button"
            accessibilityLabel="Connection"
          >
            <Profile2User size={20} color={colors["ink"]} />
            <Text style={styles.connectionLabel}>Connection</Text>
          </PressableScale>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 112 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <CoupleHeroArt variant={isConnected ? "connected" : "unconnected"} />

          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>
              {isConnected ? "YOUR SHARED SPACE" : "COUPLE SPACE"}
            </Text>

            <Text
              style={
                isConnected
                  ? styles.heroHeadingConnected
                  : styles.heroHeadingUnconnected
              }
              numberOfLines={2}
            >
              {isConnected
                ? `${firstName} & ${partnerName}`
                : showDisconnectedNotice
                  ? "Until next time"
                  : "Our little world"}
            </Text>

            <Text style={styles.heroSubtitle}>
              {isConnected
                ? "A little world for the two of you."
                : showDisconnectedNotice
                  ? "You’re back in Personal Mode. You can reconnect when you’re ready."
                  : "Make a shared space for the plans, memories, and meals you make together."}
            </Text>
          </View>
        </View>

        {isConnected ? (
          <>
            <PressableScale
              scaleTo={0.98}
              haptic
              style={styles.growthCard}
              onPress={handleOpenGrowth}
              accessibilityRole="button"
              accessibilityLabel={`Together Growth, Level ${growthLevel}, ${growthMetaLabel}`}
            >
              <View style={styles.growthHeader}>
                <Text style={styles.growthTitle}>Together Growth</Text>
                <ArrowRight size={20} color={colors["ink"]} />
              </View>

              <View style={styles.growthStats}>
                <Text style={styles.growthLevel}>
                  {`Level ${growthLevel}`}
                </Text>
                <Text style={styles.growthMeta} numberOfLines={1}>
                  {growthMetaLabel}
                </Text>
              </View>

              <View style={styles.progressTrack} onLayout={handleTrackLayout}>
                <Animated.View
                  style={[styles.progressFill, progressFillStyle]}
                />
              </View>
            </PressableScale>

            <View style={styles.shortcutsSection}>
              <Text style={styles.sectionTitle}>Our little things</Text>

              <PressableScale
                scaleTo={0.98}
                haptic
                style={styles.plannerCard}
                onPress={handleOpenSharedPlans}
                accessibilityRole="button"
                accessibilityLabel="Tiny Planner, Shared tasks and routines"
              >
                <UsModuleTileArt kind="planner" />

                <View style={styles.plannerCopy}>
                  <Text style={styles.plannerTitle}>Tiny Planner</Text>
                  <Text style={styles.plannerSubtitle}>
                    Shared tasks and routines
                  </Text>
                </View>

                <ArrowRight size={20} color={colors["ink"]} />
              </PressableScale>

              <View style={styles.miniGrid}>
                <PressableScale
                  scaleTo={0.97}
                  haptic
                  containerStyle={styles.miniCardWrap}
                  style={[styles.miniCard, { backgroundColor: colors["pink"] }]}
                  onPress={handleOpenSharedDiary}
                  accessibilityRole="button"
                  accessibilityLabel="Heart Diary, Shared memories"
                >
                  <View style={styles.miniArt}>
                    <UsModuleTileArt kind="diary" />
                  </View>

                  <View style={styles.miniArrowBadge}>
                    <ArrowRight size={16} color={colors["ink"]} />
                  </View>

                  <View style={styles.miniCopy}>
                    <Text style={styles.miniTitle}>Heart Diary</Text>
                    <Text style={styles.miniSubtitle}>Shared memories</Text>
                  </View>
                </PressableScale>

                <PressableScale
                  scaleTo={0.97}
                  haptic
                  containerStyle={styles.miniCardWrap}
                  style={[
                    styles.miniCard,
                    { backgroundColor: colors["green"] },
                  ]}
                  onPress={() => handleComingSoon("Little Kitchen")}
                  accessibilityRole="button"
                  accessibilityLabel="Little Kitchen, Shared meal plans"
                >
                  <View style={styles.miniArt}>
                    <UsModuleTileArt kind="kitchen" />
                  </View>

                  <View style={styles.miniArrowBadge}>
                    <ArrowRight size={16} color={colors["ink"]} />
                  </View>

                  <View style={styles.miniCopy}>
                    <Text style={styles.miniTitle}>Little Kitchen</Text>
                    <Text style={styles.miniSubtitle}>Shared meal plans</Text>
                  </View>
                </PressableScale>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.choicesGroup}>
            {showDisconnectedNotice && (
              <View style={styles.disconnectedBanner}>
                <View style={styles.choiceBadge}>
                  <View pointerEvents="none">
                    <Svg width={18} height={14} viewBox="0 0 18 14">
                      <Path
                        d="M2 7.2 L6.8 12 L16 2"
                        stroke={colors["ink"]}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </Svg>
                  </View>
                </View>

                <Text style={styles.noticeText}>
                  You’re no longer connected.
                </Text>
              </View>
            )}

            <PressableScale
              scaleTo={0.98}
              haptic
              style={[styles.choiceCard, { backgroundColor: colors["pink"] }]}
              onPress={handleOpenInvite}
              accessibilityRole="button"
              accessibilityLabel="Invite your partner, Get a code to send to them"
            >
              <View style={styles.choiceBadge}>
                <Link2 size={20} color={colors["ink"]} />
              </View>

              <View style={styles.choiceText}>
                <Text style={styles.choiceTitle}>Invite your partner</Text>
                <Text style={styles.choiceSubtitle}>
                  Get a code to send to them
                </Text>
              </View>

              <ArrowRight2 size={18} color={colors["ink"]} />
            </PressableScale>

            <PressableScale
              scaleTo={0.98}
              haptic
              style={[
                styles.choiceCard,
                { backgroundColor: colors["lavender"] },
              ]}
              onPress={handleOpenEnterCode}
              accessibilityRole="button"
              accessibilityLabel="Enter a code, Use a code your partner sent"
            >
              <View style={styles.choiceBadge}>
                <View pointerEvents="none">
                  <Svg width={20} height={18} viewBox="0 0 20 18">
                    <Rect
                      x={1.5}
                      y={1.5}
                      width={17}
                      height={15}
                      rx={3}
                      stroke={colors["ink"]}
                      strokeWidth={1.7}
                      fill="none"
                    />
                    <Circle cx={6.2} cy={6.8} r={1.1} fill={colors["ink"]} />
                    <Circle cx={10} cy={6.8} r={1.1} fill={colors["ink"]} />
                    <Circle cx={13.8} cy={6.8} r={1.1} fill={colors["ink"]} />
                    <Circle cx={6.2} cy={11.2} r={1.1} fill={colors["ink"]} />
                    <Circle cx={10} cy={11.2} r={1.1} fill={colors["ink"]} />
                    <Circle cx={13.8} cy={11.2} r={1.1} fill={colors["ink"]} />
                  </Svg>
                </View>
              </View>

              <View style={styles.choiceText}>
                <Text style={styles.choiceTitle}>Enter a code</Text>
                <Text style={styles.choiceSubtitle}>
                  Use a code your partner sent
                </Text>
              </View>

              <ArrowRight2 size={18} color={colors["ink"]} />
            </PressableScale>

            <View style={styles.privacyBanner}>
              <View style={styles.choiceBadge}>
                <Lock size={20} color={colors["ink"]} />
              </View>

              <Text style={styles.noticeText}>
                Your personal space stays private.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default Us;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 36,
    lineHeight: 41,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  connectionPill: {
    minWidth: 137,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  connectionLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  heroCard: {
    position: "relative",
    minHeight: 216,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
  },
  heroCopy: {
    paddingTop: 23,
    paddingRight: 156,
    paddingBottom: 24,
    paddingLeft: 16,
    gap: 8,
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  heroHeadingConnected: {
    fontFamily: "SpaceBold",
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  heroHeadingUnconnected: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  heroSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  growthCard: {
    marginTop: 16,
    minHeight: 118,
    borderRadius: 20,
    backgroundColor: colors["green"],
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: "space-between",
    gap: 8,
  },
  growthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  growthTitle: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  growthStats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  growthLevel: {
    fontFamily: "DMBold",
    fontSize: 16,
    color: colors["ink"],
  },
  growthMeta: {
    flexShrink: 1,
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
    textAlign: "right",
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: colors["cream"],
    overflow: "hidden",
  },
  progressFill: {
    width: "100%",
    height: "100%",
    borderRadius: 4,
    backgroundColor: colors["ink"],
  },
  shortcutsSection: {
    marginTop: 20,
    gap: 12,
  },
  sectionTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  plannerCard: {
    minHeight: 88,
    borderRadius: 20,
    backgroundColor: colors["yellow"],
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  plannerCopy: {
    flex: 1,
    gap: 4,
  },
  plannerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  plannerSubtitle: {
    fontFamily: "DMMedium",
    fontSize: 12,
    color: colors["ink"],
  },
  miniGrid: {
    flexDirection: "row",
    gap: 12,
  },
  miniCardWrap: {
    flex: 1,
  },
  miniCard: {
    minHeight: 120,
    borderRadius: 20,
    padding: 12,
    position: "relative",
    overflow: "hidden",
    gap: 4,
  },
  miniArt: {
    position: "absolute",
    top: 1,
    right: 6,
  },
  miniArrowBadge: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  miniCopy: {
    gap: 4,
  },
  miniTitle: {
    fontFamily: "SpaceBold",
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  miniSubtitle: {
    fontFamily: "DMMedium",
    fontSize: 12,
    color: colors["ink"],
  },
  choicesGroup: {
    marginTop: 24,
    gap: 16,
  },
  disconnectedBanner: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["green"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  choiceCard: {
    minHeight: 64,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  choiceBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  choiceText: {
    flex: 1,
    gap: 2,
  },
  choiceTitle: {
    fontFamily: "SpaceBold",
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  choiceSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
  privacyBanner: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  noticeText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
});
