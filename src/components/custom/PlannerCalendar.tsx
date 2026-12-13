import { memo, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  addDays,
  addMonths,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import * as Haptics from "expo-haptics";
import { ArrowLeft2, ArrowRight2 } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { PlannerTask, toDateKey } from "@src/interfaces/plannerInterface";
import {
  getRoutinesForDate,
  PlannerRoutine,
} from "@src/interfaces/routineInterface";
import { colors } from "@src/styles/colors";
import PlannerErrorState from "./PlannerErrorState";
import PlannerSkeleton from "./PlannerSkeleton";
import PlannerTaskRow from "./PlannerTaskRow";
import RoutineCard from "./RoutineCard";

const WEEKDAY_LABELS = ["M", "Tu", "W", "Th", "F", "Sa", "Su"] as const;

type PlannerCalendarProps = {
  tasks: PlannerTask[];
  routines?: PlannerRoutine[];
  isLoading?: boolean;
  isError?: boolean;
  isRetrying?: boolean;
  isPersonalMode?: boolean;
  onRetry?: () => void;
  onViewAgenda: () => void;
  onSelectTask?: (id: string) => void;
  onSelectRoutine?: (id: string) => void;
  onToggleTask?: (id: string, isCompleted: boolean) => void;
};

const PlannerCalendar = ({
  tasks,
  routines = [],
  isLoading = false,
  isError = false,
  isRetrying = false,
  isPersonalMode = false,
  onRetry,
  onViewAgenda,
  onSelectTask,
  onSelectRoutine,
  onToggleTask,
}: PlannerCalendarProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(new Date())
  );

  const taskDateKeys = useMemo(
    () => new Set(tasks.map((task) => task.dateKey)),
    [tasks]
  );

  const selectedDateKey = toDateKey(selectedDate);
  const scheduleTasks = useMemo(
    () => tasks.filter((task) => task.dateKey === selectedDateKey),
    [selectedDateKey, tasks]
  );
  const dayRoutines = useMemo(
    () => getRoutinesForDate(routines, selectedDate),
    [routines, selectedDate]
  );

  const summaryParts = [
    ...(scheduleTasks.length > 0 || dayRoutines.length === 0
      ? [
          `${scheduleTasks.length} ${scheduleTasks.length === 1 ? "task" : "tasks"}`,
        ]
      : []),
    ...(dayRoutines.length > 0
      ? [
          `${dayRoutines.length} ${dayRoutines.length === 1 ? "routine" : "routines"}`,
        ]
      : []),
  ];
  const scheduleSummaryText = summaryParts.join(" · ");

  const calendarWeeks = useMemo(() => {
    const gridStart = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 });
    return Array.from({ length: 6 }, (_, weekIndex) =>
      Array.from({ length: 7 }, (_, dayIndex) => {
        const date = addDays(gridStart, weekIndex * 7 + dayIndex);
        return {
          date,
          dateKey: toDateKey(date),
          dayNumber: String(date.getDate()),
          accessibilityLabel: format(date, "EEEE, MMMM d"),
          inMonth: isSameMonth(date, viewMonth),
        };
      })
    );
  }, [viewMonth]);

  const routineDateKeys = useMemo(() => {
    const keys = new Set<string>();
    if (routines.length === 0) return keys;
    for (const week of calendarWeeks) {
      for (const cell of week) {
        if (cell.inMonth && getRoutinesForDate(routines, cell.date).length > 0) {
          keys.add(cell.dateKey);
        }
      }
    }
    return keys;
  }, [calendarWeeks, routines]);

  const handleShiftMonth = (direction: -1 | 1) => {
    Haptics.selectionAsync();
    setViewMonth((prev) =>
      direction === -1 ? subMonths(prev, 1) : addMonths(prev, 1)
    );
  };

  const handleSelectDay = (day: Date) => {
    Haptics.selectionAsync();
    setSelectedDate(day);
    if (!isSameMonth(day, viewMonth)) {
      setViewMonth(startOfMonth(day));
    }
  };

  if (isError) {
    return (
      <PlannerErrorState
        variant="plans"
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.calendarCard}>
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.calendarCardBg]}
        />
        <View pointerEvents="none" style={styles.monthCornerArc} />

        <View style={styles.monthHeader}>
          <Text style={styles.monthTitle}>
            {format(viewMonth, "MMMM yyyy")}
          </Text>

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

        <View style={styles.weekdayRow}>
          {WEEKDAY_LABELS.map((label) => (
            <View key={label} style={styles.dayCol}>
              <Text style={styles.weekdayText}>{label}</Text>
            </View>
          ))}
        </View>

        <View>
          {calendarWeeks.map((week, wIdx) => (
            <View key={wIdx} style={styles.weekRow}>
              {week.map((cell) => {
                const selected = cell.dateKey === selectedDateKey;
                const hasTasks = cell.inMonth && taskDateKeys.has(cell.dateKey);
                const hasRoutines =
                  cell.inMonth && routineDateKeys.has(cell.dateKey);

                return (
                  <Pressable
                    key={cell.dateKey}
                    style={styles.dayTarget}
                    onPress={() => handleSelectDay(cell.date)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={cell.accessibilityLabel}
                  >
                    <View
                      style={[
                        styles.dayTile,
                        selected && styles.dayTileSelected,
                        !selected && cell.inMonth && styles.dayTileInMonth,
                      ]}
                    >
                      {!selected && cell.inMonth && (
                        <View
                          pointerEvents="none"
                          style={[
                            StyleSheet.absoluteFill,
                            styles.dayTileInMonthBg,
                          ]}
                        />
                      )}

                      {selected && (
                        <View
                          pointerEvents="none"
                          style={styles.daySelectedCorner}
                        />
                      )}

                      <Text
                        style={[
                          styles.dayText,
                          !cell.inMonth && !selected && styles.dayTextMuted,
                          selected && styles.dayTextSelected,
                        ]}
                      >
                        {cell.dayNumber}
                      </Text>

                      {(hasTasks || hasRoutines) && (
                        <View style={styles.markerRow}>
                          {hasTasks && <View style={styles.dayDot} />}
                          {hasRoutines && <View style={styles.routinePill} />}
                        </View>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.schedulePanel}>
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.schedulePanelBg]}
        />
        <View pointerEvents="none" style={styles.scheduleCornerAccent} />

        <View style={styles.scheduleHeader}>
          <View style={styles.scheduleTitleGroup}>
            <Text style={styles.scheduleDate} numberOfLines={1}>
              {format(selectedDate, "EEE, MMM d")}
            </Text>
            <Text style={styles.scheduleSummary} numberOfLines={1}>
              {isLoading && tasks.length === 0 && routines.length === 0
                ? "Loading..."
                : scheduleSummaryText}
            </Text>
          </View>

          <PressableScale
            scaleTo={0.95}
            haptic
            style={styles.viewAgendaButton}
            onPress={onViewAgenda}
            accessibilityRole="button"
            accessibilityLabel="View agenda"
          >
            <Text style={styles.viewAgendaText}>View agenda</Text>
          </PressableScale>
        </View>

        {isLoading && tasks.length === 0 && routines.length === 0 ? (
          <View style={styles.skeletonWrap}>
            <PlannerSkeleton variant="rows" />
          </View>
        ) : scheduleTasks.length > 0 || dayRoutines.length > 0 ? (
          <View style={styles.taskList}>
            {scheduleTasks.map((task) => (
              <PlannerTaskRow
                key={task.id}
                task={task}
                completed={task.isCompleted}
                onPress={() => onSelectTask?.(task.id)}
                onToggleComplete={(nextCompleted) =>
                  onToggleTask?.(task.id, nextCompleted)
                }
              />
            ))}
            {dayRoutines.map((routine) => (
              <RoutineCard
                key={routine.id}
                routine={routine}
                isPersonalMode={isPersonalMode}
                referenceDate={selectedDate}
                compact
                onPress={() => onSelectRoutine?.(routine.id)}
              />
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No tasks on this day.</Text>
        )}
      </View>
    </View>
  );
};

export default memo(PlannerCalendar);

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  calendarCard: {
    width: "100%",
    borderRadius: 23,
    overflow: "hidden",
    paddingTop: 4,
    paddingBottom: 10,
  },
  calendarCardBg: {
    backgroundColor: colors["lavender"],
    opacity: 0.42,
  },
  monthCornerArc: {
    position: "absolute",
    top: 0,
    right: 108,
    width: 42,
    height: 52,
    borderBottomLeftRadius: 52,
    backgroundColor: colors["yellow"],
    opacity: 0.7,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 10,
    paddingRight: 2,
    marginBottom: 8,
  },
  monthTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  monthArrows: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  arrowButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  dayCol: {
    flex: 1,
    alignItems: "center",
  },
  weekdayText: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 18,
    color: colors["muted"],
  },
  weekRow: {
    flexDirection: "row",
  },
  dayTarget: {
    flex: 1,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  dayTile: {
    width: 44,
    height: 44,
    alignItems: "center",
    paddingTop: 6,
    overflow: "hidden",
  },
  dayTileInMonth: {
    borderRadius: 11,
  },
  dayTileInMonthBg: {
    backgroundColor: colors["lavender"],
    opacity: 0.55,
  },
  dayTileSelected: {
    borderRadius: 13,
    backgroundColor: colors["yellow"],
    borderWidth: 1,
    borderColor: colors["ink"],
  },
  daySelectedCorner: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 20,
    height: 14,
    borderTopLeftRadius: 14,
    backgroundColor: colors["ink"],
    opacity: 0.12,
  },
  dayText: {
    fontFamily: "DMMedium",
    fontSize: 15,
    color: colors["ink"],
  },
  dayTextMuted: {
    color: colors["muted"],
  },
  dayTextSelected: {
    fontFamily: "DMBold",
  },
  markerRow: {
    position: "absolute",
    bottom: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  dayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors["ink"],
  },
  routinePill: {
    width: 10,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors["pink"],
  },
  schedulePanel: {
    marginTop: 7,
    width: "100%",
    borderRadius: 21,
    overflow: "hidden",
    paddingBottom: 10,
  },
  schedulePanelBg: {
    backgroundColor: colors["yellow"],
    opacity: 0.37,
  },
  scheduleCornerAccent: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 43,
    height: 30,
    borderBottomLeftRadius: 30,
    backgroundColor: colors["pink"],
    opacity: 0.8,
  },
  scheduleHeader: {
    minHeight: 48,
    paddingLeft: 12,
    paddingRight: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  scheduleTitleGroup: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  scheduleDate: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  scheduleSummary: {
    flexShrink: 1,
    fontFamily: "DMRegular",
    fontSize: 11,
    lineHeight: 18,
    color: colors["muted"],
  },
  viewAgendaButton: {
    minHeight: 48,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  viewAgendaText: {
    fontFamily: "DMBold",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  taskList: {
    gap: 8,
  },
  skeletonWrap: {
    paddingHorizontal: 10,
  },
  emptyText: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 6,
    fontFamily: "DMRegular",
    fontSize: 14,
    color: colors["muted"],
  },
});
