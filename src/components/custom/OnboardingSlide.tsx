import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useEffect } from "react";
import { BackButton, Button, MascotAnimation } from "../shared";
import { Image } from "expo-image";
import { colors } from "@src/styles/colors";
import { OnboardingSlideType } from "@src/interfaces/componentInterface";
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { AuthNavigationProp } from "@src/utils/navigation";

type Props = {
  slideData: OnboardingSlideType;
  isLast: boolean;
  index: number;
  progress: SharedValue<number>;
  contentLength: number;
  isActive: boolean;
  onBack?: () => void;
  onNext?: () => void;
};

const OnboardingSlide = ({
  slideData,
  isLast,
  index,
  progress,
  contentLength,
  isActive,
  onBack,
  onNext,
}: Props) => {
  const nav = useNavigation<AuthNavigationProp>();
  const reducedMotion = useReducedMotion();
  const mascotFloat = useSharedValue(0);

  const chromeAnimatedStyle = useAnimatedStyle(() => {
    const distance = Math.abs(index - progress.value);
    const opacity = interpolate(
      distance,
      [0, 1],
      [1, 0],
      Extrapolation.CLAMP,
    );

    return { opacity };
  });

  const vectorAnimatedStyle = useAnimatedStyle(() => {
    const offset = index - progress.value;
    const distance = Math.abs(offset);
    const opacity = interpolate(
      distance,
      [0, 0.75, 1],
      [1, 0.25, 0],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      distance,
      [0, 1],
      [1, 0.9],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [
        { translateX: offset * 48 },
        { translateY: mascotFloat.value },
        { scale },
        { rotate: `${offset * 2.5}deg` },
      ],
    };
  });

  const tagAnimatedStyle = useAnimatedStyle(() => {
    const offset = index - progress.value;
    const distance = Math.abs(offset);
    const opacity = interpolate(
      distance,
      [0, 0.65, 1],
      [1, 0.15, 0],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX: offset * 64 }],
    };
  });

  const descAnimatedStyle = useAnimatedStyle(() => {
    const offset = index - progress.value;
    const distance = Math.abs(offset);
    const opacity = interpolate(
      distance,
      [0, 0.65, 1],
      [1, 0.1, 0],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX: offset * 88 }, { translateY: distance * 10 }],
    };
  });

  const footerAnimatedStyle = useAnimatedStyle(() => {
    const distance = Math.abs(index - progress.value);
    const opacity = interpolate(
      distance,
      [0, 1],
      [1, 0],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      distance,
      [0, 1],
      [1, 0.97],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  useEffect(() => {
    if (!isActive || reducedMotion) {
      cancelAnimation(mascotFloat);
      mascotFloat.value = 0;
      return;
    }

    mascotFloat.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1450, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1450, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );

    return () => cancelAnimation(mascotFloat);
  }, [isActive, reducedMotion]);

  return (
    <View
      pointerEvents={isActive ? "auto" : "none"}
      style={[styles.slide, { zIndex: isActive ? 2 : 1 }]}
    >
      <Animated.View style={[styles.header, chromeAnimatedStyle]}>
        <View style={styles.headerLeft}>
          <BackButton onPress={onBack} />

          <Image
            source={require("@src/assets/images/logoFull.webp")}
            style={styles.logo}
          />
        </View>

        <TouchableOpacity
          hitSlop={12}
          onPress={() => nav.navigate("Register")}
        >
          <Text style={styles.skip}>Skip</Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View style={[styles.vector, vectorAnimatedStyle]}>
        <MascotAnimation
          source={slideData.animation}
          fallbackImage={slideData.vector}
          aspectRatio={350 / 322}
          borderRadius={24}
          tapToReplay
          isActive={isActive}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View style={[styles.indicatorContainer, chromeAnimatedStyle]}>
        <View style={styles.indicatorLeft}>
          {Array.from({ length: contentLength }).map((_, i) => (
            <View key={i.toString()} style={styles.indicator}>
              {i === index && <View style={styles.indicatorColor} />}
            </View>
          ))}
        </View>

        <Text style={styles.indicatorRight}>
          {index + 1} of {contentLength}
        </Text>
      </Animated.View>

      <Animated.Text style={[styles.tag, tagAnimatedStyle]}>
        {slideData.tag}
      </Animated.Text>

      <Animated.View style={[styles.descContainer, descAnimatedStyle]}>
        <Text style={styles.title}>{slideData.title}</Text>

        <Text style={styles.desc}>{slideData.description}</Text>
      </Animated.View>

      <Animated.View style={footerAnimatedStyle}>
        <Button
          label={!isLast ? "Continue" : "Create an account"}
          onPress={onNext}
        />
      </Animated.View>
    </View>
  );
};

export default OnboardingSlide;

const styles = StyleSheet.create({
  slide: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logo: {
    width: 110,
    height: 40,
  },
  skip: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  vector: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tag: {
    fontFamily: "DMBold",
    fontSize: 11,
    color: colors["ink"],
    paddingTop: 16,
  },
  descContainer: {
    paddingTop: 14,
    gap: 14,
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 36,
    color: colors["ink"],
    lineHeight: 39,
    letterSpacing: -1.18,
  },
  desc: {
    fontFamily: "DMRegular",
    fontSize: 16,
    color: colors["muted"],
    lineHeight: 22,
    marginBottom: 93,
  },
  indicatorContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  indicatorLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  indicator: {
    width: 21,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors["indigo"],
    overflow: "hidden",
  },
  indicatorRight: {
    fontFamily: "DMMedium",
    fontSize: 13,
    color: colors["muted"],
  },
  indicatorColor: {
    flex: 1,
    backgroundColor: colors["ink"],
  },
});
