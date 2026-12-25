import { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { Heart } from "iconsax-react-nativejs";
import {
  PressableScale,
  PullToRefreshScrollView,
  ScreenHeader,
} from "@src/components/shared";
import { SparksSkeleton, SparksStateCard } from "@src/components/custom";
import { useCoupleSpace } from "@src/controllers/coupleController";
import { useSparkArchive } from "@src/controllers/sparkController";
import { getFirstName } from "@src/interfaces/coupleInterface";
import { DailySparkRecord } from "@src/interfaces/sparkInterface";
import { useAuthStore } from "@src/stores/authStore";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  SparkArchiveRouteProp,
} from "@src/utils/navigation";

const MONTH_NAMES = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
] as const;

const MONTH_SHORT = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

const formatMonthHeader = (dateKey: string): string => {
  const [y, m] = dateKey.split("-").map(Number);
  const monthLabel = MONTH_NAMES[(m || 1) - 1] ?? "MONTH";
  return `${monthLabel} ${y || ""}`;
};

const formatShortPillDate = (dateKey: string): string => {
  const [, m, d] = dateKey.split("-").map(Number);
  const monthLabel = MONTH_SHORT[(m || 1) - 1] ?? "";
  return `${d || ""} ${monthLabel}`;
};

const SparkArchive = () => {
  const [expandedDateKey, setExpandedDateKey] = useState<string | null>(null);

  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const profile = useAuthStore((state) => state.profile);
  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<SparkArchiveRouteProp>();
  const insets = useSafeAreaInsets();

  const mode = route.params?.mode ?? "shared";
  const isShared = mode === "shared";

  const { partnerFirstName } = useCoupleSpace();
  const { records, isLoading, isRefetching, isError, refetch } =
    useSparkArchive(mode);

  const myName = getFirstName(profile?.username, "You");

  const sections = useMemo(() => {
    const groups = new Map<string, DailySparkRecord[]>();
    records.forEach((rec) => {
      const header = formatMonthHeader(rec.dateKey);
      const list = groups.get(header) ?? [];
      list.push(rec);
      groups.set(header, list);
    });
    return Array.from(groups.entries()).map(([month, items]) => ({
      month,
      items,
    }));
  }, [records]);

  const handleToggleExpand = useCallback((dateKey: string) => {
    setExpandedDateKey((prev) => (prev === dateKey ? null : dateKey));
  }, []);

  const handleOpenToday = useCallback(() => {
    nav.navigate("DailySpark", { mode });
  }, [mode, nav]);

  // shortcut: full archive search unlocks in Alongio Plus phase
  const handleOpenPlus = useCallback(() => {
    showToast("info", "Full archive search is included in Alongio Plus.");
  }, [showToast]);

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader
        title="Spark Archive"
        right={
          <View style={styles.rangePill}>
            <Text style={styles.rangePillText}>Last 14d</Text>
          </View>
        }
      />

      <PullToRefreshScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={isRefetching}
        onRefresh={handleRefresh}
      >
        {isLoading ? (
          <SparksSkeleton />
        ) : isError ? (
          <SparksStateCard variant="error" onPrimaryAction={handleRefresh} />
        ) : sections.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No past sparks yet</Text>
            <Text style={styles.emptySubtitle}>
              Your answered Daily Sparks from the last 14 days will live here.
            </Text>
            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.emptyCta}
              onPress={handleOpenToday}
              accessibilityRole="button"
              accessibilityLabel="Answer today's spark"
            >
              <Text style={styles.emptyCtaText}>Answer today’s spark</Text>
            </PressableScale>
          </View>
        ) : (
          sections.map((section) => (
            <View key={section.month} style={styles.monthGroup}>
              <Text style={styles.monthEyebrow}>{section.month}</Text>

              {section.items.map((record) => {
                const isExpanded = expandedDateKey === record.dateKey;
                const myAnswer = isShared
                  ? (uid ? record.answers[uid]?.text : null)
                  : record.answerText;
                const partnerEntry = isShared
                  ? Object.entries(record.answers).find(
                      ([ansUid]) => ansUid !== uid,
                    )?.[1]
                  : null;
                const inDiary = Boolean(record.savedToDiaryId);
                const isUnlocked = !isShared || record.isRevealed;

                return (
                  <PressableScale
                    key={record.dateKey}
                    scaleTo={0.99}
                    style={styles.archiveCard}
                    onPress={() => handleToggleExpand(record.dateKey)}
                    accessibilityRole="button"
                    accessibilityLabel={`${record.question}, ${formatShortPillDate(record.dateKey)}`}
                  >
                    <View style={styles.cardTopRow}>
                      <View style={styles.datePill}>
                        <Text style={styles.datePillText}>
                          {formatShortPillDate(record.dateKey)}
                        </Text>
                      </View>

                      {inDiary ? (
                        <View style={styles.diaryBadge}>
                          <Heart
                            size={12}
                            color={colors["ink"]}
                            variant="Bold"
                          />
                          <Text style={styles.badgeText}>In Diary</Text>
                        </View>
                      ) : isUnlocked ? (
                        <View style={styles.unlockedBadge}>
                          <Text style={styles.badgeText}>
                            {isShared ? "Unlocked" : "Saved"}
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.waitingBadge}>
                          <Text style={styles.badgeText}>Waiting</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.cardQuestion}>{record.question}</Text>

                    <View style={styles.answerLines}>
                      {myAnswer && (
                        <View style={styles.answerRow}>
                          <View style={styles.pinkDot} />
                          <Text
                            style={styles.answerText}
                            numberOfLines={isExpanded ? undefined : 1}
                          >
                            {isShared ? `${myName}: ${myAnswer}` : myAnswer}
                          </Text>
                        </View>
                      )}

                      {isShared &&
                        (isUnlocked && partnerEntry ? (
                          <View style={styles.answerRow}>
                            <View style={styles.yellowDot} />
                            <Text
                              style={styles.answerText}
                              numberOfLines={isExpanded ? undefined : 2}
                            >
                              {`${partnerFirstName}: ${partnerEntry.text}`}
                            </Text>
                          </View>
                        ) : !isUnlocked ? (
                          <View style={styles.answerRow}>
                            <View style={styles.yellowDot} />
                            <Text style={styles.waitingText}>
                              {`Waiting for ${partnerFirstName} to unlock...`}
                            </Text>
                          </View>
                        ) : null)}
                    </View>
                  </PressableScale>
                );
              })}
            </View>
          ))
        )}

        <PressableScale
          scaleTo={0.98}
          haptic
          style={styles.plusBanner}
          onPress={handleOpenPlus}
          accessibilityRole="button"
          accessibilityLabel="Keep every past spark forever with Alongio Plus"
        >
          <View style={styles.plusBannerCopy}>
            <Text style={styles.plusBannerTitle}>
              Keep every past spark forever
            </Text>
            <Text style={styles.plusBannerSub}>
              Free shows last 14 days · Full search in Plus
            </Text>
          </View>

          <View style={styles.plusPill}>
            <View pointerEvents="none">
              <Svg width={12} height={12} viewBox="0 0 18 18">
                <Path
                  d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                  fill={colors["yellow"]}
                />
              </Svg>
            </View>
            <Text style={styles.plusPillText}>Plus</Text>
          </View>
        </PressableScale>
      </PullToRefreshScrollView>
    </View>
  );
};

export default SparkArchive;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  rangePill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  rangePillText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 16,
  },
  monthGroup: {
    gap: 12,
  },
  monthEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["muted"],
  },
  archiveCard: {
    borderRadius: 20,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    padding: 16,
    gap: 10,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  datePill: {
    height: 26,
    paddingHorizontal: 11,
    borderRadius: 13,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  datePillText: {
    fontFamily: "DMBold",
    fontSize: 11.5,
    letterSpacing: 0.4,
    color: colors["ink"],
  },
  diaryBadge: {
    height: 26,
    paddingHorizontal: 11,
    borderRadius: 13,
    backgroundColor: colors["pink"],
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  unlockedBadge: {
    height: 26,
    paddingHorizontal: 11,
    borderRadius: 13,
    backgroundColor: colors["green"],
    alignItems: "center",
    justifyContent: "center",
  },
  waitingBadge: {
    height: 26,
    paddingHorizontal: 11,
    borderRadius: 13,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontFamily: "DMBold",
    fontSize: 11.5,
    color: colors["ink"],
  },
  cardQuestion: {
    fontFamily: "SpaceBold",
    fontSize: 17.5,
    lineHeight: 23,
    letterSpacing: -0.35,
    color: colors["ink"],
  },
  answerLines: {
    gap: 6,
  },
  answerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  pinkDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors["pink"],
    marginTop: 5,
  },
  yellowDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
    backgroundColor: colors["yellow"],
    borderWidth: 1.2,
    borderColor: colors["ink"],
    marginTop: 5,
  },
  answerText: {
    flex: 1,
    fontFamily: "DMRegular",
    fontSize: 13.5,
    lineHeight: 19,
    color: colors["muted"],
  },
  waitingText: {
    flex: 1,
    fontFamily: "DMMedium",
    fontSize: 13,
    lineHeight: 19,
    color: colors["muted"],
  },
  emptyCard: {
    borderRadius: 22,
    backgroundColor: colors["lavender"],
    padding: 22,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontFamily: "SpaceBold",
    fontSize: 19,
    color: colors["ink"],
  },
  emptySubtitle: {
    fontFamily: "DMRegular",
    fontSize: 13.5,
    lineHeight: 19,
    color: colors["muted"],
    textAlign: "center",
  },
  emptyCta: {
    marginTop: 6,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCtaText: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["cream"],
  },
  plusBanner: {
    borderRadius: 20,
    backgroundColor: colors["indigo"],
    paddingHorizontal: 16,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  plusBannerCopy: {
    flex: 1,
    gap: 2,
  },
  plusBannerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 15.5,
    color: colors["ink"],
  },
  plusBannerSub: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["ink"],
    opacity: 0.85,
  },
  plusPill: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  plusPillText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["cream"],
  },
});
