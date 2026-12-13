import { useEffect } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { format } from "date-fns";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Lock,
  Notification,
  Profile2User,
} from "iconsax-react-nativejs";
import {
  BackButton,
  PressableScale,
  SharedPartnerMark,
} from "@src/components/shared";
import { TaskDetailHeroArt } from "@src/components/custom";
import usePlannerController, {
  usePlannerTasks,
} from "@src/controllers/plannerController";
import { fromDateKey } from "@src/interfaces/plannerInterface";
import { useTaskSync } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import { AppNavigationProp, PlanDetailRouteProp } from "@src/utils/navigation";

const PlanDetail = () => {
  const syncingIds = useTaskSync((state) => state.syncingIds);

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<PlanDetailRouteProp>();
  const { tasks } = usePlannerTasks();
  const { toggleTaskService } = usePlannerController();
  const reducedMotion = useReducedMotion();

  const isSyncing = Boolean(syncingIds[route.params.id]);

  const task = tasks.find((item) => item.id === route.params.id);
  const isCompleted = task?.isCompleted ?? false;
  const isShared = task?.visibility === "Shared";
  const restingHeroColor = isShared ? colors["yellow"] : colors["lavender"];

  const progress = useSharedValue(isCompleted ? 1 : 0);
  const heroScale = useSharedValue(1);

  const heroCardStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [restingHeroColor, colors["green"]]
    ),
    transform: [{ scale: heroScale.value }],
  }));

  const ctaButtonStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors["green"], colors["cream"]]
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      ["rgba(41, 39, 43, 0)", colors["ink"]]
    ),
  }));

  const ctaIconWellStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors["cream"], colors["lavender"]]
    ),
  }));

  const handleBack = () => {
    nav.goBack();
  };

  const handleEdit = () => {
    if (!task) return;
    nav.navigate("EditPlan", { id: task.id });
  };

  const handleToggleComplete = () => {
    if (!task || isSyncing) return;
    const nextCompleted = !isCompleted;
    toggleTaskService({ id: task.id, isCompleted: nextCompleted });

    if (nextCompleted) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (!reducedMotion) {
        heroScale.value = withSequence(
          withTiming(1.025, {
            duration: motion.duration.stateChange,
            easing: motion.easing.enter,
          }),
          withSpring(1, motion.spring.mascot)
        );
      }
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  useEffect(() => {
    const target = isCompleted ? 1 : 0;
    if (reducedMotion) {
      progress.value = target;
      return;
    }

    progress.value = withTiming(target, {
      duration: isCompleted ? motion.duration.celebration : 340,
      easing: isCompleted ? motion.easing.enter : motion.easing.exit,
    });
  }, [isCompleted, progress, reducedMotion]);

  if (!task) {
    return (
      <View style={[styles.screen, { paddingTop: Math.max(insets.top, 44) }]}>
        <View style={styles.missingHeader}>
          <BackButton onPress={handleBack} />
          <Text style={styles.headerTitle}>Task details</Text>
        </View>
        <View style={styles.missingBody}>
          <Text style={styles.missingText}>This task is no longer available.</Text>
        </View>
      </View>
    );
  }

  const metadataRows = [
    {
      key: "date",
      label: "Date",
      value: format(fromDateKey(task.dateKey), "EEE, MMM d"),
      wellColor: colors["yellow"],
      Icon: Calendar,
    },
    {
      key: "time",
      label: "Time",
      value: task.time ?? "No time",
      wellColor: colors["lavender"],
      Icon: Clock,
    },
    {
      key: "reminder",
      label: "Reminder",
      value: task.reminder,
      wellColor: colors["pink"],
      Icon: Notification,
    },
    {
      key: "visibility",
      label: "Visibility",
      value: task.visibility,
      wellColor: isShared ? colors["green"] : colors["lavender"],
      Icon: isShared ? Profile2User : Lock,
    },
  ];

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 44) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <BackButton onPress={handleBack} />
            <Text style={styles.headerTitle}>Task details</Text>
          </View>

          <PressableScale
            scaleTo={0.94}
            haptic
            style={styles.editButton}
            onPress={handleEdit}
            accessibilityRole="button"
            accessibilityLabel="Edit task"
          >
            <Text style={styles.editLabel}>Edit</Text>
          </PressableScale>
        </View>

        <Animated.View style={[styles.heroCard, heroCardStyle]}>
          <View style={styles.heroText}>
            <View style={styles.heroEyebrowRow}>
              <Text style={styles.heroEyebrow}>
                {isCompleted
                  ? "COMPLETED"
                  : isShared
                    ? "SHARED TASK"
                    : "PERSONAL TASK"}
              </Text>
              {isShared && <SharedPartnerMark />}
            </View>

            <Text style={styles.heroTitle}>{task.title}</Text>
          </View>

          <TaskDetailHeroArt progress={progress} />
        </Animated.View>

        <View style={styles.metadataList}>
          {metadataRows.map(({ key, label, value, wellColor, Icon }) => (
            <View key={key} style={styles.metadataRow}>
              <View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, styles.metadataRowBg]}
              />

              <View
                style={[
                  styles.metadataIconWell,
                  { backgroundColor: wellColor },
                ]}
              >
                <Icon size={18} color={colors["ink"]} />
              </View>

              <View style={styles.metadataContent}>
                <Text style={styles.metadataLabel}>{label}</Text>
                <Text style={styles.metadataValue}>{value}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.notesCard}>
          <View style={styles.notesFold} pointerEvents="none">
            <Svg width={39} height={38} viewBox="0 0 39 38">
              <Path d="M0 0 L39 0 L39 38 Z" fill={colors["indigo"]} />
            </Svg>
          </View>

          <Text style={styles.notesTitle}>Notes</Text>
          <Text
            style={[styles.notesBody, !task.notes && styles.notesEmpty]}
          >
            {task.notes || "No notes added."}
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        <PressableScale
          scaleTo={0.97}
          disabled={isSyncing}
          onPress={handleToggleComplete}
          accessibilityRole="button"
          accessibilityState={{ disabled: isSyncing, busy: isSyncing }}
          accessibilityLabel={
            isCompleted ? "Mark incomplete" : "Mark complete"
          }
        >
          <Animated.View style={[styles.actionCta, ctaButtonStyle]}>
            <Animated.View style={[styles.actionIconWell, ctaIconWellStyle]}>
              {isSyncing ? (
                <ActivityIndicator size="small" color={colors["ink"]} />
              ) : isCompleted ? (
                <ArrowLeft size={18} color={colors["ink"]} />
              ) : (
                <Svg width={16} height={12} viewBox="0 0 18 13">
                  <Path
                    d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                    stroke={colors["ink"]}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              )}
            </Animated.View>

            <Text style={styles.actionLabel}>
              {isSyncing
                ? "Saving..."
                : isCompleted
                  ? "Mark incomplete"
                  : "Mark complete"}
            </Text>
          </Animated.View>
        </PressableScale>
      </View>
    </View>
  );
};

export default PlanDetail;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  missingHeader: {
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  missingBody: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  missingText: {
    fontFamily: "DMRegular",
    fontSize: 15,
    color: colors["muted"],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  headerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  editButton: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  editLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  heroCard: {
    width: "100%",
    minHeight: 166,
    borderRadius: 24,
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingVertical: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  heroText: {
    flex: 1,
    alignSelf: "flex-start",
  },
  heroEyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 18,
    color: colors["ink"],
  },
  heroTitle: {
    marginTop: 13,
    fontFamily: "SpaceBold",
    fontSize: 33,
    lineHeight: 39,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  metadataList: {
    marginTop: 28,
    gap: 5,
  },
  metadataRow: {
    height: 50,
    borderRadius: 12,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 8,
    paddingRight: 16,
  },
  metadataRowBg: {
    backgroundColor: colors["lavender"],
    opacity: 0.28,
  },
  metadataIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  metadataContent: {
    flex: 1,
    marginLeft: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  metadataLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  metadataValue: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  notesCard: {
    marginTop: 16,
    width: "100%",
    minHeight: 116,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  notesFold: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  notesTitle: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  notesBody: {
    marginTop: 10,
    paddingRight: 20,
    fontFamily: "DMRegular",
    fontSize: 16,
    lineHeight: 22,
    color: colors["ink"],
  },
  notesEmpty: {
    color: colors["muted"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors["cream"],
  },
  actionCta: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
