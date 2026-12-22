import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { addMonths, format, startOfMonth, subMonths } from "date-fns";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import {
  ArrowLeft2,
  ArrowRight2,
  Calendar,
  Clock,
} from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import { PlannerErrorState, PlannerSkeleton } from "@src/components/custom";
import { useCoupleSpace } from "@src/controllers/coupleController";
import useRoutineController, {
  routineCheckInSyncKey,
  usePlannerRoutines,
  useRoutineOccurrences,
} from "@src/controllers/routineController";
import { fromDateKey, toDateKey } from "@src/interfaces/plannerInterface";
import {
  getEligibleScheduledDatesInMonth,
  RoutineOccurrence,
} from "@src/interfaces/routineInterface";
import { useAuthStore } from "@src/stores/authStore";
import { useTaskSync } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { RoutineHistoryRouteProp } from "@src/utils/navigation";

const RoutineHistory = () => {
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(new Date()),
  );

  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const syncingIds = useTaskSync((state) => state.syncingIds);

  const insets = useSafeAreaInsets();
  const route = useRoute<RoutineHistoryRouteProp>();
  const { routines } = usePlannerRoutines();
  const { partner, partnerFirstName } = useCoupleSpace();
  const routine = routines.find((item) => item.id === route.params.id);
  const monthKey = format(viewMonth, "yyyy-MM");
  const { occurrences, isLoading, isRefetching, isError, refetch } =
    useRoutineOccurrences(route.params.id, monthKey, routine?.visibility);
  const { checkInRoutineService } = useRoutineController();

  const todayKey = toDateKey(new Date());
  const currentMonthKey = todayKey.slice(0, 7);

  const {
    completedSet,
    occurrenceByDate,
    totalScheduled,
    completedCount,
    percent,
    rows,
  } = useMemo(() => {
    if (!routine) {
      return {
        completedSet: new Set<string>(),
        occurrenceByDate: new Map<string, RoutineOccurrence>(),
        totalScheduled: 0,
        completedCount: 0,
        percent: 0,
        rows: [] as string[],
      };
    }

    const scheduledDates = getEligibleScheduledDatesInMonth(routine, viewMonth);
    const occMap = new Map<string, RoutineOccurrence>();
    const doneSet = new Set<string>();

    for (const dateKey of routine.completedDates) {
      if (dateKey.startsWith(monthKey)) doneSet.add(dateKey);
    }
    for (const occ of occurrences) {
      occMap.set(occ.dateKey, occ);
      if (occ.completed) doneSet.add(occ.dateKey);
    }

    const mergedSet = new Set<string>([...scheduledDates, ...doneSet]);
    const sortedDesc = Array.from(mergedSet).sort((a, b) => b.localeCompare(a));
    const visibleRows =
      monthKey === currentMonthKey
        ? sortedDesc.filter((key) => key <= todayKey || doneSet.has(key))
        : sortedDesc;

    const total = mergedSet.size;
    const doneCount = doneSet.size;
    const pct =
      total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : 0;

    return {
      completedSet: doneSet,
      occurrenceByDate: occMap,
      totalScheduled: total,
      completedCount: doneCount,
      percent: pct,
      rows: visibleRows,
    };
  }, [currentMonthKey, monthKey, occurrences, routine, todayKey, viewMonth]);

  const handleShiftMonth = (direction: -1 | 1) => {
    Haptics.selectionAsync();
    setViewMonth((prev) =>
      direction === -1 ? subMonths(prev, 1) : addMonths(prev, 1),
    );
  };

  const handleToggleOccurrence = (dateKey: string, isDone: boolean) => {
    if (!routine || dateKey > todayKey) return;
    if (syncingIds[routineCheckInSyncKey(routine.id, dateKey)]) return;
    const nextCompleted = !isDone;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    checkInRoutineService({
      routineId: routine.id,
      dateKey,
      completed: nextCompleted,
      visibility: routine.visibility,
      immediate: true,
    });
  };

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  if (!routine) {
    return (
      <View style={[styles.screen, { paddingTop: Math.max(insets.top, 44) }]}>
        <ScreenHeader title="Routine history" />
        <View style={styles.missingBody}>
          <Text style={styles.missingText}>
            This routine is no longer available.
          </Text>
        </View>
      </View>
    );
  }

  const isPersonal = routine.visibility === "Personal";
  const monthYearLabel = format(viewMonth, "MMMM yyyy");

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 44) },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={colors["ink"]}
            colors={[colors["ink"]]}
          />
        }
      >
        <ScreenHeader title="Routine history" style={styles.header} />

        <Text style={styles.subtitle} numberOfLines={1}>
          {`${routine.title} · ${isPersonal ? "Private routine" : "Shared routine"}`}
        </Text>

        <View style={styles.progressCard}>
          <Text style={styles.progressMonth}>{monthYearLabel}</Text>

          <View style={styles.progressNumbers}>
            <Text style={styles.progressPercent}>{`${percent}%`}</Text>
            <Text style={styles.progressCount}>
              {`${completedCount} of ${totalScheduled} scheduled complete`}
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

        <View style={styles.monthBar}>
          <View style={styles.monthPill}>
            <Calendar size={18} color={colors["ink"]} />
            <Text style={styles.monthPillLabel}>{monthYearLabel}</Text>
          </View>

          <View style={styles.monthArrows}>
            <PressableScale
              scaleTo={0.92}
              style={styles.arrowButton}
              onPress={() => handleShiftMonth(-1)}
              accessibilityRole="button"
              accessibilityLabel="Previous month"
            >
              <ArrowLeft2 size={18} color={colors["ink"]} />
            </PressableScale>

            <PressableScale
              scaleTo={0.92}
              style={styles.arrowButton}
              onPress={() => handleShiftMonth(1)}
              accessibilityRole="button"
              accessibilityLabel="Next month"
            >
              <ArrowRight2 size={18} color={colors["ink"]} />
            </PressableScale>
          </View>
        </View>

        <Text style={styles.sectionEyebrow}>OCCURRENCES</Text>

        {isError && !isLoading ? (
          <PlannerErrorState
            variant="routines"
            title="History didn’t load."
            subtitle="Try again to see your monthly check-ins."
            isRetrying={isRefetching}
            onRetry={handleRefresh}
          />
        ) : isLoading && occurrences.length === 0 && rows.length === 0 ? (
          <PlannerSkeleton variant="rows" />
        ) : rows.length > 0 ? (
          <View style={styles.occurrenceList}>
            {rows.map((dateKey) => {
              const occ = occurrenceByDate.get(dateKey);
              const completedBy = occ?.completedBy ?? [];
              const isDone = occ ? occ.completed : completedSet.has(dateKey);
              const myCheckedIn = isPersonal
                ? isDone
                : Boolean(uid && completedBy.includes(uid));
              const partnerCheckedIn =
                !isPersonal &&
                Boolean(
                  partner?.uid
                    ? completedBy.includes(partner.uid)
                    : completedBy.some((id) => id !== uid),
                );
              const isEitherMode =
                !isPersonal && routine.completion === "Either partner";
              const isFuture = dateKey > todayKey;
              const isSyncing = Boolean(
                syncingIds[routineCheckInSyncKey(routine.id, dateKey)],
              );
              const isLocked = isFuture || isSyncing;
              const dateLabel = format(fromDateKey(dateKey), "EEE, MMM d");
              const statusLabel = isPersonal
                ? isDone
                  ? "Completed"
                  : "Scheduled"
                : isEitherMode
                  ? isDone
                    ? myCheckedIn
                      ? "You checked in"
                      : partnerCheckedIn
                        ? `${partnerFirstName} checked in`
                        : "Completed"
                    : "Scheduled"
                  : isDone
                    ? "Both checked in"
                    : myCheckedIn
                      ? "You checked in · Waiting"
                      : partnerCheckedIn
                        ? `${partnerFirstName} checked in`
                        : "Scheduled";

              return (
                <PressableScale
                  key={dateKey}
                  scaleTo={0.985}
                  disabled={isLocked}
                  style={styles.occurrenceRow}
                  onPress={() => handleToggleOccurrence(dateKey, myCheckedIn)}
                  accessibilityRole={isFuture ? "text" : "button"}
                  accessibilityState={{
                    disabled: isLocked,
                    busy: isSyncing,
                  }}
                  accessibilityLabel={`${dateLabel}, ${statusLabel}`}
                >
                  <View
                    style={[
                      styles.occurrenceIconWell,
                      isDone
                        ? styles.occurrenceIconDone
                        : styles.occurrenceIconIdle,
                    ]}
                  >
                    {isDone ? (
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
                    ) : (
                      <Clock size={19} color={colors["ink"]} />
                    )}
                  </View>

                  <View style={styles.occurrenceMiddle}>
                    <Text style={styles.occurrenceDate}>{dateLabel}</Text>
                    <Text style={styles.occurrenceStatus}>{statusLabel}</Text>
                  </View>

                  {!isFuture && (
                    <View style={styles.chevronWell}>
                      {isSyncing ? (
                        <ActivityIndicator
                          size="small"
                          color={colors["ink"]}
                          style={styles.syncSpinner}
                        />
                      ) : (
                        <ArrowRight2 size={15} color={colors["ink"]} />
                      )}
                    </View>
                  )}
                </PressableScale>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No scheduled occurrences in this month yet.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default RoutineHistory;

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
    paddingBottom: 36,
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
  },
  subtitle: {
    marginTop: 18,
    fontFamily: "DMRegular",
    fontSize: 16,
    lineHeight: 22,
    color: colors["muted"],
  },
  progressCard: {
    marginTop: 18,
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
  monthBar: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  monthPill: {
    height: 48,
    paddingHorizontal: 22,
    borderRadius: 16,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  monthPillLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  monthArrows: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  arrowButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  sectionEyebrow: {
    marginTop: 22,
    marginBottom: 12,
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  occurrenceList: {
    gap: 12,
  },
  occurrenceRow: {
    height: 60,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    borderWidth: 1,
    borderColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },
  occurrenceIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  occurrenceIconDone: {
    backgroundColor: colors["pink"],
  },
  occurrenceIconIdle: {
    backgroundColor: colors["lavender"],
  },
  occurrenceMiddle: {
    flex: 1,
    marginLeft: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  occurrenceDate: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  occurrenceStatus: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["muted"],
  },
  chevronWell: {
    width: 20,
    height: 40,
    marginLeft: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  syncSpinner: {
    transform: [{ scale: 0.78 }],
  },
  emptyCard: {
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  emptyText: {
    fontFamily: "DMRegular",
    fontSize: 14,
    color: colors["muted"],
  },
});
