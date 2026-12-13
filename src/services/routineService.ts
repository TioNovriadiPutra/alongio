import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "@react-native-firebase/firestore";
import type { RepeatMode, RepeatSchedule } from "@src/components/shared/RepeatPickerSheet";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { ResType } from "@src/interfaces/responseInterface";
import {
  CheckInRoutineInput,
  CreateRoutineInput,
  PlannerRoutine,
  RoutineCompletionMode,
  RoutineOccurrence,
  TogglePauseRoutineInput,
  UpdateRoutineInput,
  VALID_REPEAT_MODES,
} from "@src/interfaces/routineInterface";
import { firebaseAuth, firebaseDb } from "@src/utils/firebase";
import { mapError, successResponse } from "@src/utils/serviceHelper";

const toMillis = (value: unknown): number => {
  if (typeof value === "number") return value;
  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof (value as { toMillis?: unknown }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
};

const parseRepeats = (raw: unknown): RepeatSchedule => {
  const obj = (raw ?? {}) as { mode?: unknown; days?: unknown };
  const mode: RepeatMode = VALID_REPEAT_MODES.includes(obj.mode as RepeatMode)
    ? (obj.mode as RepeatMode)
    : "daily";
  const days = Array.isArray(obj.days)
    ? obj.days.filter(
        (d): d is number => typeof d === "number" && d >= 0 && d <= 6,
      )
    : [];

  return { mode, days };
};

const mapRoutineDoc = (
  id: string,
  data: Record<string, unknown>,
): PlannerRoutine => {
  const visibility: VisibilityOptionValue =
    data.visibility === "Shared" ? "Shared" : "Personal";
  const completion: RoutineCompletionMode | null =
    visibility === "Shared"
      ? data.completion === "Either partner"
        ? "Either partner"
        : "Both partners"
      : null;
  const completedDates = Array.isArray(data.completedDates)
    ? data.completedDates.filter((item): item is string => typeof item === "string")
    : [];

  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    repeats: parseRepeats(data.repeats),
    time: typeof data.time === "string" ? data.time : null,
    visibility,
    completion,
    isPaused: Boolean(data.isPaused),
    completedDates,
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  };
};

// shortcut: stores routines under profiles/{uid}/routines for Personal Mode first, revisit when Shared Couple routines are added
const userRoutinesCollection = (uid: string) =>
  collection(firebaseDb, "profiles", uid, "routines");

export function subscribeRoutines(
  uid: string,
  onChange: (routines: PlannerRoutine[], fromCache: boolean) => void,
  onError?: (error: Error) => void,
): () => void {
  const routinesQuery = query(
    userRoutinesCollection(uid),
    orderBy("createdAt", "desc"),
  );

  return onSnapshot(
    routinesQuery,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap: any) =>
        mapRoutineDoc(docSnap.id, (docSnap.data() ?? {}) as Record<string, unknown>),
      );
      onChange(items, Boolean(snapshot.metadata?.fromCache));
    },
    (error) => {
      onError?.(
        new Error(
          mapError(error, "Couldn't load your routines. Please try again."),
        ),
      );
    },
  );
}

export async function getRoutines(): Promise<PlannerRoutine[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const routinesQuery = query(
      userRoutinesCollection(user.uid),
      orderBy("createdAt", "desc"),
    );
    const snapshot = await getDocs(routinesQuery);

    return snapshot.docs.map((docSnap: any) =>
      mapRoutineDoc(docSnap.id, (docSnap.data() ?? {}) as Record<string, unknown>),
    );
  } catch (error) {
    throw new Error(
      mapError(error, "Couldn't load your routines. Please try again."),
    );
  }
}

export async function createRoutine(
  input: CreateRoutineInput,
): Promise<ResType<PlannerRoutine>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = input.title.trim();
    if (!title) {
      throw new Error("Enter a routine name to save.");
    }

    const repeats: RepeatSchedule = {
      mode: input.repeats.mode,
      days:
        input.repeats.mode === "daily"
          ? []
          : [...input.repeats.days].sort((a, b) => a - b),
    };
    const completion: RoutineCompletionMode | null =
      input.visibility === "Shared"
        ? (input.completion ?? "Both partners")
        : null;
    const now = Date.now();

    const docRef = await addDoc(userRoutinesCollection(user.uid), {
      title,
      repeats,
      time: input.time,
      visibility: input.visibility,
      completion,
      isPaused: false,
      completedDates: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const created: PlannerRoutine = {
      id: docRef.id,
      title,
      repeats,
      time: input.time,
      visibility: input.visibility,
      completion,
      isPaused: false,
      completedDates: [],
      createdAt: now,
      updatedAt: now,
    };

    return successResponse("Routine created.", created);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Enter a routine name to save."
    ) {
      throw error;
    }
    throw new Error(
      mapError(error, "Couldn't create your routine. Please try again."),
    );
  }
}

export async function updateRoutine({
  id,
  data,
}: UpdateRoutineInput): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = data.title.trim();
    if (!title) {
      throw new Error("Enter a routine name to save.");
    }

    const repeats: RepeatSchedule = {
      mode: data.repeats.mode,
      days:
        data.repeats.mode === "daily"
          ? []
          : [...data.repeats.days].sort((a, b) => a - b),
    };

    const completion: RoutineCompletionMode | null =
      data.visibility === "Shared"
        ? (data.completion ?? "Both partners")
        : null;

    // Only update schedule fields; occurrences subcollection and completedDates history stay untouched.
    await updateDoc(doc(firebaseDb, "profiles", user.uid, "routines", id), {
      title,
      repeats,
      time: data.time,
      visibility: data.visibility,
      completion,
      updatedAt: serverTimestamp(),
    });

    return successResponse("Routine updated.");
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Enter a routine name to save."
    ) {
      throw error;
    }
    throw new Error(
      mapError(error, "Couldn't save your routine changes. Please try again."),
    );
  }
}

export async function checkInRoutine({
  routineId,
  dateKey,
  completed,
}: CheckInRoutineInput): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const routineRef = doc(firebaseDb, "profiles", user.uid, "routines", routineId);
    const occurrenceRef = doc(
      firebaseDb,
      "profiles",
      user.uid,
      "routines",
      routineId,
      "occurrences",
      dateKey,
    );

    // Keep routine.completedDates in sync with occurrences/{YYYY-MM-DD} for fast monthly counts and full history.
    const batch = writeBatch(firebaseDb);
    batch.update(routineRef, {
      completedDates: completed ? arrayUnion(dateKey) : arrayRemove(dateKey),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      occurrenceRef,
      {
        dateKey,
        monthKey: dateKey.slice(0, 7),
        completed,
        completedBy: completed ? [user.uid] : [],
        completedAt: completed ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    await batch.commit();

    return successResponse(
      completed ? "Check-in saved." : "Check-in removed.",
    );
  } catch (error) {
    throw new Error(
      mapError(error, "Couldn't save your check-in. Please try again."),
    );
  }
}

export async function getRoutineOccurrences(
  routineId: string,
  monthKey: string,
): Promise<RoutineOccurrence[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const occurrencesQuery = query(
      collection(
        firebaseDb,
        "profiles",
        user.uid,
        "routines",
        routineId,
        "occurrences",
      ),
      where("monthKey", "==", monthKey),
    );
    const snapshot = await getDocs(occurrencesQuery);

    return snapshot.docs.map((docSnap: any) => {
      const data = (docSnap.data() ?? {}) as Record<string, unknown>;
      const completedBy = Array.isArray(data.completedBy)
        ? data.completedBy.filter((x): x is string => typeof x === "string")
        : [];
      const completedAt = toMillis(data.completedAt);

      return {
        dateKey: typeof data.dateKey === "string" ? data.dateKey : docSnap.id,
        monthKey: typeof data.monthKey === "string" ? data.monthKey : monthKey,
        completed: Boolean(data.completed),
        completedBy,
        completedAt: completedAt > 0 ? completedAt : null,
      };
    });
  } catch (error) {
    throw new Error(
      mapError(error, "Couldn't load routine history. Please try again."),
    );
  }
}

export async function setRoutinePaused({
  id,
  isPaused,
}: TogglePauseRoutineInput): Promise<ResType<boolean>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    await updateDoc(doc(firebaseDb, "profiles", user.uid, "routines", id), {
      isPaused,
      updatedAt: serverTimestamp(),
    });

    return successResponse(
      isPaused ? "Routine paused." : "Routine resumed.",
      isPaused,
    );
  } catch (error) {
    throw new Error(
      mapError(error, "Couldn't update routine status. Please try again."),
    );
  }
}

export async function deleteRoutine(id: string): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const routineRef = doc(firebaseDb, "profiles", user.uid, "routines", id);
    const occurrencesSnap = await getDocs(
      collection(firebaseDb, "profiles", user.uid, "routines", id, "occurrences"),
    );

    const docs = occurrencesSnap.docs;
    for (let i = 0; i < docs.length; i += 450) {
      const batch = writeBatch(firebaseDb);
      const chunk = docs.slice(i, i + 450);
      for (const docSnap of chunk) {
        batch.delete(docSnap.ref);
      }
      if (i + 450 >= docs.length) {
        batch.delete(routineRef);
      }
      await batch.commit();
    }

    if (docs.length === 0) {
      const batch = writeBatch(firebaseDb);
      batch.delete(routineRef);
      await batch.commit();
    }

    return successResponse("Routine deleted.");
  } catch (error) {
    throw new Error(
      mapError(error, "Couldn't delete this routine. Please try again."),
    );
  }
}
