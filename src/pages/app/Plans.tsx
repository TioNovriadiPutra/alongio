import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import {
  Add,
  ArrowSwapHorizontal,
  Calendar,
  Category,
  TextalignLeft,
} from "iconsax-react-nativejs";
import { PressableScale, SlidingTabs } from "@src/components/shared";
import {
  PlannerAgenda,
  PlannerCalendar,
  PlannerOverview,
  PlannerRoutines,
} from "@src/components/custom";
import usePlannerController, {
  usePlannerTasks,
} from "@src/controllers/plannerController";
import { usePlannerRoutines } from "@src/controllers/routineController";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import { useAuthStore } from "@src/stores/authStore";
import { dateFormatter } from "@src/utils/uiHelper";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  AppNavigationProp,
  PlannerTabKey,
  PlansRouteProp,
} from "@src/utils/navigation";

const PLANNER_TABS = [
  { key: "overview", label: "Overview", Icon: Category },
  { key: "agenda", label: "Agenda", Icon: TextalignLeft },
  { key: "calendar", label: "Calendar", Icon: Calendar },
  { key: "routines", label: "Routines", Icon: ArrowSwapHorizontal },
] as const;

const Plans = () => {
  const [activeTab, setActiveTab] = useState<PlannerTabKey>("overview");

  const mode = useAuthStore((state) => state.profile?.mode ?? "personal");

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<PlansRouteProp>();
  const insets = useSafeAreaInsets();
  const {
    tasks,
    isLoading,
    isRefetching: isTasksRefetching,
    isError: isTasksError,
    refetch: refetchTasks,
  } = usePlannerTasks({ live: true });
  const {
    routines,
    isLoading: isRoutinesLoading,
    isRefetching: isRoutinesRefetching,
    isError: isRoutinesError,
    refetch: refetchRoutines,
  } = usePlannerRoutines({ live: true });
  const { toggleTaskService } = usePlannerController();
  const isPersonalMode = mode === "personal";
  const visibleTasks = useMemo(
    () =>
      isPersonalMode
        ? tasks.filter((task) => task.visibility === "Personal")
        : tasks,
    [isPersonalMode, tasks],
  );
  const visibleRoutines = useMemo(
    () =>
      isPersonalMode
        ? routines.filter((routine) => routine.visibility === "Personal")
        : routines,
    [isPersonalMode, routines],
  );

  const { width: pageWidth } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const pagerX = useSharedValue(0);

  const pagerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pagerX.value }],
  }));

  const isOverview = activeTab === "overview";
  const isRoutines = activeTab === "routines";
  const headerTitle =
    activeTab === "agenda"
      ? "Daily agenda"
      : activeTab === "calendar"
        ? "Calendar"
        : isRoutines
          ? "Routines"
          : "Tiny Planner";

  const handleTabChange = useCallback(
    (nextTab: PlannerTabKey) => {
      const nextIndex = PLANNER_TABS.findIndex((tab) => tab.key === nextTab);
      const targetX = -nextIndex * pageWidth;
      pagerX.value = reducedMotion
        ? targetX
        : withSpring(targetX, motion.spring.mascot);
      setActiveTab(nextTab);
    },
    [pageWidth, pagerX, reducedMotion],
  );

  const handleSeeAgenda = useCallback(() => {
    handleTabChange("agenda");
  }, [handleTabChange]);

  const handleAddPlan = useCallback(() => {
    nav.navigate("AddPlan");
  }, [nav]);

  const handleAddRoutine = useCallback(() => {
    nav.navigate("AddRoutine");
  }, [nav]);

  const handleOpenGrowth = useCallback(() => {
    nav.navigate("TogetherGrowth");
  }, [nav]);

  const handleSelectRoutine = useCallback(
    (id: string) => {
      nav.navigate("RoutineDetail", { id });
    },
    [nav]
  );

  const handleSelectTask = useCallback(
    (id: string) => {
      nav.navigate("PlanDetail", { id });
    },
    [nav]
  );

  const handleToggleTask = useCallback(
    (id: string, isCompleted: boolean) => {
      toggleTaskService({ id, isCompleted });
    },
    [toggleTaskService]
  );

  const handleRefreshTasks = useCallback(() => {
    void refetchTasks();
  }, [refetchTasks]);

  const handleRefreshPlans = useCallback(() => {
    void refetchTasks();
    if (isRoutinesError) void refetchRoutines();
  }, [isRoutinesError, refetchRoutines, refetchTasks]);

  const handleRefreshRoutines = useCallback(() => {
    void refetchRoutines();
  }, [refetchRoutines]);

  useEffect(() => {
    const requestedTab = route.params?.tab;
    if (!requestedTab) return;
    const nextIndex = PLANNER_TABS.findIndex((tab) => tab.key === requestedTab);
    pagerX.value = -nextIndex * pageWidth;
    setActiveTab(requestedTab);
    nav.setParams({ tab: undefined });
  }, [nav, pageWidth, pagerX, route.params?.tab]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 49) }]}>
      <View style={styles.topArea}>
        <View style={styles.header}>
          <View style={styles.headline}>
            <Text style={styles.date}>
              {isOverview
                ? dateFormatter(new Date()).toUpperCase()
                : "TINY PLANNER"}
            </Text>
            <Text style={[styles.title, isRoutines && styles.titleRoutines]}>
              {headerTitle}
            </Text>
          </View>

          {!isRoutines && (
            <PressableScale
              scaleTo={0.93}
              haptic
              style={[styles.addButton, !isOverview && styles.addButtonDark]}
              onPress={handleAddPlan}
              accessibilityRole="button"
              accessibilityLabel="Add task"
            >
              <Add
                size={24}
                color={isOverview ? colors["ink"] : colors["cream"]}
              />
            </PressableScale>
          )}
        </View>

        <SlidingTabs
          tabs={PLANNER_TABS}
          activeTab={activeTab}
          onChange={handleTabChange}
        />
      </View>

      <View style={styles.pagerViewport}>
        <Animated.View
          style={[
            styles.pagerTrack,
            { width: pageWidth * PLANNER_TABS.length },
            pagerStyle,
          ]}
        >
          <ScrollView
            style={[styles.tabPage, { width: pageWidth }]}
            contentContainerStyle={styles.tabContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isTasksRefetching}
                onRefresh={handleRefreshTasks}
                tintColor={colors["ink"]}
                colors={[colors["ink"]]}
              />
            }
          >
            <PlannerOverview
              tasks={visibleTasks}
              isLoading={isLoading}
              isError={isTasksError}
              isRetrying={isTasksRefetching}
              isActive={isOverview}
              onRetry={handleRefreshTasks}
              onSeeAgenda={handleSeeAgenda}
              onAddTask={handleAddPlan}
              onSelectTask={handleSelectTask}
              onToggleTask={handleToggleTask}
            />
          </ScrollView>

          <ScrollView
            style={[styles.tabPage, { width: pageWidth }]}
            contentContainerStyle={styles.tabContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isTasksRefetching}
                onRefresh={handleRefreshTasks}
                tintColor={colors["ink"]}
                colors={[colors["ink"]]}
              />
            }
          >
            <PlannerAgenda
              tasks={visibleTasks}
              routines={visibleRoutines}
              isLoading={isLoading}
              isError={isTasksError}
              isRetrying={isTasksRefetching}
              isPersonalMode={isPersonalMode}
              onRetry={handleRefreshPlans}
              onAddTask={handleAddPlan}
              onSelectTask={handleSelectTask}
              onSelectRoutine={handleSelectRoutine}
              onToggleTask={handleToggleTask}
            />
          </ScrollView>

          <ScrollView
            style={[styles.tabPage, { width: pageWidth }]}
            contentContainerStyle={styles.tabContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isTasksRefetching}
                onRefresh={handleRefreshTasks}
                tintColor={colors["ink"]}
                colors={[colors["ink"]]}
              />
            }
          >
            <PlannerCalendar
              tasks={visibleTasks}
              routines={visibleRoutines}
              isLoading={isLoading}
              isError={isTasksError}
              isRetrying={isTasksRefetching}
              isPersonalMode={isPersonalMode}
              onRetry={handleRefreshPlans}
              onViewAgenda={handleSeeAgenda}
              onSelectTask={handleSelectTask}
              onSelectRoutine={handleSelectRoutine}
              onToggleTask={handleToggleTask}
            />
          </ScrollView>

          <ScrollView
            style={[styles.tabPage, { width: pageWidth }]}
            contentContainerStyle={styles.tabContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRoutinesRefetching}
                onRefresh={handleRefreshRoutines}
                tintColor={colors["ink"]}
                colors={[colors["ink"]]}
              />
            }
          >
            <PlannerRoutines
              routines={visibleRoutines}
              isLoading={isRoutinesLoading}
              isError={isRoutinesError}
              isRetrying={isRoutinesRefetching}
              isActive={isRoutines}
              isPersonalMode={isPersonalMode}
              onRetry={handleRefreshRoutines}
              onOpenGrowth={handleOpenGrowth}
              onSelectRoutine={handleSelectRoutine}
              onNewRoutine={handleAddRoutine}
            />
          </ScrollView>
        </Animated.View>
      </View>
    </View>
  );
};

export default Plans;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  topArea: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headline: {
    gap: 1,
  },
  date: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 18,
    color: colors["muted"],
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  titleRoutines: {
    fontSize: 34,
    lineHeight: 40,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    borderWidth: 1,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonDark: {
    backgroundColor: colors["ink"],
    borderWidth: 0,
  },
  pagerViewport: {
    flex: 1,
    overflow: "hidden",
  },
  pagerTrack: {
    flex: 1,
    flexDirection: "row",
  },
  tabPage: {
    flex: 1,
  },
  tabContent: {
    paddingHorizontal: 20,
    paddingBottom: 112,
  },
});
