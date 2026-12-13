import { memo, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { colors } from "@src/styles/colors";

const TASK_SKELETON_ROWS = [
  {
    key: "r1",
    bg: colors["lavender"],
    bgOpacity: 0.66,
    well: colors["indigo"],
    subWidth: "34%" as const,
  },
  {
    key: "r2",
    bg: colors["yellow"],
    bgOpacity: 0.64,
    well: colors["pink"],
    subWidth: "42%" as const,
  },
  {
    key: "r3",
    bg: colors["green"],
    bgOpacity: 0.64,
    well: colors["lavender"],
    subWidth: "42%" as const,
  },
] as const;

const ROUTINE_SKELETON_CARDS = [
  { key: "c1", bg: colors["cream"] },
  { key: "c2", bg: colors["yellow"] },
  { key: "c3", bg: colors["green"] },
] as const;

type PlannerSkeletonProps = {
  variant?: "overview" | "rows" | "routines";
};

const PlannerSkeleton = ({ variant = "overview" }: PlannerSkeletonProps) => {
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(1);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  useEffect(() => {
    if (reducedMotion) {
      pulse.value = 1;
      return;
    }

    pulse.value = withRepeat(
      withSequence(
        withTiming(0.55, {
          duration: 750,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, {
          duration: 750,
          easing: Easing.inOut(Easing.ease),
        }),
      ),
      -1,
      false,
    );
  }, [pulse, reducedMotion]);

  if (variant === "routines") {
    return (
      <View
        style={styles.routinesContainer}
        accessibilityRole="progressbar"
        accessibilityLabel="Loading routines"
      >
        <View style={styles.routinesOuterCard}>
          <Animated.View style={[styles.routinesCardList, pulseStyle]}>
            {ROUTINE_SKELETON_CARDS.map(({ key, bg }) => (
              <View
                key={key}
                style={[styles.routineCard, { backgroundColor: bg }]}
              >
                <View style={styles.routineTitleBar} />
                <View style={styles.routineProgressBar} />
              </View>
            ))}
          </Animated.View>

          <Text style={styles.routinesLabel}>Loading routines...</Text>
        </View>
      </View>
    );
  }

  return (
    <Animated.View
      style={[styles.rowsList, pulseStyle]}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading your plans"
    >
      {TASK_SKELETON_ROWS.map(({ key, bg, bgOpacity, well, subWidth }) => (
        <View key={key} style={styles.taskRow}>
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: bg, opacity: bgOpacity },
            ]}
          />
          <View style={[styles.taskWell, { backgroundColor: well }]} />
          <View style={styles.taskLines}>
            <View style={styles.taskTitleBar} />
            <View style={[styles.taskSubBar, { width: subWidth }]} />
          </View>
        </View>
      ))}

      {variant === "overview" && (
        <View style={styles.upNextCard}>
          <View pointerEvents="none" style={styles.upNextCornerArc} />
          <View style={styles.upNextWell} />
          <View style={styles.taskLines}>
            <View style={styles.taskTitleBar} />
            <View style={styles.upNextSubBar} />
          </View>
        </View>
      )}
    </Animated.View>
  );
};

export default memo(PlannerSkeleton);

const styles = StyleSheet.create({
  rowsList: {
    gap: 10,
  },
  taskRow: {
    width: "100%",
    height: 60,
    borderRadius: 16,
    overflow: "hidden",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  taskWell: {
    width: 28,
    height: 28,
    borderRadius: 9,
  },
  taskLines: {
    flex: 1,
    gap: 8,
  },
  taskTitleBar: {
    width: "54%",
    height: 12,
    borderRadius: 6,
    backgroundColor: colors["cream"],
  },
  taskSubBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors["cream"],
  },
  upNextCard: {
    marginTop: 8,
    width: "100%",
    height: 82,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  upNextCornerArc: {
    position: "absolute",
    right: -12,
    bottom: -14,
    width: 72,
    height: 72,
    borderTopLeftRadius: 72,
    backgroundColor: colors["indigo"],
    opacity: 0.72,
  },
  upNextWell: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors["cream"],
  },
  upNextSubBar: {
    width: "38%",
    height: 10,
    borderRadius: 5,
    backgroundColor: colors["cream"],
  },
  routinesContainer: {
    marginTop: 26,
  },
  routinesOuterCard: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 34,
  },
  routinesCardList: {
    gap: 16,
  },
  routineCard: {
    width: "100%",
    height: 86,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 18,
    justifyContent: "space-between",
  },
  routineTitleBar: {
    width: "50%",
    height: 12,
    borderRadius: 6,
    backgroundColor: colors["lavender"],
  },
  routineProgressBar: {
    width: "82%",
    height: 8,
    borderRadius: 4,
    backgroundColor: colors["indigo"],
  },
  routinesLabel: {
    marginTop: 32,
    textAlign: "center",
    fontFamily: "DMRegular",
    fontSize: 15,
    color: colors["ink"],
  },
});
