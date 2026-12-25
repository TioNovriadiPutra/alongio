import { useCallback, useState } from "react";
import { Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { ExportSquare, Heart } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { SparksSkeleton, SparksStateCard } from "@src/components/custom";
import { useCoupleSpace } from "@src/controllers/coupleController";
import { useMonthlyWrapped } from "@src/controllers/sparkController";
import { getFirstName } from "@src/interfaces/coupleInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  MonthlyWrappedRouteProp,
} from "@src/utils/navigation";

const TOTAL_SLIDES = 2;

const MonthlyWrapped = () => {
  const [slideIndex, setSlideIndex] = useState(0);

  const profile = useAuthStore((state) => state.profile);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<MonthlyWrappedRouteProp>();
  const insets = useSafeAreaInsets();

  const mode = route.params?.mode ?? "shared";
  const isShared = mode === "shared";

  const { partnerFirstName } = useCoupleSpace();
  const { summary, isLoading, isError, refetch } = useMonthlyWrapped(mode);

  const myName = getFirstName(profile?.username, "You");

  const handleClose = useCallback(() => {
    nav.goBack();
  }, [nav]);

  const handleNextSlide = useCallback(() => {
    Haptics.selectionAsync();
    setSlideIndex((prev) => (prev + 1) % TOTAL_SLIDES);
  }, []);

  const handleShareStory = useCallback(async () => {
    if (!summary) return;
    Haptics.selectionAsync();
    const who = isShared ? `${myName} & ${partnerFirstName}` : myName;
    const message = [
      `${summary.monthLabel} · Alongio Spark Wrapped`,
      `${summary.answeredCount} Daily Sparks (${who})`,
      `${summary.completedSparksCount} completed · ${summary.longestStreak}d streak · Top vibe: ${summary.topVibe}`,
      summary.recapHeadline,
    ].join("\n");
    try {
      await Share.share({ message });
    } catch {
      // User dismissed share sheet.
    }
  }, [isShared, myName, partnerFirstName, summary]);

  const handleKeepRecapInDiary = useCallback(() => {
    if (!summary) return;
    nav.navigate("AddDiaryEntry", {
      prefill: {
        title: `${summary.monthLabel} Spark Wrapped`,
        story: `${summary.recapHeadline}\n\n${summary.recapBody}`,
        visibility: isShared ? "Shared" : "Personal",
      },
    });
  }, [isShared, nav, summary]);

  const bgColor = slideIndex === 0 ? colors["green"] : colors["pink"];

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: bgColor,
          paddingTop: Math.max(insets.top, 48),
          paddingBottom: Math.max(insets.bottom, 24) + 8,
        },
      ]}
    >
      <View style={styles.progressRow}>
        {[0, 1].map((idx) => (
          <PressableScale
            key={idx}
            scaleTo={0.98}
            containerStyle={styles.progressBarWrap}
            style={[
              styles.progressBar,
              idx <= slideIndex
                ? styles.progressBarActive
                : styles.progressBarIdle,
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              setSlideIndex(idx);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Wrapped slide ${idx + 1}`}
          >
            <View />
          </PressableScale>
        ))}
      </View>

      <View style={styles.topHeader}>
        <PressableScale
          scaleTo={0.96}
          style={styles.monthPill}
          onPress={handleNextSlide}
          accessibilityRole="button"
          accessibilityLabel="Next wrapped card"
        >
          <Text style={styles.monthPillText}>
            {`${summary?.monthLabel ?? "THIS MONTH"} · WRAPPED`}
          </Text>
        </PressableScale>

        <PressableScale
          scaleTo={0.92}
          haptic
          style={styles.closeBtn}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Close Wrapped"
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
        </PressableScale>
      </View>

      {isLoading ? (
        <View style={styles.stateWrap}>
          <SparksSkeleton />
        </View>
      ) : isError || !summary ? (
        <View style={styles.stateWrap}>
          <SparksStateCard
            variant="error"
            onPrimaryAction={() => void refetch()}
          />
        </View>
      ) : slideIndex === 0 ? (
        <View style={styles.slideBody}>
          <PressableScale
            scaleTo={0.99}
            style={styles.heroStoryCard}
            onPress={handleNextSlide}
            accessibilityRole="button"
            accessibilityLabel="Tap to view monthly story recap"
          >
            <View style={styles.storySun} pointerEvents="none" />
            <View style={styles.storyIndigo} pointerEvents="none" />

            <View pointerEvents="none">
              <Svg width={180} height={96} viewBox="0 0 180 96">
                <Path
                  d="M22 14 Q23 22 31 23 Q23 24 22 32 Q21 24 13 23 Q21 22 22 14 Z"
                  fill={colors["pink"]}
                />
                <Path
                  d="M158 62 Q159 69 166 70 Q159 71 158 78 Q157 71 150 70 Q157 69 158 62 Z"
                  fill={colors["ink"]}
                />
                <Circle
                  cx={isShared ? 68 : 90}
                  cy={50}
                  r={27}
                  fill={colors["pink"]}
                  stroke={colors["ink"]}
                  strokeWidth={2.2}
                />
                <Circle
                  cx={isShared ? 60 : 82}
                  cy={45}
                  r={2.4}
                  fill={colors["ink"]}
                />
                <Circle
                  cx={isShared ? 75 : 97}
                  cy={45}
                  r={2.4}
                  fill={colors["ink"]}
                />
                <Path
                  d={
                    isShared
                      ? "M61 55 C65 59.5 70 59.5 74 55"
                      : "M83 55 C87 59.5 92 59.5 96 55"
                  }
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
                {isShared && (
                  <>
                    <Rect
                      x={0}
                      y={0}
                      width={52}
                      height={50}
                      rx={14}
                      fill={colors["yellow"]}
                      stroke={colors["ink"]}
                      strokeWidth={2.2}
                      transform="matrix(0.9848 -0.1736 0.1736 0.9848 88 30)"
                    />
                    <Circle cx={108} cy={48} r={2.4} fill={colors["ink"]} />
                    <Circle cx={123} cy={45.5} r={2.4} fill={colors["ink"]} />
                    <Path
                      d="M110 57.5 C114 61.5 120 60.5 123.5 55.5"
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                    />
                  </>
                )}
              </Svg>
            </View>

            <Text style={styles.heroBigNum}>
              {`${summary.answeredCount} Daily ${
                summary.answeredCount === 1 ? "Spark" : "Sparks"
              }`}
            </Text>
            <Text style={styles.heroSub}>
              {isShared
                ? `unlocked together by ${myName} & ${partnerFirstName}`
                : `answered by ${myName} this month`}
            </Text>
          </PressableScale>

          <View style={styles.statsRow}>
            <View
              style={[styles.statTile, { backgroundColor: colors["yellow"] }]}
            >
              <Text style={styles.statValue}>
                {summary.completedSparksCount}
              </Text>
              <Text style={styles.statLabel}>
                {isShared ? "Sparks\ncompleted" : "Ideas\ncompleted"}
              </Text>
            </View>

            <View
              style={[styles.statTile, { backgroundColor: colors["pink"] }]}
            >
              <Text style={styles.statValue}>{`${summary.longestStreak}d`}</Text>
              <Text style={styles.statLabel}>{"Longest\nspark streak"}</Text>
            </View>

            <View
              style={[styles.statTile, { backgroundColor: colors["lavender"] }]}
            >
              <Text style={styles.statValue}>{summary.topVibe}</Text>
              <Text style={styles.statLabel}>{"Top vibe\nthis month"}</Text>
            </View>
          </View>

          <View style={styles.momentumCard}>
            <Text style={styles.momentumEyebrow}>
              {isShared ? "TOGETHER MOMENTUM" : "YOUR MOMENTUM"}
            </Text>
            <Text style={styles.momentumBody}>
              {`You turned ${summary.plannedCount} ${
                summary.plannedCount === 1 ? "Spark" : "Sparks"
              } into Tiny Planner plans and saved ${summary.diaryCount} ${
                summary.diaryCount === 1 ? "memory" : "memories"
              } into Heart Diary.`}
            </Text>
          </View>

          <View style={styles.bottomStack}>
            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.inkBtn}
              onPress={handleShareStory}
              accessibilityRole="button"
              accessibilityLabel="Share story card"
            >
              <ExportSquare size={18} color={colors["cream"]} />
              <Text style={styles.inkBtnText}>Share story card</Text>
            </PressableScale>
          </View>
        </View>
      ) : (
        <View style={styles.slideBody}>
          <PressableScale
            scaleTo={0.99}
            style={styles.narrativeCard}
            onPress={handleNextSlide}
            accessibilityRole="button"
            accessibilityLabel="Tap to return to highlights"
          >
            <View style={styles.storySun} pointerEvents="none" />
            <View style={styles.narrativeStar} pointerEvents="none">
              <Svg width={22} height={22} viewBox="0 0 22 22">
                <Path
                  d="M11 1 Q12 9.8 21 11 Q12 12.2 11 21 Q10 12.2 1 11 Q10 9.8 11 1 Z"
                  fill={colors["pink"]}
                />
              </Svg>
            </View>

            <View style={styles.recapBadge}>
              <View pointerEvents="none">
                <Svg width={12} height={12} viewBox="0 0 18 18">
                  <Path
                    d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                    fill={colors["ink"]}
                  />
                </Svg>
              </View>
              <Text style={styles.recapBadgeText}>
                YOUR MONTH IN ONE SPARK · PLUS
              </Text>
            </View>

            <Text style={styles.recapHeadline}>{summary.recapHeadline}</Text>
            <Text style={styles.recapBody}>{summary.recapBody}</Text>
          </PressableScale>

          {summary.mostLovedQuestion && (
            <View style={styles.lovedCard}>
              <View style={styles.lovedHeader}>
                <Heart size={13} color={colors["ink"]} variant="Bold" />
                <Text style={styles.lovedEyebrow}>
                  {`MOST LOVED SPARK${
                    summary.mostLovedDateLabel
                      ? ` · ${summary.mostLovedDateLabel}`
                      : ""
                  }`}
                </Text>
              </View>
              <Text style={styles.lovedQuestion}>
                {`“${summary.mostLovedQuestion}”`}
              </Text>
              {summary.mostLovedSnippet && (
                <Text style={styles.lovedSnippet} numberOfLines={2}>
                  {summary.mostLovedSnippet}
                </Text>
              )}
            </View>
          )}

          <View style={styles.bottomStack}>
            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.inkBtn}
              onPress={handleKeepRecapInDiary}
              accessibilityRole="button"
              accessibilityLabel="Keep recap in Heart Diary"
            >
              <Heart size={17} color={colors["pink"]} variant="Bold" />
              <Text style={styles.inkBtnText}>Keep recap in Heart Diary</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.creamBtn}
              onPress={handleShareStory}
              accessibilityRole="button"
              accessibilityLabel="Share story card"
            >
              <ExportSquare size={18} color={colors["ink"]} />
              <Text style={styles.creamBtnText}>Share story card</Text>
            </PressableScale>
          </View>
        </View>
      )}
    </View>
  );
};

export default MonthlyWrapped;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 14,
  },
  progressRow: {
    flexDirection: "row",
    gap: 6,
  },
  progressBarWrap: {
    flex: 1,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
  },
  progressBarActive: {
    backgroundColor: colors["ink"],
  },
  progressBarIdle: {
    backgroundColor: colors["cream"],
    opacity: 0.45,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthPill: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  monthPillText: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  stateWrap: {
    flex: 1,
    justifyContent: "center",
  },
  slideBody: {
    flex: 1,
    justifyContent: "center",
    gap: 14,
  },
  heroStoryCard: {
    position: "relative",
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: "center",
    overflow: "hidden",
    gap: 6,
  },
  storySun: {
    position: "absolute",
    top: -36,
    right: -32,
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: colors["yellow"],
  },
  storyIndigo: {
    position: "absolute",
    bottom: -48,
    left: -34,
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: colors["indigo"],
  },
  heroBigNum: {
    fontFamily: "SpaceBold",
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: colors["ink"],
    textAlign: "center",
  },
  heroSub: {
    fontFamily: "DMMedium",
    fontSize: 14,
    color: colors["ink"],
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statTile: {
    flex: 1,
    minHeight: 104,
    borderRadius: 20,
    padding: 14,
    justifyContent: "space-between",
  },
  statValue: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    letterSpacing: -0.45,
    color: colors["ink"],
  },
  statLabel: {
    fontFamily: "DMMedium",
    fontSize: 12.5,
    lineHeight: 16,
    color: colors["ink"],
  },
  momentumCard: {
    borderRadius: 20,
    backgroundColor: colors["cream"],
    padding: 16,
    gap: 6,
  },
  momentumEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["muted"],
  },
  momentumBody: {
    fontFamily: "DMRegular",
    fontSize: 14.5,
    lineHeight: 20,
    color: colors["ink"],
  },
  narrativeCard: {
    position: "relative",
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    padding: 20,
    overflow: "hidden",
    gap: 12,
  },
  narrativeStar: {
    position: "absolute",
    top: 22,
    right: 28,
  },
  recapBadge: {
    alignSelf: "flex-start",
    height: 28,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  recapBadgeText: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: colors["ink"],
  },
  recapHeadline: {
    fontFamily: "SpaceBold",
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.55,
    color: colors["ink"],
    paddingRight: 36,
  },
  recapBody: {
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 22,
    color: colors["ink"],
  },
  lovedCard: {
    borderRadius: 22,
    backgroundColor: colors["yellow"],
    padding: 16,
    gap: 8,
  },
  lovedHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  lovedEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  lovedQuestion: {
    fontFamily: "SpaceBold",
    fontSize: 16.5,
    lineHeight: 22,
    letterSpacing: -0.3,
    color: colors["ink"],
  },
  lovedSnippet: {
    fontFamily: "DMRegular",
    fontSize: 13.5,
    lineHeight: 19,
    color: colors["ink"],
    opacity: 0.85,
  },
  bottomStack: {
    marginTop: "auto",
    gap: 10,
    paddingTop: 12,
  },
  inkBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  inkBtnText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  creamBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  creamBtnText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
