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
  setDoc,
  updateDoc,
  writeBatch,
} from "@react-native-firebase/firestore";
import type { DiaryMoodValue } from "@src/components/custom/DiaryMoodGlyph";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import {
  CreateDiaryEntryInput,
  DailyMoodRecord,
  DeleteDiaryEntryInput,
  DiaryEntry,
  sortDiaryEntries,
  toDiaryDateKey,
  UpdateDiaryEntryInput,
  VALID_DIARY_MOODS,
} from "@src/interfaces/diaryInterface";
import { ResType } from "@src/interfaces/responseInterface";
import { firebaseAuth, firebaseDb } from "@src/utils/firebase";
import { mapError, successResponse } from "@src/utils/serviceHelper";

const NO_COUPLE_ERROR = "Connect with your partner in Us to share entries.";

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

const extractCloudinaryPublicId = (url: string | null): string | null => {
  if (!url) return null;
  const match = url.match(/\/image\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+(?:\?.*)?$/);
  return match?.[1] ?? null;
};

const mapDiaryDoc = (
  id: string,
  data: Record<string, unknown>,
  sourceVisibility: VisibilityOptionValue,
): DiaryEntry => {
  const createdAt = toMillis(data.createdAt) ?? 0;
  const updatedAt = toMillis(data.updatedAt) ?? createdAt;
  const rawMood = data.mood as DiaryMoodValue;
  const mood: DiaryMoodValue | null = VALID_DIARY_MOODS.includes(rawMood)
    ? rawMood
    : null;
  const fallbackDate = createdAt > 0 ? new Date(createdAt) : new Date();

  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    story: typeof data.story === "string" ? data.story : "",
    mood,
    photoUrl: typeof data.photoUrl === "string" ? data.photoUrl : null,
    photoPath: typeof data.photoPath === "string" ? data.photoPath : null,
    // Collection path is the source of truth so private entries never leak into shared scope.
    visibility: sourceVisibility,
    authorUid: typeof data.authorUid === "string" ? data.authorUid : "",
    authorName:
      typeof data.authorName === "string" && data.authorName.trim()
        ? data.authorName.trim()
        : "You",
    dateKey:
      typeof data.dateKey === "string" && data.dateKey.trim()
        ? data.dateKey.trim()
        : toDiaryDateKey(fallbackDate),
    createdAt,
    updatedAt,
  };
};

const userDiaryCollection = (uid: string) =>
  collection(firebaseDb, "profiles", uid, "diaryEntries");

const userDailyMoodDocRef = (uid: string, dateKey: string) =>
  doc(firebaseDb, "profiles", uid, "dailyMoods", dateKey);

const parseDailyMoodDoc = (
  dateKey: string,
  data: Record<string, unknown> | undefined,
): DailyMoodRecord | null => {
  if (!data) return null;
  const rawMood = data.mood as DiaryMoodValue;
  if (!VALID_DIARY_MOODS.includes(rawMood)) return null;

  return {
    dateKey:
      typeof data.dateKey === "string" && data.dateKey.trim()
        ? data.dateKey.trim()
        : dateKey,
    mood: rawMood,
    updatedAt: toMillis(data.updatedAt) ?? 0,
  };
};

const coupleDiaryCollection = (coupleId: string) =>
  collection(firebaseDb, "couples", coupleId, "diaryEntries");

const diaryCollectionFor = (
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
) => {
  if (visibility === "Shared") {
    if (!coupleId) throw new Error(NO_COUPLE_ERROR);
    return coupleDiaryCollection(coupleId);
  }
  return userDiaryCollection(uid);
};

const diaryDocRef = (
  uid: string,
  coupleId: string | null,
  visibility: VisibilityOptionValue,
  id: string,
) => doc(diaryCollectionFor(uid, coupleId, visibility), id);

type UploadedDiaryPhoto = {
  url: string;
  publicId: string | null;
};

const DIARY_ASSET_FOLDER = "alongio/diaries";

const uploadDiaryPhoto = async (
  photoDataUri: string,
): Promise<UploadedDiaryPhoto> => {
  const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_DIARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    if (__DEV__) {
      console.error(
        "[diaryService] Missing EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME or EXPO_PUBLIC_CLOUDINARY_DIARY_UPLOAD_PRESET (restart Metro with `npx expo start -c` after editing .env).",
      );
    }
    throw new Error("Couldn't upload your diary photo.");
  }

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        file: photoDataUri,
        upload_preset: uploadPreset,
        asset_folder: DIARY_ASSET_FOLDER,
      }),
    },
  );

  const json = await response.json();
  if (!response.ok || !json?.secure_url) {
    if (__DEV__) {
      console.error("[diaryService] uploadDiaryPhoto failed:", {
        status: response.status,
        uploadPreset,
        error: json?.error?.message,
      });
    }
    throw new Error("Couldn't upload your diary photo.");
  }

  if (__DEV__) {
    console.log("[diaryService] uploadDiaryPhoto ok:", {
      uploadPreset,
      assetFolder: json.asset_folder,
      publicId: json.public_id,
    });
  }

  return {
    url: json.secure_url as string,
    publicId: typeof json.public_id === "string" ? json.public_id : null,
  };
};

// Fire-and-forget background cleanup so save/edit loading finishes as soon as Firestore commits.
export function deleteDiaryPhotoInBackground(
  photoPath: string | null,
  photoUrl: string | null = null,
): void {
  const publicId = photoPath || extractCloudinaryPublicId(photoUrl);
  const baseUrl = process.env.EXPO_PUBLIC_UTIL_SERVICE_URL?.trim().replace(
    /\/+$/,
    "",
  );

  if (!publicId || !baseUrl) {
    if (__DEV__ && publicId && !baseUrl) {
      console.log(
        "[diaryService] skipped background photo delete (EXPO_PUBLIC_UTIL_SERVICE_URL not set)",
      );
    }
    return;
  }

  void (async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) return;

      const idToken = await user.getIdToken();
      const response = await fetch(`${baseUrl}/media/delete`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ publicId }),
      });

      if (__DEV__) {
        console.log("[diaryService] background photo delete:", {
          publicId,
          status: response.status,
        });
      }
    } catch (error) {
      if (__DEV__) {
        console.error("[diaryService] background photo delete error:", error);
      }
    }
  })();
}

const mergeEntries = (
  personal: DiaryEntry[],
  shared: DiaryEntry[],
): DiaryEntry[] => {
  const byKey = new Map<string, DiaryEntry>();
  for (const item of personal) byKey.set(`personal:${item.id}`, item);
  for (const item of shared) byKey.set(`shared:${item.id}`, item);
  return sortDiaryEntries(Array.from(byKey.values()));
};

export function subscribeDiaryEntries(
  uid: string,
  coupleId: string | null,
  onChange: (entries: DiaryEntry[], fromCache: boolean) => void,
  onError?: (error: Error) => void,
): () => void {
  let personalItems: DiaryEntry[] = [];
  let sharedItems: DiaryEntry[] = [];
  let personalReady = false;
  let sharedReady = !coupleId;
  let personalFromCache = true;
  let sharedFromCache = true;

  const emit = () => {
    if (!personalReady || !sharedReady) return;
    const merged = coupleId
      ? mergeEntries(personalItems, sharedItems)
      : sortDiaryEntries(personalItems);
    const fromCache = coupleId
      ? personalFromCache && sharedFromCache
      : personalFromCache;
    onChange(merged, fromCache);
  };

  const handleSubError = (scope: string, error: unknown) => {
    if (__DEV__) {
      console.error(
        `[diaryService] subscribeDiaryEntries(${scope}) error:`,
        error,
      );
    }
    onError?.(
      new Error(
        mapError(error, "Couldn't open your diary. Please try again."),
      ),
    );
  };

  if (__DEV__) {
    console.log("[diaryService] subscribeDiaryEntries start:", {
      hasCouple: Boolean(coupleId),
    });
  }

  const unsubPersonal = onSnapshot(
    query(userDiaryCollection(uid), orderBy("createdAt", "desc")),
    (snapshot) => {
      personalItems = snapshot.docs.map((docSnap: any) =>
        mapDiaryDoc(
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
    query(coupleDiaryCollection(coupleId), orderBy("createdAt", "desc")),
    (snapshot) => {
      sharedItems = snapshot.docs.map((docSnap: any) =>
        mapDiaryDoc(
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

export async function getDiaryEntries(
  coupleId: string | null = null,
): Promise<DiaryEntry[]> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const personalQuery = query(
      userDiaryCollection(user.uid),
      orderBy("createdAt", "desc"),
    );

    if (!coupleId) {
      const snapshot = await getDocs(personalQuery);
      const items = snapshot.docs.map((docSnap: any) =>
        mapDiaryDoc(
          docSnap.id,
          (docSnap.data() ?? {}) as Record<string, unknown>,
          "Personal",
        ),
      );
      if (__DEV__) {
        console.log("[diaryService] getDiaryEntries personal:", items.length);
      }
      return sortDiaryEntries(items);
    }

    const sharedQuery = query(
      coupleDiaryCollection(coupleId),
      orderBy("createdAt", "desc"),
    );

    const [personalSnap, sharedSnap] = await Promise.all([
      getDocs(personalQuery),
      getDocs(sharedQuery),
    ]);

    const personalItems = personalSnap.docs.map((docSnap: any) =>
      mapDiaryDoc(
        docSnap.id,
        (docSnap.data() ?? {}) as Record<string, unknown>,
        "Personal",
      ),
    );
    const sharedItems = sharedSnap.docs.map((docSnap: any) =>
      mapDiaryDoc(
        docSnap.id,
        (docSnap.data() ?? {}) as Record<string, unknown>,
        "Shared",
      ),
    );

    if (__DEV__) {
      console.log("[diaryService] getDiaryEntries:", {
        personal: personalItems.length,
        shared: sharedItems.length,
      });
    }

    return mergeEntries(personalItems, sharedItems);
  } catch (error) {
    if (__DEV__) {
      console.error("[diaryService] getDiaryEntries error:", error);
    }
    throw new Error(
      mapError(error, "Couldn't open your diary. Please try again."),
    );
  }
}

export async function createDiaryEntry(
  input: CreateDiaryEntryInput,
  coupleId: string | null = null,
  authorName?: string | null,
): Promise<ResType<DiaryEntry>> {
  let uploadedPhoto: UploadedDiaryPhoto | null = null;

  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = input.title.trim();
    const story = input.story.trim();
    if (!title || !story) {
      throw new Error("Add a title and a few words to save.");
    }

    const targetCol = diaryCollectionFor(user.uid, coupleId, input.visibility);
    let photoUrl: string | null = input.photoUri;
    let photoPath: string | null = null;

    if (photoUrl && photoUrl.startsWith("data:")) {
      uploadedPhoto = await uploadDiaryPhoto(photoUrl);
      photoUrl = uploadedPhoto.url;
      photoPath = uploadedPhoto.publicId;
    }

    const resolvedAuthorName =
      authorName?.trim() || user.displayName?.trim() || "You";
    const dateKey = toDiaryDateKey(new Date());
    const now = Date.now();

    const docRef = await addDoc(targetCol, {
      title,
      story,
      mood: input.mood,
      photoUrl,
      photoPath,
      visibility: input.visibility,
      authorUid: user.uid,
      authorName: resolvedAuthorName,
      dateKey,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (__DEV__) {
      console.log(
        `[diaryService] createDiaryEntry (${input.visibility}) ok:`,
        docRef.id,
      );
    }

    const created: DiaryEntry = {
      id: docRef.id,
      title,
      story,
      mood: input.mood,
      photoUrl,
      photoPath,
      visibility: input.visibility,
      authorUid: user.uid,
      authorName: resolvedAuthorName,
      dateKey,
      createdAt: now,
      updatedAt: now,
    };

    return successResponse(
      input.visibility === "Shared"
        ? "Entry saved to your shared diary."
        : "Entry saved to your personal diary.",
      created,
    );
  } catch (error) {
    if (uploadedPhoto) {
      deleteDiaryPhotoInBackground(uploadedPhoto.publicId, uploadedPhoto.url);
    }
    if (__DEV__) {
      console.error("[diaryService] createDiaryEntry error:", error);
    }
    if (
      error instanceof Error &&
      (error.message === "Add a title and a few words to save." ||
        error.message === NO_COUPLE_ERROR ||
        error.message === "Couldn't upload your diary photo.")
    ) {
      throw error;
    }

    throw new Error(
      mapError(error, "Couldn't save your entry. Please try again."),
    );
  }
}

export async function updateDiaryEntry(
  { id, data, previousVisibility }: UpdateDiaryEntryInput,
  coupleId: string | null = null,
  authorName?: string | null,
): Promise<ResType> {
  let uploadedPhoto: UploadedDiaryPhoto | null = null;

  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const title = data.title.trim();
    const story = data.story.trim();
    if (!title || !story) {
      throw new Error("Add a title and a few words to save.");
    }

    const sourceVisibility = previousVisibility ?? data.visibility;
    const sourceRef = diaryDocRef(user.uid, coupleId, sourceVisibility, id);
    const sourceSnap = await getDoc(sourceRef);
    if (!sourceSnap.exists()) {
      throw new Error("This entry is no longer available.");
    }

    const existing = (sourceSnap.data() ?? {}) as Record<string, unknown>;
    const previousPhotoUrl =
      typeof existing.photoUrl === "string" ? existing.photoUrl : null;
    const previousPhotoPath =
      typeof existing.photoPath === "string" ? existing.photoPath : null;

    let photoUrl: string | null = data.photoUri;
    let photoPath: string | null = previousPhotoPath;

    if (photoUrl && photoUrl.startsWith("data:")) {
      uploadedPhoto = await uploadDiaryPhoto(photoUrl);
      photoUrl = uploadedPhoto.url;
      photoPath = uploadedPhoto.publicId;
    } else if (!photoUrl) {
      photoPath = null;
    }

    const payload = {
      title,
      story,
      mood: data.mood,
      photoUrl,
      photoPath,
      visibility: data.visibility,
      updatedAt: serverTimestamp(),
    };

    if (sourceVisibility === data.visibility) {
      await updateDoc(sourceRef, payload);
    } else {
      // Preserve document id, author, dateKey, and createdAt when moving between Personal and Shared spaces.
      const destRef = diaryDocRef(user.uid, coupleId, data.visibility, id);
      const resolvedAuthorName =
        typeof existing.authorName === "string" && existing.authorName.trim()
          ? existing.authorName.trim()
          : authorName?.trim() || user.displayName?.trim() || "You";

      const batch = writeBatch(firebaseDb);
      batch.set(destRef, {
        ...existing,
        ...payload,
        authorUid:
          typeof existing.authorUid === "string" && existing.authorUid
            ? existing.authorUid
            : user.uid,
        authorName: resolvedAuthorName,
        dateKey:
          typeof existing.dateKey === "string" && existing.dateKey
            ? existing.dateKey
            : toDiaryDateKey(new Date()),
        createdAt: existing.createdAt ?? serverTimestamp(),
      });
      batch.delete(sourceRef);
      await batch.commit();
    }

    // Trigger non-blocking Cloudinary cleanup only after Firestore has committed.
    const photoRemovedOrReplaced =
      Boolean(previousPhotoUrl) && previousPhotoUrl !== photoUrl;
    if (photoRemovedOrReplaced) {
      deleteDiaryPhotoInBackground(previousPhotoPath, previousPhotoUrl);
    }

    if (__DEV__) {
      console.log(
        `[diaryService] updateDiaryEntry (${sourceVisibility} -> ${data.visibility}) ok:`,
        id,
      );
    }

    return successResponse(
      data.visibility === "Shared"
        ? "Changes saved to your shared diary."
        : "Changes saved to your personal diary.",
    );
  } catch (error) {
    if (uploadedPhoto) {
      deleteDiaryPhotoInBackground(uploadedPhoto.publicId, uploadedPhoto.url);
    }
    if (__DEV__) {
      console.error("[diaryService] updateDiaryEntry error:", error);
    }
    if (
      error instanceof Error &&
      (error.message === "Add a title and a few words to save." ||
        error.message === NO_COUPLE_ERROR ||
        error.message === "Couldn't upload your diary photo." ||
        error.message === "This entry is no longer available.")
    ) {
      throw error;
    }

    throw new Error(
      mapError(error, "Couldn't save your entry changes. Please try again."),
    );
  }
}

export async function deleteDiaryEntry(
  input: DeleteDiaryEntryInput,
  coupleId: string | null = null,
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };

    const ref = diaryDocRef(user.uid, coupleId, input.visibility, input.id);
    let existingPhotoUrl = input.photoUrl ?? null;
    let existingPhotoPath = input.photoPath ?? null;

    // Only fetch the document first if caller did not supply photo metadata.
    if (input.photoPath === undefined && input.photoUrl === undefined) {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        throw new Error("This entry is no longer available.");
      }

      const existing = (snap.data() ?? {}) as Record<string, unknown>;
      existingPhotoUrl =
        typeof existing.photoUrl === "string" ? existing.photoUrl : null;
      existingPhotoPath =
        typeof existing.photoPath === "string" ? existing.photoPath : null;
    }

    await deleteDoc(ref);

    if (existingPhotoPath || existingPhotoUrl) {
      deleteDiaryPhotoInBackground(existingPhotoPath, existingPhotoUrl);
    }

    if (__DEV__) {
      console.log(`[diaryService] deleteDiaryEntry (${input.visibility}) ok:`, input.id);
    }

    return successResponse(
      input.visibility === "Shared"
        ? "Entry removed from your shared diary."
        : "Entry removed from your personal diary.",
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[diaryService] deleteDiaryEntry error:", error);
    }
    if (
      error instanceof Error &&
      (error.message === NO_COUPLE_ERROR ||
        error.message === "This entry is no longer available.")
    ) {
      throw error;
    }

    throw new Error(
      mapError(error, "Couldn't remove this entry. Please try again."),
    );
  }
}

export function subscribeDailyMood(
  uid: string,
  dateKey: string,
  onChange: (record: DailyMoodRecord | null) => void,
  onError?: (error: Error) => void,
): () => void {
  return onSnapshot(
    userDailyMoodDocRef(uid, dateKey),
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange(null);
        return;
      }
      onChange(
        parseDailyMoodDoc(
          dateKey,
          snapshot.data() as Record<string, unknown> | undefined,
        ),
      );
    },
    (error) => {
      if (__DEV__) {
        console.error("[diaryService] subscribeDailyMood error:", error);
      }
      onError?.(
        new Error(mapError(error, "Couldn't load today's mood.")),
      );
    },
  );
}

export async function getDailyMood(
  dateKey: string = toDiaryDateKey(),
): Promise<DailyMoodRecord | null> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) return null;

    const snap = await getDoc(userDailyMoodDocRef(user.uid, dateKey));
    if (!snap.exists()) return null;

    return parseDailyMoodDoc(
      dateKey,
      snap.data() as Record<string, unknown> | undefined,
    );
  } catch (error) {
    if (__DEV__) {
      console.error("[diaryService] getDailyMood error:", error);
    }
    throw new Error(mapError(error, "Couldn't load today's mood."));
  }
}

export async function saveDailyMood(
  mood: DiaryMoodValue,
  dateKey: string = toDiaryDateKey(),
): Promise<ResType> {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) throw { status: 401 };
    if (!VALID_DIARY_MOODS.includes(mood)) {
      throw new Error("Choose a mood to save.");
    }

    await setDoc(
      userDailyMoodDocRef(user.uid, dateKey),
      {
        mood,
        dateKey,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    const record: DailyMoodRecord = {
      dateKey,
      mood,
      updatedAt: Date.now(),
    };

    if (__DEV__) {
      console.log("[diaryService] saveDailyMood ok:", { dateKey, mood });
    }

    return successResponse("Today’s mood is saved for you.", record);
  } catch (error) {
    if (__DEV__) {
      console.error("[diaryService] saveDailyMood error:", error);
    }
    if (error instanceof Error && error.message === "Choose a mood to save.") {
      throw error;
    }

    throw new Error(
      mapError(error, "Couldn't save today's mood. Please try again."),
    );
  }
}
