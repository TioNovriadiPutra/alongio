import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

type ToggleSwitchProps = {
  value: boolean;
  disabled?: boolean;
  label: string;
  onToggle: () => void;
};

const ToggleSwitch = ({
  value,
  disabled = false,
  label,
  onToggle,
}: ToggleSwitchProps) => {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(value ? 1 : 0);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors["lavender"], colors["green"]],
    ),
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * 20 }],
  }));

  const handlePress = () => {
    if (disabled) return;
    Haptics.selectionAsync();
    onToggle();
  };

  useEffect(() => {
    const target = value ? 1 : 0;
    progress.value = reducedMotion
      ? target
      : withSpring(target, motion.spring.mascot);
  }, [progress, reducedMotion, value]);

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={label}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View
          style={[
            styles.thumb,
            disabled && styles.thumbDisabled,
            thumbStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
};

export default ToggleSwitch;

const styles = StyleSheet.create({
  track: {
    width: 52,
    height: 32,
    borderRadius: 16,
    padding: 4,
    justifyContent: "center",
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors["ink"],
  },
  thumbDisabled: {
    backgroundColor: colors["muted"],
  },
});
