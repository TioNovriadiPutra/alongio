import { memo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  addDays,
  addMonths,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import * as Haptics from "expo-haptics";
import { ArrowLeft2, ArrowRight2 } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import PlannerTaskRow, { PlannerTaskItem } from "./PlannerTaskRow";

const WEEKDAY_LABELS = ["M", "Tu", "W", "Th", "F", "Sa", "Su"] as const;

// shortcut: static preview task markers & selected-day list for Calendar slicing, replace with plannerController data once wired
const PREVIEW_TASK_DAYS = new Set([6, 12, 19, 20, 22, 25, 28]);

const PREVIEW_SCHEDULE_TASKS: PlannerTaskItem[] = [
  { id: "1", title: "Pick up coffee", time: "8:30 AM", visibility: "Personal" },
  { id: "2", title: "Dinner together", time: "7:00 PM", visibility: "Shared" },
];

const PREVIEW_PERSONAL_SCHEDULE_TASKS: PlannerTaskItem[] = [
  { id: "1", title: "Pick up coffee", time: "8:30 AM", visibility: "Personal" },
  {
    id: "2",
    title: "Plan tomorrow’s breakfast",
    time: "7:00 PM",
    visibility: "Personal",
  },
];

type PlannerCalendarProps = {
  isPersonalMode?: boolean;
  onViewAgenda: () => void;
  onSelectTask?: (id: string) => void;
};

const PlannerCalendar = ({
  isPersonalMode = false,
  onViewAgenda,
  onSelectTask,
}: PlannerCalendarProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(new Date())
  );
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const scheduleTasks = isPersonalMode
    ? PREVIEW_PERSONAL_SCHEDULE_TASKS
    : PREVIEW_SCHEDULE_TASKS;

  const gridStart = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 });
  const weeks = Array.from({ length: 6 }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, dayIndex) =>
      addDays(gridStart, weekIndex * 7 + dayIndex)
    )
  );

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

  const handleToggleTask = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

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
          {weeks.map((week, wIdx) => (
            <View key={wIdx} style={styles.weekRow}>
              {week.map((day) => {
                const inMonth = isSameMonth(day, viewMonth);
                const selected = isSameDay(day, selectedDate);
                const hasTasks = inMonth && PREVIEW_TASK_DAYS.has(day.getDate());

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
                        selected && styles.dayTileSelected,
                        !selected && inMonth && styles.dayTileInMonth,
                      ]}
                    >
                      {!selected && inMonth && (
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
                          !inMonth && !selected && styles.dayTextMuted,
                          selected && styles.dayTextSelected,
                        ]}
                      >
                        {format(day, "d")}
                      </Text>

                      {hasTasks && <View style={styles.dayDot} />}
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
              3 tasks · 1 routine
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

        <View style={styles.taskList}>
          {scheduleTasks.map((task) => (
            <PlannerTaskRow
              key={task.id}
              task={task}
              completed={completedIds.includes(task.id)}
              onPress={() => onSelectTask?.(task.id)}
              onToggleComplete={() => handleToggleTask(task.id)}
            />
          ))}
        </View>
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
  dayDot: {
    position: "absolute",
    bottom: 5,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors["ink"],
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
});
