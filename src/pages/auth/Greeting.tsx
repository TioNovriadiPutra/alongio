import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import { StyleSheet, Text, View } from "react-native";
import { useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { Button, MascotAnimation } from "@src/components/shared";
import { useNavigation } from "@react-navigation/native";
import { AuthNavigationProp } from "@src/utils/navigation";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const PLAYFUL_SPRING = {
  mass: 1,
  stiffness: 200,
  damping: 18,
};

const Greeting = () => {
  const nav = useNavigation<AuthNavigationProp>();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const logoAnim = useSharedValue(reducedMotion ? 1 : 0);
  const mascotAnim = useSharedValue(reducedMotion ? 1 : 0);
  const mascotFloat = useSharedValue(0);
  const copyAnim = useSharedValue(reducedMotion ? 1 : 0);
  const footerAnim = useSharedValue(reducedMotion ? 1 : 0);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoAnim.value,
    transform: [{ translateY: interpolate(logoAnim.value, [0, 1], [-10, 0]) }],
  }));

  const mascotStyle = useAnimatedStyle(() => ({
    opacity: mascotAnim.value,
    transform: [
      {
        translateY:
          interpolate(mascotAnim.value, [0, 1], [22, 0]) + mascotFloat.value,
      },
      { scale: interpolate(mascotAnim.value, [0, 1], [0.9, 1]) },
      { rotate: `${interpolate(mascotAnim.value, [0, 1], [-2, 0])}deg` },
    ],
  }));

  const copyStyle = useAnimatedStyle(() => ({
    opacity: copyAnim.value,
    transform: [{ translateY: interpolate(copyAnim.value, [0, 1], [20, 0]) }],
  }));

  const footerStyle = useAnimatedStyle(() => ({
    opacity: footerAnim.value,
    transform: [{ translateY: interpolate(footerAnim.value, [0, 1], [24, 0]) }],
  }));

  useEffect(() => {
    if (reducedMotion) {
      logoAnim.value = 1;
      mascotAnim.value = 1;
      copyAnim.value = 1;
      footerAnim.value = 1;
      mascotFloat.value = 0;
      return;
    }

    logoAnim.value = withTiming(1, {
      duration: 280,
      easing: motion.easing.enter,
    });
    mascotAnim.value = withDelay(60, withSpring(1, PLAYFUL_SPRING));
    copyAnim.value = withDelay(150, withSpring(1, motion.spring.mascot));
    footerAnim.value = withDelay(240, withSpring(1, motion.spring.mascot));

    mascotFloat.value = withDelay(
      600,
      withRepeat(
        withSequence(
          withTiming(-5, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      ),
    );
  }, [reducedMotion]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top + 12, 60),
          paddingBottom: Math.max(insets.bottom + 16, 37),
        },
      ]}
    >
      <Animated.View style={logoStyle}>
        <Image
          source={require("@src/assets/images/logoFull.webp")}
          style={styles.logo}
        />
      </Animated.View>

      <Animated.View style={[styles.illustration, mascotStyle]}>
        <MascotAnimation
          source={require("@src/assets/animations/auth-welcome-mascots.json")}
          fallbackImage={require("@src/assets/images/greetingIllustration.webp")}
          aspectRatio={350 / 336}
          borderRadius={24}
          tapToReplay
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View style={[styles.descContainer, copyStyle]}>
        <Text style={styles.quotes}>Little things.{"\n"}Better together.</Text>

        <Text style={styles.desc}>
          A playful place for plans, memories, and meals. Make it yours or share
          it with someone.
        </Text>
      </Animated.View>

      <Animated.View style={[styles.footer, footerStyle]}>
        <Button
          label="Get started"
          onPress={() => nav.navigate("Onboarding")}
        />

        <Button
          label="Log in"
          mode="secondary"
          onPress={() => nav.navigate("Login")}
        />
      </Animated.View>
    </View>
  );
};

export default Greeting;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
    paddingHorizontal: 20,
  },
  logo: {
    width: 110,
    height: 40,
    marginBottom: 23.5,
  },
  illustration: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  descContainer: {
    paddingTop: 30,
    gap: 16,
    marginBottom: 23.5,
  },
  quotes: {
    fontFamily: "SpaceBold",
    fontSize: 36,
    lineHeight: 39,
    color: colors["ink"],
  },
  desc: {
    fontFamily: "DMRegular",
    fontSize: 16,
    lineHeight: 22,
    color: colors["muted"],
  },
  footer: {
    paddingTop: 24,
    gap: 12,
  },
});
