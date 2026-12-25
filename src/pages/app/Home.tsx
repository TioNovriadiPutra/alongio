import { useCallback, useEffect, useMemo } from "react";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import {
  MascotAnimation,
  PressableScale,
  PullToRefreshScrollView,
} from "@src/components/shared";
import { usePlannerTasks } from "@src/controllers/plannerController";
import {
  fromDateKey,
  getTaskMinutes,
  sortPlannerTasks,
  toDateKey,
} from "@src/interfaces/plannerInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import { AppNavigationProp } from "@src/utils/navigation";
import { dateFormatter } from "@src/utils/uiHelper";
import { Image } from "expo-image";
import {
  ArrowRight2,
  ArrowUp,
  Calendar,
  Notification,
} from "iconsax-react-nativejs";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PERSONAL_HERO_MASCOT = require("@src/assets/animations/home-personal-space-mascot.json");
const SHARED_HERO_MASCOT = require("@src/assets/animations/home-shared-space-mascots.json");

const PLAYFUL_SPRING = {
  mass: 1,
  stiffness: 200,
  damping: 18,
};

const Home = () => {
  const profile = useAuthStore((state) => state.profile);

  const isFocused = useIsFocused();
  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const headerAnim = useSharedValue(reducedMotion ? 1 : 0);
  const headlineAnim = useSharedValue(reducedMotion ? 1 : 0);
  const heroAnim = useSharedValue(reducedMotion ? 1 : 0);
  const plannerAnim = useSharedValue(reducedMotion ? 1 : 0);
  const gridAnim = useSharedValue(reducedMotion ? 1 : 0);
  const reminderAnim = useSharedValue(reducedMotion ? 1 : 0);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerAnim.value,
    transform: [{ translateY: interpolate(headerAnim.value, [0, 1], [-10, 0]) }],
  }));

  const headlineStyle = useAnimatedStyle(() => ({
    opacity: headlineAnim.value,
    transform: [{ translateY: interpolate(headlineAnim.value, [0, 1], [16, 0]) }],
  }));

  const heroStyle = useAnimatedStyle(() => ({
    opacity: heroAnim.value,
    transform: [
      { translateY: interpolate(heroAnim.value, [0, 1], [22, 0]) },
      { scale: interpolate(heroAnim.value, [0, 1], [0.94, 1]) },
    ],
  }));

  const plannerStyle = useAnimatedStyle(() => ({
    opacity: plannerAnim.value,
    transform: [{ translateY: interpolate(plannerAnim.value, [0, 1], [20, 0]) }],
  }));

  const gridStyle = useAnimatedStyle(() => ({
    opacity: gridAnim.value,
    transform: [{ translateY: interpolate(gridAnim.value, [0, 1], [22, 0]) }],
  }));

  const reminderStyle = useAnimatedStyle(() => ({
    opacity: reminderAnim.value,
    transform: [{ translateY: interpolate(reminderAnim.value, [0, 1], [20, 0]) }],
  }));
  const {
    tasks,
    isLoading: isTasksLoading,
    isRefetching: isTasksRefetching,
    isError: isTasksError,
    refetch: refetchTasks,
  } = usePlannerTasks();

  const isPersonalMode = (profile?.mode ?? "personal") === "personal";

  const { today, nextReminder, reminderDetail } = useMemo(() => {
    const now = new Date();
    const todayKey = toDateKey(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const scopedTasks = isPersonalMode
      ? tasks.filter((task) => task.visibility === "Personal")
      : tasks;
    const upcoming = sortPlannerTasks(
      scopedTasks.filter((task) => !task.isCompleted && task.dateKey >= todayKey),
    );
    const todayTasks = upcoming.filter((task) => task.dateKey === todayKey);
    const picked =
      todayTasks.find((task) => getTaskMinutes(task.time) >= nowMinutes) ??
      todayTasks[0] ??
      upcoming[0] ??
      null;

    if (!picked) {
      return {
        today: now,
        nextReminder: null,
        reminderDetail: isTasksError
          ? "Couldn’t load plans · Tap to retry"
          : isTasksLoading
            ? "Checking today’s plans…"
            : "All clear for now · Add a plan",
      };
    }

    const whenLabel =
      picked.dateKey === todayKey
        ? picked.time ?? "Today"
        : `${dateFormatter(fromDateKey(picked.dateKey), "EEE, d MMM")}${picked.time ? `, ${picked.time}` : ""}`;

    return {
      today: now,
      nextReminder: picked,
      reminderDetail: `${picked.title} · ${whenLabel}`,
    };
  }, [isFocused, isPersonalMode, isTasksError, isTasksLoading, tasks]);

  const firstName = profile?.username?.trim().split(/\s+/)[0];
  const headlineTitle = isPersonalMode
    ? firstName
      ? `Hello, ${firstName}!`
      : "Hello, there!"
    : "Hello, lovebirds!";
  const headlineSubtitle = isPersonalMode
    ? "Take today at your own pace."
    : "Let’s make today a good day.";
  const heroEyebrow = isPersonalMode
    ? "YOUR PERSONAL SPACE"
    : "YOUR SHARED SPACE";
  const heroTitle = isPersonalMode
    ? "Little days,\nyour way."
    : "Life is\nbetter in two.";
  const heroButtonLabel = isPersonalMode ? "My space" : "Our space";

  // shortcut: opens NotificationSettings until Little Updates inbox screen is built
  const handleOpenNotifications = useCallback(() => {
    nav.navigate("NotificationSettings");
  }, [nav]);

  const handleOpenSpace = useCallback(() => {
    nav.navigate(isPersonalMode ? "Me" : "Us");
  }, [isPersonalMode, nav]);

  const handleOpenPlans = useCallback(() => {
    nav.navigate("Plans");
  }, [nav]);

  const handleOpenHeartDiary = useCallback(() => {
    nav.navigate("HeartDiary");
  }, [nav]);

  const handleOpenLittleSparks = useCallback(() => {
    nav.navigate("LittleSparks", {
      tab: isPersonalMode ? "personal" : "shared",
    });
  }, [isPersonalMode, nav]);

  const handleOpenReminder = useCallback(() => {
    if (nextReminder) {
      nav.navigate("PlanDetail", { id: nextReminder.id });
      return;
    }
    if (isTasksError) {
      void refetchTasks();
      return;
    }
    nav.navigate("AddPlan");
  }, [isTasksError, nav, nextReminder, refetchTasks]);

  const handleRefresh = useCallback(() => {
    void refetchTasks();
  }, [refetchTasks]);

  useEffect(() => {
    if (reducedMotion) {
      headerAnim.value = 1;
      headlineAnim.value = 1;
      heroAnim.value = 1;
      plannerAnim.value = 1;
      gridAnim.value = 1;
      reminderAnim.value = 1;
      return;
    }

    headerAnim.value = withTiming(1, {
      duration: 280,
      easing: motion.easing.enter,
    });
    headlineAnim.value = withDelay(50, withSpring(1, motion.spring.mascot));
    heroAnim.value = withDelay(110, withSpring(1, PLAYFUL_SPRING));
    plannerAnim.value = withDelay(180, withSpring(1, motion.spring.mascot));
    gridAnim.value = withDelay(240, withSpring(1, motion.spring.mascot));
    reminderAnim.value = withDelay(300, withSpring(1, motion.spring.mascot));
  }, [
    gridAnim,
    headerAnim,
    headlineAnim,
    heroAnim,
    plannerAnim,
    reducedMotion,
    reminderAnim,
  ]);

  return (
    <PullToRefreshScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top + 8, 44),
        paddingBottom: 112 + insets.bottom,
      }}
      showsVerticalScrollIndicator={false}
      refreshing={isTasksRefetching}
      onRefresh={handleRefresh}
      progressViewOffset={Math.max(insets.top + 8, 44)}
    >
      <Animated.View style={[styles.header, headerStyle]}>
        <Image
          source={require("@src/assets/images/logoFull.webp")}
          style={styles.logo}
          contentFit="contain"
          contentPosition="center"
        />

        <TouchableOpacity
          style={styles.notifButton}
          onPress={handleOpenNotifications}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <Notification size={17} color={colors["ink"]} />
        </TouchableOpacity>
      </Animated.View>

      <Animated.View style={[styles.headline, headlineStyle]}>
        <Text style={styles.date}>{dateFormatter(today).toUpperCase()}</Text>

        <Text style={styles.headlineTitle} numberOfLines={1} adjustsFontSizeToFit>
          {headlineTitle}
        </Text>

        <Text style={styles.headlineSubTitle}>{headlineSubtitle}</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.heroCard,
          {
            backgroundColor: isPersonalMode
              ? colors["green"]
              : colors["indigo"],
          },
          heroStyle,
        ]}
      >
        <MascotAnimation
          key={isPersonalMode ? "personal" : "couple"}
          source={isPersonalMode ? PERSONAL_HERO_MASCOT : SHARED_HERO_MASCOT}
          aspectRatio={354 / 163}
          borderRadius={24}
          isActive={isFocused}
          tapToReplay
        />

        <View
          style={[StyleSheet.absoluteFill, styles.heroOverlay]}
          pointerEvents="box-none"
        >
          <View style={styles.heroCopy} pointerEvents="none">
            <Text style={styles.heroEyebrow}>{heroEyebrow}</Text>

            <Text style={styles.heroTitle}>{heroTitle}</Text>
          </View>

          <PressableScale
            scaleTo={0.93}
            haptic
            containerStyle={styles.heroButtonHitArea}
            style={styles.heroButton}
            onPress={handleOpenSpace}
            accessibilityRole="button"
            accessibilityLabel={heroButtonLabel}
          >
            <Text style={styles.heroButtonText}>{heroButtonLabel}</Text>

            <ArrowUp
              size={14}
              color={colors["cream"]}
              style={{ transform: [{ rotate: "45deg" }] }}
            />
          </PressableScale>
        </View>
      </Animated.View>

      <View style={styles.contentContainer}>
        <Animated.View style={[styles.plannerSection, plannerStyle]}>
          <Text style={styles.contentTitle}>Your little things.</Text>

          <PressableScale
            haptic
            style={styles.plannerCard}
            onPress={handleOpenPlans}
            accessibilityRole="button"
            accessibilityLabel="Tiny Planner, Little plans, big days."
          >
            <View style={styles.plannerLeft}>
              <ArrowUp
                size={20}
                strokeWidth={2.45}
                color={colors["ink"]}
                style={{ transform: [{ rotate: "45deg" }] }}
              />

              <View style={styles.plannerTextGroup}>
                <Text style={styles.plannerTitle}>Tiny Planner</Text>
                <Text style={styles.plannerSubtitle}>
                  Little plans, big days.
                </Text>
              </View>
            </View>

            <Image
              source={require("@src/assets/images/homePlanner.webp")}
              style={styles.plannerIllustration}
              contentFit="contain"
            />
          </PressableScale>
        </Animated.View>

        <Animated.View style={[styles.grid, gridStyle]}>
          <PressableScale
            haptic
            containerStyle={{ flex: 1 }}
            style={[styles.gridButton, { backgroundColor: colors["pink"] }]}
            onPress={handleOpenHeartDiary}
            accessibilityRole="button"
            accessibilityLabel="Heart Diary, Dear little heart."
          >
            <ArrowUp
              size={20}
              strokeWidth={2.45}
              color={colors["ink"]}
              style={[styles.arrow, { transform: [{ rotate: "45deg" }] }]}
            />

            <Image
              source={require("@src/assets/images/homeDiary.webp")}
              style={styles.gridButtonIllustration}
              contentFit="contain"
            />

            <View style={styles.gridDescription}>
              <Text style={styles.gridTitle}>Heart Diary</Text>

              <Text style={styles.gridSubTitle}>Dear little heart.</Text>
            </View>
          </PressableScale>

          <PressableScale
            haptic
            containerStyle={{ flex: 1 }}
            style={[styles.gridButton, { backgroundColor: colors["green"] }]}
            onPress={handleOpenLittleSparks}
            accessibilityRole="button"
            accessibilityLabel="Little Sparks, Spark deeper bonds."
          >
            <ArrowUp
              size={20}
              strokeWidth={2.45}
              color={colors["ink"]}
              style={[styles.arrow, { transform: [{ rotate: "45deg" }] }]}
            />

            <Image
              source={require("@src/assets/images/homeSparks.webp")}
              style={styles.gridButtonIllustration}
              contentFit="contain"
            />

            <View style={styles.gridDescription}>
              <Text style={styles.gridTitle}>Little Sparks</Text>

              <Text style={styles.gridSubTitle}>Spark deeper bonds.</Text>
            </View>
          </PressableScale>
        </Animated.View>

        <Animated.View style={reminderStyle}>
          <PressableScale
            scaleTo={0.98}
            haptic
            style={styles.reminderCard}
            onPress={handleOpenReminder}
            accessibilityRole="button"
            accessibilityLabel={`A little reminder, ${reminderDetail}`}
          >
            <View style={styles.reminderIconBadge}>
              <Calendar size={20} color={colors["ink"]} />
            </View>

            <View style={styles.reminderText}>
              <Text style={styles.reminderTitle}>A little reminder</Text>
              <Text style={styles.reminderDetail} numberOfLines={1}>
                {reminderDetail}
              </Text>
            </View>

            <ArrowRight2 size={16} color={colors["ink"]} />
          </PressableScale>
        </Animated.View>
      </View>
    </PullToRefreshScrollView>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  logo: {
    width: 125,
    height: 45,
  },
  notifButton: {
    width: 40,
    height: 40,
    backgroundColor: colors["lavender"],
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headline: {
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  date: {
    fontFamily: "DMBold",
    fontSize: 11,
    color: colors["muted"],
    letterSpacing: 0.85,
  },
  headlineTitle: {
    fontFamily: "SpaceBold",
    fontSize: 33,
    letterSpacing: -1.25,
    color: colors["ink"],
  },
  headlineSubTitle: {
    fontFamily: "DMRegular",
    fontSize: 14,
    color: colors["muted"],
  },
  heroCard: {
    position: "relative",
    width: "100%",
    minHeight: 158,
    justifyContent: "flex-end",
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: colors["indigo"],
    marginBottom: 12,
  },
  heroOverlay: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  heroCopy: {
    maxWidth: "56%",
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 1.1,
    color: colors["ink"],
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: "SpaceBold",
    fontSize: 23,
    lineHeight: 27,
    letterSpacing: -0.6,
    color: colors["ink"],
  },
  heroButtonHitArea: {
    paddingVertical: 8,
    marginVertical: -8,
    paddingRight: 8,
  },
  heroButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors["ink"],
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  heroButtonText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["cream"],
  },
  contentContainer: {
    gap: 8,
  },
  plannerSection: {
    gap: 8,
  },
  contentTitle: {
    fontFamily: "SpaceBold",
    fontSize: 23,
    color: colors["ink"],
    letterSpacing: -0.7,
  },
  plannerCard: {
    width: "100%",
    minHeight: 128,
    backgroundColor: colors["yellow"],
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  plannerLeft: {
    flex: 1,
    paddingRight: 8,
  },
  plannerTextGroup: {
    gap: 2,
  },
  plannerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 25,
    letterSpacing: -0.8,
    color: colors["ink"],
  },
  plannerSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["ink"],
  },
  plannerIllustration: {
    width: 127.5,
    height: 99.14,
  },
  grid: {
    flexDirection: "row",
    gap: 8,
  },
  gridButton: {
    flex: 1,
    backgroundColor: colors["yellow"],
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  gridButtonIllustration: {
    width: 123,
    height: 75,
    alignSelf: "center",
  },
  gridDescription: {
    gap: 2,
    marginTop: 3.28,
  },
  gridTitle: {
    fontFamily: "SpaceBold",
    fontSize: 19.5,
    color: colors["ink"],
    letterSpacing: -0.55,
  },
  gridSubTitle: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["ink"],
  },
  arrow: {
    position: "absolute",
    top: 20,
    left: 18,
  },
  reminderCard: {
    marginTop: 4,
    minHeight: 62,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  reminderIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  reminderText: {
    flex: 1,
    gap: 2,
  },
  reminderTitle: {
    fontFamily: "SpaceBold",
    fontSize: 16.5,
    letterSpacing: -0.35,
    color: colors["ink"],
  },
  reminderDetail: {
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["muted"],
  },
});
