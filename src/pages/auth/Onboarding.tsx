import { useNavigation } from "@react-navigation/native";
import { OnboardingSlide } from "@src/components/custom";
import { OnboardingSlideType } from "@src/interfaces/componentInterface";
import { colors } from "@src/styles/colors";
import { AuthNavigationProp } from "@src/utils/navigation";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const SLIDE_SPRING = {
  mass: 1,
  stiffness: 210,
  damping: 22,
};

const PAGE_DATA: OnboardingSlideType[] = [
  {
    tag: "TINY PLANNER",
    title: `Little plans,\nbig days.`,
    description:
      "Make time for what matters. Keep your tasks, reminders, and daily plans together.",
    vector: require("@src/assets/images/onboarding1.webp"),
    animation: require("@src/assets/animations/auth-onboarding-planner.json"),
  },
  {
    tag: "HEART DIARY",
    title: `A little room\nfor feelings.`,
    description:
      "Save moods and memories in your private diary, with the option to share an entry.",
    vector: require("@src/assets/images/onboarding2.webp"),
    animation: require("@src/assets/animations/auth-onboarding-diary.json"),
  },
  {
    tag: "LITTLE KITCHEN",
    title: `Good food,\nsmall joys.`,
    description:
      "Find recipes for the ingredients you have and plan meals you’ll look forward to.",
    vector: require("@src/assets/images/onboarding3.webp"),
    animation: require("@src/assets/animations/auth-onboarding-kitchen.json"),
  },
];

const Onboarding = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  const nav = useNavigation<AuthNavigationProp>();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  const onBack = () => {
    if (activeSlide === 0) {
      nav.goBack();
    } else {
      setActiveSlide((prev) => prev - 1);
    }
  };

  const onNext = () => {
    if (activeSlide === PAGE_DATA.length - 1) {
      nav.navigate("Register");
    } else {
      setActiveSlide((prev) => prev + 1);
    }
  };

  useEffect(() => {
    progress.value = reducedMotion
      ? activeSlide
      : withSpring(activeSlide, SLIDE_SPRING);
  }, [activeSlide, reducedMotion]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 47),
          paddingBottom: Math.max(insets.bottom + 16, 37),
        },
      ]}
    >
      <View style={styles.slideContainer}>
        {PAGE_DATA.map((item, index) => (
          <OnboardingSlide
            key={item.tag}
            slideData={item}
            isLast={index === PAGE_DATA.length - 1}
            index={index}
            progress={progress}
            contentLength={PAGE_DATA.length}
            isActive={index === activeSlide}
            onBack={onBack}
            onNext={onNext}
          />
        ))}
      </View>
    </View>
  );
};

export default Onboarding;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
    paddingHorizontal: 20,
  },
  slideContainer: {
    flex: 1,
  },
});
