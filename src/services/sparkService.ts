import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "@react-native-firebase/firestore";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { ResType } from "@src/interfaces/responseInterface";
import {
  CreateSparkItemInput,
  DailySparkAnswer,
  DailySparkRecord,
  DeleteSparkItemInput,
  FREE_SPARK_MAGIC_LIMIT,
  MAX_SPARK_OPTIONS,
  MonthlyWrappedSummary,
  PendingCoupleSpark,
  ReactToDailySparkInput,
  ReactToSparkItemInput,
  SavePendingCoupleSparkInput,
  sortSparkItems,
  SparkCategory,
  SparkDeckId,
  SparkItem,
  SparkItemReaction,
  SparkItemStatus,
  SparkMagicIdea,
  SparkMagicInput,
  SparkMagicResult,
  SparkMagicUsage,
  SparkOptionDraft,
  SparkOptionItem,
  SparkSpaceTab,
  SparkVibe,
  SubmitDailySparkInput,
  ToggleSparkFavoriteInput,
  ToggleSparkOptionLikeInput,
  toSparkDateKey,
  toSparkMonthKey,
  UpdateSparkItemInput,
  UpdateSparkItemStatusInput,
  VALID_SPARK_CATEGORIES,
  VALID_SPARK_STATUSES,
} from "@src/interfaces/sparkInterface";
import { firebaseAuth, firebaseDb } from "@src/utils/firebase";
import { mapError, successResponse } from "@src/utils/serviceHelper";
import { findSparkPromptById } from "@src/utils/sparkPrompts";

const NO_COUPLE_ERROR = "Connect with your partner in Us to share sparks.";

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

const userDailySparksCollection = (uid: string) =>
  collection(firebaseDb, "profiles", uid, "dailySparks");

const coupleDailySparksCollection = (coupleId: string) =>
  collection(firebaseDb, "couples", coupleId, "dailySparks");

const userSparkItemsCollection = (uid: string) =>
  collection(firebaseDb, "profiles", uid, "sparkItems");

const coupleSparkItemsCollection = (coupleId: string) =>
  collection(firebaseDb, "couples", coupleId, "sparkItems");

const pendingCoupleSparkRef = (uid: string) =>
  doc(firebaseDb, "profiles", uid, "pendingCoupleSparks", "first");

const mapDailySparkDoc = (
  dateKey: string,
  data: Record<string, unknown> | undefined,
  mode: SparkSpaceTab,
): DailySparkRecord | null => {
  if (!data) return null;

  const rawAnswers =
    data.answers && typeof data.answers === "object"
      ? (data.answers as Record<string, Record<string, unknown>>)
      : {};
  const answers: Record<string, DailySparkAnswer> = {};
  Object.entries(rawAnswers).forEach(([uid, entry]) => {
    if (entry && typeof entry.text === "string" && entry.text.trim()) {
      answers[uid] = {
        text: entry.text,
        answeredAt: toMillis(entry.answeredAt) ?? 0,
        reaction: typeof entry.reaction === "string" ? entry.reaction : null,
      };
    }
  });

  return {
    dateKey,
    promptId: typeof data.promptId === "string" ? data.promptId : "",
    deckId:
      typeof data.deckId === "string"
        ? (data.deckId as SparkDeckId)
        : "everyday-warmth",
    question: typeof data.question === "string" ? data.question : "",
    mode,
    answerText: typeof data.answerText === "string" ? data.answerText : null,
    answeredAt: toMillis(data.answeredAt),
    answers,
    isRevealed: Boolean(data.isRevealed),
    aiReflection:
      typeof data.aiReflection === "string" ? data.aiReflection : null,
    savedToDiaryId:
      typeof data.savedToDiaryId === "string" ? data.savedToDiaryId : null,
    updatedAt: toMillis(data.updatedAt) ?? 0,
  };
};

const VALID_SPARK_ITEM_REACTIONS: readonly SparkItemReaction[] = [
  "love",
  "talk",
  "later",
];

const parseSparkOptions = (raw: unknown): SparkOptionItem[] => {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry, index): SparkOptionItem | null => {
      if (!entry || typeof entry !== "object") return null;
      const obj = entry as Record<string, unknown>;
      const title = typeof obj.title === "string" ? obj.title.trim() : "";
      if (!title) return null;
      const id =
        typeof obj.id === "string" && obj.id.trim()
          ? obj.id.trim()
          : `opt_${index}`;
      const likedByUids = Array.isArray(obj.likedByUids)
        ? obj.likedByUids.filter((v): v is string => typeof v === "string")
        : [];
      return { id, title, likedByUids };
    })
    .filter((entry): entry is SparkOptionItem => entry !== null)
    .slice(0, MAX_SPARK_OPTIONS);
};

const normalizeSparkOptionDrafts = (
  drafts: SparkOptionDraft[] | undefined,
  existingById?: Map<string, SparkOptionItem>,
): SparkOptionItem[] => {
  if (!drafts || drafts.length === 0) return [];
  const now = Date.now();
  return drafts
    .map((draft, idx): SparkOptionItem | null => {
      const title = draft.title.trim();
      if (!title) return null;
      const id = draft.id?.trim() || `opt_${now}_${idx}`;
      const prev = existingById?.get(id);
      return {
        id,
        title,
        likedByUids: prev ? prev.likedByUids : [],
      };
    })
    .filter((entry): entry is SparkOptionItem => entry !== null)
    .slice(0, MAX_SPARK_OPTIONS);
};

const mapSparkItemDoc = (
  id: string,
  data: Record<string, unknown>,
  sourceVisibility: VisibilityOptionValue,
): SparkItem => {
  const createdAt = toMillis(data.createdAt) ?? 0;
  const updatedAt = toMillis(data.updatedAt) ?? createdAt;
  const rawCategory =
    data.category === "Date Night" ? "Little Date" : (data.category as SparkCategory);
  const rawStatus = data.status as SparkItemStatus;
  const reactions: Record<string, SparkItemReaction> = {};
  if (data.reactions && typeof data.reactions === "object") {
    Object.entries(data.reactions as Record<string, unknown>).forEach(
      ([reactUid, val]) => {
        if (
          typeof val === "string" &&
          VALID_SPARK_ITEM_REACTIONS.includes(val as SparkItemReaction)
        ) {
          reactions[reactUid] = val as SparkItemReaction;
        }
      },
    );
  }

  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    category: VALID_SPARK_CATEGORIES.includes(rawCategory)
      ? rawCategory
      : "Cozy Home",
    notes: typeof data.notes === "string" ? data.notes : "",
    status: VALID_SPARK_STATUSES.includes(rawStatus) ? rawStatus : "idea",
    visibility: sourceVisibility,
    createdByUid: typeof data.createdByUid === "string" ? data.createdByUid : "",
    favoriteByUids: Array.isArray(data.favoriteByUids)
      ? data.favoriteByUids.filter((idVal): idVal is string => typeof idVal === "string")
      : [],
    reactions,
    options: parseSparkOptions(data.options),
    linkedTaskId:
      typeof data.linkedTaskId === "string" ? data.linkedTaskId : null,
    linkedDiaryId:
      typeof data.linkedDiaryId === "string" ? data.linkedDiaryId : null,
    createdAt,
    updatedAt,
  };
};

export async function getDailySpark(
  dateKey: string,
  mode: SparkSpaceTab,
  coupleId: string | null,
): Promise<DailySparkRecord | null> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    if (mode === "shared") {
      if (!coupleId) return null;
      const snap = await getDoc(doc(coupleDailySparksCollection(coupleId), dateKey));
      return snap.exists()
        ? mapDailySparkDoc(dateKey, snap.data() as Record<string, unknown>, "shared")
        : null;
    }

    const snap = await getDoc(doc(userDailySparksCollection(user.uid), dateKey));
    return snap.exists()
      ? mapDailySparkDoc(dateKey, snap.data() as Record<string, unknown>, "personal")
      : null;
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] getDailySpark error:", error);
    }
    throw mapError(error, "Couldn't load today's spark.");
  }
}

export function subscribeDailySpark(
  uid: string,
  dateKey: string,
  mode: SparkSpaceTab,
  coupleId: string | null,
  onChange: (record: DailySparkRecord | null, fromCache: boolean) => void,
  onError?: () => void,
): () => void {
  if (mode === "shared" && !coupleId) {
    onChange(null, false);
    return () => undefined;
  }

  const ref =
    mode === "shared" && coupleId
      ? doc(coupleDailySparksCollection(coupleId), dateKey)
      : doc(userDailySparksCollection(uid), dateKey);

  return onSnapshot(
    ref,
    (snap) => {
      const record = snap.exists()
        ? mapDailySparkDoc(dateKey, snap.data() as Record<string, unknown>, mode)
        : null;
      onChange(record, snap.metadata.fromCache);
    },
    (error) => {
      if (__DEV__) {
        console.error("[sparkService] subscribeDailySpark error:", error);
      }
      onError?.();
    },
  );
}

export async function getRecentDailySparkDates(
  mode: SparkSpaceTab,
  coupleId: string | null,
): Promise<string[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    if (mode === "shared" && !coupleId) return [];

    const col =
      mode === "shared" && coupleId
        ? coupleDailySparksCollection(coupleId)
        : userDailySparksCollection(user.uid);

    const snap = await getDocs(
      query(col, orderBy("updatedAt", "desc"), limit(30)),
    );

    const answeredDates: string[] = [];
    snap.docs.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      if (mode === "personal") {
        if (typeof data.answerText === "string" && data.answerText.trim()) {
          answeredDates.push(docSnap.id);
        }
      } else {
        const answers = data.answers as Record<string, unknown> | undefined;
        if (answers && Object.keys(answers).length > 0) {
          answeredDates.push(docSnap.id);
        }
      }
    });

    return answeredDates;
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] getRecentDailySparkDates error:", error);
    }
    return [];
  }
}

export async function getDailySparkArchive(
  mode: SparkSpaceTab,
  coupleId: string | null,
  maxDays = 14,
): Promise<DailySparkRecord[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    if (mode === "shared" && !coupleId) return [];

    const col =
      mode === "shared" && coupleId
        ? coupleDailySparksCollection(coupleId)
        : userDailySparksCollection(user.uid);

    const snap = await getDocs(
      query(col, orderBy("updatedAt", "desc"), limit(30)),
    );

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - maxDays);
    const cutoffKey = toSparkDateKey(cutoff);

    const records: DailySparkRecord[] = [];
    snap.docs.forEach((docSnap) => {
      if (docSnap.id < cutoffKey) return;
      const mapped = mapDailySparkDoc(
        docSnap.id,
        docSnap.data() as Record<string, unknown>,
        mode,
      );
      if (!mapped) return;
      const hasAnswer =
        mode === "personal"
          ? Boolean(mapped.answerText?.trim())
          : Object.keys(mapped.answers).length > 0;
      if (hasAnswer) {
        records.push(mapped);
      }
    });

    records.sort((a, b) => b.dateKey.localeCompare(a.dateKey));

    if (__DEV__) {
      console.log("[sparkService] getDailySparkArchive ok:", {
        mode,
        count: records.length,
      });
    }

    return records;
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] getDailySparkArchive error:", error);
    }
    throw mapError(error, "Couldn't load your Spark Archive.");
  }
}

export async function getPendingCoupleSpark(): Promise<PendingCoupleSpark | null> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) return null;

    const snap = await getDoc(pendingCoupleSparkRef(user.uid));
    if (!snap.exists()) return null;

    const data = snap.data() as Record<string, unknown>;
    if (typeof data.answerText !== "string" || !data.answerText.trim()) {
      return null;
    }

    return {
      promptId: typeof data.promptId === "string" ? data.promptId : "",
      deckId:
        typeof data.deckId === "string"
          ? (data.deckId as SparkDeckId)
          : "everyday-warmth",
      question: typeof data.question === "string" ? data.question : "",
      answerText: data.answerText,
      answeredAt: toMillis(data.answeredAt) ?? 0,
    };
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] getPendingCoupleSpark error:", error);
    }
    return null;
  }
}

export function subscribePendingCoupleSpark(
  uid: string,
  onChange: (record: PendingCoupleSpark | null) => void,
): () => void {
  return onSnapshot(
    pendingCoupleSparkRef(uid),
    (snap) => {
      if (!snap.exists()) {
        onChange(null);
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      if (typeof data.answerText !== "string" || !data.answerText.trim()) {
        onChange(null);
        return;
      }
      onChange({
        promptId: typeof data.promptId === "string" ? data.promptId : "",
        deckId:
          typeof data.deckId === "string"
            ? (data.deckId as SparkDeckId)
            : "everyday-warmth",
        question: typeof data.question === "string" ? data.question : "",
        answerText: data.answerText,
        answeredAt: toMillis(data.answeredAt) ?? 0,
      });
    },
    (error) => {
      if (__DEV__) {
        console.error("[sparkService] subscribePendingCoupleSpark error:", error);
      }
    },
  );
}

export async function savePendingCoupleSpark(
  body: SavePendingCoupleSparkInput,
): Promise<ResType<PendingCoupleSpark>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const answerText = body.answerText.trim();
    if (!answerText) {
      throw new Error("Write a short answer before sealing.");
    }

    const now = Date.now();
    await setDoc(pendingCoupleSparkRef(user.uid), {
      promptId: body.promptId,
      deckId: body.deckId,
      question: body.question,
      answerText,
      answeredAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log("[sparkService] savePendingCoupleSpark ok:", {
        promptId: body.promptId,
      });
    }

    return successResponse("First spark sealed!", {
      promptId: body.promptId,
      deckId: body.deckId,
      question: body.question,
      answerText,
      answeredAt: now,
    });
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] savePendingCoupleSpark error:", error);
    }
    throw mapError(error, "Couldn't seal your spark right now. Please try again.");
  }
}

export async function migratePendingCoupleSpark(
  coupleId: string,
): Promise<boolean> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user || !coupleId) return false;

    const pendingRef = pendingCoupleSparkRef(user.uid);
    const pendingSnap = await getDoc(pendingRef);
    if (!pendingSnap.exists()) return false;

    const pending = pendingSnap.data() as Record<string, unknown>;
    const answerText =
      typeof pending.answerText === "string" ? pending.answerText.trim() : "";
    if (!answerText) {
      await deleteDoc(pendingRef);
      return false;
    }

    const dateKey = toSparkDateKey();
    const coupleDailyRef = doc(coupleDailySparksCollection(coupleId), dateKey);

    await runTransaction(firebaseDb, async (tx) => {
      const dailySnap = await tx.get(coupleDailyRef);
      const existing = dailySnap.exists()
        ? (dailySnap.data() as Record<string, unknown>)
        : null;
      const existingAnswers =
        existing?.answers && typeof existing.answers === "object"
          ? { ...(existing.answers as Record<string, unknown>) }
          : {};

      // Keep any existing partner answer and merge this user's sealed answer.
      if (!existingAnswers[user.uid]) {
        existingAnswers[user.uid] = {
          text: answerText,
          answeredAt: pending.answeredAt ?? serverTimestamp(),
          reaction: null,
        };
      }

      const answerUids = Object.keys(existingAnswers);
      const isRevealed = Boolean(existing?.isRevealed) || answerUids.length >= 2;

      tx.set(
        coupleDailyRef,
        {
          promptId:
            typeof existing?.promptId === "string" && existing.promptId
              ? existing.promptId
              : typeof pending.promptId === "string"
                ? pending.promptId
                : "",
          deckId:
            typeof existing?.deckId === "string" && existing.deckId
              ? existing.deckId
              : typeof pending.deckId === "string"
                ? pending.deckId
                : "everyday-warmth",
          question:
            typeof existing?.question === "string" && existing.question
              ? existing.question
              : typeof pending.question === "string"
                ? pending.question
                : "",
          answers: existingAnswers,
          isRevealed,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    });

    await deleteDoc(pendingRef);

    if (__DEV__) {
      console.log("[sparkService] migrated pendingCoupleSpark to couple:", {
        coupleId,
        dateKey,
      });
    }

    return true;
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] migratePendingCoupleSpark error:", error);
    }
    return false;
  }
}

export async function submitDailySparkAnswer(
  body: SubmitDailySparkInput,
  coupleId: string | null,
): Promise<ResType<{ isRevealed: boolean }>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const answerText = body.answerText.trim();
    if (!answerText) {
      throw new Error("Write your answer before saving.");
    }

    if (body.mode === "personal") {
      await setDoc(
        doc(userDailySparksCollection(user.uid), body.dateKey),
        {
          promptId: body.promptId,
          deckId: body.deckId,
          question: body.question,
          answerText,
          answeredAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      if (__DEV__) {
        console.log("[sparkService] submitDailySparkAnswer(personal) ok:", {
          dateKey: body.dateKey,
        });
      }

      return successResponse("Today’s spark saved!", { isRevealed: true });
    }

    if (!coupleId) {
      throw new Error(NO_COUPLE_ERROR);
    }

    const dailyRef = doc(coupleDailySparksCollection(coupleId), body.dateKey);
    const isRevealed = await runTransaction(firebaseDb, async (tx) => {
      const snap = await tx.get(dailyRef);
      const existing = snap.exists()
        ? (snap.data() as Record<string, unknown>)
        : null;
      const existingAnswers =
        existing?.answers && typeof existing.answers === "object"
          ? { ...(existing.answers as Record<string, Record<string, unknown>>) }
          : {};

      const prevMine = existingAnswers[user.uid];
      existingAnswers[user.uid] = {
        text: answerText,
        answeredAt: prevMine?.answeredAt ?? serverTimestamp(),
        reaction: typeof prevMine?.reaction === "string" ? prevMine.reaction : null,
      };

      const validCount = Object.values(existingAnswers).filter(
        (entry) => typeof entry?.text === "string" && entry.text.trim().length > 0,
      ).length;
      const unlocked = Boolean(existing?.isRevealed) || validCount >= 2;

      tx.set(
        dailyRef,
        {
          promptId:
            typeof existing?.promptId === "string" && existing.promptId
              ? existing.promptId
              : body.promptId,
          deckId:
            typeof existing?.deckId === "string" && existing.deckId
              ? existing.deckId
              : body.deckId,
          question:
            typeof existing?.question === "string" && existing.question
              ? existing.question
              : body.question,
          answers: existingAnswers,
          isRevealed: unlocked,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      return unlocked;
    });

    if (__DEV__) {
      console.log("[sparkService] submitDailySparkAnswer(shared) ok:", {
        dateKey: body.dateKey,
        isRevealed,
      });
    }

    return successResponse(
      isRevealed ? "Unlocked today’s spark!" : "Answer sealed!",
      { isRevealed },
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] submitDailySparkAnswer error:", error);
    }
    throw mapError(error, "Couldn't save your answer. Please try again.");
  }
}

export async function reactToDailySparkAnswer(
  body: ReactToDailySparkInput,
  coupleId: string | null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };
    if (!coupleId) throw new Error(NO_COUPLE_ERROR);

    const dailyRef = doc(coupleDailySparksCollection(coupleId), body.dateKey);
    await updateDoc(dailyRef, {
      [`answers.${body.targetUid}.reaction`]: body.reaction,
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log("[sparkService] reactToDailySparkAnswer ok:", {
        dateKey: body.dateKey,
        reaction: body.reaction,
      });
    }

    return successResponse(
      body.reaction ? `Reacted: ${body.reaction}` : "Reaction removed",
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] reactToDailySparkAnswer error:", error);
    }
    throw mapError(error, "Couldn't update your reaction. Please try again.");
  }
}

export async function getSparkItems(
  coupleId: string | null,
): Promise<SparkItem[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const reads = [
      getDocs(userSparkItemsCollection(user.uid)),
      ...(coupleId ? [getDocs(coupleSparkItemsCollection(coupleId))] : []),
    ];

    const [personalSnap, sharedSnap] = await Promise.all(reads);
    const personal = personalSnap.docs.map((docSnap) =>
      mapSparkItemDoc(
        docSnap.id,
        docSnap.data() as Record<string, unknown>,
        "Personal",
      ),
    );
    const shared = sharedSnap
      ? sharedSnap.docs.map((docSnap) =>
          mapSparkItemDoc(
            docSnap.id,
            docSnap.data() as Record<string, unknown>,
            "Shared",
          ),
        )
      : [];

    if (__DEV__) {
      console.log("[sparkService] getSparkItems ok:", {
        personal: personal.length,
        shared: shared.length,
      });
    }

    return sortSparkItems([...personal, ...shared]);
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] getSparkItems error:", error);
    }
    throw mapError(error, "Couldn't load your Spark List.");
  }
}

export function subscribeSparkItems(
  uid: string,
  coupleId: string | null,
  onChange: (items: SparkItem[], fromCache: boolean) => void,
  onError?: () => void,
): () => void {
  let personalItems: SparkItem[] = [];
  let sharedItems: SparkItem[] = [];
  let personalReady = false;
  let sharedReady = !coupleId;
  let personalFromCache = true;
  let sharedFromCache = true;

  const emit = () => {
    if (!personalReady || !sharedReady) return;
    onChange(
      sortSparkItems([...personalItems, ...sharedItems]),
      personalFromCache && sharedFromCache,
    );
  };

  const unsubPersonal = onSnapshot(
    userSparkItemsCollection(uid),
    (snap) => {
      personalItems = snap.docs.map((docSnap) =>
        mapSparkItemDoc(
          docSnap.id,
          docSnap.data() as Record<string, unknown>,
          "Personal",
        ),
      );
      personalReady = true;
      personalFromCache = snap.metadata.fromCache;
      emit();
    },
    (error) => {
      if (__DEV__) {
        console.error("[sparkService] subscribeSparkItems(personal) error:", error);
      }
      onError?.();
    },
  );

  const unsubShared = coupleId
    ? onSnapshot(
        coupleSparkItemsCollection(coupleId),
        (snap) => {
          sharedItems = snap.docs.map((docSnap) =>
            mapSparkItemDoc(
              docSnap.id,
              docSnap.data() as Record<string, unknown>,
              "Shared",
            ),
          );
          sharedReady = true;
          sharedFromCache = snap.metadata.fromCache;
          emit();
        },
        (error) => {
          if (__DEV__) {
            console.error("[sparkService] subscribeSparkItems(shared) error:", error);
          }
          onError?.();
        },
      )
    : () => undefined;

  return () => {
    unsubPersonal();
    unsubShared();
  };
}

export async function createSparkItem(
  body: CreateSparkItemInput,
  coupleId: string | null,
): Promise<ResType<SparkItem>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = body.title.trim();
    if (!title) {
      throw new Error("Give your spark idea a title.");
    }

    if (body.visibility === "Shared" && !coupleId) {
      throw new Error(NO_COUPLE_ERROR);
    }

    const col =
      body.visibility === "Shared" && coupleId
        ? coupleSparkItemsCollection(coupleId)
        : userSparkItemsCollection(user.uid);

    const options = normalizeSparkOptionDrafts(body.options);

    const payload = {
      title,
      category: body.category,
      notes: body.notes?.trim() ?? "",
      status: "idea" as SparkItemStatus,
      visibility: body.visibility,
      createdByUid: user.uid,
      favoriteByUids: [] as string[],
      reactions: {} as Record<string, SparkItemReaction>,
      options,
      linkedTaskId: null,
      linkedDiaryId: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(col, payload);
    const now = Date.now();

    if (__DEV__) {
      console.log("[sparkService] createSparkItem ok:", {
        id: docRef.id,
        visibility: body.visibility,
        optionsCount: options.length,
      });
    }

    return successResponse("Spark saved!", {
      id: docRef.id,
      title,
      category: body.category,
      notes: payload.notes,
      status: "idea",
      visibility: body.visibility,
      createdByUid: user.uid,
      favoriteByUids: [],
      reactions: {},
      options,
      linkedTaskId: null,
      linkedDiaryId: null,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] createSparkItem error:", error);
    }
    throw mapError(error, "Couldn't save your spark idea. Please try again.");
  }
}

const sparkItemRefFor = (
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
  id: string,
) => {
  if (visibility === "Shared") {
    if (!coupleId) throw new Error(NO_COUPLE_ERROR);
    return doc(coupleSparkItemsCollection(coupleId), id);
  }
  return doc(userSparkItemsCollection(uid), id);
};

export async function updateSparkItem(
  body: UpdateSparkItemInput,
  coupleId: string | null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = body.data.title.trim();
    if (!title) {
      throw new Error("Give your spark idea a title.");
    }

    const nextVisibility = body.data.visibility;
    const notes = body.data.notes?.trim() ?? "";

    if (body.previousVisibility === nextVisibility) {
      const ref = sparkItemRefFor(user.uid, coupleId, nextVisibility, body.id);
      let nextOptions: SparkOptionItem[] | undefined;
      if (body.data.options !== undefined) {
        const snap = await getDoc(ref);
        const existingOpts = snap.exists()
          ? parseSparkOptions((snap.data() as Record<string, unknown>).options)
          : [];
        const existingMap = new Map(existingOpts.map((opt) => [opt.id, opt]));
        nextOptions = normalizeSparkOptionDrafts(body.data.options, existingMap);
      }
      await updateDoc(ref, {
        title,
        category: body.data.category,
        notes,
        ...(nextOptions !== undefined ? { options: nextOptions } : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prevRef = sparkItemRefFor(
        user.uid,
        coupleId,
        body.previousVisibility,
        body.id,
      );
      const nextRef = sparkItemRefFor(
        user.uid,
        coupleId,
        nextVisibility,
        body.id,
      );
      const prevSnap = await getDoc(prevRef);
      const existing = prevSnap.exists()
        ? (prevSnap.data() as Record<string, unknown>)
        : {};
      const existingOpts = parseSparkOptions(existing.options);
      const existingMap = new Map(existingOpts.map((opt) => [opt.id, opt]));
      const nextOptions =
        body.data.options !== undefined
          ? normalizeSparkOptionDrafts(body.data.options, existingMap)
          : existingOpts;

      const batch = writeBatch(firebaseDb);
      batch.set(nextRef, {
        ...existing,
        title,
        category: body.data.category,
        notes,
        visibility: nextVisibility,
        favoriteByUids:
          nextVisibility === "Shared" ? (existing.favoriteByUids ?? []) : [],
        reactions:
          nextVisibility === "Shared" ? (existing.reactions ?? {}) : {},
        options:
          nextVisibility === "Shared"
            ? nextOptions
            : nextOptions.map((opt) => ({
                ...opt,
                likedByUids: opt.likedByUids.filter((u) => u === user.uid),
              })),
        updatedAt: serverTimestamp(),
      });
      batch.delete(prevRef);
      await batch.commit();
    }

    if (__DEV__) {
      console.log("[sparkService] updateSparkItem ok:", {
        id: body.id,
        visibility: nextVisibility,
      });
    }

    return successResponse("Spark updated!");
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] updateSparkItem error:", error);
    }
    throw mapError(error, "Couldn't update your spark idea. Please try again.");
  }
}

export async function deleteSparkItem(
  body: DeleteSparkItemInput,
  coupleId: string | null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const ref = sparkItemRefFor(user.uid, coupleId, body.visibility, body.id);
    await deleteDoc(ref);

    if (__DEV__) {
      console.log("[sparkService] deleteSparkItem ok:", { id: body.id });
    }

    return successResponse("Spark removed.");
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] deleteSparkItem error:", error);
    }
    throw mapError(error, "Couldn't remove your spark idea. Please try again.");
  }
}

export async function updateSparkItemStatus(
  body: UpdateSparkItemStatusInput,
  coupleId: string | null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const ref = sparkItemRefFor(user.uid, coupleId, body.visibility, body.id);
    await updateDoc(ref, {
      status: body.status,
      ...(body.linkedTaskId !== undefined
        ? { linkedTaskId: body.linkedTaskId }
        : {}),
      ...(body.linkedDiaryId !== undefined
        ? { linkedDiaryId: body.linkedDiaryId }
        : {}),
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log("[sparkService] updateSparkItemStatus ok:", {
        id: body.id,
        status: body.status,
      });
    }

    const message =
      body.status === "done"
        ? "Marked as completed!"
        : body.status === "planned"
          ? "Marked as planned!"
          : "Status updated.";
    return successResponse(message);
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] updateSparkItemStatus error:", error);
    }
    throw mapError(error, "Couldn't update status right now. Please try again.");
  }
}

export async function toggleSparkItemFavorite(
  body: ToggleSparkFavoriteInput,
  coupleId: string | null,
): Promise<ResType<string[]>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };
    if (!coupleId) throw new Error(NO_COUPLE_ERROR);

    const hasVoted = body.favoriteByUids.includes(user.uid);
    const nextFavorites = hasVoted
      ? body.favoriteByUids.filter((idVal) => idVal !== user.uid)
      : [...body.favoriteByUids, user.uid];

    const ref = doc(coupleSparkItemsCollection(coupleId), body.id);
    await updateDoc(ref, {
      favoriteByUids: nextFavorites,
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log("[sparkService] toggleSparkItemFavorite ok:", {
        id: body.id,
        votes: nextFavorites.length,
      });
    }

    return successResponse(
      hasVoted ? "Vote removed." : "Picked this spark!",
      nextFavorites,
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] toggleSparkItemFavorite error:", error);
    }
    throw mapError(error, "Couldn't update vote right now. Please try again.");
  }
}

export async function reactToSparkItem(
  body: ReactToSparkItemInput,
  coupleId: string | null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const ref = sparkItemRefFor(user.uid, coupleId, body.visibility, body.id);
    await runTransaction(firebaseDb, async (tx) => {
      const snap = await tx.get(ref);
      const existing = snap.exists()
        ? (snap.data() as Record<string, unknown>)
        : {};
      const prevFavorites = Array.isArray(existing.favoriteByUids)
        ? existing.favoriteByUids.filter((v): v is string => typeof v === "string")
        : [];
      const nextFavorites =
        body.reaction === "love"
          ? Array.from(new Set([...prevFavorites, user.uid]))
          : prevFavorites.filter((v) => v !== user.uid);

      tx.update(ref, {
        [`reactions.${user.uid}`]: body.reaction ?? deleteField(),
        favoriteByUids: nextFavorites,
        updatedAt: serverTimestamp(),
      });
    });

    if (__DEV__) {
      console.log("[sparkService] reactToSparkItem ok:", {
        id: body.id,
        reaction: body.reaction,
      });
    }

    return successResponse(
      body.reaction ? "Reaction updated." : "Reaction removed.",
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] reactToSparkItem error:", error);
    }
    throw mapError(error, "Couldn't update reaction right now. Please try again.");
  }
}

export async function toggleSparkOptionLike(
  body: ToggleSparkOptionLikeInput,
  coupleId: string | null,
): Promise<ResType<SparkOptionItem[]>> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const ref = sparkItemRefFor(user.uid, coupleId, body.visibility, body.id);
    const updatedOptions = await runTransaction(firebaseDb, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        throw new Error("This spark is no longer available.");
      }
      const current = parseSparkOptions(
        (snap.data() as Record<string, unknown>).options,
      );
      const next = current.map((opt) => {
        if (opt.id !== body.optionId) return opt;
        const alreadyLiked = opt.likedByUids.includes(user.uid);
        return {
          ...opt,
          likedByUids: alreadyLiked
            ? opt.likedByUids.filter((u) => u !== user.uid)
            : [...opt.likedByUids, user.uid],
        };
      });
      tx.update(ref, {
        options: next,
        updatedAt: serverTimestamp(),
      });
      return next;
    });

    if (__DEV__) {
      console.log("[sparkService] toggleSparkOptionLike ok:", {
        id: body.id,
        optionId: body.optionId,
      });
    }

    return successResponse("Pick updated.", updatedOptions);
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] toggleSparkOptionLike error:", error);
    }
    throw mapError(error, "Couldn't update your pick right now. Please try again.");
  }
}

const buildLocalSparkMagicFallback = (
  input: SparkMagicInput,
): SparkMagicResult => {
  const lower = `${input.prompt} ${input.filters.join(" ")}`.toLowerCase();
  const isAtHome = lower.includes("home") || lower.includes("rain");
  const isOut = lower.includes("out") || lower.includes("adventure");

  if (input.kind === "question") {
    return {
      kind: "question",
      source: "curated",
      question:
        input.mode === "personal"
          ? "What tiny ritual would make the next three days feel noticeably softer for you?"
          : "What’s a small everyday moment with me lately that quietly made your day warmer?",
      subtitle:
        input.mode === "personal"
          ? "Take a quiet minute to reflect, or save this to Heart Diary."
          : "Take turns answering out loud, or save this to your Spark List.",
    };
  }

  let ideas: SparkMagicIdea[];
  if (input.mode === "personal") {
    ideas = isAtHome
      ? [
          {
            title: "Candlelit playlist & tea reset",
            description:
              "Brew a warm mug, light a candle, and listen to 5 calming tracks with your phone face-down.",
            category: "Me-Time",
            duration: "45 min",
          },
          {
            title: "Cozy corner mini-refresh",
            description:
              "Tidy one tiny shelf or desk spot with a comfort podcast, then enjoy the calmer view.",
            category: "Cozy Home",
            duration: "30 min",
          },
          {
            title: "Slow sketch & snack break",
            description:
              "Grab a favorite snack and doodle three small good moments from this week.",
            category: "Me-Time",
            duration: "40 min",
          },
        ]
      : [
          {
            title: "Solo corner-cafe reading hour",
            description:
              "Pick a quiet window seat, order one small treat, and read or journal unhurriedly.",
            category: "Me-Time",
            duration: "60 min",
          },
          {
            title: "Golden-hour photo stroll",
            description:
              "Take a slow walk nearby and snap 3 warm details you usually rush past.",
            category: "Adventure",
            duration: "45 min",
          },
          {
            title: "Comfort movie & cozy blanket",
            description:
              "Rewatch a familiar favorite with homemade popcorn and wind down early tonight.",
            category: "Cozy Home",
            duration: "90 min",
          },
        ];
  } else if (isAtHome) {
    ideas = [
      {
        title: "Candlelit playlist & tea swap",
        description:
          "Brew two warm mugs and take turns sharing 3 tracks you’ve loved lately.",
        category: "Cozy Home",
        duration: "60–90 min",
      },
      {
        title: "Rainy-night snack rating",
        description:
          "Pick 4 comfort snacks at home and score them together on silly categories.",
        category: "Little Date",
        duration: "60 min",
      },
      {
        title: "Two-person sketch & guess",
        description:
          "Grab scrap paper and draw favorite memories from this year in 60 seconds.",
        category: "Cozy Home",
        duration: "45 min",
      },
    ];
  } else if (isOut) {
    ideas = [
      {
        title: "Afternoon coffee hunt",
        description:
          "Pick a neighborhood roastery neither of you has tried and share two drinks plus one pastry.",
        category: "Little Date",
        duration: "90 min",
      },
      {
        title: "Sunset river walk & treats",
        description:
          "Leave phones on silent, stroll during golden hour, and grab a small street snack together.",
        category: "Adventure",
        duration: "60 min",
      },
      {
        title: "Mini bookstore swap",
        description:
          "Wander a bookshop for 20 minutes and each pick one postcard or book for the other.",
        category: "Little Date",
        duration: "60 min",
      },
    ];
  } else {
    ideas = [
      {
        title: "Neighborhood dessert & walk",
        description:
          "Step out for one shared scoop or pastry and take the scenic route back while catching up.",
        category: "Little Date",
        duration: "60 min",
      },
      {
        title: "Cozy living-room snack flight",
        description:
          "Grab 3–4 mini treats from the corner store and rate them together on the couch.",
        category: "Cozy Home",
        duration: "60 min",
      },
      {
        title: "Slow café-style drink tasting",
        description:
          "Make two simple iced drinks or toast toppings at home and rate your favorites together.",
        category: "Cozy Home",
        duration: "45 min",
      },
    ];
  }

  return { kind: "ideas", source: "curated", ideas };
};

export async function getSparkMagicUsage(): Promise<SparkMagicUsage> {
  const monthKey = toSparkMonthKey();
  try {
    const user = firebaseAuth.currentUser;
    if (!user) {
      return { monthKey, usedCount: 0, limit: FREE_SPARK_MAGIC_LIMIT };
    }

    const baseUrl = process.env.EXPO_PUBLIC_UTIL_SERVICE_URL?.trim().replace(
      /\/+$/,
      "",
    );

    if (baseUrl) {
      const idToken = await user.getIdToken();
      const response = await fetch(`${baseUrl}/sparks/magic/usage`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      const json = (await response.json()) as {
        success?: boolean;
        data?: { monthKey?: string; usedCount?: number; limit?: number };
      };
      if (response.ok && json.success && json.data) {
        return {
          monthKey: json.data.monthKey || monthKey,
          usedCount:
            typeof json.data.usedCount === "number"
              ? Math.max(0, Math.floor(json.data.usedCount))
              : 0,
          limit:
            typeof json.data.limit === "number" && json.data.limit > 0
              ? Math.floor(json.data.limit)
              : FREE_SPARK_MAGIC_LIMIT,
        };
      }
    }

    const snap = await getDoc(doc(firebaseDb, "profiles", user.uid));
    const data = snap.exists() ? (snap.data() as Record<string, unknown>) : {};
    const usage =
      data.sparkMagicUsage && typeof data.sparkMagicUsage === "object"
        ? (data.sparkMagicUsage as Record<string, unknown>)
        : null;
    const usedCount =
      usage && usage.monthKey === monthKey && typeof usage.usedCount === "number"
        ? Math.max(0, Math.floor(usage.usedCount))
        : 0;
    return { monthKey, usedCount, limit: FREE_SPARK_MAGIC_LIMIT };
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] getSparkMagicUsage error:", error);
    }
    return { monthKey, usedCount: 0, limit: FREE_SPARK_MAGIC_LIMIT };
  }
}

export async function incrementSparkMagicUsage(): Promise<SparkMagicUsage> {
  const monthKey = toSparkMonthKey();
  const user = firebaseAuth.currentUser;
  if (!user) throw { status: 401 };

  const profileRef = doc(firebaseDb, "profiles", user.uid);
  const nextCount = await runTransaction(firebaseDb, async (tx) => {
    const snap = await tx.get(profileRef);
    const data = snap.exists() ? (snap.data() as Record<string, unknown>) : {};
    const usage =
      data.sparkMagicUsage && typeof data.sparkMagicUsage === "object"
        ? (data.sparkMagicUsage as Record<string, unknown>)
        : null;
    const prevCount =
      usage && usage.monthKey === monthKey && typeof usage.usedCount === "number"
        ? Math.max(0, Math.floor(usage.usedCount))
        : 0;
    const updated = prevCount + 1;
    tx.set(
      profileRef,
      {
        sparkMagicUsage: { monthKey, usedCount: updated },
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    return updated;
  });

  return { monthKey, usedCount: nextCount, limit: FREE_SPARK_MAGIC_LIMIT };
}

export async function generateSparkMagic(
  input: SparkMagicInput,
): Promise<SparkMagicResult> {
  const user = firebaseAuth.currentUser;
  if (!user) throw { status: 401 };

  const baseUrl = process.env.EXPO_PUBLIC_UTIL_SERVICE_URL?.trim().replace(
    /\/+$/,
    "",
  );

  if (!baseUrl) {
    if (__DEV__) {
      console.log(
        "[sparkService] EXPO_PUBLIC_UTIL_SERVICE_URL not set — using curated Spark Magic fallback",
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 750));
    return buildLocalSparkMagicFallback(input);
  }

  try {
    const idToken = await user.getIdToken();
    const response = await fetch(`${baseUrl}/sparks/magic`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${idToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });

    const json = (await response.json()) as {
      success?: boolean;
      code?: string;
      message?: string;
      data?: SparkMagicResult & { usage?: SparkMagicUsage };
    };

    if (response.status === 422 || json.code === "OFF_TOPIC") {
      throw {
        status: 422,
        code: "OFF_TOPIC",
        message:
          json.message ||
          "Spark Magic is just for cozy dates, me-time ideas, and warm conversation sparks.",
      };
    }

    if (json.code === "QUOTA_EXCEEDED") {
      throw {
        status: 429,
        code: "QUOTA_EXCEEDED",
        message:
          json.message || "All free Spark Magic ideas used this month.",
        usage: json.data?.usage,
      };
    }

    if (
      response.status === 429 ||
      json.code === "RATE_LIMITED" ||
      json.code === "IN_FLIGHT"
    ) {
      throw {
        status: 429,
        code: "RATE_LIMITED",
        message:
          json.message ||
          "Too many requests. Please wait a minute before trying again.",
      };
    }

    if (!response.ok || !json.success || !json.data) {
      throw new Error(json.message || "Couldn't spark ideas just now.");
    }

    if (__DEV__) {
      console.log("[sparkService] generateSparkMagic ok:", {
        kind: json.data.kind,
        source: json.data.source,
      });
    }

    return json.data;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      ((error as { code?: string }).code === "OFF_TOPIC" ||
        (error as { code?: string }).code === "QUOTA_EXCEEDED" ||
        (error as { code?: string }).code === "RATE_LIMITED")
    ) {
      throw error;
    }
    if (__DEV__) {
      console.error("[sparkService] generateSparkMagic error:", error);
    }
    throw mapError(error, "Couldn't spark ideas just now.");
  }
}

const MONTH_FULL_NAMES = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
] as const;

const MONTH_SHORT_NAMES = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

const computeLongestStreak = (dateKeys: string[]): number => {
  if (dateKeys.length === 0) return 0;
  const sorted = Array.from(new Set(dateKeys)).sort();
  let best = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i += 1) {
    const [py, pm, pd] = sorted[i - 1].split("-").map(Number);
    const [cy, cm, cd] = sorted[i].split("-").map(Number);
    const prevDate = new Date(py, (pm || 1) - 1, pd || 1);
    prevDate.setDate(prevDate.getDate() + 1);
    const expected = toSparkDateKey(prevDate);
    if (expected === sorted[i]) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
};

export async function getMonthlyWrappedSummary(
  mode: SparkSpaceTab,
  coupleId: string | null,
  monthKey = toSparkMonthKey(),
): Promise<MonthlyWrappedSummary> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const [yearNum, monthNum] = monthKey.split("-").map(Number);
    const monthName = MONTH_FULL_NAMES[(monthNum || 1) - 1] ?? "THIS MONTH";
    const monthLabel = `${monthName} ${yearNum || ""}`;
    const shortMonth = MONTH_SHORT_NAMES[(monthNum || 1) - 1] ?? "";
    const monthTitleCase =
      monthName.charAt(0) + monthName.slice(1).toLowerCase();

    if (mode === "shared" && !coupleId) {
      return {
        monthKey,
        monthLabel,
        answeredCount: 0,
        completedSparksCount: 0,
        longestStreak: 0,
        topVibe: "Cozy",
        plannedCount: 0,
        diaryCount: 0,
        recapHeadline: "Your shared story is just beginning.",
        recapBody:
          "Connect with your partner and unlock your Daily Sparks to build your monthly highlight cards together.",
        mostLovedQuestion: null,
        mostLovedSnippet: null,
        mostLovedDateLabel: null,
      };
    }

    const dailyCol =
      mode === "shared" && coupleId
        ? coupleDailySparksCollection(coupleId)
        : userDailySparksCollection(user.uid);
    const itemsCol =
      mode === "shared" && coupleId
        ? coupleSparkItemsCollection(coupleId)
        : userSparkItemsCollection(user.uid);

    const [dailySnap, itemsSnap] = await Promise.all([
      getDocs(query(dailyCol, orderBy("updatedAt", "desc"), limit(45))),
      getDocs(itemsCol),
    ]);

    const monthDaily: DailySparkRecord[] = [];
    dailySnap.docs.forEach((docSnap) => {
      if (!docSnap.id.startsWith(monthKey)) return;
      const mapped = mapDailySparkDoc(
        docSnap.id,
        docSnap.data() as Record<string, unknown>,
        mode,
      );
      if (!mapped) return;
      const hasAnswer =
        mode === "personal"
          ? Boolean(mapped.answerText?.trim())
          : Object.keys(mapped.answers).length > 0;
      if (hasAnswer) monthDaily.push(mapped);
    });

    const visibility = mode === "shared" ? "Shared" : "Personal";
    const allItems = itemsSnap.docs.map((docSnap) =>
      mapSparkItemDoc(
        docSnap.id,
        docSnap.data() as Record<string, unknown>,
        visibility,
      ),
    );

    const completedSparksCount = allItems.filter(
      (item) => item.status === "done",
    ).length;
    const plannedCount = allItems.filter(
      (item) => Boolean(item.linkedTaskId) || item.status === "planned",
    ).length;
    const diaryCount =
      allItems.filter((item) => Boolean(item.linkedDiaryId)).length +
      monthDaily.filter((d) => Boolean(d.savedToDiaryId)).length;

    const vibeCounts: Record<Exclude<SparkVibe, "Surprise">, number> = {
      Cozy: 0,
      Playful: 0,
      Deep: 0,
    };
    monthDaily.forEach((rec) => {
      const p = findSparkPromptById(rec.promptId);
      if (p) vibeCounts[p.vibe] += 1;
    });
    const topVibe = (
      Object.entries(vibeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Cozy"
    ) as Exclude<SparkVibe, "Surprise">;

    const longestStreak = computeLongestStreak(monthDaily.map((d) => d.dateKey));

    // Pick most-loved (reacted or saved to diary) or newest daily spark this month
    const highlightSpark =
      monthDaily.find(
        (rec) =>
          Boolean(rec.savedToDiaryId) ||
          Object.values(rec.answers).some((a) => Boolean(a.reaction)),
      ) ??
      monthDaily[0] ??
      null;

    let mostLovedSnippet: string | null = null;
    let mostLovedDateLabel: string | null = null;
    if (highlightSpark) {
      const dayNum = highlightSpark.dateKey.split("-")[2] ?? "";
      mostLovedDateLabel = `${shortMonth} ${Number(dayNum) || dayNum}`;
      if (mode === "personal") {
        mostLovedSnippet = highlightSpark.answerText?.slice(0, 110) ?? null;
      } else {
        const texts = Object.values(highlightSpark.answers)
          .map((a) => a.text.trim())
          .filter(Boolean);
        mostLovedSnippet =
          texts.length > 0 ? texts.join(" · ").slice(0, 110) : null;
      }
    }

    const recapHeadline =
      mode === "shared"
        ? topVibe === "Playful"
          ? "A bright month of little laughs together."
          : topVibe === "Deep"
            ? "A thoughtful month of growing closer."
            : "A gentle month of slowing down together."
        : topVibe === "Playful"
          ? "A light month of small everyday joys."
          : topVibe === "Deep"
            ? "A grounded month of honest reflection."
            : "A gentle month of caring for your pace.";

    const recapBody =
      monthDaily.length > 0
        ? `${monthTitleCase} was built out of small rituals — ${monthDaily.length} Daily ${
            monthDaily.length === 1 ? "Spark" : "Sparks"
          } answered${
            completedSparksCount > 0
              ? `, ${completedSparksCount} spark ${
                  completedSparksCount === 1 ? "idea" : "ideas"
                } completed`
              : ""
          }, and showing up with a ${topVibe.toLowerCase()} rhythm even during busy days.`
        : `Answer a few Daily Sparks and save favorite ideas this ${monthTitleCase} — your monthly story cards will fill up automatically as you go.`;

    const summary: MonthlyWrappedSummary = {
      monthKey,
      monthLabel,
      answeredCount: monthDaily.length,
      completedSparksCount,
      longestStreak,
      topVibe,
      plannedCount,
      diaryCount,
      recapHeadline,
      recapBody,
      mostLovedQuestion: highlightSpark?.question ?? null,
      mostLovedSnippet,
      mostLovedDateLabel,
    };

    // Best-effort cache in monthlyRecaps/{monthKey}
    const recapRef =
      mode === "shared" && coupleId
        ? doc(firebaseDb, "couples", coupleId, "monthlyRecaps", monthKey)
        : doc(firebaseDb, "profiles", user.uid, "monthlyRecaps", monthKey);
    void setDoc(
      recapRef,
      { ...summary, updatedAt: serverTimestamp() },
      { merge: true },
    ).catch(() => null);

    if (__DEV__) {
      console.log("[sparkService] getMonthlyWrappedSummary ok:", {
        mode,
        monthKey,
        answered: summary.answeredCount,
      });
    }

    return summary;
  } catch (error) {
    if (__DEV__) {
      console.error("[sparkService] getMonthlyWrappedSummary error:", error);
    }
    throw mapError(error, "Couldn't load your Monthly Wrapped.");
  }
}
