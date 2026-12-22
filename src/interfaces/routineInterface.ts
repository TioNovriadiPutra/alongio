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
  previousVisibility?: VisibilityOptionValue;
};

export type CheckInRoutineInput = {
  routineId: string;
  dateKey: string;
  completed: boolean;
  visibility?: VisibilityOptionValue;
  immediate?: boolean;
};

export type CheckInRoutineResult = {
  dateKey: string;
  monthKey: string;
  completed: boolean;
  completedBy: string[];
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
  visibility?: VisibilityOptionValue;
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

export const getEligibleScheduledDatesInMonth = (
  routine: Pick<PlannerRoutine, "repeats" | "isPaused" | "createdAt">,
  referenceDate: Date = new Date(),
): string[] => {
  if (routine.isPaused) return [];

  const lastDayOfMonth = toDateKey(
    new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      getDaysInMonth(referenceDate),
    ),
  );
  const createdKey =
    routine.createdAt > 0 ? toDateKey(new Date(routine.createdAt)) : null;

  // Only count occurrences from the day the routine was created so new mid-month routines stay accurate.
  if (createdKey && createdKey > lastDayOfMonth) return [];

  const scheduledDates = getScheduledDatesInMonth(
    routine.repeats,
    referenceDate,
  );
  return createdKey
    ? scheduledDates.filter((dateKey) => dateKey >= createdKey)
    : scheduledDates;
};

export const getRoutineMonthProgress = (
  routine: PlannerRoutine,
  referenceDate: Date = new Date(),
) => {
  const monthKey = format(referenceDate, "yyyy-MM");
  const completedInMonth = routine.completedDates.filter((key) =>
    key.startsWith(monthKey),
  );
  const eligibleDates = new Set<string>([
    ...getEligibleScheduledDatesInMonth(routine, referenceDate),
    ...completedInMonth,
  ]);
  const totalCount = eligibleDates.size;
  const completedCount = completedInMonth.filter((key) =>
    eligibleDates.has(key),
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

export type TogetherGrowthMonthSummary = {
  monthKey: string;
  monthName: string;
  monthYearLabel: string;
  completedCount: number;
  totalCount: number;
  percent: number;
};

export const computeTogetherGrowthMonth = (
  routines: PlannerRoutine[],
  referenceDate: Date = new Date(),
): TogetherGrowthMonthSummary => {
  const monthKey = format(referenceDate, "yyyy-MM");
  let totalCount = 0;
  let completedCount = 0;

  for (const routine of routines) {
    if (routine.visibility !== "Shared") continue;
    const progress = getRoutineMonthProgress(routine, referenceDate);
    totalCount += progress.totalCount;
    completedCount += progress.completedCount;
  }

  const percent =
    totalCount > 0
      ? Math.min(100, Math.round((completedCount / totalCount) * 100))
      : 0;

  return {
    monthKey,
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
