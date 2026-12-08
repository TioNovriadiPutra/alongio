import { ReactNode } from "react";
import { Pressable, StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { motion } from "@src/styles/motion";

type Props = {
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
      style={containerStyle}
      onPressIn={() => {
        if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        scale.value = withTiming(scaleTo, { duration: motion.duration.press });
        opacity.value = withTiming(0.92, { duration: motion.duration.press });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, motion.spring.mascot);
        opacity.value = withTiming(1, { duration: motion.duration.release });
      }}
    >
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
};

export default PressableScale;
