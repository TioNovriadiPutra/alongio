import { memo, useState } from "react";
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
  Moon,
  Sun1,
} from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import PlannerTaskRow, { PlannerTaskItem } from "./PlannerTaskRow";

type AgendaTimeBlock = {
  key: "morning" | "evening" | "later";
  label: string;
  color: string;
  Icon: typeof Sun1;
  tasks: PlannerTaskItem[];
};

const WEEKDAY_LABELS = ["M", "Tu", "W", "Th", "F", "Sa", "Su"] as const;

// shortcut: static preview agenda blocks and task-dot days for UI slicing, replace with plannerController data once wired
const AGENDA_PREVIEW_BLOCKS: AgendaTimeBlock[] = [
  {
    key: "morning",
    label: "Morning",
    color: colors["yellow"],
    Icon: Sun1,
    tasks: [
      {
        id: "1",
        title: "Pick up coffee",
        time: "8:30 AM",
        visibility: "Personal",
      },
    ],
  },
  {
    key: "evening",
    label: "Evening",
    color: colors["pink"],
    Icon: Moon,
    tasks: [
      {
        id: "2",
        title: "Dinner together",
        time: "7:00 PM",
        visibility: "Shared",
      },
    ],
  },
  {
    key: "later",
    label: "Later tonight",
    color: colors["indigo"],
    Icon: Moon,
    tasks: [
      {
        id: "3",
        title: "Water the plants",
        time: "8:30 PM",
        visibility: "Personal",
      },
    ],
  },
];

const AGENDA_PERSONAL_BLOCKS: AgendaTimeBlock[] = [
  AGENDA_PREVIEW_BLOCKS[0],
  {
    key: "evening",
    label: "Evening",
    color: colors["pink"],
    Icon: Moon,
    tasks: [
      {
        id: "2",
        title: "Plan tomorrow’s breakfast",
        time: "7:00 PM",
        visibility: "Personal",
      },
    ],
  },
  AGENDA_PREVIEW_BLOCKS[2],
];

const PREVIEW_DOT_INDEXES = new Set([3, 4, 6]);

type PlannerAgendaProps = {
  isPersonalMode?: boolean;
  onAddTask?: () => void;
  onSelectTask?: (id: string) => void;
};

const PlannerAgenda = ({
  isPersonalMode = false,
  onAddTask,
  onSelectTask,
}: PlannerAgendaProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const agendaBlocks = isPersonalMode
    ? AGENDA_PERSONAL_BLOCKS
    : AGENDA_PREVIEW_BLOCKS;
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const totalTasks = agendaBlocks.reduce(
    (sum, block) => sum + block.tasks.length,
    0,
  );

  const handleShiftWeek = (direction: -1 | 1) => {
    Haptics.selectionAsync();
    setSelectedDate((prev) =>
      direction === -1 ? subWeeks(prev, 1) : addWeeks(prev, 1),
    );
  };

  const handleSelectDay = (day: Date) => {
    if (isSameDay(day, selectedDate)) return;
    Haptics.selectionAsync();
    setSelectedDate(day);
  };

  const handleToggleTask = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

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
          {weekDays.map((day, index) => {
            const selected = isSameDay(day, selectedDate);
            const hasTasks = PREVIEW_DOT_INDEXES.has(index);

            return (
              <Pressable
                key={day.toISOString()}
                style={styles.dayTarget}
                onPress={() => handleSelectDay(day)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={format(day, "EEEE, MMMM d")}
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
                    {format(day, "d")}
                  </Text>

                  {hasTasks && <View style={styles.taskDot} />}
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
          {`${totalTasks} tasks · 1 routine`}
        </Text>
      </View>

      <View style={styles.timeBlocks}>
        {agendaBlocks.map(({ key, label, color, Icon, tasks }) => (
          <View
            key={key}
            style={[styles.timeBlock, { backgroundColor: color }]}
          >
            <View pointerEvents="none" style={styles.timeBlockCorner} />

            <View style={styles.timeBlockHeader}>
              <Icon size={16} color={colors["ink"]} />
              <Text style={styles.timeBlockLabel}>{label}</Text>
            </View>

            <View style={styles.blockTasks}>
              {tasks.map((task) => (
                <PlannerTaskRow
                  key={task.id}
                  task={task}
                  completed={completedIds.includes(task.id)}
                  surfaceColor={colors["cream"]}
                  cornerColor={color}
                  onPress={() => onSelectTask?.(task.id)}
                  onToggleComplete={() => handleToggleTask(task.id)}
                />
              ))}
            </View>
          </View>
        ))}
      </View>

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
  taskDot: {
    position: "absolute",
    bottom: 5,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors["ink"],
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
