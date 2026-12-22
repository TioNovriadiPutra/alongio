import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Add, Calendar, Clock } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import { RoutineCheckInModal, RoutinesHeroArt } from "@src/components/custom";
import { useCoupleSpace } from "@src/controllers/coupleController";
import useRoutineController, {
  routineCheckInSyncKey,
  usePlannerRoutines,
  useRoutineOccurrence,
} from "@src/controllers/routineController";
import { toDateKey } from "@src/interfaces/plannerInterface";
import {
  formatRoutineSchedule,
  getRoutineMonthProgress,
  isRoutineScheduledOnDate,
} from "@src/interfaces/routineInterface";
import { useAuthStore } from "@src/stores/authStore";
import { useTaskSync } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  RoutineDetailRouteProp,
} from "@src/utils/navigation";

const RoutineDetail = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);

  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const syncingIds = useTaskSync((state) => state.syncingIds);

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<RoutineDetailRouteProp>();
  const { routines } = usePlannerRoutines();
  const { partner, partnerFirstName } = useCoupleSpace();
  const { checkInRoutineAsync, isCheckingIn } = useRoutineController();

  const routine = routines.find((item) => item.id === route.params.id);
  const today = new Date();
  const todayKey = toDateKey(today);
  const { occurrence: todayOccurrence } = useRoutineOccurrence(
    routine?.id,
    todayKey,
    routine?.visibility,
  );

  const handleBack = () => {
    nav.goBack();
  };

  const handleEdit = () => {
    if (!routine) return;
    nav.navigate("EditRoutine", { id: routine.id });
  };

  const handleOpenHistory = () => {
    if (!routine) return;
    nav.navigate("RoutineHistory", { id: routine.id });
  };

  if (!routine) {
    return (
      <View style={[styles.screen, { paddingTop: Math.max(insets.top, 44) }]}>
        <ScreenHeader title="Routine details" />
        <View style={styles.missingBody}>
          <Text style={styles.missingText}>
            This routine is no longer available.
          </Text>
        </View>
      </View>
    );
  }

  const isPersonal = routine.visibility === "Personal";
  const isEitherMode = !isPersonal && routine.completion === "Either partner";
  const isPaused = routine.isPaused;
  const isScheduledToday =
    !isPaused && isRoutineScheduledOnDate(routine.repeats, today);
  const isCheckInSyncing =
    isSubmitting ||
    isCheckingIn ||
    Boolean(syncingIds[routineCheckInSyncKey(routine.id, todayKey)]);
  const completedBy = todayOccurrence?.completedBy ?? [];
  const partnerUid = partner?.uid ?? null;
  const myCheckedIn = isPersonal
    ? routine.completedDates.includes(todayKey)
    : Boolean(uid && completedBy.includes(uid));
  const partnerCheckedIn =
    !isPersonal &&
    Boolean(
      partnerUid
        ? completedBy.includes(partnerUid)
        : completedBy.some((id) => id !== uid),
    );
  const isOccurrenceComplete = isPersonal
    ? myCheckedIn
    : todayOccurrence
      ? todayOccurrence.completed
      : routine.completedDates.includes(todayKey);
  const isCheckedIn = !isCheckInSyncing && myCheckedIn;
  const isSharedComplete = !isCheckInSyncing && !isPersonal && isOccurrenceComplete;
  const isEitherComplete = isSharedComplete && isEitherMode;
  const eitherCompletedByMe =
    isEitherComplete && (myCheckedIn || !partnerCheckedIn);
  const baseSchedule = formatRoutineSchedule(routine);
  const scheduleLabel = isPaused ? `Paused · ${baseSchedule}` : baseSchedule;
  const { monthYearLabel, completedCount, totalCount, percent } =
    getRoutineMonthProgress(routine, today);
  const partnerName = partnerFirstName;
  const completionModeLabel = isEitherMode
    ? "Either partner can check in"
    : "Both partners check in";
  const sharedHelperCopy = isEitherComplete
    ? eitherCompletedByMe
      ? "Either partner can finish an occurrence. You checked in for this one."
      : `Either partner can finish an occurrence. ${partnerName} checked in for this one.`
    : isSharedComplete
      ? "You both checked in. This occurrence is complete."
      : isCheckedIn
        ? `You’re checked in. ${partnerName} can check in when ready.`
        : isEitherMode
          ? "Either of you can check in to finish today’s routine."
          : partnerCheckedIn
            ? `${partnerName} already checked in. Check in when you’re ready.`
            : `Your check-in is separate from ${partnerName}’s.`;

  const handleOpenSharedCheckIn = () => {
    if (isCheckInSyncing) return;
    setShowCheckInModal(true);
  };

  const handleCloseSharedCheckIn = () => {
    if (isCheckInSyncing) return;
    setShowCheckInModal(false);
  };

  const handleCheckIn = async () => {
    if (isCheckInSyncing) return;
    const startedAt = __DEV__ ? Date.now() : 0;
    if (__DEV__) {
      console.log("[RoutineDetail] check-in tapped:", routine.id, routine.visibility);
    }
    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const ok = await checkInRoutineAsync({
        routineId: routine.id,
        dateKey: todayKey,
        completed: true,
        visibility: routine.visibility,
        immediate: true,
      });
      if (ok) {
        setShowCheckInModal(false);
      }
    } finally {
      setIsSubmitting(false);
      if (__DEV__) {
        console.log(
          `[RoutineDetail] check-in finished in ${Date.now() - startedAt}ms`,
        );
      }
    }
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
        <ScreenHeader
          title="Routine details"
          style={styles.header}
          right={
            <PressableScale
              scaleTo={0.94}
              haptic
              style={styles.editButton}
              onPress={handleEdit}
              accessibilityRole="button"
              accessibilityLabel="Edit routine"
            >
              <Text style={styles.editLabel}>Edit</Text>
            </PressableScale>
          }
        />

        <View style={[styles.heroCard, isPersonal && styles.heroCardPersonal]}>
          {isPersonal ? (
            <View style={styles.personalHeroArt} pointerEvents="none">
              <Svg width={72} height={100} viewBox="0 0 72 100">
                <Circle cx={38} cy={38} r={22} fill={colors["pink"]} />
                <Circle cx={30.5} cy={33.5} r={2} fill={colors["ink"]} />
                <Circle cx={45.5} cy={33.5} r={2} fill={colors["ink"]} />
                <Path
                  d="M31.5 40 Q38 46.5 44.5 40"
                  stroke={colors["ink"]}
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
                {isCheckedIn && (
                  <Path
                    d="M52 74 C52 80 48 84 42 84 C48 84 52 88 52 94 C52 88 56 84 62 84 C56 84 52 80 52 74 Z"
                    fill={colors["ink"]}
                  />
                )}
              </Svg>
            </View>
          ) : (
            <RoutinesHeroArt showCorner={false} compact />
          )}

          <View style={[styles.heroText, isPersonal && styles.heroTextPersonal]}>
            <Text style={styles.heroEyebrow}>
              {isPersonal ? "PERSONAL ROUTINE" : "SHARED ROUTINE"}
            </Text>
            <Text style={styles.heroTitle}>{routine.title}</Text>
            <Text style={styles.heroSchedule}>{scheduleLabel}</Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.progressMonth}>{monthYearLabel}</Text>

          <View style={styles.progressNumbers}>
            <Text style={styles.progressPercent}>{`${percent}%`}</Text>
            <Text style={styles.progressCount}>
              {`${completedCount} of ${totalCount} scheduled complete`}
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                isPersonal && styles.progressFillPersonal,
                { width: `${percent}%` },
              ]}
            />
          </View>
        </View>

        <View style={styles.todayHeader}>
          <Text style={styles.todayTitle}>Today</Text>

          <PressableScale
            scaleTo={0.95}
            haptic
            style={styles.historyButton}
            onPress={handleOpenHistory}
            accessibilityRole="button"
            accessibilityLabel="View history"
          >
            <Calendar size={18} color={colors["ink"]} />
            <Text style={styles.historyLabel}>View history</Text>
          </PressableScale>
        </View>

        {isPersonal ? (
          <View
            style={[
              styles.personalCheckInCard,
              isCheckedIn
                ? styles.personalCheckInCardDone
                : styles.personalCheckInCardDue,
            ]}
          >
            <View style={styles.personalCheckInIcon}>
              {isCheckedIn ? (
                <Svg width={18} height={13} viewBox="0 0 18 13">
                  <Path
                    d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                    stroke={colors["ink"]}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              ) : (
                <Clock size={22} color={colors["ink"]} />
              )}
            </View>

            <View style={styles.personalCheckInText}>
              <Text style={styles.personalCheckInTitle}>
                {isCheckedIn
                  ? "Today’s check-in is complete."
                  : isPaused
                    ? "This routine is paused."
                    : isScheduledToday
                      ? "Ready for today’s routine?"
                      : "Not scheduled for today."}
              </Text>
              {!isCheckedIn && (
                <Text style={styles.personalCheckInSubtitle}>
                  {isPaused
                    ? "Resume in Edit whenever you’re ready."
                    : isScheduledToday
                      ? "Only you can see this check-in."
                      : `Runs ${baseSchedule}.`}
                </Text>
              )}
            </View>
          </View>
        ) : isEitherComplete ? (
          <>
            <View style={styles.partnerList}>
              <View style={[styles.partnerCard, styles.partnerCardChecked]}>
                <View style={styles.avatarWrap}>
                  {eitherCompletedByMe ? (
                    <View pointerEvents="none">
                      <Svg width={44} height={44} viewBox="0 0 44 44">
                        <Circle cx={22} cy={22} r={21} fill={colors["pink"]} />
                        <Circle cx={15} cy={17} r={1.9} fill={colors["ink"]} />
                        <Circle cx={29} cy={17} r={1.9} fill={colors["ink"]} />
                        <Path
                          d="M16 24 Q22 30 28 24"
                          stroke={colors["ink"]}
                          strokeWidth={2}
                          strokeLinecap="round"
                          fill="none"
                        />
                      </Svg>
                    </View>
                  ) : (
                    <View pointerEvents="none">
                      <Svg width={42} height={42} viewBox="0 0 42 42">
                        <Rect
                          x={1}
                          y={1}
                          width={40}
                          height={40}
                          rx={11}
                          fill={colors["indigo"]}
                        />
                        <Circle cx={14.5} cy={16.5} r={1.9} fill={colors["ink"]} />
                        <Circle cx={27.5} cy={16.5} r={1.9} fill={colors["ink"]} />
                        <Path
                          d="M15.5 23.5 Q21 28.5 26.5 23.5"
                          stroke={colors["ink"]}
                          strokeWidth={2}
                          strokeLinecap="round"
                          fill="none"
                        />
                      </Svg>
                    </View>
                  )}

                  <View style={styles.avatarCheckBadge}>
                    <View pointerEvents="none">
                      <Svg width={10} height={8} viewBox="0 0 12 9">
                        <Path
                          d="M1.5 4.5 L4.5 7.5 L10.5 1.5"
                          stroke={colors["ink"]}
                          strokeWidth={1.8}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </Svg>
                    </View>
                  </View>
                </View>

                <View style={styles.partnerText}>
                  <Text style={styles.partnerName}>
                    {eitherCompletedByMe ? "You" : partnerName}
                  </Text>
                  <Text style={styles.partnerStatus}>
                    Checked in · occurrence complete
                  </Text>
                </View>

                <View style={styles.statusToken}>
                  <View pointerEvents="none">
                    <Svg width={18} height={13} viewBox="0 0 18 13">
                      <Path
                        d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                        stroke={colors["ink"]}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </Svg>
                  </View>
                </View>
              </View>
            </View>

            <Text style={styles.helperCopy}>{sharedHelperCopy}</Text>
          </>
        ) : (
          <>
            <Text style={styles.modeLabel}>{completionModeLabel}</Text>

            <View style={styles.partnerList}>
              <View
                style={[
                  styles.partnerCard,
                  isCheckedIn
                    ? styles.partnerCardChecked
                    : styles.partnerCardIdle,
                ]}
              >
                <View style={styles.avatarWrap}>
                  <View pointerEvents="none">
                    <Svg width={44} height={44} viewBox="0 0 44 44">
                      <Circle cx={22} cy={22} r={21} fill={colors["pink"]} />
                      <Circle cx={15} cy={17} r={1.9} fill={colors["ink"]} />
                      <Circle cx={29} cy={17} r={1.9} fill={colors["ink"]} />
                      <Path
                        d="M16 24 Q22 30 28 24"
                        stroke={colors["ink"]}
                        strokeWidth={2}
                        strokeLinecap="round"
                        fill="none"
                      />
                    </Svg>
                  </View>

                  {isCheckedIn && (
                    <View style={styles.avatarCheckBadge}>
                      <View pointerEvents="none">
                        <Svg width={10} height={8} viewBox="0 0 12 9">
                          <Path
                            d="M1.5 4.5 L4.5 7.5 L10.5 1.5"
                            stroke={colors["ink"]}
                            strokeWidth={1.8}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          />
                        </Svg>
                      </View>
                    </View>
                  )}
                </View>

                <View style={styles.partnerText}>
                  <Text style={styles.partnerName}>You</Text>
                  <Text style={styles.partnerStatus}>
                    {isCheckedIn
                      ? "Checked in"
                      : isScheduledToday
                        ? "Ready to check in"
                        : "Not scheduled today"}
                  </Text>
                </View>

                <View style={styles.statusToken}>
                  {isCheckedIn ? (
                    <View pointerEvents="none">
                      <Svg width={18} height={13} viewBox="0 0 18 13">
                        <Path
                          d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                          stroke={colors["ink"]}
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </Svg>
                    </View>
                  ) : (
                    <Clock size={20} color={colors["ink"]} />
                  )}
                </View>
              </View>

              <View
                style={[
                  styles.partnerCard,
                  partnerCheckedIn
                    ? styles.partnerCardChecked
                    : styles.partnerCardIdle,
                ]}
              >
                <View style={styles.avatarWrap}>
                  <View pointerEvents="none">
                    <Svg width={42} height={42} viewBox="0 0 42 42">
                      <Rect
                        x={1}
                        y={1}
                        width={40}
                        height={40}
                        rx={11}
                        fill={colors["indigo"]}
                      />
                      <Circle cx={14.5} cy={16.5} r={1.9} fill={colors["ink"]} />
                      <Circle cx={27.5} cy={16.5} r={1.9} fill={colors["ink"]} />
                      <Path
                        d="M15.5 23.5 Q21 28.5 26.5 23.5"
                        stroke={colors["ink"]}
                        strokeWidth={2}
                        strokeLinecap="round"
                        fill="none"
                      />
                    </Svg>
                  </View>

                  {partnerCheckedIn && (
                    <View style={styles.avatarCheckBadge}>
                      <View pointerEvents="none">
                        <Svg width={10} height={8} viewBox="0 0 12 9">
                          <Path
                            d="M1.5 4.5 L4.5 7.5 L10.5 1.5"
                            stroke={colors["ink"]}
                            strokeWidth={1.8}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          />
                        </Svg>
                      </View>
                    </View>
                  )}
                </View>

                <View style={styles.partnerText}>
                  <Text style={styles.partnerName}>{partnerName}</Text>
                  <Text style={styles.partnerStatus}>
                    {partnerCheckedIn ? "Checked in" : "Check-in pending"}
                  </Text>
                </View>

                <View style={styles.statusToken}>
                  {partnerCheckedIn ? (
                    <View pointerEvents="none">
                      <Svg width={18} height={13} viewBox="0 0 18 13">
                        <Path
                          d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                          stroke={colors["ink"]}
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </Svg>
                    </View>
                  ) : (
                    <Clock size={20} color={colors["ink"]} />
                  )}
                </View>
              </View>
            </View>

            <Text style={styles.helperCopy}>{sharedHelperCopy}</Text>
          </>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        {isPersonal ? (
          isCheckedIn || !isScheduledToday ? (
            <PressableScale
              key="personal-back"
              scaleTo={0.97}
              haptic
              style={styles.checkInCta}
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Back to routines"
            >
              <View style={styles.checkInIconWell}>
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
              <Text style={styles.checkInLabel}>Back to routines</Text>
            </PressableScale>
          ) : (
            <PressableScale
              key="personal-complete"
              scaleTo={0.97}
              haptic={!isCheckInSyncing}
              disabled={isCheckInSyncing}
              style={[
                styles.ctaBase,
                isCheckInSyncing
                  ? styles.ctaSaving
                  : styles.personalCompleteCta,
              ]}
              onPress={handleCheckIn}
              accessibilityRole="button"
              accessibilityState={{
                disabled: isCheckInSyncing,
                busy: isCheckInSyncing,
              }}
              accessibilityLabel={
                isCheckInSyncing ? "Saving" : "Mark complete"
              }
            >
              {isCheckInSyncing ? (
                <ActivityIndicator size={18} color={colors["muted"]} />
              ) : (
                <View style={styles.checkInIconWell}>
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
                </View>
              )}
              <Text
                style={[
                  styles.checkInLabel,
                  isCheckInSyncing ? styles.ctaLabelSaving : styles.ctaLabelReady,
                ]}
              >
                {isCheckInSyncing ? "Saving..." : "Mark complete"}
              </Text>
            </PressableScale>
          )
        ) : isSharedComplete ? (
          <PressableScale
            key="shared-complete-back"
            scaleTo={0.97}
            haptic
            style={styles.checkInCta}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Back to routines"
          >
            <View style={styles.checkInIconWell}>
              <View pointerEvents="none">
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
            </View>
            <Text style={styles.checkInLabel}>Back to routines</Text>
          </PressableScale>
        ) : isCheckedIn || !isScheduledToday ? (
          <PressableScale
            key="shared-back"
            scaleTo={0.97}
            haptic
            style={styles.backCta}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Back to routines"
          >
            <View style={styles.backCtaIconWell}>
              <Add size={18} color={colors["ink"]} />
            </View>
            <Text style={styles.backCtaLabel}>Back to routines</Text>
          </PressableScale>
        ) : (
          <PressableScale
            key="shared-checkin"
            scaleTo={0.97}
            haptic={!isCheckInSyncing}
            disabled={isCheckInSyncing}
            style={[
              styles.ctaBase,
              isCheckInSyncing ? styles.ctaSaving : styles.checkInCta,
            ]}
            onPress={handleOpenSharedCheckIn}
            accessibilityRole="button"
            accessibilityState={{
              disabled: isCheckInSyncing,
              busy: isCheckInSyncing,
            }}
            accessibilityLabel={isCheckInSyncing ? "Saving" : "Check in"}
          >
            {isCheckInSyncing ? (
              <ActivityIndicator size={18} color={colors["muted"]} />
            ) : (
              <View style={styles.checkInIconWell}>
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
                styles.checkInLabel,
                isCheckInSyncing ? styles.ctaLabelSaving : styles.ctaLabelReady,
              ]}
            >
              {isCheckInSyncing ? "Saving..." : "Check in"}
            </Text>
          </PressableScale>
        )}
      </View>

      {showCheckInModal && !isPersonal && (
        <RoutineCheckInModal
          routineTitle={routine.title}
          dateLabel={format(today, "EEE, MMM d")}
          completionMode={routine.completion ?? "Both partners"}
          partnerName={partnerName}
          isSaving={isCheckInSyncing}
          onConfirm={handleCheckIn}
          onClose={handleCloseSharedCheckIn}
        />
      )}
    </View>
  );
};

export default RoutineDetail;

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
    paddingHorizontal: 0,
    paddingBottom: 0,
    marginBottom: 15,
  },
  editButton: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  editLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  heroCard: {
    width: "100%",
    minHeight: 140,
    borderRadius: 24,
    backgroundColor: colors["green"],
    overflow: "hidden",
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: "space-between",
  },
  heroCardPersonal: {
    backgroundColor: colors["yellow"],
  },
  personalHeroArt: {
    position: "absolute",
    top: 16,
    right: 16,
  },
  heroText: {
    maxWidth: "60%",
  },
  heroTextPersonal: {
    maxWidth: "74%",
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  heroTitle: {
    marginTop: 6,
    fontFamily: "SpaceBold",
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  heroSchedule: {
    marginTop: 8,
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["ink"],
  },
  progressCard: {
    marginTop: 16,
    width: "100%",
    minHeight: 116,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: "space-between",
  },
  progressMonth: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  progressNumbers: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  progressPercent: {
    fontFamily: "SpaceBold",
    fontSize: 30,
    color: colors["ink"],
  },
  progressCount: {
    flexShrink: 1,
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["ink"],
  },
  progressTrack: {
    marginTop: 12,
    width: "100%",
    height: 10,
    borderRadius: 6,
    backgroundColor: colors["cream"],
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
    backgroundColor: colors["green"],
  },
  progressFillPersonal: {
    backgroundColor: colors["yellow"],
  },
  todayHeader: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  todayTitle: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  historyButton: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  historyLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  modeLabel: {
    marginTop: 8,
    marginBottom: 14,
    fontFamily: "DMBold",
    fontSize: 13,
    lineHeight: 18,
    color: colors["ink"],
  },
  partnerList: {
    gap: 12,
  },
  partnerCard: {
    width: "100%",
    height: 64,
    borderRadius: 16,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  partnerCardIdle: {
    backgroundColor: colors["lavender"],
  },
  partnerCardChecked: {
    backgroundColor: colors["green"],
  },
  avatarWrap: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarCheckBadge: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors["green"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  partnerText: {
    flex: 1,
    gap: 2,
  },
  partnerName: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  partnerStatus: {
    fontFamily: "DMRegular",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  statusToken: {
    width: 38,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["indigo"],
    alignItems: "center",
    justifyContent: "center",
  },
  helperCopy: {
    marginTop: 14,
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  personalCheckInCard: {
    marginTop: 28,
    width: "100%",
    borderRadius: 17,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  personalCheckInCardDue: {
    minHeight: 111,
    paddingVertical: 22,
    backgroundColor: colors["lavender"],
  },
  personalCheckInCardDone: {
    minHeight: 81,
    paddingVertical: 20,
    backgroundColor: colors["green"],
  },
  personalCheckInIcon: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  personalCheckInText: {
    flex: 1,
    gap: 8,
  },
  personalCheckInTitle: {
    fontFamily: "DMBold",
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  personalCheckInSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["ink"],
  },
  ctaBase: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  personalCompleteCta: {
    backgroundColor: colors["green"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors["cream"],
  },
  checkInCta: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  checkInIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  checkInLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  ctaLabelReady: {
    color: colors["ink"],
  },
  ctaSaving: {
    backgroundColor: colors["lavender"],
  },
  ctaLabelSaving: {
    color: colors["muted"],
  },
  backCta: {
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  backCtaIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  backCtaLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
});
