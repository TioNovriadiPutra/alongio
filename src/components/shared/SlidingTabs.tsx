import { useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import type { Icon } from "iconsax-react-nativejs";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

export type SlidingTabItem<T extends string> = {
  key: T;
  label: string;
  Icon?: Icon;
};

type Props<T extends string> = {
  tabs: readonly SlidingTabItem<T>[];
  activeTab: T;
  onChange: (key: T) => void;
};

const TAB_BAR_PADDING = 4;

const SlidingTabs = <T extends string>({
  tabs,
  activeTab,
  onChange,
}: Props<T>) => {
  const [tabWidth, setTabWidth] = useState(0);

  const reducedMotion = useReducedMotion();
  const indicatorX = useSharedValue(0);
  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    const innerWidth = e.nativeEvent.layout.width - TAB_BAR_PADDING * 2;
    setTabWidth(innerWidth / tabs.length);
  };

  const handleSelect = (key: T) => {
    if (key === activeTab) return;
    Haptics.selectionAsync();
    if (tabWidth > 0) {
      const nextIndex = tabs.findIndex((tab) => tab.key === key);
      const targetX = nextIndex * tabWidth;
      indicatorX.value = reducedMotion
        ? targetX
        : withSpring(targetX, motion.spring.mascot);
    }
    onChange(key);
  };

  useEffect(() => {
    if (tabWidth === 0) return;
    const activeIndex = tabs.findIndex((tab) => tab.key === activeTab);
    const targetX = activeIndex * tabWidth;
    indicatorX.value = reducedMotion
      ? targetX
      : withSpring(targetX, motion.spring.mascot);
  }, [activeTab, tabs, tabWidth, reducedMotion, indicatorX]);

  return (
    <View style={styles.tabBar} onLayout={handleLayout}>
      {tabWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[styles.tabIndicator, { width: tabWidth }, indicatorStyle]}
        />
      )}

      {tabs.map(({ key, label, Icon: TabIcon }) => {
        const isActive = activeTab === key;

        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => handleSelect(key)}
            style={styles.tabButton}
          >
            {TabIcon && <TabIcon size={15} color={colors["ink"]} />}
            <Text numberOfLines={1} style={styles.tabLabel}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default SlidingTabs;

const styles = StyleSheet.create({
  tabBar: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    padding: TAB_BAR_PADDING,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
  },
  tabIndicator: {
    position: "absolute",
    top: TAB_BAR_PADDING,
    left: TAB_BAR_PADDING,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors["yellow"],
  },
  tabButton: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  tabLabel: {
    fontFamily: "DMBold",
    fontSize: 11,
    color: colors["ink"],
  },
});
