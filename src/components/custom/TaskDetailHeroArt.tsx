import { StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "@src/styles/colors";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const STAR_CHECK_LENGTH = 44;

type TaskDetailHeroArtProps = {
  progress: SharedValue<number>;
};

const TaskDetailHeroArt = ({ progress }: TaskDetailHeroArtProps) => {
  const pendingStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.45], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        scale: interpolate(
          progress.value,
          [0, 0.5],
          [1, 0.72],
          Extrapolation.CLAMP
        ),
      },
      {
        rotate: `${interpolate(
          progress.value,
          [0, 0.5],
          [0, -14],
          Extrapolation.CLAMP
        )}deg`,
      },
    ],
  }));

  const completedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      progress.value,
      [0.25, 0.72],
      [0, 1],
      Extrapolation.CLAMP
    ),
    transform: [
      {
        scale: interpolate(
          progress.value,
          [0.25, 1],
          [0.65, 1],
          Extrapolation.CLAMP
        ),
      },
      {
        rotate: `${interpolate(
          progress.value,
          [0.25, 1],
          [-18, 0],
          Extrapolation.CLAMP
        )}deg`,
      },
    ],
  }));

  const sparklesStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      progress.value,
      [0.45, 0.8],
      [0, 1],
      Extrapolation.CLAMP
    ),
    transform: [
      {
        scale: interpolate(
          progress.value,
          [0.45, 0.85, 1],
          [0.4, 1.12, 1],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const checkPathProps = useAnimatedProps(() => ({
    strokeDashoffset:
      STAR_CHECK_LENGTH *
      (1 -
        interpolate(progress.value, [0.45, 1], [0, 1], Extrapolation.CLAMP)),
  }));

  return (
    <View style={styles.container} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, styles.layer, pendingStyle]}>
        <Svg width={116} height={116} viewBox="0 0 116 116" accessible={false}>
          <Circle cx={58} cy={61} r={45} fill={colors["indigo"]} />
          <Circle
            cx={58}
            cy={61}
            r={30}
            fill={colors["cream"]}
            stroke={colors["ink"]}
            strokeWidth={2.4}
          />
          <Circle
            cx={58}
            cy={61}
            r={20.5}
            fill={colors["pink"]}
            stroke={colors["ink"]}
            strokeWidth={1.8}
          />
          <Path
            d="M48.5 55.5 Q58 49.5 67.5 55.5 M50 61.5 Q58 56.5 66 61.5 M52 67.5 Q58 63.5 64 67.5"
            stroke={colors["ink"]}
            strokeWidth={1.9}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M12.5 39 L12.5 53 C12.5 57.5 15.5 60 18 60 C20.5 60 23.5 57.5 23.5 53 L23.5 39 M18 39 L18 85"
            stroke={colors["ink"]}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Path
            d="M101 39 L101 85 M101 39 C95 43 93 52 93 62 L101 62"
            stroke={colors["ink"]}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Path
            d="M27 18 C27 22 24 25 20 25 C24 25 27 28 27 32 C27 28 30 25 34 25 C30 25 27 22 27 18 Z"
            fill={colors["cream"]}
          />
          <Path
            d="M91 14 C91 19.5 87.5 23 82 23 C87.5 23 91 26.5 91 32 C91 26.5 94.5 23 100 23 C94.5 23 91 19.5 91 14 Z"
            fill={colors["ink"]}
          />
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, styles.layer, completedStyle]}>
        <Svg width={116} height={116} viewBox="0 0 116 116" accessible={false}>
          <Circle cx={58} cy={61} r={45} fill={colors["lavender"]} />
          <Path
            d="M60 22 L70 43.5 L93.5 46.5 L76 62.5 L80.5 86 L60 74.5 L39.5 86 L44 62.5 L26.5 46.5 L50 43.5 Z"
            fill={colors["yellow"]}
            stroke={colors["ink"]}
            strokeWidth={2.3}
            strokeLinejoin="round"
          />
          <AnimatedPath
            d="M47 59 L55.5 67.5 L72 49"
            stroke={colors["ink"]}
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={STAR_CHECK_LENGTH}
            animatedProps={checkPathProps}
          />
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, styles.layer, sparklesStyle]}>
        <Svg width={116} height={116} viewBox="0 0 116 116" accessible={false}>
          <Path
            d="M98 16 C98 21.5 94.5 25 89 25 C94.5 25 98 28.5 98 34 C98 28.5 101.5 25 107 25 C101.5 25 98 21.5 98 16 Z"
            fill={colors["ink"]}
          />
          <Path
            d="M27 72 C27 76.5 24 79.5 19.5 79.5 C24 79.5 27 82.5 27 87 C27 82.5 30 79.5 34.5 79.5 C30 79.5 27 76.5 27 72 Z"
            fill={colors["ink"]}
          />
          <Path
            d="M94 72 C94 76.5 91 79.5 86.5 79.5 C91 79.5 94 82.5 94 87 C94 82.5 97 79.5 101.5 79.5 C97 79.5 94 76.5 94 72 Z"
            fill={colors["pink"]}
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

export default TaskDetailHeroArt;

const styles = StyleSheet.create({
  container: {
    width: 116,
    height: 116,
    alignItems: "center",
    justifyContent: "center",
  },
  layer: {
    alignItems: "center",
    justifyContent: "center",
  },
});
