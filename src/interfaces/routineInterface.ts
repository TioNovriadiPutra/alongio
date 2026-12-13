import { format, getDaysInMonth } from "date-fns";
import {
  formatRepeatShort,
  type RepeatMode,
  type RepeatSchedule,
} from "@src/components/shared/RepeatPickerSheet";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { toDateKey } from "./plannerInterface";

export type RoutineCompletionMode = "Both partners" | "Either partner";

export type PlannerRoutine = {
  id: string;
  title: string;
  repeats: RepeatSchedule;
  time: string | null;
  visibility: VisibilityOptionValue;
  completion: RoutineCompletionMode | null;
  isPaused: boolean;
  completedDates: string[];
  createdAt: number;
  updatedAt: number;
};

export type CreateRoutineInput = {
  title: string;
  repeats: RepeatSchedule;
  time: string | null;
  visibility: VisibilityOptionValue;
  completion: RoutineCompletionMode | null;
};

export type UpdateRoutineInput = {
  id: string;
  data: CreateRoutineInput;
};

export type CheckInRoutineInput = {
  routineId: string;
  dateKey: string;
  completed: boolean;
};

export type RoutineOccurrence = {
  dateKey: string;
  monthKey: string;
  completed: boolean;
  completedBy: string[];
  completedAt: number | null;
};

export type TogglePauseRoutineInput = {
  id: string;
  isPaused: boolean;
};

const FULL_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const VALID_REPEAT_MODES: readonly RepeatMode[] = [
  "daily",
  "weekly",
  "selected",
];

// RepeatPickerSheet uses 0=Mon..6=Sun while Date#getDay uses 0=Sun..6=Sat.
export const getRoutineWeekdayIndex = (date: Date): number =>
  (date.getDay() + 6) % 7;

export const isRoutineScheduledOnDate = (
  repeats: RepeatSchedule,
  date: Date,
): boolean => {
  if (repeats.mode === "daily") return true;
  return repeats.days.includes(getRoutineWeekdayIndex(date));
};

export const getRoutinesForDate = (
  routines: PlannerRoutine[],
  date: Date,
): PlannerRoutine[] => {
  const dateKey = toDateKey(date);
  return routines.filter((routine) => {
    if (routine.completedDates.includes(dateKey)) return true;
    if (routine.isPaused) return false;
    return isRoutineScheduledOnDate(routine.repeats, date);
  });
};

export const getScheduledDatesInMonth = (
  repeats: RepeatSchedule,
  referenceDate: Date = new Date(),
): string[] => {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const daysInMonth = getDaysInMonth(referenceDate);
  const dates: string[] = [];

  for (let day = 1; day <= daysInMonth; day += 1) {
    const current = new Date(year, month, day);
    if (isRoutineScheduledOnDate(repeats, current)) {
      dates.push(toDateKey(current));
    }
  }

  return dates;
};

export const getRoutineMonthProgress = (
  routine: PlannerRoutine,
  referenceDate: Date = new Date(),
) => {
  const scheduledDates = getScheduledDatesInMonth(
    routine.repeats,
    referenceDate,
  );
  const completedSet = new Set(routine.completedDates);
  const totalCount = scheduledDates.length;
  const completedCount = scheduledDates.filter((key) =>
    completedSet.has(key),
  ).length;
  const percent =
    totalCount > 0
      ? Math.min(100, Math.round((completedCount / totalCount) * 100))
      : 0;

  return {
    monthName: format(referenceDate, "MMMM"),
    monthYearLabel: format(referenceDate, "MMMM yyyy"),
    completedCount,
    totalCount,
    percent,
  };
};

export const formatRoutineSchedule = (
  routine: Pick<PlannerRoutine, "repeats" | "time">,
): string => {
  if (routine.repeats.mode === "daily") {
    return routine.time ? `Daily · ${routine.time}` : "Daily";
  }

  if (routine.repeats.mode === "weekly") {
    const dayName = FULL_DAYS[routine.repeats.days[0] ?? 6];
    return routine.time
      ? `Weekly · ${dayName} · ${routine.time}`
      : `Weekly · ${dayName}`;
  }

  const daysLabel = formatRepeatShort(routine.repeats);
  return routine.time ? `${daysLabel} · ${routine.time}` : daysLabel;
};
