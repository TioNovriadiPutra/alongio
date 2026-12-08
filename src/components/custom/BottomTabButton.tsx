import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { Calendar, Heart, Home2, User } from "iconsax-react-nativejs";
import { colors } from "@src/styles/colors";
import { NavigationRoute, ParamListBase } from "@react-navigation/native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";
import { motion } from "@src/styles/motion";

type Props = {
  name: string;
  buttonData: NavigationRoute<ParamListBase, string>;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
};

const ICONS: Record<string, typeof Home2> = {
  Home: Home2,
  Plans: Calendar,
  Us: Heart,
  Me: User,
};

const ButtomTabButton = ({
  name,
  buttonData,
  isFocused,
  onPress,
  onLongPress,
}: Props) => {
  const Icon = ICONS[name];
  const tintColor = isFocused ? colors["yellow"] : colors["cream"];

  const progress = useSharedValue(isFocused ? 1 : 0);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -2 * progress.value },
      { scale: 1 + 0.08 * progress.value },
    ],
  }));

  useEffect(() => {
    progress.value = isFocused
      ? withSpring(1, motion.spring.mascot)
      : withTiming(0, { duration: motion.duration.release });
  }, [isFocused, progress]);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={styles.button}
    >
      <Animated.View style={iconStyle}>
        {Icon && (
          <Icon
            size={24}
            variant={isFocused ? "Bold" : "Linear"}
            color={tintColor}
          />
        )}
      </Animated.View>

      <Text
        style={[
          styles.name,
          {
            fontFamily: isFocused ? "DMBold" : "DMMedium",
            color: tintColor,
          },
        ]}
      >
        {buttonData.name}
      </Text>
    </TouchableOpacity>
  );
};

export default ButtomTabButton;

const styles = StyleSheet.create({
  button: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5.8,
  },
  name: {
    fontSize: 11.5,
  },
});
