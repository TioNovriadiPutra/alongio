import { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import {
  Add,
  ArrowRight2,
  ArrowUp,
  Calendar,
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
  DailySparkCard,
  SparkFormSheet,
  SparksSkeleton,
  SparksStateCard,
} from "@src/components/custom";
import { useCoupleSpace } from "@src/controllers/coupleController";
import useSparkController, {
  useSparkItems,
  useTodayDailySpark,
} from "@src/controllers/sparkController";
import {
  CreateSparkItemInput,
  formatSparkItemMeta,
  getEffectiveSparkReactions,
  getMatchedSparkOption,
  SPARK_VIBES,
  SparkItem,
  SparkSpaceTab,
  SparkVibe,
  STARTER_SPARK_IDEAS,
} from "@src/interfaces/sparkInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  LittleSparksRouteProp,
} from "@src/utils/navigation";
import {
  findSparkPromptById,
  pickDailySparkPrompt,
} from "@src/utils/sparkPrompts";

const SPARK_TABS = [
  { key: "personal", label: "Personal", Icon: Lock },
  { key: "shared", label: "Shared", Icon: Profile2User },
] as const;

const PREVIEW_LIMIT = 3;

const LittleSparks = () => {
  const [activeSpace, setActiveSpace] = useState<SparkSpaceTab>(() => {
    const mode = useAuthStore.getState().profile?.mode;
    return mode === "couple" ? "shared" : "personal";
  });
  const [activeVibe, setActiveVibe] = useState<SparkVibe>("Cozy");
  const [surpriseNonce, setSurpriseNonce] = useState(0);
  const [showCreateSheet, setShowCreateSheet] = useState(false);

  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<LittleSparksRouteProp>();
  const insets = useSafeAreaInsets();
  const {
    isConnected,
    partnerFirstName,
    isLoading: isCoupleLoading,
    refetch: refetchCouple,
  } = useCoupleSpace();
  const {
    todayKey,
    dailySpark,
    streakCount,
    personalizeSparks,
    moodTag,
    loadTag,
    isLoading: isDailyLoading,
    isRefetching: isDailyRefetching,
    isError: isDailyError,
    refetch: refetchDaily,
  } = useTodayDailySpark(activeSpace, { live: true });
  const {
    personalItems,
    sharedItems,
    isLoading: isItemsLoading,
    isRefetching: isItemsRefetching,
    isError: isItemsError,
    refetch: refetchItems,
  } = useSparkItems({ live: true });
  const { createSparkItemService, isCreatingSparkItem } = useSparkController();

  const isShared = activeSpace === "shared";
  const showCoupleGate = isShared && !isConnected;

  const activeItems = useMemo(
    () => (isShared ? sharedItems : personalItems).slice(0, PREVIEW_LIMIT),
    [isShared, personalItems, sharedItems],
  );

  const resolvedPrompt = useMemo(() => {
    if (dailySpark?.promptId) {
      const savedPrompt = findSparkPromptById(dailySpark.promptId);
      if (savedPrompt) return savedPrompt;
    }
    return pickDailySparkPrompt({
      mode: activeSpace,
      vibe: activeVibe,
      dateKey: todayKey,
      moodTag,
      loadTag,
      personalize: personalizeSparks,
      surpriseNonce,
    });
  }, [
    activeSpace,
    activeVibe,
    dailySpark?.promptId,
    loadTag,
    moodTag,
    personalizeSparks,
    surpriseNonce,
    todayKey,
  ]);

  const dailyPresentation = useMemo(() => {
    const question = dailySpark?.question || resolvedPrompt.question;
    const deckBadge = resolvedPrompt.deckBadge;

    if (!isShared) {
      const answered = Boolean(dailySpark?.answerText?.trim());
      return {
        question,
        deckBadge,
        statusLabel: answered ? "Answered today · Saved privately" : null,
        ctaLabel: answered ? "View today’s spark" : "Answer today’s spark",
      };
    }

    const myAnswered = Boolean(uid && dailySpark?.answers[uid]?.text?.trim());
    const partnerAnswered = Boolean(
      dailySpark &&
        Object.entries(dailySpark.answers).some(
          ([answerUid, entry]) => answerUid !== uid && Boolean(entry.text.trim()),
        ),
    );

    if (dailySpark?.isRevealed || (myAnswered && partnerAnswered)) {
      return {
        question,
        deckBadge,
        statusLabel: "Both answered · Tap to open reveal",
        ctaLabel: "Open today’s reveal",
      };
    }

    if (partnerAnswered && !myAnswered) {
      return {
        question,
        deckBadge,
        statusLabel: `${partnerFirstName} answered · Add yours to unlock`,
        ctaLabel: `Unlock ${partnerFirstName}’s answer`,
      };
    }

    if (myAnswered && !partnerAnswered) {
      return {
        question,
        deckBadge,
        statusLabel: `Waiting for ${partnerFirstName} to unlock`,
        ctaLabel: "View waiting card",
      };
    }

    return {
      question,
      deckBadge,
      statusLabel: null,
      ctaLabel: "Answer today’s spark",
    };
  }, [dailySpark, isShared, partnerFirstName, resolvedPrompt, uid]);

  const handleOpenSparkMagic = useCallback(() => {
    nav.navigate("SparkMagic", { mode: activeSpace });
  }, [activeSpace, nav]);

  const handleOpenWrapped = useCallback(() => {
    nav.navigate("MonthlyWrapped", { mode: activeSpace });
  }, [activeSpace, nav]);

  const handleSelectVibe = useCallback((vibe: SparkVibe) => {
    setActiveVibe(vibe);
    if (vibe === "Surprise") {
      setSurpriseNonce((prev) => prev + 1);
    }
  }, []);

  const handleAddStarterIdea = useCallback(
    (idea: { title: string; category: SparkItem["category"] }) => {
      if (isCreatingSparkItem) return;
      createSparkItemService({
        title: idea.title,
        category: idea.category,
        visibility: isShared ? "Shared" : "Personal",
      });
    },
    [createSparkItemService, isCreatingSparkItem, isShared],
  );

  const handleOpenDailySpark = useCallback(() => {
    nav.navigate("DailySpark", {
      mode: activeSpace,
      promptId: resolvedPrompt.id,
      question: dailyPresentation.question,
      vibe: activeVibe,
    });
  }, [
    activeSpace,
    activeVibe,
    dailyPresentation.question,
    nav,
    resolvedPrompt.id,
  ]);

  const handleOpenCoupleInvite = useCallback(() => {
    nav.navigate("MainApp", { screen: "Us" });
  }, [nav]);

  const handleOpenSparkList = useCallback(() => {
    nav.navigate("SparkList", { tab: activeSpace });
  }, [activeSpace, nav]);

  const handleOpenCardDecks = useCallback(() => {
    nav.navigate("CardDecks", { mode: activeSpace });
  }, [activeSpace, nav]);

  const handleOpenSparkDetail = useCallback(
    (item: SparkItem) => {
      nav.navigate("SparkDetail", {
        id: item.id,
        visibility: item.visibility,
      });
    },
    [nav],
  );

  const handleCreateSparkFromSheet = useCallback(
    (values: CreateSparkItemInput) => {
      createSparkItemService(values, () => {
        setShowCreateSheet(false);
      });
    },
    [createSparkItemService],
  );

  const handleRefresh = useCallback(() => {
    if (showCoupleGate) {
      void refetchCouple();
      return;
    }
    void refetchDaily();
    void refetchItems();
    if (isShared) {
      void refetchCouple();
    }
  }, [isShared, refetchCouple, refetchDaily, refetchItems, showCoupleGate]);

  useEffect(() => {
    const requestedTab = route.params?.tab;
    if (!requestedTab) return;
    setActiveSpace(requestedTab);
    nav.setParams({ tab: undefined });
  }, [nav, route.params?.tab]);

  const showLoading = showCoupleGate
    ? isCoupleLoading
    : (isDailyLoading || isItemsLoading) && activeItems.length === 0 && !dailySpark;
  const showError =
    !showCoupleGate &&
    (isDailyError || isItemsError) &&
    activeItems.length === 0 &&
    !dailySpark;
  const isRefreshing = isDailyRefetching || isItemsRefetching;

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader
        title="Little Sparks"
        right={
          <PressableScale
            scaleTo={0.93}
            haptic
            style={styles.addButton}
            onPress={() => setShowCreateSheet(true)}
            accessibilityRole="button"
            accessibilityLabel="Add spark idea"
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
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
      >
        <SlidingTabs
          tabs={SPARK_TABS}
          activeTab={activeSpace}
          onChange={setActiveSpace}
          indicatorColor={colors["green"]}
          size="regular"
        />

        <View
          style={[
            styles.body,
            (showCoupleGate || showError) && styles.bodyStretch,
          ]}
        >
          {showLoading ? (
            <SparksSkeleton />
          ) : showCoupleGate ? (
            <SparksStateCard
              variant="unconnected"
              onPrimaryAction={handleOpenDailySpark}
              onSecondaryAction={handleOpenCoupleInvite}
            />
          ) : showError ? (
            <SparksStateCard variant="error" onPrimaryAction={handleRefresh} />
          ) : (
            <>
              <DailySparkCard
                variant={activeSpace}
                deckBadge={dailyPresentation.deckBadge}
                question={dailyPresentation.question}
                streakCount={streakCount}
                statusLabel={dailyPresentation.statusLabel}
                ctaLabel={dailyPresentation.ctaLabel}
                onPressCta={handleOpenDailySpark}
                onPressDecks={handleOpenCardDecks}
                onPressWrapped={handleOpenWrapped}
              />

              <ScrollView
                horizontal
                style={styles.vibeScroll}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.vibeRow}
              >
                {SPARK_VIBES.map((vibe) => {
                  const isActive = activeVibe === vibe;
                  return (
                    <PressableScale
                      key={vibe}
                      scaleTo={0.95}
                      haptic
                      style={[
                        styles.vibeChip,
                        isActive ? styles.vibeChipActive : styles.vibeChipIdle,
                      ]}
                      onPress={() => handleSelectVibe(vibe)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                      accessibilityLabel={`${vibe} vibe`}
                    >
                      {isActive && (
                        <View pointerEvents="none">
                          <Svg width={12} height={12} viewBox="0 0 12 12">
                            <Path
                              d="M6 0.5 Q6.5 5.2 11.5 6 Q6.5 6.8 6 11.5 Q5.5 6.8 0.5 6 Q5.5 5.2 6 0.5 Z"
                              fill={colors["yellow"]}
                            />
                          </Svg>
                        </View>
                      )}
                      <Text
                        style={[
                          styles.vibeLabel,
                          isActive && styles.vibeLabelActive,
                        ]}
                      >
                        {vibe}
                      </Text>
                    </PressableScale>
                  );
                })}
              </ScrollView>

              <PressableScale
                scaleTo={0.98}
                haptic
                style={styles.magicCard}
                onPress={handleOpenSparkMagic}
                accessibilityRole="button"
                accessibilityLabel={
                  isShared
                    ? "Spark Magic, Need a date idea for two? Pick time, energy and budget"
                    : "Spark Magic, Need a gentle me-time idea? Pick time, energy and budget"
                }
              >
                <View style={styles.magicOrbit} pointerEvents="none" />

                <View style={styles.magicBadge}>
                  <View pointerEvents="none">
                    <Svg width={20} height={20} viewBox="0 0 20 20">
                      <Path
                        d="M10 1 Q10.8 8.6 19 10 Q10.8 11.4 10 19 Q9.2 11.4 1 10 Q9.2 8.6 10 1 Z"
                        fill={colors["pink"]}
                      />
                    </Svg>
                  </View>
                </View>

                <View style={styles.magicCopy}>
                  <Text style={styles.magicEyebrow}>SPARK MAGIC</Text>
                  <Text style={styles.magicTitle} numberOfLines={1}>
                    {isShared
                      ? "Need a date idea for two?"
                      : "Need a gentle me-time idea?"}
                  </Text>
                  <Text style={styles.magicSubtitle} numberOfLines={1}>
                    Pick time, energy & budget
                  </Text>
                </View>

                <View style={styles.magicArrow}>
                  <ArrowUp
                    size={16}
                    color={colors["cream"]}
                    style={{ transform: [{ rotate: "45deg" }] }}
                  />
                </View>
              </PressableScale>

              <View style={styles.listHeader}>
                <Text style={styles.listTitle}>
                  {isShared ? "Our Spark List" : "Your Spark List"}
                </Text>

                <PressableScale
                  scaleTo={0.95}
                  haptic
                  style={styles.seeAllButton}
                  onPress={handleOpenSparkList}
                  accessibilityRole="button"
                  accessibilityLabel="See all spark ideas"
                >
                  <Text style={styles.seeAllText}>See all</Text>
                  <ArrowRight2 size={14} color={colors["ink"]} />
                </PressableScale>
              </View>

              {activeItems.length === 0 ? (
                <View style={styles.emptyPreviewCard}>
                  <Text style={styles.emptyPreviewTitle}>
                    {isShared
                      ? "Start your shared wish jar"
                      : "Tap a starter idea to save it"}
                  </Text>

                  <View style={styles.starterChipsWrap}>
                    {STARTER_SPARK_IDEAS[activeSpace].map((idea) => (
                      <PressableScale
                        key={idea.title}
                        scaleTo={0.96}
                        haptic
                        disabled={isCreatingSparkItem}
                        style={styles.starterChip}
                        onPress={() => handleAddStarterIdea(idea)}
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${idea.title} to Spark List`}
                      >
                        <Add size={15} color={colors["ink"]} />
                        <Text style={styles.starterChipText}>{idea.title}</Text>
                      </PressableScale>
                    ))}
                  </View>
                </View>
              ) : (
                <View style={styles.itemList}>
                  {activeItems.map((item) => {
                    const matchedOption = getMatchedSparkOption(item);
                    const reactions = getEffectiveSparkReactions(item);
                    const partnerReacted =
                      isShared &&
                      Object.keys(reactions).some((reactUid) => reactUid !== uid);
                    const previewBadge =
                      matchedOption
                        ? "Matched"
                        : partnerReacted
                          ? "Loved"
                          : null;
                    const badgeColor =
                      item.status === "planned"
                        ? isShared
                          ? colors["indigo"]
                          : colors["yellow"]
                        : isShared
                          ? colors["pink"]
                          : colors["green"];

                    return (
                      <PressableScale
                        key={item.id}
                        scaleTo={0.98}
                        haptic
                        style={styles.itemRow}
                        onPress={() => handleOpenSparkDetail(item)}
                        accessibilityRole="button"
                        accessibilityLabel={`${item.title}, ${formatSparkItemMeta(item)}`}
                      >
                        <View
                          style={[
                            styles.itemBadge,
                            { backgroundColor: badgeColor },
                          ]}
                        >
                          {item.status === "planned" ? (
                            <Calendar size={20} color={colors["ink"]} />
                          ) : isShared ? (
                            <Heart size={20} color={colors["ink"]} />
                          ) : (
                            <View pointerEvents="none">
                              <Svg width={18} height={18} viewBox="0 0 18 18">
                                <Path
                                  d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                                  fill={colors["ink"]}
                                />
                              </Svg>
                            </View>
                          )}
                        </View>

                        <View style={styles.itemCopy}>
                          <Text style={styles.itemTitle} numberOfLines={1}>
                            {item.title}
                          </Text>
                          <Text style={styles.itemMeta} numberOfLines={1}>
                            {formatSparkItemMeta(item)}
                          </Text>
                        </View>

                        {previewBadge && (
                          <View style={styles.pickedPill}>
                            <Text style={styles.pickedText}>{previewBadge}</Text>
                          </View>
                        )}

                        <ArrowRight2 size={16} color={colors["ink"]} />
                      </PressableScale>
                    );
                  })}
                </View>
              )}
            </>
          )}
        </View>
      </PullToRefreshScrollView>

      {showCreateSheet && (
        <SparkFormSheet
          initialValues={{
            visibility: isShared && isConnected ? "Shared" : "Personal",
          }}
          isSaving={isCreatingSparkItem}
          onSubmit={handleCreateSparkFromSheet}
          onClose={() => setShowCreateSheet(false)}
        />
      )}
    </View>
  );
};

export default LittleSparks;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["green"],
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    flexGrow: 1,
  },
  body: {
    marginTop: 16,
  },
  bodyStretch: {
    flex: 1,
  },
  vibeScroll: {
    flexGrow: 0,
    flexShrink: 0,
    marginTop: 14,
  },
  vibeRow: {
    gap: 8,
    paddingVertical: 2,
  },
  vibeChip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  vibeChipActive: {
    backgroundColor: colors["ink"],
  },
  vibeChipIdle: {
    backgroundColor: colors["lavender"],
  },
  vibeLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  vibeLabelActive: {
    color: colors["cream"],
  },
  magicCard: {
    position: "relative",
    marginTop: 14,
    minHeight: 82,
    borderRadius: 22,
    backgroundColor: colors["yellow"],
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    overflow: "hidden",
  },
  magicOrbit: {
    position: "absolute",
    top: -22,
    right: -18,
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors["cream"],
    opacity: 0.25,
  },
  magicBadge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  magicCopy: {
    flex: 1,
    gap: 2,
  },
  magicEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  magicTitle: {
    fontFamily: "SpaceBold",
    fontSize: 16.5,
    lineHeight: 21,
    letterSpacing: -0.35,
    color: colors["ink"],
  },
  magicSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["ink"],
  },
  magicArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  listHeader: {
    marginTop: 18,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  listTitle: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.45,
    color: colors["ink"],
  },
  seeAllButton: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  seeAllText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  itemList: {
    gap: 10,
  },
  itemRow: {
    minHeight: 70,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  itemBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  itemCopy: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontFamily: "SpaceBold",
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: -0.3,
    color: colors["ink"],
  },
  itemMeta: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["muted"],
  },
  pickedPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors["yellow"],
  },
  pickedText: {
    fontFamily: "DMBold",
    fontSize: 11.5,
    color: colors["ink"],
  },
  emptyPreviewCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 16,
    gap: 12,
  },
  emptyPreviewTitle: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  starterChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  starterChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 19,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  starterChipText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
});
