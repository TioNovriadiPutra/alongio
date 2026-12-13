import { ReactNode } from "react";
import { Pressable, PressableProps, StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { motion } from "@src/styles/motion";

type Props = Pick<
  PressableProps,
  "accessibilityRole" | "accessibilityLabel" | "accessibilityState" | "disabled"
> & {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  haptic?: boolean;
};

const PressableScale = ({
  children,
  onPress,
  style,
  containerStyle,
  scaleTo = 0.97,
  haptic = false,
  accessibilityRole,
  accessibilityLabel,
  accessibilityState,
  disabled = false,
}: Props) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={containerStyle}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      onPressIn={() => {
        if (disabled) return;
        if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        scale.value = withTiming(scaleTo, { duration: motion.duration.press });
        opacity.value = withTiming(0.92, { duration: motion.duration.press });
      }}
      onPressOut={() => {
        if (disabled) return;
        scale.value = withSpring(1, motion.spring.mascot);
        opacity.value = withTiming(1, { duration: motion.duration.release });
      }}
    >
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
};

export default PressableScale;
