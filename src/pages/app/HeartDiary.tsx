import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Svg, { Circle, Path } from "react-native-svg";
import {
  Add,
  ArrowRight2,
  Book1,
  Heart,
  Lock,
  Profile2User,
} from "iconsax-react-nativejs";
import {
  PressableScale,
  PullToRefreshScrollView,
  ScreenHeader,
  SlidingTabs,
} from "@src/components/shared";
import {
  DiaryEntryCard,
  DiaryHeroArt,
  DiaryMoodGlyph,
  DiaryMoodSheet,
  DiarySkeleton,
  DiaryStateCard,
  ModeSwitchedSheet,
} from "@src/components/custom";
import type { DiaryMoodValue } from "@src/components/custom/DiaryMoodGlyph";
import {
  useActiveCoupleInvite,
  useCoupleSpace,
} from "@src/controllers/coupleController";
import useDiaryController, {
  useDiaryEntries,
  useTodayDailyMood,
} from "@src/controllers/diaryController";
import { getFirstName } from "@src/interfaces/coupleInterface";
import {
  DiaryEntry,
  formatDiaryEntryDates,
  formatDiaryEntryMeta,
  toDiaryDetailParam,
} from "@src/interfaces/diaryInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import {
  DiaryFeedbackParam,
  DiarySpaceTab,
  HeartDiaryNavigationProp,
  HeartDiaryRouteProp,
} from "@src/utils/navigation";

const DIARY_TABS = [
  { key: "personal", label: "Personal", Icon: Lock },
  { key: "shared", label: "Shared", Icon: Profile2User },
] as const;

const RECENT_ENTRY_LIMIT = 5;

const HeartDiary = () => {
  const [activeSpace, setActiveSpace] = useState<DiarySpaceTab>("personal");
  const [moodSheet, setMoodSheet] = useState<"picker" | "saved" | null>(null);
  const [feedbackSheet, setFeedbackSheet] =
    useState<DiaryFeedbackParam | null>(null);

  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const profile = useAuthStore((state) => state.profile);

  const nav = useNavigation<HeartDiaryNavigationProp>();
  const route = useRoute<HeartDiaryRouteProp>();
  const insets = useSafeAreaInsets();
  const pendingFeedbackCleanupRef = useRef<(() => void) | null>(null);
  const {
    isConnected,
    partnerFirstName,
    isLoading: isCoupleLoading,
    refetch: refetchCouple,
  } = useCoupleSpace();
  const { activeInviteCode, invite } = useActiveCoupleInvite();
  const {
    personalEntries,
    sharedEntries,
    isLoading: isDiaryLoading,
    isRefetching: isDiaryRefetching,
    isError: isDiaryError,
    refetch: refetchDiary,
  } = useDiaryEntries({ live: true });
  const {
    todayKey,
    todayMood,
    refetch: refetchDailyMood,
  } = useTodayDailyMood({ live: true });
  const { saveDailyMoodService } = useDiaryController();

  const isShared = activeSpace === "shared";
  const isInvitePending =
    !isConnected &&
    Boolean(activeInviteCode) &&
    invite?.status !== "canceled" &&
    invite?.status !== "accepted";
  const firstName = getFirstName(profile?.username, "You");

  const recentEntries = useMemo(
    () =>
      (isShared ? sharedEntries : personalEntries).slice(0, RECENT_ENTRY_LIMIT),
    [isShared, personalEntries, sharedEntries],
  );

  const handleBackToPersonal = useCallback(() => {
    setActiveSpace("personal");
  }, []);

  const handleOpenMoodPicker = useCallback(() => {
    setMoodSheet("picker");
  }, []);

  const handleConfirmDailyMood = useCallback(
    (mood: DiaryMoodValue) => {
      saveDailyMoodService(mood, {
        dateKey: todayKey,
        onSaved: () => setMoodSheet("saved"),
      });
    },
    [saveDailyMoodService, todayKey],
  );

  const handleCloseMoodPicker = useCallback(() => {
    setMoodSheet(null);
  }, []);

  const handleCloseMoodSaved = useCallback(() => {
    setMoodSheet(null);
  }, []);

  const handleCloseFeedbackSheet = useCallback(() => {
    setFeedbackSheet(null);
  }, []);

  const handleNewEntry = useCallback(() => {
    nav.navigate("AddDiaryEntry");
  }, [nav]);

  const handleOpenHistory = useCallback(() => {
    nav.navigate("DiaryHistory", { tab: activeSpace });
  }, [activeSpace, nav]);

  const handleOpenEntry = useCallback(
    (entry: DiaryEntry) => {
      nav.navigate("DiaryEntryDetail", {
        entry: toDiaryDetailParam(entry, uid),
      });
    },
    [nav, uid],
  );

  const handleRefresh = useCallback(() => {
    void refetchDiary();
    void refetchDailyMood();
    if (isShared) {
      void refetchCouple();
    }
  }, [isShared, refetchCouple, refetchDailyMood, refetchDiary]);

  const feedbackCopy = useMemo(() => {
    if (!feedbackSheet) return null;
    const isSharedFeedback = feedbackSheet.visibility === "Shared";
    const buttonLabel = isSharedFeedback
      ? "Back to shared diary"
      : "Back to my diary";

    if (feedbackSheet.kind === "updated") {
      return {
        title: "Memory updated",
        notice: isSharedFeedback
          ? "Changes saved to your shared diary."
          : "Changes saved to your personal diary.",
        buttonLabel,
      };
    }

    if (feedbackSheet.kind === "deleted") {
      return {
        title: "Memory removed",
        notice: isSharedFeedback
          ? "Entry removed from your shared diary."
          : "Entry removed from your personal diary.",
        buttonLabel,
      };
    }

    return {
      title: isSharedFeedback
        ? "A little memory shared"
        : "A little memory saved",
      notice: isSharedFeedback
        ? "Entry saved to your shared diary."
        : "Entry saved to your personal diary.",
      buttonLabel,
    };
  }, [feedbackSheet]);

  useEffect(() => {
    return () => {
      pendingFeedbackCleanupRef.current?.();
      pendingFeedbackCleanupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const requestedTab = route.params?.tab;
    const feedback = route.params?.feedback;
    if (!requestedTab && !feedback) return;
    if (requestedTab) setActiveSpace(requestedTab);
    nav.setParams({ tab: undefined, feedback: undefined });

    if (!feedback) return;

    // Wait for the parent stack pop transition to settle so the feedback modal
    // never collides with the outgoing screen or its bottom sheet.
    pendingFeedbackCleanupRef.current?.();
    let opened = false;
    let unsubTransition: (() => void) | undefined;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    const cleanup = () => {
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = undefined;
      }
      unsubTransition?.();
      unsubTransition = undefined;
      if (pendingFeedbackCleanupRef.current === cleanup) {
        pendingFeedbackCleanupRef.current = null;
      }
    };

    const openFeedback = () => {
      if (opened) return;
      opened = true;
      cleanup();
      setFeedbackSheet(feedback);
    };

    unsubTransition = nav.addListener("transitionEnd", (event) => {
      if (event.data.closing === false) {
        openFeedback();
      }
    });

    fallbackTimer = setTimeout(openFeedback, 260);
    pendingFeedbackCleanupRef.current = cleanup;
  }, [nav, route.params?.feedback, route.params?.tab]);

  const showCoupleGate = isShared && !isConnected;
  const showLoading = showCoupleGate
    ? isCoupleLoading
    : isDiaryLoading && recentEntries.length === 0;
  const showError = !showCoupleGate && isDiaryError && recentEntries.length === 0;

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader
        title="Heart Diary"
        right={
          <PressableScale
            scaleTo={0.93}
            haptic
            style={styles.addButton}
            onPress={handleNewEntry}
            accessibilityRole="button"
            accessibilityLabel="New diary entry"
          >
            <Add size={24} color={colors["ink"]} />
          </PressableScale>
        }
      />

      <PullToRefreshScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={isDiaryRefetching}
        onRefresh={handleRefresh}
      >
        <SlidingTabs
          tabs={DIARY_TABS}
          activeTab={activeSpace}
          onChange={setActiveSpace}
          indicatorColor={colors["pink"]}
          size="regular"
        />

        <View style={styles.heroCard}>
          <View style={styles.heroArtWrap} pointerEvents="box-none">
            <DiaryHeroArt variant={activeSpace} />
          </View>

          <View style={styles.heroLeft} pointerEvents="none">
            <View style={styles.heroCopy}>
              <Text style={styles.heroEyebrow}>
                {isShared ? "OUR LITTLE ALBUM" : "MY LITTLE ALBUM"}
              </Text>
              <Text style={styles.heroTitle}>{"Dear little\nheart."}</Text>
            </View>

            <View style={styles.heroStamp}>
              <Text style={styles.heroStampText}>
                {isShared ? "SHARED DIARY" : "PRIVATE DIARY"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.bodySection}>
          {showLoading ? (
            <DiarySkeleton />
          ) : showCoupleGate ? (
            <DiaryStateCard
              variant={isInvitePending ? "pending" : "connect"}
              onAction={handleBackToPersonal}
            />
          ) : showError ? (
            <DiaryStateCard variant="error" onAction={handleRefresh} />
          ) : recentEntries.length === 0 ? (
            <DiaryStateCard variant="empty" onAction={handleNewEntry} />
          ) : (
            <>
              {isShared ? (
                <View style={styles.partnerBanner}>
                  <View style={styles.pairWell} pointerEvents="none">
                    <Svg
                      width={42}
                      height={42}
                      viewBox="0 0 42 42"
                      accessible={false}
                    >
                      <Circle
                        cx={15}
                        cy={22}
                        r={11}
                        fill={colors["pink"]}
                        stroke={colors["ink"]}
                        strokeWidth={1.1}
                      />
                      <Circle
                        cx={28}
                        cy={22}
                        r={11}
                        fill={colors["indigo"]}
                        stroke={colors["ink"]}
                        strokeWidth={1.1}
                      />
                      <Circle
                        cx={12.1}
                        cy={19.1}
                        r={1.1}
                        fill={colors["ink"]}
                      />
                      <Circle
                        cx={19.1}
                        cy={19.1}
                        r={1.1}
                        fill={colors["ink"]}
                      />
                      <Circle
                        cx={26.1}
                        cy={19.1}
                        r={1.1}
                        fill={colors["ink"]}
                      />
                      <Circle
                        cx={33.1}
                        cy={19.1}
                        r={1.1}
                        fill={colors["ink"]}
                      />
                      <Path
                        d="M12 24 C14 26 16 26 18 24 M25 24 C27 26 29 26 31 24"
                        fill="none"
                        stroke={colors["ink"]}
                        strokeWidth={1.2}
                        strokeLinecap="round"
                      />
                    </Svg>
                  </View>

                  <View style={styles.promptCopy}>
                    <Text style={styles.promptTitle} numberOfLines={1}>
                      {`${firstName} & ${partnerFirstName}`}
                    </Text>
                    <Text style={styles.promptSubtitle} numberOfLines={1}>
                      A diary you can both open
                    </Text>
                  </View>

                  <View style={styles.promptIconWell}>
                    <Heart size={20} color={colors["ink"]} />
                  </View>
                </View>
              ) : (
                <PressableScale
                  scaleTo={0.98}
                  haptic
                  style={styles.moodPrompt}
                  onPress={handleOpenMoodPicker}
                  accessibilityRole="button"
                  accessibilityLabel={
                    todayMood
                      ? `Today’s mood, ${todayMood}. Saved just for you`
                      : "How are you feeling? Record today’s mood"
                  }
                >
                  <View style={styles.moodArt} pointerEvents="none">
                    <DiaryMoodGlyph mood={todayMood ?? "Soft"} size={40} />
                  </View>

                  <View style={styles.promptCopy}>
                    <Text style={styles.promptTitle} numberOfLines={1}>
                      {todayMood
                        ? `Today’s mood · ${todayMood}`
                        : "How are you feeling?"}
                    </Text>
                    <Text style={styles.promptSubtitle} numberOfLines={1}>
                      {todayMood ? "Saved just for you" : "Record today’s mood"}
                    </Text>
                  </View>

                  <View style={styles.promptIconWell}>
                    <ArrowRight2 size={18} color={colors["ink"]} />
                  </View>
                </PressableScale>
              )}

              <View style={styles.recentHeader}>
                <Text style={styles.recentTitle}>
                  {isShared ? "Shared memories" : "Recent entries"}
                </Text>

                <PressableScale
                  scaleTo={0.96}
                  haptic
                  style={styles.historyButton}
                  onPress={handleOpenHistory}
                  accessibilityRole="button"
                  accessibilityLabel="Diary history"
                >
                  <Book1 size={18} color={colors["ink"]} />
                  <Text style={styles.historyLabel}>History</Text>
                </PressableScale>
              </View>

              <View style={styles.entryList}>
                {recentEntries.map((entry) => {
                  const { day, month } = formatDiaryEntryDates(entry);

                  return (
                    <DiaryEntryCard
                      key={entry.id}
                      day={day}
                      month={month}
                      title={entry.title}
                      meta={formatDiaryEntryMeta(entry)}
                      variant={activeSpace}
                      onPress={() => handleOpenEntry(entry)}
                    />
                  );
                })}
              </View>
            </>
          )}
        </View>
      </PullToRefreshScrollView>

      {moodSheet === "picker" && (
        <DiaryMoodSheet
          selectedMood={todayMood}
          title="How do you feel?"
          subtitle="This daily mood stays in your personal diary."
          confirmLabel="Save mood"
          closeOnConfirm={false}
          onConfirm={handleConfirmDailyMood}
          onClose={handleCloseMoodPicker}
        />
      )}

      {moodSheet === "saved" && (
        <ModeSwitchedSheet
          title="Mood recorded"
          notice="Today’s mood is saved for you."
          buttonLabel="Back to my diary"
          buttonTone="pink"
          onClose={handleCloseMoodSaved}
        />
      )}

      {feedbackCopy && (
        <ModeSwitchedSheet
          title={feedbackCopy.title}
          notice={feedbackCopy.notice}
          buttonLabel={feedbackCopy.buttonLabel}
          buttonTone="pink"
          onClose={handleCloseFeedbackSheet}
        />
      )}
    </View>
  );
};

export default HeartDiary;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["pink"],
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  heroCard: {
    position: "relative",
    marginTop: 16,
    height: 168,
    borderRadius: 24,
    backgroundColor: colors["pink"],
    overflow: "hidden",
  },
  heroArtWrap: {
    position: "absolute",
    right: 0,
    bottom: 0,
  },
  heroLeft: {
    flex: 1,
    paddingLeft: 16,
    paddingTop: 19,
    paddingBottom: 15,
    justifyContent: "space-between",
    alignItems: "flex-start",
    maxWidth: "56%",
  },
  heroCopy: {
    gap: 4,
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  heroTitle: {
    fontFamily: "SpaceBold",
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  heroStamp: {
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  heroStampText: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  bodySection: {
    marginTop: 16,
  },
  moodPrompt: {
    minHeight: 60,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  moodArt: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  partnerBanner: {
    minHeight: 60,
    borderRadius: 16,
    backgroundColor: colors["yellow"],
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pairWell: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  promptCopy: {
    flex: 1,
    gap: 2,
  },
  promptTitle: {
    fontFamily: "SpaceBold",
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  promptSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
  promptIconWell: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  recentHeader: {
    marginTop: 16,
    marginBottom: 8,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  recentTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  historyButton: {
    minWidth: 104,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  historyLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  entryList: {
    gap: 12,
  },
});
