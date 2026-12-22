import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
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

const NO_COUPLE_ERROR = "Connect with your partner in Us to share tasks.";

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

const mapTaskDoc = (
  id: string,
  data: Record<string, unknown>,
  sourceVisibility: VisibilityOptionValue,
): PlannerTask => {
  const reminder = VALID_REMINDERS.includes(
    data.reminder as ReminderOptionValue,
  )
    ? (data.reminder as ReminderOptionValue)
    : "None";
  // Collection path is the source of truth so legacy docs in profiles/{uid} never route writes to couples/{coupleId}.
  const visibility: VisibilityOptionValue = sourceVisibility;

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

const userTasksCollection = (uid: string) =>
  collection(firebaseDb, "profiles", uid, "tasks");

const coupleTasksCollection = (coupleId: string) =>
  collection(firebaseDb, "couples", coupleId, "tasks");

const taskCollectionFor = (
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
) => {
  if (visibility === "Shared") {
    if (!coupleId) throw new Error(NO_COUPLE_ERROR);
    return coupleTasksCollection(coupleId);
  }
  return userTasksCollection(uid);
};

const taskDocRef = (
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
  id: string,
) => doc(taskCollectionFor(uid, coupleId, visibility), id);

const mergeTasks = (
  personal: PlannerTask[],
  shared: PlannerTask[],
): PlannerTask[] => {
  const byId = new Map<string, PlannerTask>();
  for (const item of personal) byId.set(item.id, item);
  for (const item of shared) byId.set(item.id, item);
  return sortPlannerTasks(Array.from(byId.values()));
};

const resolveExistingTaskRef = async (
  uid: string,
  coupleId: string | null,
  id: string,
  visibility?: VisibilityOptionValue,
) => {
  if (visibility) {
    return taskDocRef(uid, coupleId, visibility, id);
  }
  const personalRef = doc(userTasksCollection(uid), id);
  const personalSnap = await getDoc(personalRef);
  if (personalSnap.exists()) return personalRef;
  if (coupleId) {
    return doc(coupleTasksCollection(coupleId), id);
  }
  return personalRef;
};

export function subscribeTasks(
  uid: string,
  coupleId: string | null,
  onChange: (tasks: PlannerTask[], fromCache: boolean) => void,
  onError?: (error: Error) => void,
): () => void {
  let personalItems: PlannerTask[] = [];
  let sharedItems: PlannerTask[] = [];
  let personalReady = false;
  let sharedReady = !coupleId;
  let personalFromCache = true;
  let sharedFromCache = true;

  const emit = () => {
    if (!personalReady || !sharedReady) return;
    const merged = coupleId
      ? mergeTasks(personalItems, sharedItems)
      : sortPlannerTasks(personalItems);
    const fromCache = coupleId
      ? personalFromCache && sharedFromCache
      : personalFromCache;
    onChange(merged, fromCache);
  };

  const handleSubError = (scope: string, error: unknown) => {
    if (__DEV__) {
      console.error(`[plannerService] subscribeTasks(${scope}) error:`, error);
    }
    onError?.(
      new Error(
        mapError(error, "Couldn't load your tasks. Please try again."),
      ),
    );
  };

  const unsubPersonal = onSnapshot(
    query(userTasksCollection(uid), orderBy("dateKey", "asc")),
    (snapshot) => {
      personalItems = snapshot.docs.map((docSnap: any) =>
        mapTaskDoc(
          docSnap.id,
          (docSnap.data() ?? {}) as Record<string, unknown>,
          "Personal",
        ),
      );
      personalReady = true;
      personalFromCache = Boolean(snapshot.metadata?.fromCache);
      emit();
    },
    (error) => handleSubError("personal", error),
  );

  if (!coupleId) {
    return unsubPersonal;
  }

  const unsubShared = onSnapshot(
    query(coupleTasksCollection(coupleId), orderBy("dateKey", "asc")),
    (snapshot) => {
      sharedItems = snapshot.docs.map((docSnap: any) =>
        mapTaskDoc(
          docSnap.id,
          (docSnap.data() ?? {}) as Record<string, unknown>,
          "Shared",
        ),
      );
      sharedReady = true;
      sharedFromCache = Boolean(snapshot.metadata?.fromCache);
      emit();
    },
    (error) => handleSubError("shared", error),
  );

  return () => {
    unsubPersonal();
    unsubShared();
  };
}

export async function getTasks(
  coupleId: string | null = null,
): Promise<PlannerTask[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const personalQuery = query(
      userTasksCollection(user.uid),
      orderBy("dateKey", "asc"),
    );

    if (!coupleId) {
      const snapshot = await getDocs(personalQuery);
      const items = snapshot.docs.map((docSnap: any) =>
        mapTaskDoc(
          docSnap.id,
          (docSnap.data() ?? {}) as Record<string, unknown>,
          "Personal",
        ),
      );
      return sortPlannerTasks(items);
    }

    const sharedQuery = query(
      coupleTasksCollection(coupleId),
      orderBy("dateKey", "asc"),
    );

    const [personalSnap, sharedSnap] = await Promise.all([
      getDocs(personalQuery),
      getDocs(sharedQuery),
    ]);

    const personal = personalSnap.docs.map((docSnap: any) =>
      mapTaskDoc(
        docSnap.id,
        (docSnap.data() ?? {}) as Record<string, unknown>,
        "Personal",
      ),
    );
    const shared = sharedSnap.docs.map((docSnap: any) =>
      mapTaskDoc(
        docSnap.id,
        (docSnap.data() ?? {}) as Record<string, unknown>,
        "Shared",
      ),
    );

    return mergeTasks(personal, shared);
  } catch (error) {
    if (__DEV__) {
      console.error("[plannerService] getTasks error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't load your tasks. Please try again."),
    );
  }
}

export async function createTask(
  input: CreateTaskInput,
  coupleId: string | null = null,
): Promise<ResType<PlannerTask>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = input.title.trim();
    if (!title) {
      throw new Error("Enter a task name to save.");
    }

    const targetCol = taskCollectionFor(user.uid, coupleId, input.visibility);
    const dateKey = toDateKey(input.date);
    const notes = input.notes.trim();
    const now = Date.now();

    const docRef = await addDoc(targetCol, {
      title,
      dateKey,
      time: input.time,
      reminder: input.reminder,
      visibility: input.visibility,
      notes,
      isCompleted: false,
      completedAt: null,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log(
        `[plannerService] createTask (${input.visibility}) ok:`,
        docRef.id,
      );
    }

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
    if (__DEV__) {
      console.error("[plannerService] createTask error:", error);
    }
    if (
      error instanceof Error &&
      (error.message === "Enter a task name to save." ||
        error.message === NO_COUPLE_ERROR ||
        error.message === "This task is no longer available.")
    ) {
      throw error;
    }

    throw new Error(
      mapError(error, "Couldn't create your task. Please try again."),
    );
  }
}

export async function updateTask(
  { id, data, previousVisibility }: UpdateTaskInput,
  coupleId: string | null = null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = data.title.trim();
    if (!title) {
      throw new Error("Enter a task name to save.");
    }

    const sourceVisibility = previousVisibility ?? data.visibility;
    const payload = {
      title,
      dateKey: toDateKey(data.date),
      time: data.time,
      reminder: data.reminder,
      visibility: data.visibility,
      notes: data.notes.trim(),
      updatedAt: serverTimestamp(),
    };

    if (sourceVisibility === data.visibility) {
      await updateDoc(
        taskDocRef(user.uid, coupleId, data.visibility, id),
        payload,
      );
    } else {
      // Preserve document id and completion state when moving between Personal and Shared spaces.
      const sourceRef = taskDocRef(user.uid, coupleId, sourceVisibility, id);
      const destRef = taskDocRef(user.uid, coupleId, data.visibility, id);
      const sourceSnap = await getDoc(sourceRef);
      if (!sourceSnap.exists()) {
        throw new Error("This task is no longer available.");
      }
      const existing = (sourceSnap.data() ?? {}) as Record<string, unknown>;

      const batch = writeBatch(firebaseDb);
      batch.set(destRef, {
        ...existing,
        ...payload,
        createdBy:
          typeof existing.createdBy === "string"
            ? existing.createdBy
            : user.uid,
        isCompleted: Boolean(existing.isCompleted),
        completedAt: existing.completedAt ?? null,
        createdAt: existing.createdAt ?? serverTimestamp(),
      });
      batch.delete(sourceRef);
      await batch.commit();
    }

    if (__DEV__) {
      console.log(
        `[plannerService] updateTask (${sourceVisibility} -> ${data.visibility}) ok:`,
        id,
      );
    }

    return successResponse("Task updated.");
  } catch (error) {
    if (__DEV__) {
      console.error("[plannerService] updateTask error:", error);
    }
    if (
      error instanceof Error &&
      (error.message === "Enter a task name to save." ||
        error.message === NO_COUPLE_ERROR ||
        error.message === "This task is no longer available.")
    ) {
      throw error;
    }
    throw new Error(
      mapError(error, "Couldn't save your task changes. Please try again."),
    );
  }
}

export async function toggleTaskComplete(
  { id, isCompleted, visibility }: ToggleTaskInput,
  coupleId: string | null = null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const targetRef = await resolveExistingTaskRef(
      user.uid,
      coupleId,
      id,
      visibility,
    );

    await updateDoc(targetRef, {
      isCompleted,
      completedAt: isCompleted ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log("[plannerService] toggleTaskComplete ok:", id, isCompleted);
    }

    return successResponse(
      isCompleted ? "Task completed." : "Task marked incomplete.",
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[plannerService] toggleTaskComplete error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't update task status. Please try again."),
    );
  }
}

export async function deleteTask(
  id: string,
  visibility: VisibilityOptionValue = "Personal",
  coupleId: string | null = null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    await deleteDoc(taskDocRef(user.uid, coupleId, visibility, id));

    if (__DEV__) {
      console.log(`[plannerService] deleteTask (${visibility}) ok:`, id);
    }

    return successResponse("Task deleted.");
  } catch (error) {
    if (__DEV__) {
      console.error("[plannerService] deleteTask error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't delete this task. Please try again."),
    );
  }
}
