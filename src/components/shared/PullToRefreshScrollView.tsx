import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollViewProps,
  StyleSheet,
  View,
} from "react-native";
import {
  GestureDetector,
  useNativeGesture,
  usePanGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import * as Haptics from "expo-haptics";
import Svg, { Circle } from "react-native-svg";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

const PILL_SIZE = 38;
// Intentional dead zone + high trigger distance so casual downward drags at the top never fire refresh.
const DEAD_ZONE = 36;
const TRIGGER_DRAG = 124;
const HOLD_OFFSET = 52;
const MAX_PULL = 68;
const REFRESH_START_FALLBACK_MS = 500;

type Props = Omit<ScrollViewProps, "refreshControl" | "onScroll"> & {
  refreshing: boolean;
  onRefresh: () => void;
  progressViewOffset?: number;
  indicatorColor?: string;
  enabled?: boolean;
};

const PullToRefreshScrollView = ({
  children,
  style,
  refreshing,
  onRefresh,
  progressViewOffset = 0,
  indicatorColor = colors["ink"],
  enabled = true,
  overScrollMode = "never",
  ...scrollProps
}: Props) => {
  const [isSpinning, setIsSpinning] = useState(false);

  const reducedMotion = useReducedMotion();
  const onRefreshRef = useRef(onRefresh);
  const refreshingRef = useRef(refreshing);
  const sawRefreshingTrueRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  onRefreshRef.current = onRefresh;
  refreshingRef.current = refreshing;

  const scrollY = useSharedValue(0);
  const pullDistance = useSharedValue(0);
  const canPull = useSharedValue(false);
  const thresholdCrossed = useSharedValue(false);
  const isRefreshingSV = useSharedValue(false);
  const enabledSV = useSharedValue(enabled);
  const reducedMotionSV = useSharedValue(Boolean(reducedMotion));

  enabledSV.value = enabled;
  reducedMotionSV.value = Boolean(reducedMotion);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const hideIndicator = useCallback(() => {
    clearFallbackTimer();
    sawRefreshingTrueRef.current = false;
    setIsSpinning(false);
    isRefreshingSV.value = false;
    pullDistance.value = reducedMotion
      ? 0
      : withTiming(0, {
          duration: motion.duration.stateChange,
          easing: motion.easing.exit,
        });
  }, [clearFallbackTimer, isRefreshingSV, pullDistance, reducedMotion]);

  const triggerHaptic = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const triggerRefresh = useCallback(() => {
    clearFallbackTimer();
    sawRefreshingTrueRef.current = refreshingRef.current;
    setIsSpinning(true);
    onRefreshRef.current();

    // Guard against cached/instant refetches where `refreshing` never flips true.
    fallbackTimerRef.current = setTimeout(() => {
      if (!refreshingRef.current) {
        hideIndicator();
      }
    }, REFRESH_START_FALLBACK_MS);
  }, [clearFallbackTimer, hideIndicator]);

  const handleScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const nativeScroll = useNativeGesture({
    shouldCancelWhenOutside: false,
  });

  const panGesture = usePanGesture({
    enabled,
    maxPointers: 1,
    activeOffsetY: DEAD_ZONE,
    failOffsetY: -10,
    failOffsetX: [-18, 18],
    onBegin: () => {
      canPull.value =
        enabledSV.value && !isRefreshingSV.value && scrollY.value <= 1;
      thresholdCrossed.value = false;
    },
    onUpdate: (event) => {
      if (!canPull.value || isRefreshingSV.value) return;

      if (scrollY.value > 2) {
        canPull.value = false;
        thresholdCrossed.value = false;
        pullDistance.value = 0;
        return;
      }

      const rawDrag = Math.max(0, event.translationY - DEAD_ZONE);
      const damped =
        rawDrag <= TRIGGER_DRAG
          ? (rawDrag / TRIGGER_DRAG) * HOLD_OFFSET
          : Math.min(
              MAX_PULL,
              HOLD_OFFSET + (rawDrag - TRIGGER_DRAG) * 0.16,
            );
      pullDistance.value = damped;

      const reached = rawDrag >= TRIGGER_DRAG;
      if (reached && !thresholdCrossed.value) {
        thresholdCrossed.value = true;
        scheduleOnRN(triggerHaptic);
      } else if (!reached && thresholdCrossed.value) {
        thresholdCrossed.value = false;
      }
    },
    onDeactivate: (event) => {
      if (
        !event.canceled &&
        canPull.value &&
        thresholdCrossed.value &&
        !isRefreshingSV.value
      ) {
        isRefreshingSV.value = true;
        pullDistance.value = reducedMotionSV.value
          ? HOLD_OFFSET
          : withTiming(HOLD_OFFSET, {
              duration: motion.duration.release,
              easing: motion.easing.enter,
            });
        scheduleOnRN(triggerRefresh);
      }
    },
    onFinalize: () => {
      canPull.value = false;
      thresholdCrossed.value = false;
      if (!isRefreshingSV.value && pullDistance.value > 0) {
        pullDistance.value = reducedMotionSV.value
          ? 0
          : withSpring(0, motion.spring.mascot);
      }
    },
  });

  const composedGesture = useSimultaneousGestures(panGesture, nativeScroll);

  const indicatorStyle = useAnimatedStyle(() => {
    const progress = Math.min(1, pullDistance.value / HOLD_OFFSET);
    const scale = isRefreshingSV.value
      ? 1
      : interpolate(
          pullDistance.value,
          [0, HOLD_OFFSET, MAX_PULL],
          [0.6, 1, 1.06],
          Extrapolation.CLAMP,
        );

    return {
      opacity: isRefreshingSV.value
        ? 1
        : interpolate(progress, [0, 0.2, 0.85], [0, 0.25, 1], Extrapolation.CLAMP),
      transform: [{ translateY: pullDistance.value }, { scale }],
    };
  });

  const arcStyle = useAnimatedStyle(() => {
    const deg = interpolate(
      pullDistance.value,
      [0, HOLD_OFFSET, MAX_PULL],
      [0, 300, 360],
      Extrapolation.CLAMP,
    );
    return {
      transform: [{ rotate: `${deg}deg` }],
    };
  });

  useEffect(() => {
    if (refreshing) {
      clearFallbackTimer();
      sawRefreshingTrueRef.current = true;
      return;
    }

    if (isSpinning && sawRefreshingTrueRef.current) {
      hideIndicator();
    }
  }, [clearFallbackTimer, hideIndicator, isSpinning, refreshing]);

  useEffect(() => clearFallbackTimer, [clearFallbackTimer]);

  return (
    <View style={[styles.wrapper, style]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.indicatorSlot,
          { top: progressViewOffset - PILL_SIZE },
          indicatorStyle,
        ]}
      >
        <View style={styles.indicatorPill}>
          {isSpinning ? (
            <ActivityIndicator size="small" color={indicatorColor} />
          ) : (
            <Animated.View style={arcStyle} pointerEvents="none">
              <Svg width={20} height={20} viewBox="0 0 20 20">
                <Circle
                  cx={10}
                  cy={10}
                  r={7.5}
                  stroke={indicatorColor}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeDasharray="34 48"
                  fill="none"
                />
              </Svg>
            </Animated.View>
          )}
        </View>
      </Animated.View>

      <GestureDetector gesture={composedGesture}>
        <Animated.ScrollView
          {...scrollProps}
          style={styles.scroll}
          overScrollMode={overScrollMode}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {children}
        </Animated.ScrollView>
      </GestureDetector>
    </View>
  );
};

export default PullToRefreshScrollView;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    overflow: "hidden",
  },
  scroll: {
    flex: 1,
  },
  indicatorSlot: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 20,
  },
  indicatorPill: {
    width: PILL_SIZE,
    height: PILL_SIZE,
    borderRadius: PILL_SIZE / 2,
    backgroundColor: colors["cream"],
    borderWidth: 1,
    borderColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: colors["ink"],
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
});
