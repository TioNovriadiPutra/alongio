import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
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

const SparksSkeleton = () => {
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

  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading today's sparks"
    >
      <Animated.View style={[styles.heroSkeleton, pulseStyle]}>
        <View style={styles.heroPill} />
        <View style={styles.heroLineWide} />
        <View style={styles.heroLineShort} />
        <View style={styles.heroCta} />
      </Animated.View>

      <Animated.View style={[styles.vibeRow, pulseStyle]}>
        <View style={styles.vibeChip} />
        <View style={styles.vibeChipWide} />
        <View style={styles.vibeChip} />
        <View style={styles.vibeChipWide} />
      </Animated.View>

      <Animated.View style={[styles.magicSkeleton, pulseStyle]}>
        <View style={styles.magicIcon} />
        <View style={styles.lines}>
          <View style={styles.magicTitle} />
          <View style={styles.magicSubtitle} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.sectionHeading, pulseStyle]} />

      {[0, 1].map((idx) => (
        <Animated.View key={idx} style={[styles.rowSkeleton, pulseStyle]}>
          <View style={styles.rowIcon} />
          <View style={styles.lines}>
            <View style={styles.rowTitle} />
            <View style={styles.rowSubtitle} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
};

export default SparksSkeleton;

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  heroSkeleton: {
    borderRadius: 24,
    backgroundColor: colors["green"],
    padding: 18,
    gap: 14,
  },
  heroPill: {
    width: 130,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    opacity: 0.72,
  },
  heroLineWide: {
    width: "82%",
    height: 22,
    borderRadius: 11,
    backgroundColor: colors["cream"],
    opacity: 0.72,
  },
  heroLineShort: {
    width: "58%",
    height: 22,
    borderRadius: 11,
    backgroundColor: colors["cream"],
    opacity: 0.72,
  },
  heroCta: {
    marginTop: 8,
    width: "100%",
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["cream"],
    opacity: 0.55,
  },
  vibeRow: {
    flexDirection: "row",
    gap: 8,
  },
  vibeChip: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
  },
  vibeChipWide: {
    flex: 1.25,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
  },
  magicSkeleton: {
    height: 82,
    borderRadius: 22,
    backgroundColor: colors["yellow"],
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  magicIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors["cream"],
    opacity: 0.8,
  },
  lines: {
    flex: 1,
    gap: 8,
  },
  magicTitle: {
    width: "68%",
    height: 14,
    borderRadius: 7,
    backgroundColor: colors["cream"],
    opacity: 0.8,
  },
  magicSubtitle: {
    width: "46%",
    height: 12,
    borderRadius: 6,
    backgroundColor: colors["cream"],
    opacity: 0.72,
  },
  sectionHeading: {
    marginTop: 4,
    width: 144,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors["lavender"],
  },
  rowSkeleton: {
    height: 70,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    opacity: 0.85,
  },
  rowTitle: {
    width: "62%",
    height: 14,
    borderRadius: 7,
    backgroundColor: colors["cream"],
    opacity: 0.85,
  },
  rowSubtitle: {
    width: "38%",
    height: 11,
    borderRadius: 6,
    backgroundColor: colors["cream"],
    opacity: 0.72,
  },
});
