import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useCallback, useEffect, useRef } from "react";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import {
  CloseCircle,
  InfoCircle,
  TickCircle,
  Warning2,
} from "iconsax-react-nativejs";
import Animated, {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const Toast = () => {
  const { show, type, message, hideToast } = useToast();

  const autoHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cleanupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toastAnim = useSharedValue(0);

  const toastAnimatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(toastAnim.value, [0, 1], [-100, 0]);

    return {
      transform: [{ translateY: `${translateY}%` }],
      opacity: toastAnim.value,
    };
  });

  const clearTimers = useCallback(() => {
    if (autoHideTimerRef.current) {
      clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
    if (cleanupTimerRef.current) {
      clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    clearTimers();

    cancelAnimation(toastAnim);

    toastAnim.value = withTiming(0, { duration: 220 });

    cleanupTimerRef.current = setTimeout(() => {
      hideToast();
    }, 220);
  }, [clearTimers, hideToast, toastAnim]);

  useEffect(() => {
    if (show) {
      clearTimers();
      cancelAnimation(toastAnim);
      toastAnim.value = withTiming(1, { duration: 300 });

      autoHideTimerRef.current = setTimeout(() => {
        handleClose();
      }, 4000);
    }

    return clearTimers;
  }, [show, message, type]);

  return (
    <Animated.View
      pointerEvents={show ? "auto" : "none"}
      style={[
        styles.container,
        {
          backgroundColor:
            type === "success"
              ? colors["green"]
              : type === "info"
                ? colors["lavender"]
                : colors["pink"],
        },
        toastAnimatedStyle,
      ]}
    >
      <View style={styles.box}>
        {type === "success" ? (
          <TickCircle size={16} color={colors["ink"]} />
        ) : type === "info" ? (
          <InfoCircle size={16} color={colors["ink"]} />
        ) : (
          <Warning2 size={16} color={colors["ink"]} />
        )}
      </View>

      <Text style={styles.message}>{message}</Text>

      <TouchableOpacity onPress={handleClose} hitSlop={12}>
        <CloseCircle size={16} color={colors["ink"]} />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default Toast;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 52,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    zIndex: 998,
  },
  box: {
    width: 32,
    height: 32,
    backgroundColor: colors["cream"],
    borderWidth: 1,
    borderColor: colors["ink"],
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
    lineHeight: 20,
  },
});
