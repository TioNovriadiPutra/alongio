import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { ReminderOptionValue } from "@src/components/shared/ReminderPickerSheet";
import {
  fromDateKey,
  getTaskMinutes,
  PlannerTask,
} from "@src/interfaces/plannerInterface";
import type { PlannerRoutine } from "@src/interfaces/routineInterface";
import { colors } from "@src/styles/colors";

const REMINDER_CHANNEL_ID = "alongio-reminders";
const CUSTOM_SOUND = "alongio_chime.wav";
const TASK_REMINDER_PREFIX = "task-reminder:";
const ROUTINE_REMINDER_PREFIX = "routine-reminder:";

export const TASK_CATEGORY_ID = "tiny-planner-task";
export const MARK_COMPLETE_ACTION_ID = "mark-complete";
export const ROUTINE_CATEGORY_ID = "tiny-planner-routine";
export const ROUTINE_CHECK_IN_ACTION_ID = "routine-check-in";

const REMINDER_OFFSET_MINUTES: Record<ReminderOptionValue, number | null> = {
  None: null,
  "At task time": 0,
  "15 min before": 15,
  "30 min before": 30,
  "1 hour before": 60,
};

let handlerConfigured = false;
let operationQueue: Promise<void> = Promise.resolve();

// Serialize cancel/schedule operations so concurrent snapshot syncs never wipe newly scheduled reminders.
const enqueue = (work: () => Promise<void>): Promise<void> => {
  const next = operationQueue.then(work, work);
  operationQueue = next.catch(() => undefined);
  return next;
};

export const taskReminderId = (taskId: string) =>
  `${TASK_REMINDER_PREFIX}${taskId}`;

export const ensureNotificationChannel = async () => {
  if (Platform.OS !== "android") return;

  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: "Task reminders",
    importance: Notifications.AndroidImportance.HIGH,
    sound: CUSTOM_SOUND,
    lightColor: colors["pink"],
    vibrationPattern: [0, 220, 140, 220],
  });
};

export const configureLocalNotifications = () => {
  if (handlerConfigured) return;
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  void ensureNotificationChannel().catch(() => null);
  void Notifications.setNotificationCategoryAsync(TASK_CATEGORY_ID, [
    {
      identifier: MARK_COMPLETE_ACTION_ID,
      buttonTitle: "Mark complete",
      options: {
        opensAppToForeground: false,
      },
    },
  ]).catch(() => null);
  void Notifications.setNotificationCategoryAsync(ROUTINE_CATEGORY_ID, [
    {
      identifier: ROUTINE_CHECK_IN_ACTION_ID,
      buttonTitle: "Check in",
      options: {
        opensAppToForeground: false,
      },
    },
  ]).catch(() => null);
};

export const computeTaskReminderDate = (
  task: Pick<PlannerTask, "dateKey" | "time" | "reminder" | "isCompleted">,
): Date | null => {
  if (task.isCompleted || !task.time) return null;

  const offsetMinutes = REMINDER_OFFSET_MINUTES[task.reminder];
  if (offsetMinutes === null || offsetMinutes === undefined) return null;

  const minutesFromMidnight = getTaskMinutes(task.time);
  if (!Number.isFinite(minutesFromMidnight) || minutesFromMidnight >= 24 * 60) {
    return null;
  }

  const baseDate = fromDateKey(task.dateKey);
  baseDate.setHours(
    Math.floor(minutesFromMidnight / 60),
    minutesFromMidnight % 60,
    0,
    0,
  );

  const triggerDate = new Date(baseDate.getTime() - offsetMinutes * 60_000);
  if (triggerDate.getTime() <= Date.now()) return null;

  return triggerDate;
};

const getReminderBody = (
  task: Pick<PlannerTask, "time" | "reminder" | "notes">,
): string => {
  const cleanNote = task.notes.trim().replace(/\s+/g, " ");
  const noteSnippet =
    cleanNote.length > 80 ? `${cleanNote.slice(0, 77)}...` : cleanNote;

  if (task.reminder === "At task time") {
    if (noteSnippet) {
      return task.time ? `${task.time} · ${noteSnippet}` : noteSnippet;
    }
    return task.time
      ? `It’s time for this plan (${task.time}).`
      : "It’s time for this plan.";
  }

  const lead = task.time
    ? `${task.reminder} (${task.time})`
    : task.reminder;
  return noteSnippet ? `${lead} · ${noteSnippet}` : `Coming up · ${lead}`;
};

const buildTaskContent = (
  task: Pick<PlannerTask, "id" | "title" | "time" | "reminder" | "notes">,
): Notifications.NotificationContentInput => ({
  title: task.title,
  subtitle: "Tiny Planner",
  body: getReminderBody(task),
  color: colors["pink"],
  sound: CUSTOM_SOUND,
  categoryIdentifier: TASK_CATEGORY_ID,
  data: { type: "task", taskId: task.id },
});

const cancelTaskReminderNow = async (taskId: string): Promise<void> => {
  try {
    await Notifications.cancelScheduledNotificationAsync(taskReminderId(taskId));
  } catch {
    // Ignore when no reminder exists for this task.
  }
};

const cancelAllTaskRemindersNow = async (): Promise<void> => {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const taskNotifs = scheduled.filter((item) =>
      item.identifier.startsWith(TASK_REMINDER_PREFIX),
    );
    await Promise.all(
      taskNotifs.map((item) =>
        Notifications.cancelScheduledNotificationAsync(item.identifier),
      ),
    );
  } catch {
    // Never block app flow on notification cleanup errors.
  }
};

export const cancelTaskReminder = (taskId: string): Promise<void> =>
  enqueue(() => cancelTaskReminderNow(taskId));

export const cancelAllTaskReminders = (): Promise<void> =>
  enqueue(() => cancelAllTaskRemindersNow());

export const syncTaskReminder = (
  task: Pick<
    PlannerTask,
    "id" | "title" | "dateKey" | "time" | "reminder" | "notes" | "isCompleted"
  >,
  options: { enabled: boolean; requestIfUndetermined?: boolean },
): Promise<void> =>
  enqueue(async () => {
    try {
      await cancelTaskReminderNow(task.id);

      if (!options.enabled) return;

      const triggerDate = computeTaskReminderDate(task);
      if (!triggerDate) return;

      await ensureNotificationChannel();
      let status = await Notifications.getPermissionsAsync();

      if (
        !status.granted &&
        options.requestIfUndetermined &&
        (status.status === "undetermined" || status.canAskAgain)
      ) {
        status = await Notifications.requestPermissionsAsync();
      }

      if (!status.granted) return;

      await Notifications.scheduleNotificationAsync({
        identifier: taskReminderId(task.id),
        content: buildTaskContent(task),
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          channelId: REMINDER_CHANNEL_ID,
        },
      });
    } catch (error) {
      if (__DEV__) console.warn("[Alongio] Failed to schedule reminder:", error);
    }
  });

export const syncAllTaskReminders = (
  tasks: PlannerTask[],
  enabled: boolean,
): Promise<void> =>
  enqueue(async () => {
    try {
      await cancelAllTaskRemindersNow();
      if (!enabled) return;

      await ensureNotificationChannel();
      const status = await Notifications.getPermissionsAsync();
      if (!status.granted) return;

      const schedulable = tasks
        .map((task) => ({ task, triggerDate: computeTaskReminderDate(task) }))
        .filter(
          (entry): entry is { task: PlannerTask; triggerDate: Date } =>
            entry.triggerDate !== null,
        );

      await Promise.all(
        schedulable.map(({ task, triggerDate }) =>
          Notifications.scheduleNotificationAsync({
            identifier: taskReminderId(task.id),
            content: buildTaskContent(task),
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: triggerDate,
              channelId: REMINDER_CHANNEL_ID,
            },
          }),
        ),
      );
    } catch (error) {
      if (__DEV__) console.warn("[Alongio] Failed to sync reminders:", error);
    }
  });

// RepeatPickerSheet uses 0=Mon..6=Sun; expo-notifications WeeklyTriggerInput uses 1=Sun..7=Sat.
const toExpoWeekday = (routineDayIdx: number): number =>
  ((routineDayIdx + 1) % 7) + 1;

const routineReminderPrefix = (routineId: string) =>
  `${ROUTINE_REMINDER_PREFIX}${routineId}:`;

const buildRoutineContent = (
  routine: Pick<PlannerRoutine, "id" | "title" | "time">,
): Notifications.NotificationContentInput => ({
  title: routine.title,
  subtitle: "Tiny Planner · Routine",
  body: routine.time
    ? `Time for your routine (${routine.time}).`
    : "Time for your routine.",
  color: colors["pink"],
  sound: CUSTOM_SOUND,
  categoryIdentifier: ROUTINE_CATEGORY_ID,
  data: { type: "routine", routineId: routine.id },
});

const cancelRoutineReminderNow = async (routineId: string): Promise<void> => {
  try {
    const prefix = routineReminderPrefix(routineId);
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const matching = scheduled.filter((item) =>
      item.identifier.startsWith(prefix),
    );
    await Promise.all(
      matching.map((item) =>
        Notifications.cancelScheduledNotificationAsync(item.identifier),
      ),
    );
  } catch {
    // Ignore cleanup errors.
  }
};

const cancelAllRoutineRemindersNow = async (): Promise<void> => {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const routineNotifs = scheduled.filter((item) =>
      item.identifier.startsWith(ROUTINE_REMINDER_PREFIX),
    );
    await Promise.all(
      routineNotifs.map((item) =>
        Notifications.cancelScheduledNotificationAsync(item.identifier),
      ),
    );
  } catch {
    // Ignore cleanup errors.
  }
};

const scheduleRoutineNow = async (
  routine: Pick<
    PlannerRoutine,
    "id" | "title" | "repeats" | "time" | "isPaused"
  >,
): Promise<void> => {
  if (routine.isPaused || !routine.time) return;

  const minutesFromMidnight = getTaskMinutes(routine.time);
  if (!Number.isFinite(minutesFromMidnight) || minutesFromMidnight >= 24 * 60) {
    return;
  }

  const hour = Math.floor(minutesFromMidnight / 60);
  const minute = minutesFromMidnight % 60;
  const content = buildRoutineContent(routine);
  const prefix = routineReminderPrefix(routine.id);

  if (routine.repeats.mode === "daily") {
    await Notifications.scheduleNotificationAsync({
      identifier: `${prefix}daily`,
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
    return;
  }

  const uniqueDays = Array.from(new Set(routine.repeats.days));
  await Promise.all(
    uniqueDays.map((dayIdx) =>
      Notifications.scheduleNotificationAsync({
        identifier: `${prefix}d${dayIdx}`,
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: toExpoWeekday(dayIdx),
          hour,
          minute,
          channelId: REMINDER_CHANNEL_ID,
        },
      }),
    ),
  );
};

export const cancelRoutineReminder = (routineId: string): Promise<void> =>
  enqueue(() => cancelRoutineReminderNow(routineId));

export const cancelAllRoutineReminders = (): Promise<void> =>
  enqueue(() => cancelAllRoutineRemindersNow());

export const syncRoutineReminder = (
  routine: Pick<
    PlannerRoutine,
    "id" | "title" | "repeats" | "time" | "isPaused"
  >,
  options: { enabled: boolean; requestIfUndetermined?: boolean },
): Promise<void> =>
  enqueue(async () => {
    try {
      await cancelRoutineReminderNow(routine.id);

      if (!options.enabled || routine.isPaused || !routine.time) return;

      await ensureNotificationChannel();
      let status = await Notifications.getPermissionsAsync();

      if (
        !status.granted &&
        options.requestIfUndetermined &&
        (status.status === "undetermined" || status.canAskAgain)
      ) {
        status = await Notifications.requestPermissionsAsync();
      }

      if (!status.granted) return;

      await scheduleRoutineNow(routine);
    } catch (error) {
      if (__DEV__) {
        console.warn("[Alongio] Failed to schedule routine reminder:", error);
      }
    }
  });

export const syncAllRoutineReminders = (
  routines: PlannerRoutine[],
  enabled: boolean,
): Promise<void> =>
  enqueue(async () => {
    try {
      await cancelAllRoutineRemindersNow();
      if (!enabled) return;

      await ensureNotificationChannel();
      const status = await Notifications.getPermissionsAsync();
      if (!status.granted) return;

      await Promise.all(
        routines
          .filter((routine) => !routine.isPaused && Boolean(routine.time))
          .map((routine) => scheduleRoutineNow(routine)),
      );
    } catch (error) {
      if (__DEV__) {
        console.warn("[Alongio] Failed to sync routine reminders:", error);
      }
    }
  });
