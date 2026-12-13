import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "@react-native-firebase/firestore";
import type { ReminderOptionValue } from "@src/components/shared/ReminderPickerSheet";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import {
  CreateTaskInput,
  PlannerTask,
  sortPlannerTasks,
  toDateKey,
  ToggleTaskInput,
  UpdateTaskInput,
} from "@src/interfaces/plannerInterface";
import { ResType } from "@src/interfaces/responseInterface";
import { firebaseAuth, firebaseDb } from "@src/utils/firebase";
import { mapError, successResponse } from "@src/utils/serviceHelper";

const VALID_REMINDERS: readonly ReminderOptionValue[] = [
  "None",
  "At task time",
  "15 min before",
  "30 min before",
  "1 hour before",
];

const toMillis = (value: unknown): number | null => {
  if (typeof value === "number") return value;
  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof (value as { toMillis?: unknown }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return null;
};

const mapTaskDoc = (id: string, data: Record<string, unknown>): PlannerTask => {
  const reminder = VALID_REMINDERS.includes(
    data.reminder as ReminderOptionValue,
  )
    ? (data.reminder as ReminderOptionValue)
    : "None";
  const visibility: VisibilityOptionValue =
    data.visibility === "Shared" ? "Shared" : "Personal";

  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    dateKey:
      typeof data.dateKey === "string" ? data.dateKey : toDateKey(new Date()),
    time: typeof data.time === "string" ? data.time : null,
    reminder,
    visibility,
    notes: typeof data.notes === "string" ? data.notes : "",
    isCompleted: Boolean(data.isCompleted),
    completedAt: toMillis(data.completedAt),
    createdAt: toMillis(data.createdAt) ?? 0,
    updatedAt: toMillis(data.updatedAt) ?? 0,
  };
};

// shortcut: stores tasks under profiles/{uid}/tasks for Personal Mode first, revisit when Shared Couple tasks are added
const userTasksCollection = (uid: string) =>
  collection(firebaseDb, "profiles", uid, "tasks");

export function subscribeTasks(
  uid: string,
  onChange: (tasks: PlannerTask[], fromCache: boolean) => void,
  onError?: (error: Error) => void,
): () => void {
  const tasksQuery = query(userTasksCollection(uid), orderBy("dateKey", "asc"));

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap: any) =>
        mapTaskDoc(
          docSnap.id,
          (docSnap.data() ?? {}) as Record<string, unknown>,
        ),
      );
      onChange(sortPlannerTasks(items), Boolean(snapshot.metadata?.fromCache));
    },
    (error) => {
      onError?.(
        new Error(
          mapError(error, "Couldn't load your tasks. Please try again."),
        ),
      );
    },
  );
}

export async function getTasks(): Promise<PlannerTask[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const tasksQuery = query(
      userTasksCollection(user.uid),
      orderBy("dateKey", "asc"),
    );
    const snapshot = await getDocs(tasksQuery);
    const items = snapshot.docs.map((docSnap: any) =>
      mapTaskDoc(docSnap.id, (docSnap.data() ?? {}) as Record<string, unknown>),
    );

    return sortPlannerTasks(items);
  } catch (error) {
    throw new Error(
      mapError(error, "Couldn't load your tasks. Please try again."),
    );
  }
}

export async function createTask(
  input: CreateTaskInput,
): Promise<ResType<PlannerTask>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = input.title.trim();
    if (!title) {
      throw new Error("Enter a task name to save.");
    }

    const dateKey = toDateKey(input.date);
    const notes = input.notes.trim();
    const now = Date.now();

    const docRef = await addDoc(userTasksCollection(user.uid), {
      title,
      dateKey,
      time: input.time,
      reminder: input.reminder,
      visibility: input.visibility,
      notes,
      isCompleted: false,
      completedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const created: PlannerTask = {
      id: docRef.id,
      title,
      dateKey,
      time: input.time,
      reminder: input.reminder,
      visibility: input.visibility,
      notes,
      isCompleted: false,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    return successResponse("Task created.", created);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Enter a task name to save."
    ) {
      throw error;
    }

    throw new Error(
      mapError(error, "Couldn't create your task. Please try again."),
    );
  }
}

export async function updateTask({
  id,
  data,
}: UpdateTaskInput): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = data.title.trim();
    if (!title) {
      throw new Error("Enter a task name to save.");
    }

    await updateDoc(doc(firebaseDb, "profiles", user.uid, "tasks", id), {
      title,
      dateKey: toDateKey(data.date),
      time: data.time,
      reminder: data.reminder,
      visibility: data.visibility,
      notes: data.notes.trim(),
      updatedAt: serverTimestamp(),
    });

    return successResponse("Task updated.");
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Enter a task name to save."
    ) {
      throw error;
    }
    throw new Error(
      mapError(error, "Couldn't save your task changes. Please try again."),
    );
  }
}

export async function toggleTaskComplete({
  id,
  isCompleted,
}: ToggleTaskInput): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    await updateDoc(doc(firebaseDb, "profiles", user.uid, "tasks", id), {
      isCompleted,
      completedAt: isCompleted ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    });

    return successResponse(
      isCompleted ? "Task completed." : "Task marked incomplete.",
    );
  } catch (error) {
    throw new Error(
      mapError(error, "Couldn't update task status. Please try again."),
    );
  }
}

export async function deleteTask(id: string): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    await deleteDoc(doc(firebaseDb, "profiles", user.uid, "tasks", id));

    return successResponse("Task deleted.");
  } catch (error) {
    throw new Error(
      mapError(error, "Couldn't delete this task. Please try again."),
    );
  }
}
