import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { Lock } from "iconsax-react-nativejs";
import { colors } from "@src/styles/colors";

const DiarySkeleton = () => {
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
      accessibilityLabel="Opening your diary"
    >
      <View style={styles.statusBanner}>
        <View style={styles.iconWell}>
          <Lock size={18} color={colors["ink"]} />
        </View>
        <Text style={styles.statusText}>Opening your diary…</Text>
      </View>

      {[0, 1].map((item) => (
        <Animated.View key={item} style={[styles.skeletonCard, pulseStyle]}>
          <View style={styles.datePlaceholder} />
          <View style={styles.lines}>
            <View style={styles.titlePlaceholder} />
            <View style={styles.metaPlaceholder} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
};

export default DiarySkeleton;

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  statusBanner: {
    height: 60,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWell: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  statusText: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  skeletonCard: {
    height: 96,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  datePlaceholder: {
    width: 48,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors["cream"],
  },
  lines: {
    flex: 1,
    gap: 8,
  },
  titlePlaceholder: {
    width: 172,
    height: 12,
    borderRadius: 8,
    backgroundColor: colors["cream"],
  },
  metaPlaceholder: {
    width: 100,
    height: 12,
    borderRadius: 8,
    backgroundColor: colors["cream"],
  },
});
