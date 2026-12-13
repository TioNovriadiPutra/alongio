import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import * as Haptics from "expo-haptics";
import { ArrowRight2 } from "iconsax-react-nativejs";
import { PressableScale, SharedPartnerMark } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_LENGTH = 25;

export type PlannerTaskItem = {
  id: string;
  title: string;
  time: string;
  visibility: "Personal" | "Shared";
};

type PlannerTaskRowProps = {
  task: PlannerTaskItem;
  completed?: boolean;
  surfaceColor?: string;
  cornerColor?: string;
  onPress?: () => void;
  onToggleComplete?: () => void;
};

const PlannerTaskRow = ({
  task,
  completed = false,
  surfaceColor,
  cornerColor,
  onPress,
  onToggleComplete,
}: PlannerTaskRowProps) => {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(completed ? 1 : 0);
  const checkScale = useSharedValue(1);

  const isShared = task.visibility === "Shared";
  const restingCardColor =
    surfaceColor ?? (isShared ? colors["yellow"] : colors["lavender"]);
  const restingCardOpacity = surfaceColor ? 1 : isShared ? 0.64 : 0.66;
  const restingAccentColor = isShared ? colors["pink"] : colors["indigo"];
  const restingArchColor = cornerColor ?? restingAccentColor;
  const restingArchOpacity = cornerColor ? 0.8 : isShared ? 0.54 : 0.58;

  const cardSurfaceStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [restingCardColor, colors["green"]]
    ),
    opacity: interpolate(progress.value, [0, 1], [restingCardOpacity, 0.78]),
  }));

  const cornerArchStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [restingArchColor, colors["green"]]
    ),
    opacity: interpolate(progress.value, [0, 1], [restingArchOpacity, 0.58]),
  }));

  const completionWellStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [restingAccentColor, colors["cream"]]
    ),
  }));

  const checkboxStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors["cream"], colors["green"]]
    ),
    transform: [{ scale: checkScale.value }],
  }));

  const checkMarkWrapStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.08, 1], [0, 1, 1]),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.85, 1]) }],
  }));

  const checkPathProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - progress.value),
  }));

  const strikeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.05, 1], [0, 1, 1]),
    transform: [{ scaleX: progress.value }],
  }));

  const handleToggleComplete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!reducedMotion) {
      checkScale.value = withSequence(
        withTiming(0.86, { duration: motion.duration.press }),
        withSpring(1, motion.spring.mascot)
      );
    }
    onToggleComplete?.();
  };

  useEffect(() => {
    const target = completed ? 1 : 0;
    if (reducedMotion) {
      progress.value = target;
      return;
    }
    progress.value = withTiming(target, {
      duration: motion.duration.stateChange,
      easing: completed ? motion.easing.enter : motion.easing.exit,
    });
  }, [completed, progress, reducedMotion]);

  return (
    <PressableScale
      scaleTo={0.985}
      style={styles.card}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${task.time}, ${task.visibility}${completed ? ", completed" : ""}`}
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, cardSurfaceStyle]}
      />

      <Animated.View
        pointerEvents="none"
        style={[styles.cornerArch, cornerArchStyle]}
      />

      <Pressable
        style={styles.completionTarget}
        onPress={handleToggleComplete}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: completed }}
        accessibilityLabel={`Mark ${task.title} ${completed ? "incomplete" : "complete"}`}
      >
        <Animated.View style={[styles.completionWell, completionWellStyle]}>
          <Animated.View style={[styles.checkbox, checkboxStyle]}>
            <Animated.View style={checkMarkWrapStyle}>
              <Svg width={17} height={13} viewBox="0 0 20 15">
                <AnimatedPath
                  d="M1.5 7.5 L7.5 13.5 L18.5 1.5"
                  stroke={colors["ink"]}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  strokeDasharray={CHECK_LENGTH}
                  animatedProps={checkPathProps}
                />
              </Svg>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </Pressable>

      <View style={styles.details}>
        <View style={styles.textGroup}>
          <View style={styles.titleWrap}>
            <Text style={styles.title} numberOfLines={1}>
              {task.title}
            </Text>
            <Animated.View
              pointerEvents="none"
              style={[styles.strikethrough, strikeStyle]}
            />
          </View>
          <Text style={styles.summary} numberOfLines={1}>
            {`${task.time} · ${task.visibility}`}
          </Text>
        </View>

        <View style={styles.trailing}>
          {isShared && <SharedPartnerMark />}
          <View style={styles.chevronWell}>
            <ArrowRight2 size={15} color={colors["ink"]} />
          </View>
        </View>
      </View>
    </PressableScale>
  );
};

export default PlannerTaskRow;

const styles = StyleSheet.create({
  card: {
    width: "100%",
    minHeight: 60,
    borderRadius: 16,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 12,
  },
  cornerArch: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 31,
    height: 31,
    borderTopLeftRadius: 31,
  },
  completionTarget: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  completionWell: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  details: {
    flex: 1,
    marginLeft: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  textGroup: {
    flex: 1,
    gap: 3,
  },
  titleWrap: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    justifyContent: "center",
  },
  title: {
    fontFamily: "DMBold",
    fontSize: 16,
    color: colors["ink"],
  },
  strikethrough: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1.6,
    borderRadius: 1,
    backgroundColor: colors["ink"],
    transformOrigin: "left center",
  },
  summary: {
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["ink"],
  },
  trailing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  chevronWell: {
    width: 20,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});
