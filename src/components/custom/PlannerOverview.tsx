import { memo, useEffect, useMemo, useRef } from "react";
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
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import { MascotAnimation, PressableScale } from "@src/components/shared";
import {
  fromDateKey,
  PlannerTask,
  toDateKey,
} from "@src/interfaces/plannerInterface";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import PlannerErrorState from "./PlannerErrorState";
import PlannerSkeleton from "./PlannerSkeleton";
import PlannerTaskRow from "./PlannerTaskRow";

type PlannerOverviewProps = {
  tasks: PlannerTask[];
  isLoading?: boolean;
  isError?: boolean;
  isRetrying?: boolean;
  isActive?: boolean;
  onRetry?: () => void;
  onSeeAgenda: () => void;
  onAddTask?: () => void;
  onSelectTask?: (id: string) => void;
  onToggleTask?: (id: string, isCompleted: boolean) => void;
};

const PlannerOverview = ({
  tasks,
  isLoading = false,
  isError = false,
  isRetrying = false,
  isActive = true,
  onRetry,
  onSeeAgenda,
  onAddTask,
  onSelectTask,
  onToggleTask,
}: PlannerOverviewProps) => {
  const isFocused = useIsFocused();
  const isLottieActive = isFocused && isActive;
  const reducedMotion = useReducedMotion();
  const wasAllDoneRef = useRef(false);
  const progressScale = useSharedValue(1);

  const progressCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: progressScale.value }],
  }));

  const { todayTasks, nextDateKey, upNextTasks } = useMemo(() => {
    const todayKey = toDateKey(new Date());
    const today = tasks.filter((task) => task.dateKey === todayKey);
    const upcoming = tasks.filter((task) => task.dateKey > todayKey);
    const firstUpcomingKey = upcoming[0]?.dateKey ?? null;
    const upNext = firstUpcomingKey
      ? upcoming.filter((task) => task.dateKey === firstUpcomingKey)
      : [];
    return {
      todayTasks: today,
      nextDateKey: firstUpcomingKey,
      upNextTasks: upNext,
    };
  }, [tasks]);

  const totalToday = todayTasks.length;
  const completedToday = todayTasks.filter((task) => task.isCompleted).length;
  const isAllDone = totalToday > 0 && completedToday === totalToday;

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

  if (isError) {
    return (
      <PlannerErrorState
        variant="plans"
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
    );
  }

  if (tasks.length === 0) {
    if (isLoading) {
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

          <View style={styles.loadingHeader}>
            <Text style={styles.sectionTitle}>Today</Text>
            <Text style={styles.loadingLabel}>Loading your plans...</Text>
          </View>

          <PlannerSkeleton variant="overview" />
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <View style={styles.emptySceneCard}>
          <MascotAnimation
            source={require("@src/assets/animations/planner-empty-mascots.json")}
            aspectRatio={350 / 286}
            borderRadius={0}
            isActive={isLottieActive}
            tapToReplay
          />

          <View style={styles.emptySceneCopy}>
            <Text style={styles.emptySceneTitle}>A little room to plan.</Text>
            <Text style={styles.emptySceneSubtitle}>
              Add your first task whenever you’re ready.
            </Text>
          </View>
        </View>

        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.emptyCta}
          onPress={onAddTask}
          accessibilityRole="button"
          accessibilityLabel="Add a task"
        >
          <View style={styles.emptyCtaIconWell}>
            <Svg width={20} height={20} viewBox="0 0 22 22">
              <Path
                d="M11 1 C11 7 7 11 1 11 C7 11 11 15 11 21 C11 15 15 11 21 11 C15 11 11 7 11 1 Z"
                stroke={colors["ink"]}
                strokeWidth={1.8}
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          </View>
          <Text style={styles.emptyCtaLabel}>Add a task</Text>
        </PressableScale>
      </View>
    );
  }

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
            {totalToday === 0
              ? "No tasks today"
              : isAllDone
                ? `All ${totalToday} done!`
                : `${completedToday} of ${totalToday} done`}
          </Text>

          {totalToday > 0 && (
            <View style={styles.progressSegments}>
              {todayTasks.slice(0, 6).map((task, index) => (
                <View
                  key={task.id}
                  style={[
                    styles.progressSegment,
                    index < completedToday && styles.progressSegmentDone,
                  ]}
                />
              ))}
            </View>
          )}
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

      {todayTasks.length > 0 ? (
        <View style={styles.taskList}>
          {todayTasks.map((task) => (
            <PlannerTaskRow
              key={task.id}
              task={task}
              completed={task.isCompleted}
              onPress={() => onSelectTask?.(task.id)}
              onToggleComplete={(nextCompleted) =>
                onToggleTask?.(task.id, nextCompleted)
              }
            />
          ))}
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No tasks planned for today yet.</Text>
        </View>
      )}

      {nextDateKey && upNextTasks.length > 0 && (
        <>
          <Text style={styles.upNextTitle}>
            {`Up next · ${format(fromDateKey(nextDateKey), "EEEE, MMMM d")}`}
          </Text>

          <View style={styles.taskList}>
            {upNextTasks.map((task) => (
              <PlannerTaskRow
                key={task.id}
                task={task}
                completed={task.isCompleted}
                onPress={() => onSelectTask?.(task.id)}
                onToggleComplete={(nextCompleted) =>
                  onToggleTask?.(task.id, nextCompleted)
                }
              />
            ))}
          </View>
        </>
      )}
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
    flex: 1,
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
    flex: 1,
    maxWidth: 40,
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
  loadingHeader: {
    marginTop: 22,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  loadingLabel: {
    fontFamily: "DMRegular",
    fontSize: 14,
    color: colors["muted"],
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
  emptyCard: {
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  emptyText: {
    fontFamily: "DMRegular",
    fontSize: 14,
    color: colors["muted"],
  },
  emptySceneCard: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
  },
  emptySceneCopy: {
    paddingTop: 16,
    paddingBottom: 46,
    paddingHorizontal: 24,
    alignItems: "center",
    gap: 16,
  },
  emptySceneTitle: {
    fontFamily: "SpaceBold",
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.7,
    color: colors["ink"],
    textAlign: "center",
  },
  emptySceneSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 21,
    color: colors["ink"],
    textAlign: "center",
  },
  emptyCta: {
    marginTop: 26,
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyCtaIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCtaLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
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
