import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DiaryMoodValue } from "@src/components/custom/DiaryMoodGlyph";
import { useCoupleSpace } from "@src/controllers/coupleController";
import {
  CreateDiaryEntryInput,
  DailyMoodRecord,
  DeleteDiaryEntryInput,
  DiaryEntry,
  toDiaryDateKey,
  UpdateDiaryEntryInput,
} from "@src/interfaces/diaryInterface";
import {
  createDiaryEntry,
  deleteDiaryEntry,
  getDailyMood,
  getDiaryEntries,
  saveDailyMood,
  subscribeDailyMood,
  subscribeDiaryEntries,
  updateDiaryEntry,
} from "@src/services/diaryService";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useToast } from "@src/stores/pageStore";
import { AppNavigationProp } from "@src/utils/navigation";

export const diaryEntriesKey = (uid: string | null, coupleId: string | null) =>
  ["diaryEntries", uid, coupleId] as const;

export const dailyMoodKey = (uid: string | null, dateKey: string) =>
  ["dailyMood", uid, dateKey] as const;

export function useDiaryEntries(options?: { live?: boolean }) {
  const [liveError, setLiveError] = useState(false);
  const [subEpoch, setSubEpoch] = useState(0);

  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const queryClient = useQueryClient();
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const isLive = Boolean(options?.live);
  const liveErrorRef = useRef(false);

  const query = useQuery<DiaryEntry[]>({
    queryKey: diaryEntriesKey(uid, activeCoupleId),
    queryFn: () => getDiaryEntries(activeCoupleId),
    enabled: Boolean(uid),
    staleTime: Infinity,
    retry: false,
  });

  const retry = useCallback(async () => {
    setSubEpoch((prev) => prev + 1);
    const result = await query.refetch();
    if (!result.isError) {
      liveErrorRef.current = false;
      setLiveError(false);
    }
    return result;
  }, [query.refetch]);

  useEffect(() => {
    if (!uid) {
      liveErrorRef.current = false;
      setLiveError(false);
      return;
    }
    if (!isLive) return;

    liveErrorRef.current = false;
    setLiveError(false);

    const unsubscribe = subscribeDiaryEntries(
      uid,
      activeCoupleId,
      (entries, fromCache) => {
        if (liveErrorRef.current && fromCache) return;
        liveErrorRef.current = false;
        setLiveError(false);
        queryClient.setQueryData(diaryEntriesKey(uid, activeCoupleId), entries);
      },
      () => {
        liveErrorRef.current = true;
        setLiveError(true);
      },
    );

    return unsubscribe;
  }, [activeCoupleId, isLive, queryClient, subEpoch, uid]);

  const entries = query.data ?? [];

  const personalEntries = useMemo(
    () => entries.filter((entry) => entry.visibility === "Personal"),
    [entries],
  );

  const sharedEntries = useMemo(
    () => entries.filter((entry) => entry.visibility === "Shared"),
    [entries],
  );

  return {
    entries,
    personalEntries,
    sharedEntries,
    isLoading: query.isLoading && !liveError,
    isRefetching: query.isRefetching,
    isError: query.isError || liveError,
    refetch: retry,
  };
}

export function useTodayDailyMood(options?: { live?: boolean }) {
  const [todayKey, setTodayKey] = useState(() => toDiaryDateKey());
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const queryClient = useQueryClient();
  const isLive = Boolean(options?.live);

  // Refresh the date key on focus so a session kept open past midnight rolls over cleanly.
  useFocusEffect(
    useCallback(() => {
      const nextKey = toDiaryDateKey();
      setTodayKey((prev) => (prev === nextKey ? prev : nextKey));
    }, []),
  );

  const query = useQuery<DailyMoodRecord | null>({
    queryKey: dailyMoodKey(uid, todayKey),
    queryFn: () => getDailyMood(todayKey),
    enabled: Boolean(uid),
    staleTime: Infinity,
    retry: false,
  });

  useEffect(() => {
    if (!uid || !isLive) return;

    return subscribeDailyMood(uid, todayKey, (record) => {
      queryClient.setQueryData(dailyMoodKey(uid, todayKey), record);
    });
  }, [isLive, queryClient, todayKey, uid]);

  return {
    todayKey,
    todayMood: query.data?.mood ?? null,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

function useDiaryController() {
  const { showLoading, hideLoading } = useLoading();
  const showToast = useToast((state) => state.showToast);
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const username = useAuthStore((state) => state.profile?.username ?? null);

  const nav = useNavigation<AppNavigationProp>();
  const queryClient = useQueryClient();
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const activeCoupleIdRef = useRef<string | null>(activeCoupleId);
  activeCoupleIdRef.current = activeCoupleId;
  const deleteBeforeNavigateRef = useRef<(() => void) | null>(null);
  const moodSavedCallbackRef = useRef<(() => void) | null>(null);

  const createDiaryEntryMutation = useMutation({
    mutationKey: ["createDiaryEntry"],
    mutationFn: (body: CreateDiaryEntryInput) =>
      createDiaryEntry(body, activeCoupleIdRef.current, username),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (_response, variables) => {
      void queryClient.invalidateQueries({
        queryKey: diaryEntriesKey(uid, activeCoupleIdRef.current),
      });
      nav.navigate("HeartDiary", {
        tab: variables.visibility === "Shared" ? "shared" : "personal",
        feedback: {
          kind: "created",
          visibility: variables.visibility,
        },
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const updateDiaryEntryMutation = useMutation({
    mutationKey: ["updateDiaryEntry"],
    mutationFn: (body: UpdateDiaryEntryInput) => {
      const current = queryClient.getQueryData<DiaryEntry[]>(
        diaryEntriesKey(uid, activeCoupleIdRef.current),
      );
      const existing = current?.find((item) => item.id === body.id);
      return updateDiaryEntry(
        {
          ...body,
          previousVisibility:
            body.previousVisibility ??
            existing?.visibility ??
            body.data.visibility,
        },
        activeCoupleIdRef.current,
        username,
      );
    },
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (_response, { data }) => {
      void queryClient.invalidateQueries({
        queryKey: diaryEntriesKey(uid, activeCoupleIdRef.current),
      });
      nav.navigate("HeartDiary", {
        tab: data.visibility === "Shared" ? "shared" : "personal",
        feedback: {
          kind: "updated",
          visibility: data.visibility,
        },
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const deleteDiaryEntryMutation = useMutation({
    mutationKey: ["deleteDiaryEntry"],
    mutationFn: (body: DeleteDiaryEntryInput) =>
      deleteDiaryEntry(body, activeCoupleIdRef.current),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (_response, variables) => {
      const key = diaryEntriesKey(uid, activeCoupleIdRef.current);
      queryClient.setQueryData<DiaryEntry[]>(key, (current) =>
        current?.filter(
          (item) =>
            !(item.id === variables.id && item.visibility === variables.visibility),
        ),
      );
      deleteBeforeNavigateRef.current?.();
      deleteBeforeNavigateRef.current = null;
      nav.navigate("HeartDiary", {
        tab: variables.visibility === "Shared" ? "shared" : "personal",
        feedback: {
          kind: "deleted",
          visibility: variables.visibility,
        },
      });
    },
    onError: (error) => {
      deleteBeforeNavigateRef.current = null;
      showToast("failed", error.message);
    },
  });

  const saveDailyMoodMutation = useMutation({
    mutationKey: ["saveDailyMood"],
    mutationFn: ({
      mood,
      dateKey,
    }: {
      mood: DiaryMoodValue;
      dateKey: string;
    }) => saveDailyMood(mood, dateKey),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (_response, { mood, dateKey }) => {
      const nextRecord: DailyMoodRecord = {
        dateKey,
        mood,
        updatedAt: Date.now(),
      };
      queryClient.setQueryData<DailyMoodRecord | null>(
        dailyMoodKey(uid, dateKey),
        () => nextRecord,
      );
      moodSavedCallbackRef.current?.();
      moodSavedCallbackRef.current = null;
    },
    onError: (error) => {
      moodSavedCallbackRef.current = null;
      showToast("failed", error.message);
    },
  });

  return {
    createDiaryEntryService: (
      body: CreateDiaryEntryInput,
      onCreated?: (entryId?: string) => void,
    ) =>
      createDiaryEntryMutation.mutate(body, {
        onSuccess: (response) => onCreated?.(response.data?.id),
      }),
    updateDiaryEntryService: (body: UpdateDiaryEntryInput) =>
      updateDiaryEntryMutation.mutate(body),
    deleteDiaryEntryService: (
      body: DeleteDiaryEntryInput,
      options?: { onBeforeNavigate?: () => void },
    ) => {
      deleteBeforeNavigateRef.current = options?.onBeforeNavigate ?? null;
      deleteDiaryEntryMutation.mutate(body);
    },
    saveDailyMoodService: (
      mood: DiaryMoodValue,
      options?: { dateKey?: string; onSaved?: () => void },
    ) => {
      moodSavedCallbackRef.current = options?.onSaved ?? null;
      saveDailyMoodMutation.mutate({
        mood,
        dateKey: options?.dateKey ?? toDiaryDateKey(),
      });
    },
  };
}

export default useDiaryController;
