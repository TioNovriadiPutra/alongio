import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Svg, { Circle, Path } from "react-native-svg";
import { Calendar, Pause } from "iconsax-react-nativejs";
import { BackButton, PressableScale } from "@src/components/shared";
import useRoutineController, {
  usePlannerRoutines,
} from "@src/controllers/routineController";
import { getRoutineMonthProgress } from "@src/interfaces/routineInterface";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  PauseRoutineRouteProp,
} from "@src/utils/navigation";

const PauseRoutine = () => {
  const isLoading = useLoading((state) => state.show);

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<PauseRoutineRouteProp>();
  const { routines } = usePlannerRoutines();
  const { pauseRoutineService } = useRoutineController();

  const routine = routines.find((item) => item.id === route.params.id);

  const handleBack = () => {
    if (isLoading) return;
    nav.goBack();
  };

  if (!routine) {
    return (
      <View style={[styles.screen, { paddingTop: Math.max(insets.top, 44) }]}>
        <View style={styles.missingHeader}>
          <BackButton onPress={handleBack} />
          <Text style={styles.headerTitle}>Pause routine?</Text>
        </View>
        <View style={styles.missingBody}>
          <Text style={styles.missingText}>
            This routine is no longer available.
          </Text>
        </View>
      </View>
    );
  }

  const isPaused = routine.isPaused;
  const { completedCount } = getRoutineMonthProgress(routine);

  const handlePauseConfirm = () => {
    if (isLoading) return;
    pauseRoutineService({ id: routine.id, isPaused: true });
  };

  const handleResume = () => {
    if (isLoading) return;
    pauseRoutineService({ id: routine.id, isPaused: false });
  };

  const handleOpenHistory = () => {
    nav.navigate("RoutineHistory", { id: routine.id });
  };

  const handleBackToRoutines = () => {
    nav.navigate("MainApp", { screen: "Plans", params: { tab: "routines" } });
  };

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
          <BackButton onPress={handleBack} />
          <Text style={styles.headerTitle}>
            {isPaused ? "Routine paused" : "Pause routine?"}
          </Text>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.orbitWrap} pointerEvents="none">
            <Svg width={186} height={128} viewBox="0 0 186 128">
              <Circle
                cx={93}
                cy={64}
                r={isPaused ? 62 : 58}
                fill={isPaused ? colors["indigo"] : colors["yellow"]}
              />
              <Path
                d={
                  isPaused
                    ? "M169 50 C169 56.1 164.1 61 158 61 C164.1 61 169 65.9 169 72 C169 65.9 173.9 61 180 61 C173.9 61 169 56.1 169 50 Z"
                    : "M169 26 C169 32.1 164.1 37 158 37 C164.1 37 169 41.9 169 48 C169 41.9 173.9 37 180 37 C173.9 37 169 32.1 169 26 Z"
                }
                fill={isPaused ? colors["ink"] : colors["pink"]}
              />
            </Svg>

            <View style={styles.orbitIcon} pointerEvents="none">
              <Pause size={22} color={colors["ink"]} />
            </View>
          </View>

          {isPaused ? (
            <Text style={styles.pausedEyebrow}>FUTURE DATES PAUSED</Text>
          ) : (
            <Text style={styles.heroTitle}>A little breathing room.</Text>
          )}
        </View>

        {isPaused ? (
          <>
            <Text style={styles.routineName}>{routine.title}</Text>
            <Text style={styles.bodyCopy}>
              {`Future occurrences are paused. The ${completedCount} ${completedCount === 1 ? "check-in" : "check-ins"} you completed this month are still in your history.`}
            </Text>

            <PressableScale
              scaleTo={0.96}
              haptic
              style={styles.historyPill}
              onPress={handleOpenHistory}
              accessibilityRole="button"
              accessibilityLabel="View routine history"
            >
              <Calendar size={18} color={colors["ink"]} />
              <Text style={styles.historyPillLabel}>View routine history</Text>
            </PressableScale>
          </>
        ) : (
          <Text style={styles.bodyCopy}>
            {`Pause future occurrences of ${routine.title}. Your earlier check-ins and monthly history stay as they are.`}
          </Text>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        {isPaused ? (
          <>
            <PressableScale
              scaleTo={0.97}
              haptic
              disabled={isLoading}
              style={styles.primaryCta}
              onPress={handleBackToRoutines}
              accessibilityRole="button"
              accessibilityLabel="Back to routines"
            >
              <View style={styles.ctaIconWell}>
                <Svg width={20} height={20} viewBox="0 0 22 22">
                  <Path
                    d="M11 1 C11 7 7 11 1 11 C7 11 11 15 11 21 C11 15 15 11 21 11 C15 11 11 7 11 1 Z"
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              </View>
              <Text style={styles.primaryCtaLabel}>Back to routines</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.97}
              disabled={isLoading}
              style={styles.secondaryAction}
              onPress={handleResume}
              accessibilityRole="button"
              accessibilityState={{ disabled: isLoading, busy: isLoading }}
              accessibilityLabel="Resume routine"
            >
              <Text style={styles.secondaryActionLabel}>
                {isLoading ? "Resuming..." : "Resume routine"}
              </Text>
            </PressableScale>
          </>
        ) : (
          <>
            <PressableScale
              scaleTo={0.97}
              haptic
              disabled={isLoading}
              style={[
                styles.primaryCta,
                isLoading && styles.primaryCtaDisabled,
              ]}
              onPress={handlePauseConfirm}
              accessibilityRole="button"
              accessibilityState={{ disabled: isLoading, busy: isLoading }}
              accessibilityLabel="Pause future dates"
            >
              {isLoading ? (
                <ActivityIndicator size={18} color={colors["muted"]} />
              ) : (
                <View style={styles.ctaIconWell}>
                  <Svg width={20} height={20} viewBox="0 0 22 22">
                    <Path
                      d="M11 1 C11 7 7 11 1 11 C7 11 11 15 11 21 C11 15 15 11 21 11 C15 11 11 7 11 1 Z"
                      stroke={colors["ink"]}
                      strokeWidth={1.8}
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </Svg>
                </View>
              )}
              <Text
                style={[
                  styles.primaryCtaLabel,
                  isLoading && styles.primaryCtaLabelDisabled,
                ]}
              >
                {isLoading ? "Pausing..." : "Pause future dates"}
              </Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.97}
              disabled={isLoading}
              style={styles.secondaryAction}
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Keep schedule"
            >
              <Text style={styles.secondaryActionLabel}>Keep schedule</Text>
            </PressableScale>
          </>
        )}
      </View>
    </View>
  );
};

export default PauseRoutine;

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
    gap: 16,
    marginBottom: 24,
  },
  headerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  heroCard: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    paddingTop: 28,
    paddingBottom: 32,
    paddingHorizontal: 22,
  },
  orbitWrap: {
    alignSelf: "center",
    width: 186,
    height: 128,
    alignItems: "center",
    justifyContent: "center",
  },
  orbitIcon: {
    position: "absolute",
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    marginTop: 26,
    fontFamily: "SpaceBold",
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  pausedEyebrow: {
    marginTop: 34,
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  routineName: {
    marginTop: 28,
    fontFamily: "SpaceBold",
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  bodyCopy: {
    marginTop: 18,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 22,
    color: colors["ink"],
  },
  historyPill: {
    marginTop: 24,
    alignSelf: "flex-start",
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  historyPillLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors["cream"],
  },
  primaryCta: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryCtaDisabled: {
    backgroundColor: colors["lavender"],
  },
  ctaIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  primaryCtaLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  primaryCtaLabelDisabled: {
    color: colors["muted"],
  },
  secondaryAction: {
    marginTop: 10,
    width: "100%",
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryActionLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
