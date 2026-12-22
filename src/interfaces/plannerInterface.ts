import { format, parse } from "date-fns";
import type { ReminderOptionValue } from "@src/components/shared/ReminderPickerSheet";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";

export type PlannerTask = {
  id: string;
  title: string;
  dateKey: string;
  time: string | null;
  reminder: ReminderOptionValue;
  visibility: VisibilityOptionValue;
  notes: string;
  isCompleted: boolean;
  completedAt: number | null;
  createdAt: number;
  updatedAt: number;
};

export type CreateTaskInput = {
  title: string;
  date: Date;
  time: string | null;
  reminder: ReminderOptionValue;
  visibility: VisibilityOptionValue;
  notes: string;
};

export type UpdateTaskInput = {
  id: string;
  data: CreateTaskInput;
  previousVisibility?: VisibilityOptionValue;
};

export type ToggleTaskInput = {
  id: string;
  isCompleted: boolean;
  visibility?: VisibilityOptionValue;
};

export const toDateKey = (date: Date): string => format(date, "yyyy-MM-dd");

export const fromDateKey = (dateKey: string): Date =>
  parse(dateKey, "yyyy-MM-dd", new Date());

export const getTaskMinutes = (time: string | null): number => {
  if (!time) return Number.MAX_SAFE_INTEGER;
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!match) return Number.MAX_SAFE_INTEGER;

  let hour = Number(match[1]) % 12;
  const minute = Number(match[2]);
  if (match[3].toUpperCase() === "PM") hour += 12;
  return hour * 60 + minute;
};

export const sortPlannerTasks = (tasks: PlannerTask[]): PlannerTask[] =>
  [...tasks].sort((a, b) => {
    if (a.dateKey !== b.dateKey) return a.dateKey.localeCompare(b.dateKey);
    const minDiff = getTaskMinutes(a.time) - getTaskMinutes(b.time);
    if (minDiff !== 0) return minDiff;
    return a.createdAt - b.createdAt;
  });
