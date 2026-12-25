import { useCallback, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Calendar, Heart, Profile2User } from "iconsax-react-nativejs";
import {
  ConfirmDeleteSheet,
  PressableScale,
  ScreenHeader,
} from "@src/components/shared";
import { SparkFormSheet } from "@src/components/custom";
import { useCoupleSpace } from "@src/controllers/coupleController";
import useSparkController, {
  useSparkItems,
} from "@src/controllers/sparkController";
import {
  CreateSparkItemInput,
  getEffectiveSparkReactions,
  getMatchedSparkOption,
  SPARK_ITEM_REACTIONS,
  SparkItemReaction,
} from "@src/interfaces/sparkInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import {
  SparkDetailNavigationProp,
  SparkDetailRouteProp,
} from "@src/utils/navigation";

const SparkDetail = () => {
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);

  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const nav = useNavigation<SparkDetailNavigationProp>();
  const route = useRoute<SparkDetailRouteProp>();
  const insets = useSafeAreaInsets();

  const { partnerFirstName } = useCoupleSpace();
  const { items } = useSparkItems({ live: true });
  const {
    updateSparkItemService,
    isUpdatingSparkItem,
    deleteSparkItemService,
    updateSparkStatusService,
    isUpdatingSparkStatus,
    reactToSparkItemService,
    toggleSparkOptionLikeService,
  } = useSparkController();

  const item = useMemo(
    () =>
      items.find(
        (entry) =>
          entry.id === route.params.id &&
          entry.visibility === route.params.visibility,
      ) ??
      items.find((entry) => entry.id === route.params.id) ??
      null,
    [items, route.params.id, route.params.visibility],
  );

  const isShared = item?.visibility === "Shared";
  const isDone = item?.status === "done";
  const hasOptions = Boolean(item && item.options.length > 0);

  const matchedOption = useMemo(
    () => (item ? getMatchedSparkOption(item) : null),
    [item],
  );

  const effectiveReactions = useMemo(
    () => (item ? getEffectiveSparkReactions(item) : {}),
    [item],
  );

  const myReaction: SparkItemReaction | null =
    uid && effectiveReactions[uid] ? effectiveReactions[uid] : null;

  const partnerReaction: SparkItemReaction | null = useMemo(() => {
    const entry = Object.entries(effectiveReactions).find(
      ([reactUid]) => reactUid !== uid,
    );
    return entry ? entry[1] : null;
  }, [effectiveReactions, uid]);

  const personalPickedOption = useMemo(() => {
    if (!item || isShared) return null;
    const liked = item.options.filter((opt) => uid && opt.likedByUids.includes(uid));
    return liked.length === 1 ? liked[0] : null;
  }, [isShared, item, uid]);

  const planTargetTitle =
    matchedOption?.title ?? personalPickedOption?.title ?? item?.title ?? "";

  const heroStripLabel = useMemo(() => {
    if (!item) return "";
    if (isDone) {
      return isShared ? "Completed together" : "Completed";
    }
    if (hasOptions) {
      if (matchedOption) return `Matched: ${matchedOption.title}`;
      const anyLiked = item.options.some((opt) => opt.likedByUids.length > 0);
      return anyLiked
        ? "Picking favorites together"
        : "Tap the options you like below";
    }
    if (myReaction === "love" && partnerReaction === "love") {
      return `You & ${partnerFirstName} love this`;
    }
    if (partnerReaction === "love") return `${partnerFirstName} loves this`;
    if (partnerReaction === "talk") {
      return `${partnerFirstName} wants to talk about this`;
    }
    if (partnerReaction === "later") {
      return `${partnerFirstName} said maybe later`;
    }
    if (myReaction === "love") {
      return isShared
        ? `You love this · Waiting on ${partnerFirstName}`
        : "Loved this spark";
    }
    if (myReaction === "talk") return "Marked for a little talk";
    if (myReaction === "later") return "Saved for maybe later";
    return "Tap a warm reaction below";
  }, [
    hasOptions,
    isDone,
    isShared,
    item,
    matchedOption,
    myReaction,
    partnerFirstName,
    partnerReaction,
  ]);

  const statusLabel = isDone
    ? "Completed"
    : item?.status === "planned"
      ? "Planned"
      : "Saved · Open";

  const handleSelectReaction = useCallback(
    (reaction: SparkItemReaction) => {
      if (!item) return;
      const accepted = reactToSparkItemService({
        id: item.id,
        visibility: item.visibility,
        reaction: myReaction === reaction ? null : reaction,
      });
      if (accepted) Haptics.selectionAsync();
    },
    [item, myReaction, reactToSparkItemService],
  );

  const handleToggleOption = useCallback(
    (optionId: string) => {
      if (!item) return;
      const accepted = toggleSparkOptionLikeService({
        id: item.id,
        visibility: item.visibility,
        optionId,
      });
      if (accepted) Haptics.selectionAsync();
    },
    [item, toggleSparkOptionLikeService],
  );

  const handlePlanInPlanner = useCallback(() => {
    if (!item) return;
    nav.navigate("AddPlan", {
      defaultVisibility: item.visibility,
      defaultTitle: planTargetTitle || item.title,
      defaultNotes: item.notes || undefined,
      sourceSpark:
        item.status === "idea"
          ? { id: item.id, visibility: item.visibility }
          : undefined,
    });
  }, [item, nav, planTargetTitle]);

  const handleToggleDone = useCallback(() => {
    if (!item || isUpdatingSparkStatus) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const nextStatus =
      item.status === "done"
        ? item.linkedTaskId
          ? "planned"
          : "idea"
        : "done";
    updateSparkStatusService(
      {
        id: item.id,
        visibility: item.visibility,
        status: nextStatus,
      },
      { notify: true },
    );
  }, [isUpdatingSparkStatus, item, updateSparkStatusService]);

  const handleSaveToDiary = useCallback(() => {
    if (!item) return;
    const diaryTitle = matchedOption?.title ?? item.title;
    nav.navigate("AddDiaryEntry", {
      prefill: {
        title: diaryTitle,
        story: item.notes || `Memory from our spark: ${diaryTitle}`,
        visibility: item.visibility,
      },
      sourceSpark: { id: item.id, visibility: item.visibility },
    });
  }, [item, matchedOption?.title, nav]);

  const handleSaveEdit = useCallback(
    (values: CreateSparkItemInput) => {
      if (!item) return;
      updateSparkItemService(
        {
          id: item.id,
          previousVisibility: item.visibility,
          data: values,
        },
        () => {
          setShowEditSheet(false);
          if (values.visibility !== item.visibility) {
            nav.setParams({ visibility: values.visibility });
          }
        },
      );
    },
    [item, nav, updateSparkItemService],
  );

  const handleRequestDeleteFromEdit = useCallback(() => {
    setShowEditSheet(false);
    setShowDeleteSheet(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!item) return;
    deleteSparkItemService(
      { id: item.id, visibility: item.visibility },
      () => {
        setShowDeleteSheet(false);
        nav.goBack();
      },
    );
  }, [deleteSparkItemService, item, nav]);

  if (!item) {
    return (
      <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
        <ScreenHeader title="Spark detail" />
        <View style={styles.missingWrap}>
          <Text style={styles.missingText}>This spark is no longer here.</Text>
        </View>
      </View>
    );
  }

  const showHeroStrip = isShared || isDone;
  const planCtaLabel =
    matchedOption || personalPickedOption
      ? `Plan “${planTargetTitle}”`
      : "Plan in Tiny Planner";

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader
        title="Spark detail"
        right={
          <PressableScale
            scaleTo={0.95}
            haptic
            style={styles.editPill}
            onPress={() => setShowEditSheet(true)}
            accessibilityRole="button"
            accessibilityLabel="Edit spark"
          >
            <Text style={styles.editPillText}>Edit</Text>
          </PressableScale>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroArt} pointerEvents="none">
            <Svg width={140} height={140} viewBox="0 0 140 140">
              <Circle cx={112} cy={38} r={54} fill={colors["yellow"]} />
              <Path
                d="M36 24 Q37 32 45 33 Q37 34 36 42 Q35 34 27 33 Q35 32 36 24 Z"
                fill={colors["cream"]}
              />
              {isShared ? (
                <>
                  <Circle
                    cx={68}
                    cy={70}
                    r={21}
                    fill={colors["pink"]}
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                  />
                  <Circle cx={62} cy={66.5} r={2} fill={colors["ink"]} />
                  <Circle cx={73.5} cy={66.5} r={2} fill={colors["ink"]} />
                  <Path
                    d="M63 74.5 C65.5 78 70.5 78 73 74.5"
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                  <Rect
                    x={0}
                    y={0}
                    width={40}
                    height={38}
                    rx={10}
                    fill={colors["yellow"]}
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    transform="matrix(0.9848 -0.1736 0.1736 0.9848 80 60)"
                  />
                  <Circle cx={97} cy={74.5} r={2} fill={colors["ink"]} />
                  <Circle cx={108.5} cy={72.5} r={2} fill={colors["ink"]} />
                  <Path
                    d="M98.5 81 C101.5 84.5 106.5 84 109 79.5"
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <Circle
                    cx={94}
                    cy={68}
                    r={23}
                    fill={colors["pink"]}
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                  />
                  <Circle cx={87} cy={64} r={2} fill={colors["ink"]} />
                  <Circle cx={101} cy={64} r={2} fill={colors["ink"]} />
                  <Path
                    d="M88.5 72 C91.5 76 96.5 76 99.5 72"
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={1.9}
                    strokeLinecap="round"
                  />
                </>
              )}
            </Svg>
          </View>

          <View style={styles.badgeRow}>
            <View style={styles.categoryPill}>
              <Text style={styles.badgeText}>
                {item.category.toUpperCase()}
              </Text>
            </View>
            <View style={styles.visibilityPill}>
              <Text style={styles.badgeText}>
                {isDone ? "COMPLETED" : item.visibility.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>{item.title}</Text>

          {showHeroStrip && (
            <View style={styles.pickPill}>
              <View style={styles.pickDots}>
                <View style={styles.pinkDot} />
                {isShared && <View style={styles.yellowDot} />}
              </View>
              <Text style={styles.pickText} numberOfLines={1}>
                {heroStripLabel}
              </Text>
              <Heart
                size={16}
                color={
                  isDone ||
                  matchedOption ||
                  myReaction === "love" ||
                  partnerReaction === "love"
                    ? colors["pink"]
                    : colors["muted"]
                }
                variant={
                  isDone ||
                  matchedOption ||
                  myReaction === "love" ||
                  partnerReaction === "love"
                    ? "Bold"
                    : "Linear"
                }
              />
            </View>
          )}
        </View>

        {isDone ? (
          <>
            <View style={styles.infoRow}>
              <View
                style={[styles.infoIcon, { backgroundColor: colors["green"] }]}
              >
                <View pointerEvents="none">
                  <Svg width={17} height={13} viewBox="0 0 18 14">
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
              </View>
              <Text style={styles.infoLabel}>Status</Text>
              <Text style={styles.infoValueBold}>Completed</Text>
            </View>

            <View style={styles.notesCard}>
              <Text style={styles.notesTitle}>Notes</Text>
              <Text
                style={[
                  styles.notesBody,
                  !item.notes && styles.notesPlaceholder,
                ]}
              >
                {item.notes ||
                  "No notes yet — tap Edit to add a detail or place."}
              </Text>
            </View>

            <View style={styles.diaryHintCard}>
              <Text style={styles.diaryHintEyebrow}>
                WANT TO KEEP THIS MEMORY?
              </Text>
              <Text style={styles.diaryHintBody}>
                Save photos and a short story to Heart Diary whenever you’re
                ready.
              </Text>
            </View>
          </>
        ) : hasOptions ? (
          <>
            <Text style={styles.sectionEyebrow}>TAP THE OPTIONS YOU LIKE</Text>

            <View style={styles.optionsList}>
              {item.options.map((option) => {
                const iLiked = Boolean(uid && option.likedByUids.includes(uid));
                const partnerLiked =
                  isShared &&
                  option.likedByUids.some((likeUid) => likeUid !== uid);
                const bothLiked = isShared && iLiked && partnerLiked;

                return (
                  <PressableScale
                    key={option.id}
                    scaleTo={0.98}
                    style={[
                      styles.optionCard,
                      bothLiked
                        ? styles.optionCardMatched
                        : iLiked
                          ? styles.optionCardPicked
                          : styles.optionCardIdle,
                    ]}
                    onPress={() => handleToggleOption(option.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: iLiked }}
                    accessibilityLabel={`${option.title}${bothLiked ? ", both love" : iLiked ? ", picked" : ""}`}
                  >
                    <Text style={styles.optionTitle}>{option.title}</Text>

                    <View style={styles.optionRight}>
                      {iLiked && <View style={styles.pinkDot} />}
                      {partnerLiked && (
                        <View
                          style={[
                            styles.yellowDot,
                            bothLiked && styles.creamSquareDot,
                          ]}
                        />
                      )}
                      {bothLiked ? (
                        <View style={styles.bothLovePill}>
                          <Heart
                            size={12}
                            color={colors["pink"]}
                            variant="Bold"
                          />
                          <Text style={styles.bothLoveText}>Both love</Text>
                        </View>
                      ) : (
                        <Heart
                          size={17}
                          color={iLiked ? colors["pink"] : colors["muted"]}
                          variant={iLiked ? "Bold" : "Linear"}
                        />
                      )}
                    </View>
                  </PressableScale>
                );
              })}
            </View>

            <View style={styles.notesCard}>
              <Text style={styles.notesTitle}>Notes</Text>
              <Text
                style={[
                  styles.notesBody,
                  !item.notes && styles.notesPlaceholder,
                ]}
              >
                {item.notes ||
                  "No notes yet — tap Edit to add a detail or place."}
              </Text>
            </View>
          </>
        ) : (
          <>
            <View style={styles.reactionsRow}>
              {SPARK_ITEM_REACTIONS.map((stamp) => {
                const isSelected = myReaction === stamp.value;
                return (
                  <PressableScale
                    key={stamp.value}
                    scaleTo={0.95}
                    style={[
                      styles.reactionStamp,
                      isSelected
                        ? styles.reactionStampActive
                        : styles.reactionStampIdle,
                    ]}
                    onPress={() => handleSelectReaction(stamp.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={stamp.label}
                  >
                    {stamp.value === "love" && (
                      <Heart
                        size={14}
                        color={colors["pink"]}
                        variant="Bold"
                      />
                    )}
                    {stamp.value === "talk" && (
                      <View pointerEvents="none">
                        <Svg width={13} height={13} viewBox="0 0 18 18">
                          <Path
                            d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                            fill={colors["indigo"]}
                          />
                        </Svg>
                      </View>
                    )}
                    <Text
                      style={[
                        styles.reactionText,
                        isSelected && styles.reactionTextActive,
                      ]}
                    >
                      {stamp.label}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>

            <View style={styles.infoRow}>
              <View
                style={[styles.infoIcon, { backgroundColor: colors["green"] }]}
              >
                {isShared ? (
                  <Profile2User size={20} color={colors["ink"]} />
                ) : (
                  <View pointerEvents="none">
                    <Svg width={20} height={20} viewBox="0 0 20 20">
                      <Path
                        d="M6.2 9.5 V6.3 C6.2 4.2 7.9 2.5 10 2.5 C12.1 2.5 13.8 4.2 13.8 6.3 V9.5"
                        fill="none"
                        stroke={colors["ink"]}
                        strokeWidth={1.7}
                        strokeLinecap="round"
                      />
                      <Rect
                        x={4}
                        y={9.5}
                        width={12}
                        height={8.3}
                        rx={2.2}
                        fill="none"
                        stroke={colors["ink"]}
                        strokeWidth={1.7}
                      />
                    </Svg>
                  </View>
                )}
              </View>
              <Text style={styles.infoLabel}>Visibility</Text>
              <Text style={styles.infoValue}>
                {isShared ? `Shared with ${partnerFirstName}` : "Personal only"}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <View
                style={[styles.infoIcon, { backgroundColor: colors["yellow"] }]}
              >
                <View pointerEvents="none">
                  <Svg width={18} height={18} viewBox="0 0 18 18">
                    <Path
                      d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                      fill={colors["ink"]}
                    />
                  </Svg>
                </View>
              </View>
              <Text style={styles.infoLabel}>Status</Text>
              <Text style={styles.infoValue}>{statusLabel}</Text>
            </View>

            <View style={styles.notesCard}>
              <Text style={styles.notesTitle}>Notes</Text>
              <Text
                style={[
                  styles.notesBody,
                  !item.notes && styles.notesPlaceholder,
                ]}
              >
                {item.notes ||
                  "No notes yet — tap Edit to add a detail or place."}
              </Text>
            </View>
          </>
        )}

        <View style={styles.spacer} />

        <View style={styles.actions}>
          {isDone ? (
            <>
              <PressableScale
                scaleTo={0.97}
                haptic
                style={styles.diaryButton}
                onPress={handleSaveToDiary}
                accessibilityRole="button"
                accessibilityLabel="Save memory to Heart Diary"
              >
                <Heart size={18} color={colors["pink"]} variant="Bold" />
                <Text style={styles.diaryButtonText}>
                  {item.linkedDiaryId
                    ? "Add another Heart Diary memory"
                    : "Save memory to Heart Diary"}
                </Text>
              </PressableScale>

              <PressableScale
                scaleTo={0.97}
                haptic
                disabled={isUpdatingSparkStatus}
                style={styles.undoButton}
                onPress={handleToggleDone}
                accessibilityRole="button"
                accessibilityLabel="Mark as not done"
              >
                <Text style={styles.undoButtonText}>Mark as not done</Text>
              </PressableScale>
            </>
          ) : (
            <>
              <PressableScale
                scaleTo={0.97}
                haptic
                style={styles.plannerButton}
                onPress={handlePlanInPlanner}
                accessibilityRole="button"
                accessibilityLabel={planCtaLabel}
              >
                <Calendar size={18} color={colors["ink"]} />
                <Text style={styles.plannerButtonText} numberOfLines={1}>
                  {planCtaLabel}
                </Text>
              </PressableScale>

              <PressableScale
                scaleTo={0.97}
                haptic
                disabled={isUpdatingSparkStatus}
                style={styles.diaryButton}
                onPress={handleToggleDone}
                accessibilityRole="button"
                accessibilityLabel="Mark as done"
              >
                <View pointerEvents="none">
                  <Svg width={17} height={13} viewBox="0 0 18 14">
                    <Path
                      d="M2 7.2 L6.8 12 L16 2"
                      stroke={colors["green"]}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </Svg>
                </View>
                <Text style={styles.diaryButtonText}>Mark as done</Text>
              </PressableScale>
            </>
          )}
        </View>
      </ScrollView>

      {showEditSheet && (
        <SparkFormSheet
          title="Edit Spark idea"
          submitLabel="Save changes"
          initialValues={{
            title: item.title,
            category: item.category,
            visibility: item.visibility,
            notes: item.notes,
            options: item.options.map((opt) => ({
              id: opt.id,
              title: opt.title,
            })),
          }}
          isSaving={isUpdatingSparkItem}
          onSubmit={handleSaveEdit}
          onDelete={handleRequestDeleteFromEdit}
          onClose={() => setShowEditSheet(false)}
        />
      )}

      {showDeleteSheet && (
        <ConfirmDeleteSheet
          title="Delete spark?"
          description={`"${item.title}" will be removed from your ${isShared ? "shared" : "personal"} Spark List.`}
          confirmLabel="Delete spark"
          cancelLabel="Keep spark"
          closeOnConfirm={false}
          onConfirm={handleConfirmDelete}
          onClose={() => setShowDeleteSheet(false)}
        />
      )}
    </View>
  );
};

export default SparkDetail;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  editPill: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  editPillText: {
    fontFamily: "DMBold",
    fontSize: 13.5,
    color: colors["ink"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 12,
  },
  heroCard: {
    position: "relative",
    borderRadius: 24,
    backgroundColor: colors["green"],
    padding: 18,
    overflow: "hidden",
    gap: 14,
  },
  heroArt: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryPill: {
    height: 28,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  visibilityPill: {
    height: 28,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  heroTitle: {
    fontFamily: "SpaceBold",
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.55,
    color: colors["ink"],
    paddingRight: 96,
  },
  pickPill: {
    borderRadius: 999,
    backgroundColor: colors["cream"],
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pickDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  pinkDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors["pink"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  yellowDot: {
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: colors["yellow"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  creamSquareDot: {
    backgroundColor: colors["cream"],
  },
  pickText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["ink"],
  },
  reactionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  reactionStamp: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  reactionStampActive: {
    backgroundColor: colors["yellow"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  reactionStampIdle: {
    backgroundColor: colors["lavender"],
  },
  reactionText: {
    fontFamily: "DMMedium",
    fontSize: 13,
    color: colors["ink"],
  },
  reactionTextActive: {
    fontFamily: "DMBold",
  },
  sectionEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["muted"],
    marginTop: 2,
  },
  optionsList: {
    gap: 10,
  },
  optionCard: {
    minHeight: 58,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  optionCardMatched: {
    backgroundColor: colors["yellow"],
    borderWidth: 1.5,
    borderColor: colors["ink"],
  },
  optionCardPicked: {
    backgroundColor: colors["cream"],
    borderWidth: 1.3,
    borderColor: colors["ink"],
  },
  optionCardIdle: {
    backgroundColor: colors["cream"],
    borderWidth: 1.3,
    borderColor: colors["lavender"],
  },
  optionTitle: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 15.5,
    lineHeight: 20,
    letterSpacing: -0.3,
    color: colors["ink"],
  },
  optionRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  bothLovePill: {
    height: 26,
    paddingHorizontal: 9,
    borderRadius: 13,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  bothLoveText: {
    fontFamily: "DMBold",
    fontSize: 11.5,
    color: colors["ink"],
  },
  infoRow: {
    minHeight: 62,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 15.5,
    color: colors["ink"],
  },
  infoValue: {
    fontFamily: "DMMedium",
    fontSize: 13.5,
    color: colors["muted"],
  },
  infoValueBold: {
    fontFamily: "DMBold",
    fontSize: 13.5,
    color: colors["ink"],
  },
  notesCard: {
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    padding: 16,
    gap: 6,
  },
  notesTitle: {
    fontFamily: "SpaceBold",
    fontSize: 15.5,
    color: colors["ink"],
  },
  notesBody: {
    fontFamily: "DMRegular",
    fontSize: 14.5,
    lineHeight: 20,
    color: colors["ink"],
  },
  notesPlaceholder: {
    color: colors["muted"],
  },
  diaryHintCard: {
    borderRadius: 18,
    backgroundColor: colors["yellow"],
    padding: 16,
    gap: 4,
  },
  diaryHintEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  diaryHintBody: {
    fontFamily: "DMRegular",
    fontSize: 13.5,
    lineHeight: 19,
    color: colors["ink"],
  },
  spacer: {
    flex: 1,
    minHeight: 16,
  },
  actions: {
    gap: 10,
  },
  plannerButton: {
    height: 54,
    paddingHorizontal: 18,
    borderRadius: 27,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  plannerButtonText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
    flexShrink: 1,
  },
  diaryButton: {
    height: 54,
    paddingHorizontal: 18,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  diaryButtonText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  undoButton: {
    height: 54,
    borderRadius: 27,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  undoButtonText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  missingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  missingText: {
    fontFamily: "DMMedium",
    fontSize: 15,
    color: colors["muted"],
  },
});
