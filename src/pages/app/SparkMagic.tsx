import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useIsFocused,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { Controller, useForm } from "react-hook-form";
import * as Haptics from "expo-haptics";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Add, Calendar, Heart } from "iconsax-react-nativejs";
import {
  MascotAnimation,
  PressableScale,
  ScreenHeader,
} from "@src/components/shared";
import { useCoupleSpace } from "@src/controllers/coupleController";
import useSparkController, {
  useSparkMagicUsage,
  useTodayDailySpark,
} from "@src/controllers/sparkController";
import {
  SparkCategory,
  SparkMagicIdea,
  SparkMagicKind,
  SparkMagicResult,
} from "@src/interfaces/sparkInterface";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  SparkMagicRouteProp,
} from "@src/utils/navigation";

const MAGIC_MIXING_LOTTIE = require("@src/assets/animations/sparks-magic-mixing.json");

type MagicViewPhase = "composer" | "loading" | "results" | "error";

type SparkMagicFormValues = {
  prompt: string;
};

const QUICK_STARTERS: Record<
  SparkMagicKind,
  readonly { label: string; prompt: string; filters: string[] }[]
> = {
  ideas: [
    {
      label: "Rainy night in",
      prompt:
        "It’s raining tonight, we have 2 hours after work and want something cozy & affordable at home.",
      filters: ["At home", "Low-key"],
    },
    {
      label: "30-min reset",
      prompt: "We only have 30 minutes to unwind and reset after a full day.",
      filters: ["< 1 hr", "Low-key"],
    },
    {
      label: "Busy week win",
      prompt: "Survived a busy week and want a tiny celebration without spending much.",
      filters: ["Free / Low", "Out & about"],
    },
  ],
  question: [
    {
      label: "Slow Sunday chat",
      prompt: "A warm, unhurried Sunday conversation starter over coffee.",
      filters: ["Low-key"],
    },
    {
      label: "Playful check-in",
      prompt: "Something lighthearted that makes us laugh after work.",
      filters: ["Playful"],
    },
    {
      label: "Gratitude moment",
      prompt: "A gentle question about tiny things we appreciated this week.",
      filters: ["Low-key"],
    },
  ],
};

const PRIMARY_FILTERS = [
  { label: "At home", dotColor: colors["green"] },
  { label: "Low-key", dotColor: colors["yellow"] },
  { label: "Free / Low", dotColor: colors["pink"] },
  { label: "< 1 hr", dotColor: colors["yellow"] },
  { label: "Half day", dotColor: colors["green"] },
  { label: "Out & about", dotColor: colors["pink"] },
] as const;

const EXTRA_FILTERS = [
  { label: "Playful", dotColor: colors["yellow"] },
  { label: "Adventurous", dotColor: colors["green"] },
  { label: "Treat ourselves", dotColor: colors["pink"] },
  { label: "Weekend", dotColor: colors["yellow"] },
] as const;

const PLUS_PERKS = [
  {
    color: colors["yellow"],
    title: "40 Spark Magic ideas / month",
    sub: "Date ideas, me-time plans & custom prompts",
  },
  {
    color: colors["green"],
    title: "All 7 themed card decks",
    sub: "Pillow Talk, Deep Talk, Future & more",
  },
  {
    color: colors["pink"],
    title: "AI Micro-Reflections & Wrapped",
    sub: "Warm daily insights & monthly story cards",
  },
  {
    color: colors["lavender"],
    title: "Unlimited Spark List & archive",
    sub: "Keep every wish and past Daily Spark",
  },
] as const;

const categoryPillColor = (category: SparkCategory): string => {
  if (category === "Little Date") return colors["pink"];
  if (category === "Cozy Home") return colors["yellow"];
  if (category === "Adventure") return colors["green"];
  return colors["cream"];
};

const SparkMagic = () => {
  const [kind, setKind] = useState<SparkMagicKind>("ideas");
  const [phase, setPhase] = useState<MagicViewPhase>("composer");
  const [activeStarter, setActiveStarter] = useState<string | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([
    "At home",
    "Low-key",
  ]);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [result, setResult] = useState<SparkMagicResult | null>(null);
  const [savedIndices, setSavedIndices] = useState<number[]>([]);
  const [savedQuestion, setSavedQuestion] = useState(false);

  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<SparkMagicRouteProp>();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  const mode = route.params?.mode ?? "shared";
  const isShared = mode === "shared";

  const { partnerFirstName } = useCoupleSpace();
  const { personalizeSparks, loadTag } = useTodayDailySpark(mode);
  const { remaining } = useSparkMagicUsage();
  const {
    generateSparkMagicService,
    createSparkItemService,
    isCreatingSparkItem,
  } = useSparkController();

  const { control, handleSubmit, setValue, watch } =
    useForm<SparkMagicFormValues>({
      defaultValues: {
        prompt: "",
      },
    });

  const promptValue = watch("prompt");

  const contextHint = useMemo(() => {
    if (!personalizeSparks) return "Personalize off";
    if (loadTag === "busy_week") return "Using busy week pace";
    if (loadTag === "weekend_free") return "Using weekend pace";
    return "Using calm week pace";
  }, [loadTag, personalizeSparks]);

  const filterList = useMemo(
    () =>
      showMoreFilters
        ? [...PRIMARY_FILTERS, ...EXTRA_FILTERS]
        : [...PRIMARY_FILTERS],
    [showMoreFilters],
  );

  const handleSelectKind = useCallback((next: SparkMagicKind) => {
    Haptics.selectionAsync();
    setKind(next);
    setActiveStarter(null);
  }, []);

  const handleApplyStarter = useCallback(
    (starter: { label: string; prompt: string; filters: string[] }) => {
      Haptics.selectionAsync();
      setActiveStarter(starter.label);
      setValue("prompt", starter.prompt);
      setSelectedFilters(starter.filters);
    },
    [setValue],
  );

  const handleToggleFilter = useCallback((label: string) => {
    Haptics.selectionAsync();
    setSelectedFilters((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : prev.length < 6
          ? [...prev, label]
          : prev,
    );
  }, []);

  const handleClearPrompt = useCallback(() => {
    setValue("prompt", "");
    setActiveStarter(null);
  }, [setValue]);

  const triggerGeneration = useCallback(
    (data: SparkMagicFormValues) => {
      Keyboard.dismiss();
      if (remaining <= 0) return;
      setPhase("loading");
      setSavedIndices([]);
      setSavedQuestion(false);
      generateSparkMagicService(
        {
          kind,
          mode,
          prompt: data.prompt.trim(),
          filters: selectedFilters,
          contextHint,
        },
        {
          onSuccess: (generated) => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setResult(generated);
            setPhase("results");
          },
          onError: (err) => {
            const errObj =
              err && typeof err === "object"
                ? (err as { code?: string; message?: string })
                : null;
            if (errObj?.code === "OFF_TOPIC") {
              setPhase("composer");
              showToast(
                "info",
                errObj.message ||
                  "Spark Magic is just for dates, me-time, and conversation sparks.",
              );
              return;
            }
            if (errObj?.code === "QUOTA_EXCEEDED") {
              setPhase("composer");
              showToast(
                "info",
                errObj.message || "All free Spark Magic ideas used this month.",
              );
              return;
            }
            if (errObj?.code === "RATE_LIMITED") {
              setPhase("composer");
              showToast(
                "failed",
                errObj.message ||
                  "Too many requests. Please wait a minute before trying again.",
              );
              return;
            }
            setPhase("error");
          },
        },
      );
    },
    [
      contextHint,
      generateSparkMagicService,
      mode,
      remaining,
      kind,
      selectedFilters,
      showToast,
    ],
  );

  const handleSaveSingleIdea = useCallback(
    (idea: SparkMagicIdea, index: number) => {
      if (savedIndices.includes(index) || isCreatingSparkItem) return;
      Haptics.selectionAsync();
      createSparkItemService(
        {
          title: idea.title,
          category: idea.category,
          notes: `${idea.description} (${idea.duration})`,
          visibility: isShared ? "Shared" : "Personal",
        },
        () => {
          setSavedIndices((prev) => [...prev, index]);
        },
      );
    },
    [createSparkItemService, isCreatingSparkItem, isShared, savedIndices],
  );

  const handlePlanIdea = useCallback(
    (idea: SparkMagicIdea) => {
      nav.navigate("AddPlan", {
        defaultVisibility: isShared ? "Shared" : "Personal",
        defaultTitle: idea.title,
        defaultNotes: idea.description,
      });
    },
    [isShared, nav],
  );

  const handleAddAllThreeForPick = useCallback(() => {
    const ideas = result?.ideas ?? [];
    if (ideas.length === 0 || isCreatingSparkItem) return;
    Haptics.selectionAsync();

    if (isShared) {
      const cardTitle =
        activeStarter ||
        (promptValue.trim()
          ? promptValue.trim().slice(0, 48)
          : "Spark Magic picks");
      createSparkItemService(
        {
          title: cardTitle,
          category: ideas[0].category,
          visibility: "Shared",
          notes: "Generated with Spark Magic — tap the options you like.",
          options: ideas.map((idea) => ({ title: idea.title })),
        },
        (created) => {
          if (created) {
            nav.navigate("SparkDetail", {
              id: created.id,
              visibility: created.visibility,
            });
          }
        },
      );
      return;
    }

    ideas.forEach((idea, idx) => {
      if (savedIndices.includes(idx)) return;
      createSparkItemService(
        {
          title: idea.title,
          category: idea.category,
          notes: `${idea.description} (${idea.duration})`,
          visibility: "Personal",
        },
        () => {
          setSavedIndices((prev) => [...prev, idx]);
        },
      );
    });
  }, [
    activeStarter,
    createSparkItemService,
    isCreatingSparkItem,
    isShared,
    nav,
    promptValue,
    result?.ideas,
    savedIndices,
  ]);

  const handleSaveCustomQuestion = useCallback(() => {
    if (!result?.question || savedQuestion || isCreatingSparkItem) return;
    Haptics.selectionAsync();
    createSparkItemService(
      {
        title: result.question,
        category: "Little Talk",
        notes: result.subtitle ?? "",
        visibility: isShared ? "Shared" : "Personal",
      },
      () => {
        setSavedQuestion(true);
      },
    );
  }, [
    createSparkItemService,
    isCreatingSparkItem,
    isShared,
    result?.question,
    result?.subtitle,
    savedQuestion,
  ]);

  const handleKeepQuestionInDiary = useCallback(() => {
    if (!result?.question) return;
    nav.navigate("AddDiaryEntry", {
      prefill: {
        title: "Spark Magic reflection",
        story: `${result.question}\n\n`,
        visibility: isShared ? "Shared" : "Personal",
      },
    });
  }, [isShared, nav, result?.question]);

  const handleBrowseDecks = useCallback(() => {
    nav.navigate("CardDecks", { mode });
  }, [mode, nav]);

  // shortcut: Alongio Plus paywall opens in subscription phase
  const handleUnlockPlus = useCallback(() => {
    showToast("info", "Alongio Plus subscription is coming next.");
  }, [showToast]);

  useEffect(() => {
    if (route.params?.initialKind) {
      setKind(route.params.initialKind);
    }
  }, [route.params?.initialKind]);

  const isQuotaReached = remaining <= 0 && phase === "composer";

  const headerRight = isQuotaReached ? (
    <View style={styles.quotaZeroPill}>
      <Text style={styles.quotaPillText}>0 left</Text>
    </View>
  ) : phase === "composer" ? (
    <View style={styles.quotaPill}>
      <Text style={styles.quotaPillText}>{`${remaining} left`}</Text>
    </View>
  ) : phase === "results" ? (
    <PressableScale
      scaleTo={0.95}
      haptic
      style={styles.newPill}
      onPress={handleSubmit(triggerGeneration)}
      accessibilityRole="button"
      accessibilityLabel="Generate fresh ideas"
    >
      <Text style={styles.quotaPillText}>
        {kind === "ideas" ? "New 3" : "New 1"}
      </Text>
    </PressableScale>
  ) : undefined;

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader title="Spark Magic" right={headerRight} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {isQuotaReached ? (
          <>
            <View style={styles.quotaHero}>
              <View style={styles.quotaSun} pointerEvents="none" />
              <View style={styles.quotaHeroArt} pointerEvents="none">
                <Svg width={120} height={82} viewBox="0 0 120 82">
                  <Path
                    d="M16 8 Q17 15 24 16 Q17 17 16 24 Q15 17 8 16 Q15 15 16 8 Z"
                    fill={colors["cream"]}
                  />
                  <Circle
                    cx={48}
                    cy={46}
                    r={21}
                    fill={colors["pink"]}
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                  />
                  <Circle cx={42} cy={42.5} r={2} fill={colors["ink"]} />
                  <Circle cx={54} cy={42.5} r={2} fill={colors["ink"]} />
                  <Path
                    d="M43 50 C46 53.5 50 53.5 53 50"
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                  <Rect
                    x={0}
                    y={0}
                    width={38}
                    height={38}
                    rx={10}
                    fill={colors["yellow"]}
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    transform="matrix(0.9848 -0.1736 0.1736 0.9848 62 34)"
                  />
                  <Circle cx={77} cy={48} r={2} fill={colors["ink"]} />
                  <Circle cx={88} cy={46} r={2} fill={colors["ink"]} />
                  <Path
                    d="M78 55 C81 58.5 86 58 88.5 53.5"
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                </Svg>
              </View>

              <View style={styles.quotaHeroPill}>
                <Text style={styles.quotaHeroPillText}>
                  ALONGIO PLUS · ONE PLAN FOR TWO
                </Text>
              </View>

              <Text style={styles.quotaHeroTitle}>
                All 3 free ideas used this month.
              </Text>
              <Text style={styles.quotaHeroSub}>
                {isShared
                  ? `One Plus plan unlocks Spark Magic for both you and ${partnerFirstName}.`
                  : "Upgrade to Plus for 40 monthly Spark Magic ideas & all themed decks."}
              </Text>
            </View>

            <View style={styles.perksCard}>
              <Text style={styles.sectionEyebrow}>
                UNLOCKS FOR BOTH PARTNERS
              </Text>
              {PLUS_PERKS.map((perk) => (
                <View key={perk.title} style={styles.perkRow}>
                  <View
                    style={[styles.perkIcon, { backgroundColor: perk.color }]}
                  >
                    <View pointerEvents="none">
                      <Svg width={15} height={12} viewBox="0 0 18 14">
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
                  <View style={styles.perkCopy}>
                    <Text style={styles.perkTitle}>{perk.title}</Text>
                    <Text style={styles.perkSub}>{perk.sub}</Text>
                  </View>
                </View>
              ))}
            </View>

            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.primaryInkBtn}
              onPress={handleUnlockPlus}
              accessibilityRole="button"
              accessibilityLabel="Unlock Alongio Plus"
            >
              <View pointerEvents="none">
                <Svg width={15} height={15} viewBox="0 0 18 18">
                  <Path
                    d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                    fill={colors["yellow"]}
                  />
                </Svg>
              </View>
              <Text style={styles.primaryInkText}>Unlock Alongio Plus</Text>
            </PressableScale>

            <Text style={styles.captionCenter}>
              Daily Spark & Starter Decks stay free forever.
            </Text>
          </>
        ) : phase === "loading" ? (
          <>
            <View style={styles.loadingHero}>
              <MascotAnimation
                source={MAGIC_MIXING_LOTTIE}
                aspectRatio={350 / 240}
                borderRadius={0}
                isActive={isFocused}
                tapToReplay
              />
              <View style={styles.loadingCopy}>
                <Text style={styles.loadingTitle}>
                  {kind === "ideas"
                    ? "Mixing 3 warm ideas..."
                    : "Crafting a warm question..."}
                </Text>
                <Text style={styles.loadingSub}>
                  {selectedFilters.length > 0
                    ? `Matching ${selectedFilters.join(" · ")}`
                    : contextHint}
                </Text>
              </View>
            </View>

            {[0, 1, 2].map((idx) => (
              <View key={idx} style={styles.skeletonCard}>
                <View style={styles.skeletonTop}>
                  <View style={styles.skeletonPill} />
                  <View style={styles.skeletonSmall} />
                </View>
                <View style={styles.skeletonTitle} />
                <View style={styles.skeletonLine} />
                <View style={styles.skeletonLineShort} />
              </View>
            ))}
          </>
        ) : phase === "error" ? (
          <>
            {selectedFilters.length > 0 && (
              <View style={styles.errorFiltersRow}>
                {selectedFilters.slice(0, 3).map((filter, idx) => (
                  <View
                    key={filter}
                    style={[
                      styles.errorFilterPill,
                      {
                        backgroundColor:
                          idx === 0
                            ? colors["yellow"]
                            : idx === 1
                              ? colors["green"]
                              : colors["pink"],
                      },
                    ]}
                  >
                    <Text style={styles.errorFilterText}>{filter}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.errorHero}>
              <View style={styles.loadingSun} pointerEvents="none" />
              <View style={styles.errorGreenOrbit} pointerEvents="none" />
              <View pointerEvents="none">
                <Svg width={150} height={124} viewBox="0 0 150 124">
                  <Path
                    d="M22 36 Q23 44 31 45 Q23 46 22 54 Q21 46 13 45 Q21 44 22 36 Z"
                    fill={colors["ink"]}
                  />
                  <Rect
                    x={0}
                    y={0}
                    width={90}
                    height={104}
                    rx={18}
                    fill={colors["cream"]}
                    stroke={colors["ink"]}
                    strokeWidth={2.2}
                    transform="matrix(0.9925 0.1219 -0.1219 0.9925 40 6)"
                  />
                  <Circle
                    cx={79}
                    cy={62}
                    r={22}
                    fill={colors["pink"]}
                    stroke={colors["ink"]}
                    strokeWidth={2}
                  />
                  <Path
                    d="M79 51 V64"
                    stroke={colors["ink"]}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                  />
                  <Circle cx={79} cy={71.5} r={2.2} fill={colors["ink"]} />
                </Svg>
              </View>
              <Text style={styles.errorTitle}>
                Couldn’t spark ideas just now
              </Text>
              <Text style={styles.errorSub}>
                The connection dropped before we finished. Your monthly Spark
                Magic count wasn’t used.
              </Text>
            </View>

            <View style={styles.errorActions}>
              <PressableScale
                scaleTo={0.97}
                haptic
                style={styles.primaryInkBtn}
                onPress={handleSubmit(triggerGeneration)}
                accessibilityRole="button"
                accessibilityLabel="Try again"
              >
                <Text style={styles.primaryInkText}>Try again</Text>
              </PressableScale>

              <PressableScale
                scaleTo={0.97}
                haptic
                style={styles.outlineBtn}
                onPress={handleBrowseDecks}
                accessibilityRole="button"
                accessibilityLabel="Browse starter decks instead"
              >
                <Text style={styles.outlineBtnText}>
                  Browse starter decks instead
                </Text>
              </PressableScale>
            </View>
          </>
        ) : phase === "results" && result ? (
          <>
            <View style={styles.summaryCard}>
              <View style={styles.summaryLeft}>
                <Text style={styles.summaryQuote} numberOfLines={2}>
                  {promptValue.trim()
                    ? `“${promptValue.trim()}”`
                    : `“${contextHint}”`}
                </Text>
                {selectedFilters.length > 0 && (
                  <View style={styles.summaryChipRow}>
                    {selectedFilters.slice(0, 3).map((filter, idx) => (
                      <View
                        key={filter}
                        style={[
                          styles.summaryFilterChip,
                          {
                            backgroundColor:
                              idx % 2 === 0
                                ? colors["green"]
                                : colors["yellow"],
                          },
                        ]}
                      >
                        <Text style={styles.summaryFilterText}>{filter}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              <PressableScale
                scaleTo={0.94}
                style={styles.editTextBtn}
                onPress={() => setPhase("composer")}
                accessibilityRole="button"
                accessibilityLabel="Edit prompt"
              >
                <Text style={styles.editTextLabel}>Edit</Text>
              </PressableScale>
            </View>

            {result.kind === "ideas" && result.ideas ? (
              <>
                {result.ideas.map((idea, index) => {
                  const isSaved = savedIndices.includes(index);
                  const isFirst = index === 0;
                  return (
                    <View
                      key={`${idea.title}-${index}`}
                      style={[
                        styles.ideaCard,
                        isFirst ? styles.ideaCardPrimary : styles.ideaCardAlt,
                      ]}
                    >
                      <View style={styles.ideaTopRow}>
                        <View
                          style={[
                            styles.ideaCatPill,
                            { backgroundColor: categoryPillColor(idea.category) },
                          ]}
                        >
                          <Text style={styles.ideaCatText}>
                            {idea.category.toUpperCase()}
                          </Text>
                        </View>
                        <Text style={styles.ideaDuration}>{idea.duration}</Text>
                      </View>

                      <Text style={styles.ideaTitle}>{idea.title}</Text>
                      <Text style={styles.ideaDesc}>{idea.description}</Text>

                      <View style={styles.ideaActionsRow}>
                        <PressableScale
                          scaleTo={0.96}
                          disabled={isSaved || isCreatingSparkItem}
                          style={[
                            styles.saveIdeaPill,
                            isSaved && styles.saveIdeaPillDone,
                          ]}
                          onPress={() => handleSaveSingleIdea(idea, index)}
                          accessibilityRole="button"
                          accessibilityLabel={
                            isSaved
                              ? `${idea.title} saved`
                              : `Save ${idea.title} to Spark List`
                          }
                        >
                          {isSaved ? (
                            <View pointerEvents="none">
                              <Svg width={13} height={11} viewBox="0 0 18 14">
                                <Path
                                  d="M2 7.2 L6.8 12 L16 2"
                                  stroke={colors["green"]}
                                  strokeWidth={2.4}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  fill="none"
                                />
                              </Svg>
                            </View>
                          ) : (
                            <Add size={15} color={colors["ink"]} />
                          )}
                          <Text
                            style={[
                              styles.saveIdeaText,
                              isSaved && styles.saveIdeaTextDone,
                            ]}
                          >
                            {isSaved ? "Saved" : "Spark List"}
                          </Text>
                        </PressableScale>

                        <PressableScale
                          scaleTo={0.96}
                          haptic
                          style={[
                            styles.planIdeaPill,
                            !isFirst && styles.planIdeaPillCream,
                          ]}
                          onPress={() => handlePlanIdea(idea)}
                          accessibilityRole="button"
                          accessibilityLabel={`Plan ${idea.title} in Tiny Planner`}
                        >
                          <Calendar size={14} color={colors["ink"]} />
                          <Text style={styles.planIdeaText}>Plan it</Text>
                        </PressableScale>
                      </View>
                    </View>
                  );
                })}

                <PressableScale
                  scaleTo={0.97}
                  haptic
                  disabled={isCreatingSparkItem}
                  style={styles.primaryInkBtn}
                  onPress={handleAddAllThreeForPick}
                  accessibilityRole="button"
                  accessibilityLabel={
                    isShared
                      ? `Add all 3 so ${partnerFirstName} can pick`
                      : "Save all 3 to Spark List"
                  }
                >
                  <View pointerEvents="none">
                    <Svg width={15} height={15} viewBox="0 0 18 18">
                      <Path
                        d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                        fill={colors["yellow"]}
                      />
                    </Svg>
                  </View>
                  <Text style={styles.primaryInkText}>
                    {isShared
                      ? `Add all 3 so ${partnerFirstName} can pick`
                      : "Save all 3 to Spark List"}
                  </Text>
                </PressableScale>
              </>
            ) : (
              <View style={styles.questionResultCard}>
                <View style={styles.questionCatPill}>
                  <Text style={styles.ideaCatText}>LITTLE TALK · CUSTOM</Text>
                </View>
                <Text style={styles.customQuestionText}>
                  {result.question}
                </Text>
                {result.subtitle && (
                  <Text style={styles.ideaDesc}>{result.subtitle}</Text>
                )}
                <View style={styles.ideaActionsRow}>
                  <PressableScale
                    scaleTo={0.96}
                    disabled={savedQuestion || isCreatingSparkItem}
                    style={[
                      styles.saveIdeaPill,
                      savedQuestion && styles.saveIdeaPillDone,
                    ]}
                    onPress={handleSaveCustomQuestion}
                    accessibilityRole="button"
                    accessibilityLabel="Save question to Spark List"
                  >
                    <Text
                      style={[
                        styles.saveIdeaText,
                        savedQuestion && styles.saveIdeaTextDone,
                      ]}
                    >
                      {savedQuestion ? "Saved to List" : "+ Spark List"}
                    </Text>
                  </PressableScale>

                  <PressableScale
                    scaleTo={0.96}
                    haptic
                    style={styles.planIdeaPill}
                    onPress={handleKeepQuestionInDiary}
                    accessibilityRole="button"
                    accessibilityLabel="Keep in Heart Diary"
                  >
                    <Heart size={14} color={colors["pink"]} variant="Bold" />
                    <Text style={styles.planIdeaText}>Heart Diary</Text>
                  </PressableScale>
                </View>
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.modeTabs}>
              <PressableScale
                scaleTo={0.98}
                containerStyle={styles.modeTabWrap}
                style={[
                  styles.modeTab,
                  kind === "ideas" && styles.modeTabActive,
                ]}
                onPress={() => handleSelectKind("ideas")}
                accessibilityRole="button"
                accessibilityState={{ selected: kind === "ideas" }}
              >
                <View pointerEvents="none">
                  <Svg width={13} height={13} viewBox="0 0 18 18">
                    <Path
                      d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                      fill={colors["ink"]}
                    />
                  </Svg>
                </View>
                <Text
                  style={[
                    styles.modeTabText,
                    kind === "ideas" && styles.modeTabTextActive,
                  ]}
                >
                  Activity Ideas
                </Text>
              </PressableScale>

              <PressableScale
                scaleTo={0.98}
                containerStyle={styles.modeTabWrap}
                style={[
                  styles.modeTab,
                  kind === "question" && styles.modeTabActive,
                ]}
                onPress={() => handleSelectKind("question")}
                accessibilityRole="button"
                accessibilityState={{ selected: kind === "question" }}
              >
                <View pointerEvents="none">
                  <Svg width={15} height={14} viewBox="0 0 20 18">
                    <Rect
                      x={2}
                      y={4}
                      width={12}
                      height={12}
                      rx={3}
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={1.7}
                    />
                    <Path
                      d="M6 4 V3 C6 1.9 6.9 1 8 1 H16 C17.1 1 18 1.9 18 3 V11 C18 12.1 17.1 13 16 13 H14"
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={1.7}
                      strokeLinecap="round"
                    />
                  </Svg>
                </View>
                <Text
                  style={[
                    styles.modeTabText,
                    kind === "question" && styles.modeTabTextActive,
                  ]}
                >
                  Custom Question
                </Text>
              </PressableScale>
            </View>

            <View style={styles.promptBox}>
              <View style={styles.promptBoxTop}>
                <Text style={styles.sectionEyebrow}>
                  {kind === "ideas"
                    ? "WHAT ARE YOU IN THE MOOD FOR?"
                    : "WHAT KIND OF QUESTION?"}
                </Text>
                {promptValue.length > 0 && (
                  <PressableScale
                    scaleTo={0.94}
                    onPress={handleClearPrompt}
                    accessibilityRole="button"
                    accessibilityLabel="Clear prompt"
                  >
                    <Text style={styles.clearText}>Clear</Text>
                  </PressableScale>
                )}
              </View>

              <Controller
                control={control}
                name="prompt"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.promptInput}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder={
                      kind === "ideas"
                        ? "e.g. It’s raining tonight, we have 2 hours after work and want something cozy & affordable at home."
                        : "e.g. A warm Sunday question about our favorite rituals lately."
                    }
                    placeholderTextColor={colors["muted"]}
                    multiline
                    maxLength={240}
                    textAlignVertical="top"
                  />
                )}
              />

              <View style={styles.promptBoxBottom}>
                <View style={styles.contextPill}>
                  <View pointerEvents="none">
                    <Svg width={12} height={10} viewBox="0 0 18 14">
                      <Path
                        d="M2 7.2 L6.8 12 L16 2"
                        stroke={colors["ink"]}
                        strokeWidth={2.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </Svg>
                  </View>
                  <Text style={styles.contextPillText}>{contextHint}</Text>
                </View>
                <Text style={styles.charCount}>
                  {`${promptValue.length} / 240`}
                </Text>
              </View>
            </View>

            <View style={styles.groupBlock}>
              <Text style={styles.sectionEyebrow}>OR TAP A QUICK STARTER</Text>
              <View style={styles.chipsWrap}>
                {QUICK_STARTERS[kind].map((starter) => {
                  const isActive = activeStarter === starter.label;
                  return (
                    <PressableScale
                      key={starter.label}
                      scaleTo={0.95}
                      style={[
                        styles.starterChip,
                        isActive
                          ? styles.starterChipActive
                          : styles.starterChipIdle,
                      ]}
                      onPress={() => handleApplyStarter(starter)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                    >
                      <Text style={styles.starterChipText}>
                        {starter.label}
                      </Text>
                    </PressableScale>
                  );
                })}
              </View>
            </View>

            <View style={styles.groupBlock}>
              <View style={styles.filterHeaderRow}>
                <Text style={styles.sectionEyebrow}>
                  OPTIONAL FILTERS · MIX & MATCH
                </Text>
                <Text style={styles.allOptional}>All optional</Text>
              </View>

              <View style={styles.chipsWrap}>
                {filterList.map((chip) => {
                  const isSelected = selectedFilters.includes(chip.label);
                  return (
                    <PressableScale
                      key={chip.label}
                      scaleTo={0.95}
                      style={[
                        styles.filterChip,
                        isSelected
                          ? styles.filterChipActive
                          : styles.filterChipIdle,
                      ]}
                      onPress={() => handleToggleFilter(chip.label)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      {isSelected && (
                        <View
                          style={[
                            styles.filterDot,
                            { backgroundColor: chip.dotColor },
                          ]}
                        />
                      )}
                      <Text
                        style={[
                          styles.filterChipText,
                          isSelected && styles.filterChipTextActive,
                        ]}
                      >
                        {chip.label}
                      </Text>
                    </PressableScale>
                  );
                })}

                <PressableScale
                  scaleTo={0.95}
                  style={styles.moreChip}
                  onPress={() => setShowMoreFilters((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showMoreFilters ? "Show fewer filters" : "Show more filters"
                  }
                >
                  <Text style={styles.moreChipText}>
                    {showMoreFilters ? "Less" : "+ More"}
                  </Text>
                </PressableScale>
              </View>
            </View>

            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.primaryInkBtn}
              onPress={handleSubmit(triggerGeneration)}
              accessibilityRole="button"
              accessibilityLabel={
                kind === "ideas" ? "Spark 3 ideas" : "Spark a custom question"
              }
            >
              <View pointerEvents="none">
                <Svg width={15} height={15} viewBox="0 0 18 18">
                  <Path
                    d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                    fill={colors["yellow"]}
                  />
                </Svg>
              </View>
              <Text style={styles.primaryInkText}>
                {kind === "ideas" ? "Spark 3 ideas" : "Spark a custom question"}
              </Text>
            </PressableScale>

            <Text style={styles.captionCenter}>
              Type freely, tap chips, or both — private diary stays private.
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default SparkMagic;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  quotaPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  quotaZeroPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors["pink"],
    alignItems: "center",
    justifyContent: "center",
  },
  newPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  quotaPillText: {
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
    gap: 16,
  },
  modeTabs: {
    height: 50,
    borderRadius: 25,
    backgroundColor: colors["lavender"],
    padding: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  modeTabWrap: {
    flex: 1,
  },
  modeTab: {
    height: 42,
    borderRadius: 21,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: colors["yellow"],
  },
  modeTabText: {
    fontFamily: "DMMedium",
    fontSize: 13.5,
    color: colors["ink"],
  },
  modeTabTextActive: {
    fontFamily: "DMBold",
  },
  promptBox: {
    borderRadius: 20,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    padding: 16,
    gap: 10,
  },
  promptBoxTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["muted"],
  },
  clearText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["muted"],
  },
  promptInput: {
    minHeight: 84,
    fontFamily: "DMRegular",
    fontSize: 15.5,
    lineHeight: 22,
    color: colors["ink"],
    padding: 0,
  },
  promptBoxBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  contextPill: {
    height: 28,
    paddingHorizontal: 11,
    borderRadius: 14,
    backgroundColor: colors["green"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  contextPillText: {
    fontFamily: "DMBold",
    fontSize: 11.5,
    color: colors["ink"],
  },
  charCount: {
    fontFamily: "DMMedium",
    fontSize: 12,
    color: colors["muted"],
  },
  groupBlock: {
    gap: 10,
  },
  filterHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  allOptional: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["muted"],
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  starterChip: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  starterChipActive: {
    backgroundColor: colors["yellow"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  starterChipIdle: {
    backgroundColor: colors["lavender"],
  },
  starterChipText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  filterChip: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  filterChipActive: {
    backgroundColor: colors["ink"],
  },
  filterChipIdle: {
    backgroundColor: colors["lavender"],
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterChipText: {
    fontFamily: "DMMedium",
    fontSize: 13,
    color: colors["ink"],
  },
  filterChipTextActive: {
    fontFamily: "DMBold",
    color: colors["cream"],
  },
  moreChip: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    borderWidth: 1.3,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  moreChipText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  primaryInkBtn: {
    marginTop: 4,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
  },
  primaryInkText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  outlineBtn: {
    height: 54,
    borderRadius: 27,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  outlineBtnText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  captionCenter: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["muted"],
    textAlign: "center",
  },
  loadingHero: {
    borderRadius: 24,
    backgroundColor: colors["green"],
    overflow: "hidden",
    paddingBottom: 20,
  },
  loadingCopy: {
    paddingHorizontal: 20,
    marginTop: -8,
    alignItems: "center",
    gap: 4,
  },
  loadingSun: {
    position: "absolute",
    top: -32,
    right: -28,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors["yellow"],
  },
  loadingOrbit: {
    position: "absolute",
    bottom: -44,
    left: -34,
    width: 126,
    height: 126,
    borderRadius: 63,
    backgroundColor: colors["indigo"],
  },
  loadingTitle: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    letterSpacing: -0.45,
    color: colors["ink"],
    textAlign: "center",
  },
  loadingSub: {
    fontFamily: "DMRegular",
    fontSize: 13.5,
    color: colors["ink"],
    textAlign: "center",
  },
  skeletonCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 16,
    gap: 10,
  },
  skeletonTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  skeletonPill: {
    width: 82,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors["cream"],
  },
  skeletonSmall: {
    width: 56,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors["cream"],
  },
  skeletonTitle: {
    width: "70%",
    height: 20,
    borderRadius: 10,
    backgroundColor: colors["cream"],
  },
  skeletonLine: {
    width: "92%",
    height: 14,
    borderRadius: 7,
    backgroundColor: colors["cream"],
  },
  skeletonLineShort: {
    width: "66%",
    height: 14,
    borderRadius: 7,
    backgroundColor: colors["cream"],
  },
  summaryCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  summaryLeft: {
    flex: 1,
    gap: 8,
  },
  summaryQuote: {
    fontFamily: "DMMedium",
    fontSize: 13.5,
    lineHeight: 19,
    color: colors["ink"],
  },
  summaryChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  summaryFilterChip: {
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryFilterText: {
    fontFamily: "DMBold",
    fontSize: 11,
    color: colors["ink"],
  },
  editTextBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  editTextLabel: {
    fontFamily: "DMBold",
    fontSize: 13.5,
    color: colors["ink"],
  },
  ideaCard: {
    borderRadius: 22,
    padding: 16,
    gap: 10,
  },
  ideaCardPrimary: {
    backgroundColor: colors["cream"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  ideaCardAlt: {
    backgroundColor: colors["lavender"],
  },
  ideaTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ideaCatPill: {
    height: 26,
    paddingHorizontal: 11,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  questionCatPill: {
    alignSelf: "flex-start",
    height: 26,
    paddingHorizontal: 11,
    borderRadius: 13,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  ideaCatText: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: colors["ink"],
  },
  ideaDuration: {
    fontFamily: "DMMedium",
    fontSize: 12.5,
    color: colors["muted"],
  },
  ideaTitle: {
    fontFamily: "SpaceBold",
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.35,
    color: colors["ink"],
  },
  customQuestionText: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.45,
    color: colors["ink"],
  },
  ideaDesc: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["muted"],
  },
  ideaActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 2,
  },
  saveIdeaPill: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: colors["green"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  saveIdeaPillDone: {
    backgroundColor: colors["ink"],
  },
  saveIdeaText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  saveIdeaTextDone: {
    color: colors["cream"],
  },
  planIdeaPill: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  planIdeaPillCream: {
    backgroundColor: colors["cream"],
  },
  planIdeaText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  questionResultCard: {
    borderRadius: 22,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    padding: 18,
    gap: 12,
  },
  errorFiltersRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  errorFilterPill: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  errorFilterText: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  errorHero: {
    position: "relative",
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 22,
    paddingVertical: 28,
    alignItems: "center",
    overflow: "hidden",
    gap: 10,
  },
  errorGreenOrbit: {
    position: "absolute",
    bottom: -44,
    left: -34,
    width: 126,
    height: 126,
    borderRadius: 63,
    backgroundColor: colors["green"],
  },
  errorTitle: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    letterSpacing: -0.45,
    color: colors["ink"],
    textAlign: "center",
  },
  errorSub: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
    textAlign: "center",
  },
  errorActions: {
    marginTop: 24,
    gap: 10,
  },
  quotaHero: {
    position: "relative",
    borderRadius: 24,
    backgroundColor: colors["indigo"],
    padding: 18,
    overflow: "hidden",
    gap: 10,
  },
  quotaSun: {
    position: "absolute",
    top: -32,
    right: -28,
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: colors["yellow"],
  },
  quotaHeroArt: {
    position: "absolute",
    top: 32,
    right: 6,
  },
  quotaHeroPill: {
    alignSelf: "flex-start",
    height: 26,
    paddingHorizontal: 12,
    borderRadius: 13,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  quotaHeroPillText: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: colors["ink"],
  },
  quotaHeroTitle: {
    fontFamily: "SpaceBold",
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: colors["ink"],
    paddingRight: 108,
  },
  quotaHeroSub: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
    paddingRight: 48,
  },
  perksCard: {
    borderRadius: 22,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    padding: 16,
    gap: 14,
  },
  perkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  perkIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  perkCopy: {
    flex: 1,
    gap: 2,
  },
  perkTitle: {
    fontFamily: "SpaceBold",
    fontSize: 15,
    color: colors["ink"],
  },
  perkSub: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["muted"],
  },
});
