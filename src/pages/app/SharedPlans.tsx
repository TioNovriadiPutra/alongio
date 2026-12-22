import { useCallback, useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { ArrowRight, Calendar, Profile2User } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import { usePlannerTasks } from "@src/controllers/plannerController";
import { usePlannerRoutines } from "@src/controllers/routineController";
import {
  fromDateKey,
  sortPlannerTasks,
  toDateKey,
} from "@src/interfaces/plannerInterface";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";
import { dateFormatter } from "@src/utils/uiHelper";

const MAX_PREVIEW_TASKS = 3;

const SharedPlans = () => {
  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const { tasks } = usePlannerTasks({ live: true });
  const { routines } = usePlannerRoutines({ live: true });

  const { sharedTasks, sharedRoutinesCount, todayKey } = useMemo(() => {
    const today = toDateKey(new Date());
    const upcomingShared = sortPlannerTasks(
      tasks.filter(
        (task) =>
          task.visibility === "Shared" &&
          !task.isCompleted &&
          task.dateKey >= today,
      ),
    ).slice(0, MAX_PREVIEW_TASKS);

    const activeSharedRoutines = routines.filter(
      (routine) => routine.visibility === "Shared" && !routine.isPaused,
    ).length;

    return {
      sharedTasks: upcomingShared,
      sharedRoutinesCount: activeSharedRoutines,
      todayKey: today,
    };
  }, [routines, tasks]);

  const handleOpenTask = useCallback(
    (id: string) => {
      nav.navigate("PlanDetail", { id });
    },
    [nav],
  );

  const handleAddSharedPlan = useCallback(() => {
    nav.navigate("AddPlan", { defaultVisibility: "Shared" });
  }, [nav]);

  const handleOpenSharedRoutines = useCallback(() => {
    nav.navigate("MainApp", { screen: "Plans", params: { tab: "routines" } });
  }, [nav]);

  const handleOpenTinyPlanner = useCallback(() => {
    nav.navigate("MainApp", { screen: "Plans", params: { tab: "agenda" } });
  }, [nav]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader title="Shared plans" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Little plans for two</Text>

        <Text style={styles.copy}>Shared activities from Tiny Planner.</Text>

        {sharedTasks.length > 0 ? (
          sharedTasks.map((task) => {
            const dateLabel =
              task.dateKey === todayKey
                ? "Today"
                : dateFormatter(fromDateKey(task.dateKey), "EEE, MMM d");
            const meta = `${dateLabel}${task.time ? ` · ${task.time}` : ""} · Shared`;

            return (
              <PressableScale
                key={task.id}
                scaleTo={0.98}
                haptic
                style={styles.taskCard}
                onPress={() => handleOpenTask(task.id)}
                accessibilityRole="button"
                accessibilityLabel={`${task.title}, ${meta}`}
              >
                <View style={styles.tileBadge}>
                  <Calendar size={20} color={colors["ink"]} />
                </View>

                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {task.title}
                  </Text>
                  <Text style={styles.cardMeta} numberOfLines={1}>
                    {meta}
                  </Text>
                </View>

                <ArrowRight size={20} color={colors["ink"]} />
              </PressableScale>
            );
          })
        ) : (
          <PressableScale
            scaleTo={0.98}
            haptic
            style={styles.taskCard}
            onPress={handleAddSharedPlan}
            accessibilityRole="button"
            accessibilityLabel="Add a shared plan, Create a shared activity in Tiny Planner"
          >
            <View style={styles.tileBadge}>
              <Calendar size={20} color={colors["ink"]} />
            </View>

            <View style={styles.cardCopy}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                No shared plans yet
              </Text>
              <Text style={styles.cardMeta} numberOfLines={1}>
                Tap to add a shared plan
              </Text>
            </View>

            <ArrowRight size={20} color={colors["ink"]} />
          </PressableScale>
        )}

        <PressableScale
          scaleTo={0.98}
          haptic
          style={styles.routineCard}
          onPress={handleOpenSharedRoutines}
          accessibilityRole="button"
          accessibilityLabel="Shared routines, Check in together"
        >
          <View style={styles.tileBadge}>
            <View pointerEvents="none">
              <Svg width={20} height={18} viewBox="0 0 20 18">
                <Path
                  d="M10 16 V8 M10 10 C10 6.5 7 3.5 2.5 3.5 C2.5 8 5.5 10.5 10 10 Z M10 8.5 C10 5 13 2 17.5 2 C17.5 6.5 14.5 9 10 8.5 Z"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            </View>
          </View>

          <View style={styles.cardCopy}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              Shared routines
            </Text>
            <Text style={styles.cardMeta} numberOfLines={1}>
              {sharedRoutinesCount > 0
                ? `${sharedRoutinesCount} active · Check in together`
                : "Check in together"}
            </Text>
          </View>

          <ArrowRight size={20} color={colors["ink"]} />
        </PressableScale>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 20) + 8 },
        ]}
      >
        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.primaryCta}
          onPress={handleOpenTinyPlanner}
          accessibilityRole="button"
          accessibilityLabel="Open Tiny Planner"
        >
          <View style={styles.ctaBadge}>
            <Profile2User size={18} color={colors["ink"]} />
          </View>
          <Text style={styles.ctaLabel}>Open Tiny Planner</Text>
        </PressableScale>
      </View>
    </View>
  );
};

export default SharedPlans;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 16,
  },
  heading: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  copy: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  taskCard: {
    minHeight: 84,
    borderRadius: 20,
    backgroundColor: colors["yellow"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  routineCard: {
    minHeight: 84,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  tileBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  cardCopy: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  cardMeta: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  primaryCta: {
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["ink"],
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaBadge: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  ctaLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["cream"],
  },
});
