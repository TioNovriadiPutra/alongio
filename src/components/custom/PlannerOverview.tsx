import { memo, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useIsFocused } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { MascotAnimation, PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import PlannerTaskRow, { PlannerTaskItem } from "./PlannerTaskRow";

// shortcut: static preview tasks for initial Overview slicing, replace with plannerController data once wired
const TODAY_PREVIEW_TASKS: PlannerTaskItem[] = [
  { id: "1", title: "Pick up coffee", time: "8:30 AM", visibility: "Personal" },
  { id: "2", title: "Dinner together", time: "7:00 PM", visibility: "Shared" },
  { id: "3", title: "Water the plants", time: "8:30 PM", visibility: "Personal" },
];

const TODAY_PERSONAL_TASKS: PlannerTaskItem[] = [
  { id: "1", title: "Pick up coffee", time: "8:30 AM", visibility: "Personal" },
  {
    id: "2",
    title: "Plan tomorrow’s breakfast",
    time: "7:00 PM",
    visibility: "Personal",
  },
  { id: "3", title: "Water the plants", time: "8:30 PM", visibility: "Personal" },
];

const UP_NEXT_PREVIEW_TASKS: PlannerTaskItem[] = [
  { id: "4", title: "Pick up groceries", time: "5:30 PM", visibility: "Shared" },
];

const UP_NEXT_PERSONAL_TASKS: PlannerTaskItem[] = [
  {
    id: "4",
    title: "Pick up groceries",
    time: "5:30 PM",
    visibility: "Personal",
  },
];

type PlannerOverviewProps = {
  isActive?: boolean;
  isPersonalMode?: boolean;
  onSeeAgenda: () => void;
  onSelectTask?: (id: string) => void;
};

const PlannerOverview = ({
  isActive = true,
  isPersonalMode = false,
  onSeeAgenda,
  onSelectTask,
}: PlannerOverviewProps) => {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const isFocused = useIsFocused();
  const isLottieActive = isFocused && isActive;
  const reducedMotion = useReducedMotion();
  const wasAllDoneRef = useRef(false);
  const progressScale = useSharedValue(1);

  const progressCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: progressScale.value }],
  }));

  const todayTasks = isPersonalMode ? TODAY_PERSONAL_TASKS : TODAY_PREVIEW_TASKS;
  const upNextTasks = isPersonalMode
    ? UP_NEXT_PERSONAL_TASKS
    : UP_NEXT_PREVIEW_TASKS;
  const totalToday = todayTasks.length;
  const completedToday = todayTasks.filter((task) =>
    completedIds.includes(task.id)
  ).length;
  const isAllDone = totalToday > 0 && completedToday === totalToday;

  const handleToggleTask = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (isAllDone && !wasAllDoneRef.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (!reducedMotion) {
        progressScale.value = withSequence(
          withTiming(1.03, {
            duration: motion.duration.stateChange,
            easing: motion.easing.enter,
          }),
          withSpring(1, motion.spring.mascot)
        );
      }
    }
    wasAllDoneRef.current = isAllDone;
  }, [isAllDone, progressScale, reducedMotion]);

  return (
    <View style={styles.container}>
      <View style={styles.heroCard}>
        <MascotAnimation
          source={require("@src/assets/animations/planner-hero-calendar.json")}
          aspectRatio={350 / 140}
          borderRadius={24}
          isActive={isLottieActive}
          tapToReplay
        />

        <View
          style={[StyleSheet.absoluteFill, styles.heroOverlay]}
          pointerEvents="none"
        >
          <Text style={styles.heroTitle}>{"Little plans,\nbig days."}</Text>
        </View>
      </View>

      <Animated.View style={[styles.progressCard, progressCardStyle]}>
        <View style={styles.progressContent}>
          <Text style={styles.progressEyebrow}>TODAY’S PROGRESS</Text>
          <Text style={styles.progressCount}>
            {isAllDone
              ? `All ${totalToday} done!`
              : `${completedToday} of ${totalToday} done`}
          </Text>

          <View style={styles.progressSegments}>
            {todayTasks.map((task, index) => (
              <View
                key={task.id}
                style={[
                  styles.progressSegment,
                  index < completedToday && styles.progressSegmentDone,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.progressStarSlot}>
          <MascotAnimation
            key={isAllDone ? "all-done" : "progress"}
            source={
              isAllDone
                ? require("@src/assets/animations/planner-progress-all-done.json")
                : require("@src/assets/animations/planner-progress-star.json")
            }
            aspectRatio={120 / 79}
            borderRadius={0}
            isActive={isLottieActive}
            tapToReplay
            style={styles.progressStar}
          />
        </View>
      </Animated.View>

      <View style={styles.todayHeader}>
        <Text style={styles.sectionTitle}>Today</Text>

        <PressableScale
          scaleTo={0.95}
          haptic
          style={styles.seeAgendaTarget}
          onPress={onSeeAgenda}
          accessibilityRole="button"
          accessibilityLabel="See agenda"
        >
          <View style={styles.seeAgendaPill}>
            <Text style={styles.seeAgendaText}>See agenda</Text>
          </View>
        </PressableScale>
      </View>

      <View style={styles.taskList}>
        {todayTasks.map((task) => (
          <PlannerTaskRow
            key={task.id}
            task={task}
            completed={completedIds.includes(task.id)}
            onPress={() => onSelectTask?.(task.id)}
            onToggleComplete={() => handleToggleTask(task.id)}
          />
        ))}
      </View>

      <Text style={styles.upNextTitle}>Up next · Friday, November 20</Text>

      <View style={styles.taskList}>
        {upNextTasks.map((task) => (
          <PlannerTaskRow
            key={task.id}
            task={task}
            completed={completedIds.includes(task.id)}
            onPress={() => onSelectTask?.(task.id)}
            onToggleComplete={() => handleToggleTask(task.id)}
          />
        ))}
      </View>
    </View>
  );
};

export default memo(PlannerOverview);

const styles = StyleSheet.create({
  container: {
    marginTop: 14,
  },
  heroCard: {
    position: "relative",
    width: "100%",
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    overflow: "hidden",
  },
  heroOverlay: {
    justifyContent: "center",
    paddingLeft: 18,
  },
  heroTitle: {
    fontFamily: "SpaceBold",
    fontSize: 29,
    lineHeight: 35,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  progressCard: {
    marginTop: 13,
    width: "100%",
    height: 79,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressContent: {
    paddingLeft: 14,
    paddingVertical: 10,
  },
  progressEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    lineHeight: 17,
    color: colors["ink"],
  },
  progressCount: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  progressSegments: {
    marginTop: 6,
    flexDirection: "row",
    gap: 6,
  },
  progressSegment: {
    width: 40,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors["cream"],
  },
  progressSegmentDone: {
    backgroundColor: colors["green"],
  },
  progressStarSlot: {
    width: 120,
    height: 79,
  },
  progressStar: {
    width: 120,
    height: 79,
  },
  todayHeader: {
    marginTop: 4,
    marginBottom: 4,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  seeAgendaTarget: {
    minHeight: 48,
    justifyContent: "center",
  },
  seeAgendaPill: {
    height: 36,
    paddingHorizontal: 17,
    borderRadius: 13,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  seeAgendaText: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  taskList: {
    gap: 8,
  },
  upNextTitle: {
    marginTop: 11,
    marginBottom: 8,
    fontFamily: "DMBold",
    fontSize: 13,
    lineHeight: 19,
    color: colors["ink"],
  },
});
