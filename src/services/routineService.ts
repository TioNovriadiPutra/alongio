import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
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
  CheckInRoutineResult,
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

const NO_COUPLE_ERROR = "Connect with your partner in Us to share routines.";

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
  sourceVisibility: VisibilityOptionValue,
): PlannerRoutine => {
  // Collection path is the source of truth so legacy docs in profiles/{uid} never route writes to couples/{coupleId}.
  const visibility: VisibilityOptionValue = sourceVisibility;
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

const userRoutinesCollection = (uid: string) =>
  collection(firebaseDb, "profiles", uid, "routines");

const coupleRoutinesCollection = (coupleId: string) =>
  collection(firebaseDb, "couples", coupleId, "routines");

const routineCollectionFor = (
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
) => {
  if (visibility === "Shared") {
    if (!coupleId) throw new Error(NO_COUPLE_ERROR);
    return coupleRoutinesCollection(coupleId);
  }
  return userRoutinesCollection(uid);
};

const routineDocRef = (
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
  id: string,
) => doc(routineCollectionFor(uid, coupleId, visibility), id);

const routineOccurrencesCollection = (
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
  routineId: string,
) => collection(routineDocRef(uid, coupleId, visibility, routineId), "occurrences");

const mergeRoutines = (
  personal: PlannerRoutine[],
  shared: PlannerRoutine[],
): PlannerRoutine[] => {
  const byId = new Map<string, PlannerRoutine>();
  for (const item of personal) byId.set(item.id, item);
  for (const item of shared) byId.set(item.id, item);
  return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
};

const resolveExistingRoutineRef = async (
  uid: string,
  coupleId: string | null,
  id: string,
  visibility?: VisibilityOptionValue,
) => {
  if (visibility) {
    return routineDocRef(uid, coupleId, visibility, id);
  }
  const personalRef = doc(userRoutinesCollection(uid), id);
  const personalSnap = await getDoc(personalRef);
  if (personalSnap.exists()) return personalRef;
  if (coupleId) {
    return doc(coupleRoutinesCollection(coupleId), id);
  }
  return personalRef;
};

export function subscribeRoutines(
  uid: string,
  coupleId: string | null,
  onChange: (routines: PlannerRoutine[], fromCache: boolean) => void,
  onError?: (error: Error) => void,
): () => void {
  let personalItems: PlannerRoutine[] = [];
  let sharedItems: PlannerRoutine[] = [];
  let personalReady = false;
  let sharedReady = !coupleId;
  let personalFromCache = true;
  let sharedFromCache = true;

  const emit = () => {
    if (!personalReady || !sharedReady) return;
    const merged = coupleId
      ? mergeRoutines(personalItems, sharedItems)
      : personalItems;
    const fromCache = coupleId
      ? personalFromCache && sharedFromCache
      : personalFromCache;
    onChange(merged, fromCache);
  };

  const handleSubError = (scope: string, error: unknown) => {
    if (__DEV__) {
      console.error(`[routineService] subscribeRoutines(${scope}) error:`, error);
    }
    onError?.(
      new Error(
        mapError(error, "Couldn't load your routines. Please try again."),
      ),
    );
  };

  const unsubPersonal = onSnapshot(
    query(userRoutinesCollection(uid), orderBy("createdAt", "desc")),
    (snapshot) => {
      personalItems = snapshot.docs.map((docSnap: any) =>
        mapRoutineDoc(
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
    query(coupleRoutinesCollection(coupleId), orderBy("createdAt", "desc")),
    (snapshot) => {
      sharedItems = snapshot.docs.map((docSnap: any) =>
        mapRoutineDoc(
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

export async function getRoutines(
  coupleId: string | null = null,
): Promise<PlannerRoutine[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const personalQuery = query(
      userRoutinesCollection(user.uid),
      orderBy("createdAt", "desc"),
    );

    if (!coupleId) {
      const snapshot = await getDocs(personalQuery);
      return snapshot.docs.map((docSnap: any) =>
        mapRoutineDoc(
          docSnap.id,
          (docSnap.data() ?? {}) as Record<string, unknown>,
          "Personal",
        ),
      );
    }

    const sharedQuery = query(
      coupleRoutinesCollection(coupleId),
      orderBy("createdAt", "desc"),
    );

    const [personalSnap, sharedSnap] = await Promise.all([
      getDocs(personalQuery),
      getDocs(sharedQuery),
    ]);

    const personal = personalSnap.docs.map((docSnap: any) =>
      mapRoutineDoc(
        docSnap.id,
        (docSnap.data() ?? {}) as Record<string, unknown>,
        "Personal",
      ),
    );
    const shared = sharedSnap.docs.map((docSnap: any) =>
      mapRoutineDoc(
        docSnap.id,
        (docSnap.data() ?? {}) as Record<string, unknown>,
        "Shared",
      ),
    );

    return mergeRoutines(personal, shared);
  } catch (error) {
    if (__DEV__) {
      console.error("[routineService] getRoutines error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't load your routines. Please try again."),
    );
  }
}

export async function createRoutine(
  input: CreateRoutineInput,
  coupleId: string | null = null,
): Promise<ResType<PlannerRoutine>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = input.title.trim();
    if (!title) {
      throw new Error("Enter a routine name to save.");
    }

    const targetCol = routineCollectionFor(user.uid, coupleId, input.visibility);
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

    const docRef = await addDoc(targetCol, {
      title,
      repeats,
      time: input.time,
      visibility: input.visibility,
      completion,
      isPaused: false,
      completedDates: [],
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log(
        `[routineService] createRoutine (${input.visibility}) ok:`,
        docRef.id,
      );
    }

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
    if (__DEV__) {
      console.error("[routineService] createRoutine error:", error);
    }
    if (
      error instanceof Error &&
      (error.message === "Enter a routine name to save." ||
        error.message === NO_COUPLE_ERROR ||
        error.message === "This routine is no longer available.")
    ) {
      throw error;
    }
    throw new Error(
      mapError(error, "Couldn't create your routine. Please try again."),
    );
  }
}

export async function updateRoutine(
  { id, data, previousVisibility }: UpdateRoutineInput,
  coupleId: string | null = null,
): Promise<ResType> {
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

    const sourceVisibility = previousVisibility ?? data.visibility;
    const payload = {
      title,
      repeats,
      time: data.time,
      visibility: data.visibility,
      completion,
      updatedAt: serverTimestamp(),
    };

    if (sourceVisibility === data.visibility) {
      // Only update schedule fields; occurrences subcollection and completedDates history stay untouched.
      await updateDoc(
        routineDocRef(user.uid, coupleId, data.visibility, id),
        payload,
      );
    } else {
      // Move routine and its historical occurrences while preserving id and completion history.
      const sourceRef = routineDocRef(user.uid, coupleId, sourceVisibility, id);
      const destRef = routineDocRef(user.uid, coupleId, data.visibility, id);
      const [sourceSnap, occSnap] = await Promise.all([
        getDoc(sourceRef),
        getDocs(collection(sourceRef, "occurrences")),
      ]);
      if (!sourceSnap.exists()) {
        throw new Error("This routine is no longer available.");
      }
      const existing = (sourceSnap.data() ?? {}) as Record<string, unknown>;
      const occDocs = occSnap.docs;

      const baseRoutineData = {
        ...existing,
        ...payload,
        createdBy:
          typeof existing.createdBy === "string"
            ? existing.createdBy
            : user.uid,
        isPaused: Boolean(existing.isPaused),
        completedDates: Array.isArray(existing.completedDates)
          ? existing.completedDates
          : [],
        createdAt: existing.createdAt ?? serverTimestamp(),
      };

      if (occDocs.length === 0) {
        const batch = writeBatch(firebaseDb);
        batch.set(destRef, baseRoutineData);
        batch.delete(sourceRef);
        await batch.commit();
      } else {
        // Each occurrence uses 2 ops (set + delete), so chunk by 200 to stay safely below 500-op batch limit.
        for (let i = 0; i < occDocs.length; i += 200) {
          const batch = writeBatch(firebaseDb);
          if (i === 0) {
            batch.set(destRef, baseRoutineData);
          }
          const chunk = occDocs.slice(i, i + 200);
          for (const occDoc of chunk) {
            batch.set(
              doc(firebaseDb, destRef.path, "occurrences", occDoc.id),
              occDoc.data(),
            );
            batch.delete(occDoc.ref);
          }
          if (i + 200 >= occDocs.length) {
            batch.delete(sourceRef);
          }
          await batch.commit();
        }
      }
    }

    if (__DEV__) {
      console.log(
        `[routineService] updateRoutine (${sourceVisibility} -> ${data.visibility}) ok:`,
        id,
      );
    }

    return successResponse("Routine updated.");
  } catch (error) {
    if (__DEV__) {
      console.error("[routineService] updateRoutine error:", error);
    }
    if (
      error instanceof Error &&
      (error.message === "Enter a routine name to save." ||
        error.message === NO_COUPLE_ERROR ||
        error.message === "This routine is no longer available.")
    ) {
      throw error;
    }
    throw new Error(
      mapError(error, "Couldn't save your routine changes. Please try again."),
    );
  }
}

const mapOccurrenceDoc = (
  id: string,
  data: Record<string, unknown>,
  fallbackMonthKey: string,
): RoutineOccurrence => {
  const completedBy = Array.isArray(data.completedBy)
    ? data.completedBy.filter((x): x is string => typeof x === "string")
    : [];
  const completedAt = toMillis(data.completedAt);

  return {
    dateKey: typeof data.dateKey === "string" ? data.dateKey : id,
    monthKey:
      typeof data.monthKey === "string" ? data.monthKey : fallbackMonthKey,
    completed: Boolean(data.completed),
    completedBy,
    completedAt: completedAt > 0 ? completedAt : null,
  };
};

export async function checkInRoutine(
  { routineId, dateKey, completed, visibility }: CheckInRoutineInput,
  coupleId: string | null = null,
): Promise<ResType<CheckInRoutineResult>> {
  const startedAt = __DEV__ ? Date.now() : 0;
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const routineRef = await resolveExistingRoutineRef(
      user.uid,
      coupleId,
      routineId,
      visibility,
    );
    const occurrenceRef = doc(
      firebaseDb,
      routineRef.path,
      "occurrences",
      dateKey,
    );
    const monthKey = dateKey.slice(0, 7);
    const isSharedPath = routineRef.path.startsWith("couples/");

    if (!isSharedPath) {
      // Personal routine: single-owner batch keeps routine.completedDates in sync with occurrences.
      const completedBy = completed ? [user.uid] : [];
      const batch = writeBatch(firebaseDb);
      batch.update(routineRef, {
        completedDates: completed ? arrayUnion(dateKey) : arrayRemove(dateKey),
        updatedAt: serverTimestamp(),
      });
      batch.set(
        occurrenceRef,
        {
          dateKey,
          monthKey,
          completed,
          completedBy,
          completedAt: completed ? serverTimestamp() : null,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      await batch.commit();

      if (__DEV__) {
        console.log(
          `[routineService] checkInRoutine (Personal) ok in ${Date.now() - startedAt}ms:`,
          routineId,
          dateKey,
          completed,
        );
      }

      return successResponse(
        completed ? "Check-in saved." : "Check-in removed.",
        { dateKey, monthKey, completed, completedBy },
      );
    }

    // Shared routine: transaction merges only the current user's check-in so partners never overwrite each other.
    const result = await runTransaction(firebaseDb, async (tx) => {
      const [routineSnap, occSnap] = await Promise.all([
        tx.get(routineRef),
        tx.get(occurrenceRef),
      ]);

      if (!routineSnap.exists()) {
        throw new Error("This routine is no longer available.");
      }

      const routineData = (routineSnap.data() ?? {}) as Record<string, unknown>;
      const completionMode: RoutineCompletionMode =
        routineData.completion === "Either partner"
          ? "Either partner"
          : "Both partners";

      const occData = occSnap.exists()
        ? ((occSnap.data() ?? {}) as Record<string, unknown>)
        : {};
      const existingBy = Array.isArray(occData.completedBy)
        ? occData.completedBy.filter((x): x is string => typeof x === "string")
        : [];

      const nextCompletedBy = completed
        ? Array.from(new Set([...existingBy, user.uid]))
        : existingBy.filter((uid) => uid !== user.uid);

      const isOccurrenceComplete =
        completionMode === "Either partner"
          ? nextCompletedBy.length >= 1
          : nextCompletedBy.length >= 2;

      tx.set(
        occurrenceRef,
        {
          dateKey,
          monthKey,
          completed: isOccurrenceComplete,
          completedBy: nextCompletedBy,
          completedAt: isOccurrenceComplete
            ? (occData.completedAt ?? serverTimestamp())
            : null,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      tx.update(routineRef, {
        completedDates: isOccurrenceComplete
          ? arrayUnion(dateKey)
          : arrayRemove(dateKey),
        updatedAt: serverTimestamp(),
      });

      return {
        dateKey,
        monthKey,
        completed: isOccurrenceComplete,
        completedBy: nextCompletedBy,
      };
    });

    if (__DEV__) {
      console.log(
        `[routineService] checkInRoutine (Shared) ok in ${Date.now() - startedAt}ms:`,
        routineId,
        dateKey,
        result.completedBy.length,
        "complete:",
        result.completed,
      );
    }

    return successResponse(
      completed ? "Check-in saved." : "Check-in removed.",
      result,
    );
  } catch (error) {
    if (__DEV__) {
      console.error(
        `[routineService] checkInRoutine error after ${Date.now() - startedAt}ms:`,
        error,
      );
    }
    if (
      error instanceof Error &&
      error.message === "This routine is no longer available."
    ) {
      throw error;
    }
    throw new Error(
      mapError(error, "Couldn't save your check-in. Please try again."),
    );
  }
}

export async function getRoutineOccurrence(
  routineId: string,
  dateKey: string,
  visibility: VisibilityOptionValue = "Personal",
  coupleId: string | null = null,
): Promise<RoutineOccurrence | null> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const routineRef = routineDocRef(user.uid, coupleId, visibility, routineId);
    const snap = await getDoc(
      doc(firebaseDb, routineRef.path, "occurrences", dateKey),
    );
    if (!snap.exists()) return null;

    return mapOccurrenceDoc(
      snap.id,
      (snap.data() ?? {}) as Record<string, unknown>,
      dateKey.slice(0, 7),
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[routineService] getRoutineOccurrence error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't load today's check-in status."),
    );
  }
}

export function subscribeRoutineOccurrence(
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
  routineId: string,
  dateKey: string,
  onChange: (occurrence: RoutineOccurrence | null) => void,
): () => void {
  const routineRef = routineDocRef(uid, coupleId, visibility, routineId);
  const occurrenceRef = doc(
    firebaseDb,
    routineRef.path,
    "occurrences",
    dateKey,
  );

  return onSnapshot(
    occurrenceRef,
    (snap) => {
      if (!snap.exists()) {
        onChange(null);
        return;
      }
      onChange(
        mapOccurrenceDoc(
          snap.id,
          (snap.data() ?? {}) as Record<string, unknown>,
          dateKey.slice(0, 7),
        ),
      );
    },
    (error) => {
      if (__DEV__) {
        console.error(
          "[routineService] subscribeRoutineOccurrence error:",
          error,
        );
      }
    },
  );
}

export async function getRoutineOccurrences(
  routineId: string,
  monthKey: string,
  visibility: VisibilityOptionValue = "Personal",
  coupleId: string | null = null,
): Promise<RoutineOccurrence[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const occurrencesQuery = query(
      routineOccurrencesCollection(user.uid, coupleId, visibility, routineId),
      where("monthKey", "==", monthKey),
    );
    const snapshot = await getDocs(occurrencesQuery);

    return snapshot.docs.map((docSnap: any) =>
      mapOccurrenceDoc(
        docSnap.id,
        (docSnap.data() ?? {}) as Record<string, unknown>,
        monthKey,
      ),
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[routineService] getRoutineOccurrences error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't load routine history. Please try again."),
    );
  }
}

export async function setRoutinePaused(
  { id, isPaused, visibility }: TogglePauseRoutineInput,
  coupleId: string | null = null,
): Promise<ResType<boolean>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const targetRef = await resolveExistingRoutineRef(
      user.uid,
      coupleId,
      id,
      visibility,
    );

    await updateDoc(targetRef, {
      isPaused,
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log("[routineService] setRoutinePaused ok:", id, isPaused);
    }

    return successResponse(
      isPaused ? "Routine paused." : "Routine resumed.",
      isPaused,
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[routineService] setRoutinePaused error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't update routine status. Please try again."),
    );
  }
}

export async function deleteRoutine(
  id: string,
  visibility: VisibilityOptionValue = "Personal",
  coupleId: string | null = null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const routineRef = routineDocRef(user.uid, coupleId, visibility, id);
    const occurrencesSnap = await getDocs(collection(routineRef, "occurrences"));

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

    if (__DEV__) {
      console.log(`[routineService] deleteRoutine (${visibility}) ok:`, id);
    }

    return successResponse("Routine deleted.");
  } catch (error) {
    if (__DEV__) {
      console.error("[routineService] deleteRoutine error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't delete this routine. Please try again."),
    );
  }
}
