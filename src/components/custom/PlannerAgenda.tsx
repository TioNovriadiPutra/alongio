import { memo, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  addDays,
  addWeeks,
  format,
  isSameDay,
  startOfWeek,
  subWeeks,
} from "date-fns";
import * as Haptics from "expo-haptics";
import {
  Add,
  ArrowLeft2,
  ArrowRight2,
  Clock,
  Moon,
  Sun1,
} from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import {
  getTaskMinutes,
  PlannerTask,
  toDateKey,
} from "@src/interfaces/plannerInterface";
import {
  getRoutinesForDate,
  PlannerRoutine,
} from "@src/interfaces/routineInterface";
import { colors } from "@src/styles/colors";
import PlannerErrorState from "./PlannerErrorState";
import PlannerSkeleton from "./PlannerSkeleton";
import PlannerTaskRow from "./PlannerTaskRow";
import RoutineCard from "./RoutineCard";

type AgendaBlockKey = "morning" | "afternoon" | "evening" | "later" | "anytime";

type AgendaTimeBlock = {
  key: AgendaBlockKey;
  label: string;
  color: string;
  Icon: typeof Sun1;
  tasks: PlannerTask[];
};

const WEEKDAY_LABELS = ["M", "Tu", "W", "Th", "F", "Sa", "Su"] as const;

const BLOCK_META: Record<
  AgendaBlockKey,
  { label: string; color: string; Icon: typeof Sun1 }
> = {
  morning: { label: "Morning", color: colors["yellow"], Icon: Sun1 },
  afternoon: { label: "Afternoon", color: colors["green"], Icon: Sun1 },
  evening: { label: "Evening", color: colors["pink"], Icon: Moon },
  later: { label: "Later tonight", color: colors["indigo"], Icon: Moon },
  anytime: { label: "Anytime", color: colors["lavender"], Icon: Clock },
};

const BLOCK_ORDER: readonly AgendaBlockKey[] = [
  "morning",
  "afternoon",
  "evening",
  "later",
  "anytime",
];

const getBlockKey = (time: string | null): AgendaBlockKey => {
  if (!time) return "anytime";
  const minutes = getTaskMinutes(time);
  if (minutes < 12 * 60) return "morning";
  if (minutes < 17 * 60) return "afternoon";
  if (minutes < 20 * 60 + 30) return "evening";
  return "later";
};

type PlannerAgendaProps = {
  tasks: PlannerTask[];
  routines?: PlannerRoutine[];
  isLoading?: boolean;
  isError?: boolean;
  isRetrying?: boolean;
  isPersonalMode?: boolean;
  onRetry?: () => void;
  onAddTask?: () => void;
  onSelectTask?: (id: string) => void;
  onSelectRoutine?: (id: string) => void;
  onToggleTask?: (id: string, isCompleted: boolean) => void;
};

const PlannerAgenda = ({
  tasks,
  routines = [],
  isLoading = false,
  isError = false,
  isRetrying = false,
  isPersonalMode = false,
  onRetry,
  onAddTask,
  onSelectTask,
  onSelectRoutine,
  onToggleTask,
}: PlannerAgendaProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  const taskDateKeys = useMemo(
    () => new Set(tasks.map((task) => task.dateKey)),
    [tasks]
  );

  const selectedDateKey = toDateKey(selectedDate);
  const dayRoutines = useMemo(
    () => getRoutinesForDate(routines, selectedDate),
    [routines, selectedDate]
  );

  const { agendaBlocks, totalTasks } = useMemo(() => {
    const dayTasks = tasks.filter((task) => task.dateKey === selectedDateKey);
    const grouped: Record<AgendaBlockKey, PlannerTask[]> = {
      morning: [],
      afternoon: [],
      evening: [],
      later: [],
      anytime: [],
    };

    for (const task of dayTasks) {
      grouped[getBlockKey(task.time)].push(task);
    }

    const blocks: AgendaTimeBlock[] = BLOCK_ORDER.filter(
      (key) => grouped[key].length > 0
    ).map((key) => ({
      key,
      ...BLOCK_META[key],
      tasks: grouped[key],
    }));

    return { agendaBlocks: blocks, totalTasks: dayTasks.length };
  }, [selectedDateKey, tasks]);

  const summaryParts = [
    ...(totalTasks > 0 || dayRoutines.length === 0
      ? [`${totalTasks} ${totalTasks === 1 ? "task" : "tasks"}`]
      : []),
    ...(dayRoutines.length > 0
      ? [
          `${dayRoutines.length} ${dayRoutines.length === 1 ? "routine" : "routines"}`,
        ]
      : []),
  ];
  const daySummaryText = summaryParts.join(" · ");

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekStartKey = toDateKey(weekStart);

  const weekCells = useMemo(() => {
    const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i);
      return {
        date,
        dateKey: toDateKey(date),
        dayNumber: String(date.getDate()),
        accessibilityLabel: format(date, "EEEE, MMMM d"),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStartKey]);

  const routineDateKeys = useMemo(() => {
    const keys = new Set<string>();
    if (routines.length === 0) return keys;
    for (const cell of weekCells) {
      if (getRoutinesForDate(routines, cell.date).length > 0) {
        keys.add(cell.dateKey);
      }
    }
    return keys;
  }, [routines, weekCells]);

  const handleShiftWeek = (direction: -1 | 1) => {
    Haptics.selectionAsync();
    setSelectedDate((prev) =>
      direction === -1 ? subWeeks(prev, 1) : addWeeks(prev, 1)
    );
  };

  const handleSelectDay = (day: Date) => {
    if (isSameDay(day, selectedDate)) return;
    Haptics.selectionAsync();
    setSelectedDate(day);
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
      <View style={styles.weekPanel}>
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.weekPanelBg]}
        />

        <View style={styles.weekHeader}>
          <Text style={styles.monthTitle}>
            {format(selectedDate, "MMMM yyyy")}
          </Text>

          <View style={styles.weekArrows}>
            <PressableScale
              scaleTo={0.92}
              style={styles.weekArrowButton}
              onPress={() => handleShiftWeek(-1)}
              accessibilityRole="button"
              accessibilityLabel="Previous week"
            >
              <ArrowLeft2 size={18} color={colors["ink"]} />
            </PressableScale>

            <PressableScale
              scaleTo={0.92}
              style={styles.weekArrowButton}
              onPress={() => handleShiftWeek(1)}
              accessibilityRole="button"
              accessibilityLabel="Next week"
            >
              <ArrowRight2 size={18} color={colors["ink"]} />
            </PressableScale>
          </View>
        </View>

        <View style={styles.weekdayRow}>
          {WEEKDAY_LABELS.map((label) => (
            <View key={label} style={styles.dayColumn}>
              <Text style={styles.weekdayLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.dateRow}>
          {weekCells.map((cell) => {
            const selected = cell.dateKey === selectedDateKey;
            const hasTasks = taskDateKeys.has(cell.dateKey);
            const hasRoutines = routineDateKeys.has(cell.dateKey);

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
                    selected ? styles.dayTileSelected : styles.dayTileDefault,
                  ]}
                >
                  {!selected && (
                    <View
                      pointerEvents="none"
                      style={[StyleSheet.absoluteFill, styles.dayTileDefaultBg]}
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
                      styles.dayNumber,
                      selected && styles.dayNumberSelected,
                    ]}
                  >
                    {cell.dayNumber}
                  </Text>

                  {(hasTasks || hasRoutines) && (
                    <View style={styles.markerRow}>
                      {hasTasks && <View style={styles.taskDot} />}
                      {hasRoutines && <View style={styles.routinePill} />}
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.dayHeader}>
        <Text style={styles.selectedDateTitle} numberOfLines={1}>
          {format(selectedDate, "EEEE, MMMM d")}
        </Text>
        <Text style={styles.daySummary}>
          {isLoading && tasks.length === 0 && routines.length === 0
            ? "Loading..."
            : daySummaryText}
        </Text>
      </View>

      {isLoading && tasks.length === 0 && routines.length === 0 ? (
        <PlannerSkeleton variant="rows" />
      ) : agendaBlocks.length === 0 && dayRoutines.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No tasks planned for this day.</Text>
        </View>
      ) : (
        <View style={styles.sectionsWrap}>
          {dayRoutines.length > 0 && (
            <View style={styles.routineSection}>
              <Text style={styles.subSectionTitle}>Routines</Text>
              <View style={styles.routineList}>
                {dayRoutines.map((routine) => (
                  <RoutineCard
                    key={routine.id}
                    routine={routine}
                    isPersonalMode={isPersonalMode}
                    referenceDate={selectedDate}
                    onPress={() => onSelectRoutine?.(routine.id)}
                  />
                ))}
              </View>
            </View>
          )}

          {agendaBlocks.length > 0 && (
            <View style={styles.taskSection}>
              {dayRoutines.length > 0 && (
                <Text style={styles.subSectionTitle}>Tasks</Text>
              )}
              <View style={styles.timeBlocks}>
                {agendaBlocks.map(
                  ({ key, label, color, Icon, tasks: blockTasks }) => (
                    <View
                      key={key}
                      style={[styles.timeBlock, { backgroundColor: color }]}
                    >
                      <View
                        pointerEvents="none"
                        style={styles.timeBlockCorner}
                      />

                      <View style={styles.timeBlockHeader}>
                        <Icon size={16} color={colors["ink"]} />
                        <Text style={styles.timeBlockLabel}>{label}</Text>
                      </View>

                      <View style={styles.blockTasks}>
                        {blockTasks.map((task) => (
                          <PlannerTaskRow
                            key={task.id}
                            task={task}
                            completed={task.isCompleted}
                            surfaceColor={colors["cream"]}
                            cornerColor={color}
                            onPress={() => onSelectTask?.(task.id)}
                            onToggleComplete={(nextCompleted) =>
                              onToggleTask?.(task.id, nextCompleted)
                            }
                          />
                        ))}
                      </View>
                    </View>
                  )
                )}
              </View>
            </View>
          )}
        </View>
      )}

      <PressableScale
        scaleTo={0.97}
        haptic
        style={styles.addTaskCta}
        onPress={onAddTask}
        accessibilityRole="button"
        accessibilityLabel="Add a task"
      >
        <View style={styles.addTaskIconWell}>
          <Add size={18} color={colors["ink"]} />
        </View>
        <Text style={styles.addTaskLabel}>Add a task</Text>
      </PressableScale>
    </View>
  );
};

export default memo(PlannerAgenda);

const styles = StyleSheet.create({
  container: {
    marginTop: 17,
  },
  weekPanel: {
    width: "100%",
    borderRadius: 20,
    overflow: "hidden",
    paddingTop: 4,
    paddingBottom: 9,
  },
  weekPanelBg: {
    backgroundColor: colors["lavender"],
    opacity: 0.48,
  },
  weekHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 10,
    paddingRight: 2,
    marginBottom: 10,
  },
  monthTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  weekArrows: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  weekArrowButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  dayColumn: {
    flex: 1,
    alignItems: "center",
  },
  weekdayLabel: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 18,
    color: colors["muted"],
  },
  dateRow: {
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
  dayTileDefault: {
    borderRadius: 11,
  },
  dayTileDefaultBg: {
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
  dayNumber: {
    fontFamily: "DMMedium",
    fontSize: 15,
    color: colors["ink"],
  },
  dayNumberSelected: {
    fontFamily: "DMBold",
  },
  markerRow: {
    position: "absolute",
    bottom: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  taskDot: {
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
  dayHeader: {
    marginTop: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 8,
  },
  selectedDateTitle: {
    flexShrink: 1,
    fontFamily: "SpaceBold",
    fontSize: 19,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  daySummary: {
    fontFamily: "DMRegular",
    fontSize: 11,
    lineHeight: 20,
    color: colors["muted"],
  },
  sectionsWrap: {
    gap: 18,
  },
  routineSection: {
    gap: 10,
  },
  routineList: {
    gap: 10,
  },
  taskSection: {
    gap: 10,
  },
  subSectionTitle: {
    fontFamily: "SpaceBold",
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.5,
    color: colors["ink"],
  },
  timeBlocks: {
    gap: 6,
  },
  timeBlock: {
    width: "100%",
    borderRadius: 18,
    overflow: "hidden",
  },
  timeBlockCorner: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 50,
    height: 26,
    borderBottomLeftRadius: 34,
    backgroundColor: colors["cream"],
    opacity: 0.72,
  },
  timeBlockHeader: {
    height: 29,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
  },
  timeBlockLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    lineHeight: 19,
    color: colors["ink"],
  },
  blockTasks: {
    gap: 4,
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
  addTaskCta: {
    marginTop: 26,
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addTaskIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  addTaskLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
});
