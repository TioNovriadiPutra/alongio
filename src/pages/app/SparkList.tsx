import { useCallback, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useIsFocused,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import { Add, ArrowRight2, Calendar, Heart } from "iconsax-react-nativejs";
import {
  MascotAnimation,
  PressableScale,
  PullToRefreshScrollView,
  ScreenHeader,
} from "@src/components/shared";
import { SparkFormSheet } from "@src/components/custom";
import useSparkController, {
  useSparkItems,
} from "@src/controllers/sparkController";
import {
  CreateSparkItemInput,
  formatSparkItemMeta,
  getEffectiveSparkReactions,
  getMatchedSparkOption,
  SPARK_LIST_FILTERS,
  SparkItem,
  SparkListFilter,
  STARTER_SPARK_IDEAS,
} from "@src/interfaces/sparkInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  SparkListRouteProp,
} from "@src/utils/navigation";

const WISH_JAR_EMPTY_LOTTIE = require("@src/assets/animations/sparks-wish-jar-empty.json");

const STARTER_DOT_COLORS = [
  colors["pink"],
  colors["green"],
  colors["yellow"],
] as const;

const SparkList = () => {
  const [activeFilter, setActiveFilter] = useState<SparkListFilter>("All");
  const [showCreateSheet, setShowCreateSheet] = useState(false);

  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<SparkListRouteProp>();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  const tab = route.params?.tab ?? "personal";
  const isShared = tab === "shared";

  const {
    personalItems,
    sharedItems,
    isRefetching,
    refetch,
  } = useSparkItems({ live: true });
  const {
    createSparkItemService,
    isCreatingSparkItem,
    reactToSparkItemService,
  } = useSparkController();

  const scopedItems = isShared ? sharedItems : personalItems;

  const filteredItems = useMemo(() => {
    if (activeFilter === "All") return scopedItems;
    if (activeFilter === "Done") {
      return scopedItems.filter((item) => item.status === "done");
    }
    return scopedItems.filter(
      (item) => item.category === activeFilter && item.status !== "done",
    );
  }, [activeFilter, scopedItems]);

  const counts = useMemo(() => {
    const activeCount = scopedItems.filter((item) => item.status !== "done").length;
    const plannedCount = scopedItems.filter((item) => item.status === "planned").length;
    return { activeCount, plannedCount };
  }, [scopedItems]);

  const handleOpenCreate = useCallback(() => {
    setShowCreateSheet(true);
  }, []);

  const handleCloseCreate = useCallback(() => {
    setShowCreateSheet(false);
  }, []);

  const handleCreateItem = useCallback(
    (values: CreateSparkItemInput) => {
      createSparkItemService(values, () => {
        setShowCreateSheet(false);
      });
    },
    [createSparkItemService],
  );

  const handleAddStarter = useCallback(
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

  const handleOpenDetail = useCallback(
    (item: SparkItem) => {
      nav.navigate("SparkDetail", {
        id: item.id,
        visibility: item.visibility,
      });
    },
    [nav],
  );

  const handleQuickLove = useCallback(
    (item: SparkItem) => {
      if (!isShared) return;
      const reactions = getEffectiveSparkReactions(item);
      const myReaction = uid ? reactions[uid] : undefined;
      const accepted = reactToSparkItemService({
        id: item.id,
        visibility: item.visibility,
        reaction: myReaction === "love" ? null : "love",
      });
      if (accepted) Haptics.selectionAsync();
    },
    [isShared, reactToSparkItemService, uid],
  );

  const handleOpenSparkMagic = useCallback(() => {
    nav.navigate("SparkMagic", { mode: tab });
  }, [nav, tab]);

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const isEmptyList = scopedItems.length === 0;

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader
        title="Spark List"
        right={
          <PressableScale
            scaleTo={0.93}
            haptic
            style={styles.addButton}
            onPress={handleOpenCreate}
            accessibilityRole="button"
            accessibilityLabel="New Spark idea"
          >
            <Add size={24} color={colors["ink"]} />
          </PressableScale>
        }
      />

      <View style={styles.filterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {SPARK_LIST_FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <PressableScale
                key={filter}
                scaleTo={0.95}
                haptic
                style={[
                  styles.filterChip,
                  isActive ? styles.filterChipActive : styles.filterChipIdle,
                ]}
                onPress={() => setActiveFilter(filter)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={`${filter} filter`}
              >
                <Text
                  style={[
                    styles.filterLabel,
                    isActive && styles.filterLabelActive,
                  ]}
                >
                  {filter}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>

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
        {isEmptyList ? (
          <>
            <View style={styles.emptyHero}>
              <MascotAnimation
                source={WISH_JAR_EMPTY_LOTTIE}
                aspectRatio={350 / 210}
                borderRadius={0}
                isActive={isFocused}
                tapToReplay
              />

              <View style={styles.emptyCopy}>
                <Text style={styles.emptyTitle}>
                  A quiet jar, ready for wishes.
                </Text>
                <Text style={styles.emptySubtitle}>
                  Tap a starter idea below or ask Spark Magic.
                </Text>
              </View>
            </View>

            <Text style={styles.starterEyebrow}>TRY A 1-TAP STARTER IDEA</Text>

            <View style={styles.starterList}>
              {STARTER_SPARK_IDEAS[tab].map((idea, index) => (
                <PressableScale
                  key={idea.title}
                  scaleTo={0.98}
                  haptic
                  disabled={isCreatingSparkItem}
                  style={styles.starterRow}
                  onPress={() => handleAddStarter(idea)}
                  accessibilityRole="button"
                  accessibilityLabel={`Add ${idea.title}`}
                >
                  <View
                    style={[
                      styles.starterDot,
                      {
                        backgroundColor:
                          STARTER_DOT_COLORS[index % STARTER_DOT_COLORS.length],
                      },
                    ]}
                  />

                  <View style={styles.starterCopy}>
                    <Text style={styles.starterTitle}>{idea.title}</Text>
                    <Text style={styles.starterMeta}>
                      {`${idea.category} · ${isShared ? "Shared" : "Personal"}`}
                    </Text>
                  </View>

                  <View style={styles.starterAddBadge}>
                    <Add size={18} color={colors["ink"]} />
                  </View>
                </PressableScale>
              ))}
            </View>

            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.magicCtaButton}
              onPress={handleOpenSparkMagic}
              accessibilityRole="button"
              accessibilityLabel="Ask Spark Magic for 3 ideas"
            >
              <View pointerEvents="none">
                <Svg width={15} height={15} viewBox="0 0 18 18">
                  <Path
                    d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                    fill={colors["ink"]}
                  />
                </Svg>
              </View>
              <Text style={styles.magicCtaText}>
                Ask Spark Magic for 3 ideas
              </Text>
            </PressableScale>
          </>
        ) : (
          <>
            <View style={styles.summaryBanner}>
              <View style={styles.summaryOrbit} pointerEvents="none" />

              <View style={styles.summaryCopy}>
                <Text style={styles.summaryEyebrow}>
                  {isShared ? "OUR SHARED WISH JAR" : "YOUR PERSONAL WISH JAR"}
                </Text>
                <Text style={styles.summaryCount}>
                  {`${counts.activeCount} ${counts.activeCount === 1 ? "idea" : "ideas"} · ${counts.plannedCount} planned`}
                </Text>
              </View>

              <PressableScale
                scaleTo={0.95}
                haptic
                style={styles.summaryMagicPill}
                onPress={handleOpenSparkMagic}
                accessibilityRole="button"
                accessibilityLabel="Open Spark Magic"
              >
                <View pointerEvents="none">
                  <Svg width={13} height={13} viewBox="0 0 18 18">
                    <Path
                      d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                      fill={colors["ink"]}
                    />
                  </Svg>
                </View>
                <Text style={styles.summaryMagicText}>Spark Magic</Text>
              </PressableScale>
            </View>

            {filteredItems.length === 0 ? (
              <View style={styles.noMatchCard}>
                <Text style={styles.noMatchText}>
                  {`No sparks in ${activeFilter} yet.`}
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {filteredItems.map((item) => {
                  const isDone = item.status === "done";
                  const isPlanned = item.status === "planned";
                  const hasOptions = item.options.length > 0;
                  const matchedOption = getMatchedSparkOption(item);
                  const anyOptionLiked = item.options.some(
                    (opt) => opt.likedByUids.length > 0,
                  );

                  const reactions = getEffectiveSparkReactions(item);
                  const reactionValues = Object.values(reactions);
                  const loveCount = reactionValues.filter((r) => r === "love").length;
                  const hasTalk = reactionValues.includes("talk");
                  const hasLater = reactionValues.includes("later");
                  const iLoved = Boolean(uid && reactions[uid] === "love");

                  const iconBg = isDone
                    ? colors["green"]
                    : isPlanned
                      ? colors["indigo"]
                      : (matchedOption || (hasOptions && anyOptionLiked)) && isShared
                        ? colors["pink"]
                        : colors["yellow"];

                  return (
                    <PressableScale
                      key={item.id}
                      scaleTo={0.98}
                      haptic
                      style={[
                        styles.itemCard,
                        isDone ? styles.itemCardDone : styles.itemCardActive,
                      ]}
                      onPress={() => handleOpenDetail(item)}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.title}, ${formatSparkItemMeta(item)}`}
                    >
                      <View
                        style={[styles.itemIcon, { backgroundColor: iconBg }]}
                      >
                        {isDone ? (
                          <View pointerEvents="none">
                            <Svg width={18} height={14} viewBox="0 0 18 14">
                              <Path
                                d="M2 7.2 L6.8 12 L16 2"
                                stroke={colors["ink"]}
                                strokeWidth={2.2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                fill="none"
                              />
                            </Svg>
                          </View>
                        ) : isPlanned ? (
                          <Calendar size={20} color={colors["ink"]} />
                        ) : (matchedOption || (hasOptions && anyOptionLiked)) &&
                          isShared ? (
                          <Heart
                            size={20}
                            color={colors["ink"]}
                            variant="Bold"
                          />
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
                        <Text
                          style={[
                            styles.itemTitle,
                            isDone && styles.itemTitleDone,
                          ]}
                          numberOfLines={2}
                        >
                          {item.title}
                        </Text>
                        <Text style={styles.itemMeta} numberOfLines={1}>
                          {formatSparkItemMeta(item)}
                        </Text>
                      </View>

                      {isDone ? (
                        <View style={styles.donePill}>
                          <Text style={styles.donePillText}>
                            {item.linkedDiaryId ? "In Diary" : "Done"}
                          </Text>
                        </View>
                      ) : isPlanned ? (
                        <View style={styles.plannedPill}>
                          <Text style={styles.plannedPillText}>Planned</Text>
                        </View>
                      ) : hasOptions ? (
                        <View
                          style={[
                            styles.votePill,
                            matchedOption
                              ? styles.votePillBoth
                              : styles.votePillSingle,
                          ]}
                        >
                          {matchedOption ? (
                            <>
                              <Heart
                                size={13}
                                color={colors["pink"]}
                                variant="Bold"
                              />
                              <Text style={styles.votePillText}>Matched</Text>
                            </>
                          ) : (
                            <Text style={styles.votePillText}>
                              {anyOptionLiked ? "Picking" : `${item.options.length} opts`}
                            </Text>
                          )}
                        </View>
                      ) : isShared ? (
                        <PressableScale
                          scaleTo={0.9}
                          style={[
                            styles.votePill,
                            loveCount >= 2
                              ? styles.votePillBoth
                              : styles.votePillSingle,
                          ]}
                          onPress={() => handleQuickLove(item)}
                          accessibilityRole="button"
                          accessibilityLabel={
                            iLoved
                              ? `Remove love on ${item.title}`
                              : `Love ${item.title}`
                          }
                        >
                          {loveCount > 0 ? (
                            <>
                              <Heart
                                size={13}
                                color={colors["pink"]}
                                variant="Bold"
                              />
                              <Text style={styles.votePillText}>
                                {loveCount >= 2 ? "Both love" : "Loved"}
                              </Text>
                            </>
                          ) : hasTalk ? (
                            <>
                              <View pointerEvents="none">
                                <Svg width={12} height={12} viewBox="0 0 18 18">
                                  <Path
                                    d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                                    fill={colors["indigo"]}
                                  />
                                </Svg>
                              </View>
                              <Text style={styles.votePillText}>Let’s talk</Text>
                            </>
                          ) : hasLater ? (
                            <Text style={styles.votePillText}>Later</Text>
                          ) : (
                            <Heart
                              size={13}
                              color={colors["muted"]}
                              variant="Linear"
                            />
                          )}
                        </PressableScale>
                      ) : null}

                      <ArrowRight2 size={16} color={colors["ink"]} />
                    </PressableScale>
                  );
                })}
              </View>
            )}

            {isShared && (
              <View style={styles.voteHintCard}>
                <View pointerEvents="none">
                  <Svg width={14} height={14} viewBox="0 0 18 18">
                    <Path
                      d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                      fill={colors["ink"]}
                    />
                  </Svg>
                </View>
                <Text style={styles.voteHintText}>
                  React warmly on any spark, or pick favorites inside.
                </Text>
              </View>
            )}
          </>
        )}
      </PullToRefreshScrollView>

      {showCreateSheet && (
        <SparkFormSheet
          initialValues={{
            visibility: isShared ? "Shared" : "Personal",
          }}
          isSaving={isCreatingSparkItem}
          onSubmit={handleCreateItem}
          onClose={handleCloseCreate}
        />
      )}
    </View>
  );
};

export default SparkList;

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
  filterWrap: {
    marginTop: 4,
    marginBottom: 8,
  },
  filterRow: {
    paddingHorizontal: 20,
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    height: 36,
    paddingHorizontal: 15,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  filterChipActive: {
    backgroundColor: colors["ink"],
  },
  filterChipIdle: {
    backgroundColor: colors["lavender"],
  },
  filterLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  filterLabelActive: {
    color: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 14,
  },
  emptyHero: {
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
    paddingBottom: 22,
  },
  emptyCopy: {
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontFamily: "SpaceBold",
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: -0.45,
    color: colors["ink"],
    textAlign: "center",
  },
  emptySubtitle: {
    fontFamily: "DMRegular",
    fontSize: 13.5,
    color: colors["ink"],
    textAlign: "center",
  },
  starterEyebrow: {
    marginTop: 4,
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["muted"],
  },
  starterList: {
    gap: 10,
  },
  starterRow: {
    minHeight: 68,
    borderRadius: 18,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  starterDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  starterCopy: {
    flex: 1,
    gap: 2,
  },
  starterTitle: {
    fontFamily: "SpaceBold",
    fontSize: 16,
    color: colors["ink"],
    letterSpacing: -0.3,
  },
  starterMeta: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["muted"],
  },
  starterAddBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors["green"],
    alignItems: "center",
    justifyContent: "center",
  },
  magicCtaButton: {
    marginTop: 4,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  magicCtaText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  summaryBanner: {
    position: "relative",
    minHeight: 80,
    borderRadius: 20,
    backgroundColor: colors["green"],
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    overflow: "hidden",
  },
  summaryOrbit: {
    position: "absolute",
    top: -22,
    right: -12,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors["indigo"],
    opacity: 0.75,
  },
  summaryCopy: {
    flex: 1,
    gap: 3,
  },
  summaryEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  summaryCount: {
    fontFamily: "SpaceBold",
    fontSize: 19,
    lineHeight: 24,
    letterSpacing: -0.45,
    color: colors["ink"],
  },
  summaryMagicPill: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  summaryMagicText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  list: {
    gap: 10,
  },
  itemCard: {
    minHeight: 74,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  itemCardActive: {
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
  },
  itemCardDone: {
    backgroundColor: colors["lavender"],
  },
  itemIcon: {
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
    lineHeight: 20,
    letterSpacing: -0.3,
    color: colors["ink"],
  },
  itemTitleDone: {
    color: colors["muted"],
  },
  itemMeta: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["muted"],
  },
  votePill: {
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  votePillBoth: {
    backgroundColor: colors["yellow"],
  },
  votePillSingle: {
    backgroundColor: colors["lavender"],
  },
  votePillText: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  plannedPill: {
    height: 28,
    paddingHorizontal: 11,
    borderRadius: 14,
    backgroundColor: colors["green"],
    alignItems: "center",
    justifyContent: "center",
  },
  plannedPillText: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  donePill: {
    height: 28,
    paddingHorizontal: 11,
    borderRadius: 14,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  donePillText: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  noMatchCard: {
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    padding: 20,
    alignItems: "center",
  },
  noMatchText: {
    fontFamily: "DMMedium",
    fontSize: 14,
    color: colors["muted"],
  },
  voteHintCard: {
    marginTop: 2,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  voteHintText: {
    flex: 1,
    fontFamily: "DMMedium",
    fontSize: 13,
    color: colors["ink"],
  },
});
