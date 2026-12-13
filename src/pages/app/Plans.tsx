import { useCallback, useState } from "react";
import {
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
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import { useAuthStore } from "@src/stores/authStore";
import { dateFormatter } from "@src/utils/uiHelper";
import { useNavigation } from "@react-navigation/native";
import { AppNavigationProp } from "@src/utils/navigation";

const PLANNER_TABS = [
  { key: "overview", label: "Overview", Icon: Category },
  { key: "agenda", label: "Agenda", Icon: TextalignLeft },
  { key: "calendar", label: "Calendar", Icon: Calendar },
  { key: "routines", label: "Routines", Icon: ArrowSwapHorizontal },
] as const;

type PlannerTabKey = (typeof PLANNER_TABS)[number]["key"];

const Plans = () => {
  const [activeTab, setActiveTab] = useState<PlannerTabKey>("overview");

  const mode = useAuthStore((state) => state.profile?.mode ?? "personal");

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const isPersonalMode = mode === "personal";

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
          >
            <PlannerOverview
              isActive={isOverview}
              isPersonalMode={isPersonalMode}
              onSeeAgenda={handleSeeAgenda}
              onSelectTask={handleSelectTask}
            />
          </ScrollView>

          <ScrollView
            style={[styles.tabPage, { width: pageWidth }]}
            contentContainerStyle={styles.tabContent}
            showsVerticalScrollIndicator={false}
          >
            <PlannerAgenda
              isPersonalMode={isPersonalMode}
              onAddTask={handleAddPlan}
              onSelectTask={handleSelectTask}
            />
          </ScrollView>

          <ScrollView
            style={[styles.tabPage, { width: pageWidth }]}
            contentContainerStyle={styles.tabContent}
            showsVerticalScrollIndicator={false}
          >
            <PlannerCalendar
              isPersonalMode={isPersonalMode}
              onViewAgenda={handleSeeAgenda}
              onSelectTask={handleSelectTask}
            />
          </ScrollView>

          <ScrollView
            style={[styles.tabPage, { width: pageWidth }]}
            contentContainerStyle={styles.tabContent}
            showsVerticalScrollIndicator={false}
          >
            <PlannerRoutines
              isActive={isRoutines}
              isPersonalMode={isPersonalMode}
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
