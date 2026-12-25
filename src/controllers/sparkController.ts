import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCoupleSpace } from "@src/controllers/coupleController";
import { useTodayDailyMood } from "@src/controllers/diaryController";
import { usePlannerTasks } from "@src/controllers/plannerController";
import {
  calculateSparkStreak,
  CreateSparkItemInput,
  DailySparkRecord,
  DeleteSparkItemInput,
  deriveLoadTag,
  deriveMoodTag,
  MonthlyWrappedSummary,
  PendingCoupleSpark,
  ReactToDailySparkInput,
  ReactToSparkItemInput,
  SavePendingCoupleSparkInput,
  SparkItem,
  SparkMagicInput,
  SparkMagicResult,
  SparkMagicUsage,
  SparkSpaceTab,
  SubmitDailySparkInput,
  ToggleSparkFavoriteInput,
  ToggleSparkOptionLikeInput,
  toSparkDateKey,
  toSparkMonthKey,
  UpdateSparkItemInput,
  UpdateSparkItemStatusInput,
} from "@src/interfaces/sparkInterface";
import {
  createSparkItem,
  deleteSparkItem,
  generateSparkMagic,
  getDailySpark,
  getDailySparkArchive,
  getMonthlyWrappedSummary,
  getPendingCoupleSpark,
  getRecentDailySparkDates,
  getSparkItems,
  getSparkMagicUsage,
  incrementSparkMagicUsage,
  migratePendingCoupleSpark,
  reactToDailySparkAnswer,
  reactToSparkItem,
  savePendingCoupleSpark,
  submitDailySparkAnswer,
  subscribeDailySpark,
  subscribePendingCoupleSpark,
  subscribeSparkItems,
  toggleSparkItemFavorite,
  toggleSparkOptionLike,
  updateSparkItem,
  updateSparkItemStatus,
} from "@src/services/sparkService";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useToast } from "@src/stores/pageStore";

export const sparkItemsKey = (uid: string | null, coupleId: string | null) =>
  ["sparkItems", uid, coupleId] as const;

export const dailySparkKey = (
  uid: string | null,
  coupleId: string | null,
  mode: SparkSpaceTab,
  dateKey: string,
) => ["dailySpark", uid, coupleId, mode, dateKey] as const;

export const sparkStreakDatesKey = (
  uid: string | null,
  coupleId: string | null,
  mode: SparkSpaceTab,
) => ["sparkStreakDates", uid, coupleId, mode] as const;

export const pendingCoupleSparkKey = (uid: string | null) =>
  ["pendingCoupleSpark", uid] as const;

export const sparkArchiveKey = (
  uid: string | null,
  coupleId: string | null,
  mode: SparkSpaceTab,
) => ["sparkArchive", uid, coupleId, mode] as const;

export const sparkMagicUsageKey = (uid: string | null, monthKey: string) =>
  ["sparkMagicUsage", uid, monthKey] as const;

export const monthlyWrappedKey = (
  uid: string | null,
  coupleId: string | null,
  mode: SparkSpaceTab,
  monthKey: string,
) => ["monthlyWrapped", uid, coupleId, mode, monthKey] as const;

const SPARK_TAP_WINDOW_MS = 10_000;
const SPARK_TAP_MAX_ACTIONS = 6;
const SPARK_TAP_COOLDOWN_MS = 15_000;
const RATE_LIMIT_TOAST_THROTTLE_MS = 2_500;
const RATE_LIMIT_MESSAGE = "Too many actions, please try again later.";

let sparkTapTimestamps: number[] = [];
let sparkTapBlockedUntil = 0;
let lastRateLimitToastAt = 0;

// shortcut: client-side in-memory rate limit resets on app restart; enforce server-side if moved behind a backend
const allowSparkTapAction = (now = Date.now()): boolean => {
  if (now < sparkTapBlockedUntil) {
    return false;
  }
  sparkTapTimestamps = sparkTapTimestamps.filter(
    (ts) => now - ts < SPARK_TAP_WINDOW_MS,
  );
  if (sparkTapTimestamps.length >= SPARK_TAP_MAX_ACTIONS) {
    sparkTapBlockedUntil = now + SPARK_TAP_COOLDOWN_MS;
    sparkTapTimestamps = [];
    return false;
  }
  sparkTapTimestamps.push(now);
  return true;
};

export function useSparkItems(options?: { live?: boolean }) {
  const [liveError, setLiveError] = useState(false);
  const [subEpoch, setSubEpoch] = useState(0);

  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const queryClient = useQueryClient();
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const isLive = Boolean(options?.live);
  const liveErrorRef = useRef(false);

  const query = useQuery<SparkItem[]>({
    queryKey: sparkItemsKey(uid, activeCoupleId),
    queryFn: () => getSparkItems(activeCoupleId),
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

    return subscribeSparkItems(
      uid,
      activeCoupleId,
      (items, fromCache) => {
        if (liveErrorRef.current && fromCache) return;
        liveErrorRef.current = false;
        setLiveError(false);
        queryClient.setQueryData(sparkItemsKey(uid, activeCoupleId), items);
      },
      () => {
        liveErrorRef.current = true;
        setLiveError(true);
      },
    );
  }, [activeCoupleId, isLive, queryClient, subEpoch, uid]);

  const items = query.data ?? [];

  const personalItems = useMemo(
    () => items.filter((item) => item.visibility === "Personal"),
    [items],
  );

  const sharedItems = useMemo(
    () => items.filter((item) => item.visibility === "Shared"),
    [items],
  );

  return {
    items,
    personalItems,
    sharedItems,
    isLoading: query.isLoading && !liveError,
    isRefetching: query.isRefetching,
    isError: query.isError || liveError,
    refetch: retry,
  };
}

export function useTodayDailySpark(
  mode: SparkSpaceTab,
  options?: { live?: boolean },
) {
  const [todayKey, setTodayKey] = useState(() => toSparkDateKey());
  const [liveError, setLiveError] = useState(false);
  const [subEpoch, setSubEpoch] = useState(0);

  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const personalizeSparks = useAuthStore(
    (state) => state.profile?.personalizeSparks ?? true,
  );

  const queryClient = useQueryClient();
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const isLive = Boolean(options?.live);
  const liveErrorRef = useRef(false);

  const { todayMood } = useTodayDailyMood();
  const { tasks } = usePlannerTasks();

  useFocusEffect(
    useCallback(() => {
      const nextKey = toSparkDateKey();
      setTodayKey((prev) => (prev === nextKey ? prev : nextKey));
    }, []),
  );

  const enabled = Boolean(uid) && (mode === "personal" || Boolean(activeCoupleId));

  const query = useQuery<DailySparkRecord | null>({
    queryKey: dailySparkKey(uid, activeCoupleId, mode, todayKey),
    queryFn: () => getDailySpark(todayKey, mode, activeCoupleId),
    enabled,
    staleTime: Infinity,
    retry: false,
  });

  const streakQuery = useQuery<string[]>({
    queryKey: sparkStreakDatesKey(uid, activeCoupleId, mode),
    queryFn: () => getRecentDailySparkDates(mode, activeCoupleId),
    enabled,
    staleTime: 60_000,
    retry: false,
  });

  const retry = useCallback(async () => {
    setSubEpoch((prev) => prev + 1);
    const [dailyResult] = await Promise.all([
      query.refetch(),
      streakQuery.refetch(),
    ]);
    if (!dailyResult.isError) {
      liveErrorRef.current = false;
      setLiveError(false);
    }
    return dailyResult;
  }, [query.refetch, streakQuery.refetch]);

  useEffect(() => {
    if (!uid || !activeCoupleId) return;
    void migratePendingCoupleSpark(activeCoupleId).then((migrated) => {
      if (migrated) {
        void queryClient.invalidateQueries({
          queryKey: dailySparkKey(uid, activeCoupleId, "shared", todayKey),
        });
        void queryClient.invalidateQueries({
          queryKey: pendingCoupleSparkKey(uid),
        });
      }
    });
  }, [activeCoupleId, queryClient, todayKey, uid]);

  useEffect(() => {
    if (!enabled || !uid || !isLive) {
      liveErrorRef.current = false;
      setLiveError(false);
      return;
    }

    liveErrorRef.current = false;
    setLiveError(false);

    return subscribeDailySpark(
      uid,
      todayKey,
      mode,
      activeCoupleId,
      (record, fromCache) => {
        if (liveErrorRef.current && fromCache) return;
        liveErrorRef.current = false;
        setLiveError(false);
        queryClient.setQueryData(
          dailySparkKey(uid, activeCoupleId, mode, todayKey),
          record,
        );
      },
      () => {
        liveErrorRef.current = true;
        setLiveError(true);
      },
    );
  }, [activeCoupleId, enabled, isLive, mode, queryClient, subEpoch, todayKey, uid]);

  const contextTags = useMemo(() => {
    if (!personalizeSparks) {
      return { moodTag: null, loadTag: null };
    }
    // Privacy rule: in Couple mode never derive prompts from a partner's private mood or private tasks.
    const scopedPendingTasks =
      mode === "shared"
        ? tasks.filter((task) => !task.isCompleted && task.visibility === "Shared")
        : tasks.filter((task) => !task.isCompleted && task.visibility === "Personal");

    return {
      moodTag: mode === "personal" ? deriveMoodTag(todayMood) : null,
      loadTag: deriveLoadTag(scopedPendingTasks.length),
    };
  }, [mode, personalizeSparks, tasks, todayMood]);

  const streakCount = useMemo(
    () => calculateSparkStreak(streakQuery.data ?? [], todayKey),
    [streakQuery.data, todayKey],
  );

  return {
    todayKey,
    dailySpark: query.data ?? null,
    streakCount,
    personalizeSparks,
    moodTag: contextTags.moodTag,
    loadTag: contextTags.loadTag,
    isLoading: enabled && query.isLoading && !liveError,
    isRefetching: query.isRefetching,
    isError: enabled && (query.isError || liveError),
    refetch: retry,
  };
}

export function usePendingCoupleSpark(options?: { live?: boolean }) {
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const queryClient = useQueryClient();
  const isLive = Boolean(options?.live);

  const query = useQuery<PendingCoupleSpark | null>({
    queryKey: pendingCoupleSparkKey(uid),
    queryFn: getPendingCoupleSpark,
    enabled: Boolean(uid),
    staleTime: Infinity,
    retry: false,
  });

  useEffect(() => {
    if (!uid || !isLive) return;
    return subscribePendingCoupleSpark(uid, (record) => {
      queryClient.setQueryData(pendingCoupleSparkKey(uid), record);
    });
  }, [isLive, queryClient, uid]);

  return {
    pendingSpark: query.data ?? null,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

export function useSparkArchive(mode: SparkSpaceTab) {
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const enabled = Boolean(uid) && (mode === "personal" || Boolean(activeCoupleId));

  const query = useQuery<DailySparkRecord[]>({
    queryKey: sparkArchiveKey(uid, activeCoupleId, mode),
    queryFn: () => getDailySparkArchive(mode, activeCoupleId, 14),
    enabled,
    staleTime: 60_000,
    retry: false,
  });

  return {
    records: query.data ?? [],
    isLoading: enabled && query.isLoading,
    isRefetching: query.isRefetching,
    isError: enabled && query.isError,
    refetch: query.refetch,
  };
}

export function useSparkMagicUsage() {
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const monthKey = toSparkMonthKey();

  const query = useQuery<SparkMagicUsage>({
    queryKey: sparkMagicUsageKey(uid, monthKey),
    queryFn: getSparkMagicUsage,
    enabled: Boolean(uid),
    staleTime: 60_000,
    retry: false,
  });

  const usage = query.data ?? { monthKey, usedCount: 0, limit: 3 };
  const remaining = Math.max(0, usage.limit - usage.usedCount);

  return {
    usage,
    remaining,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

export function useMonthlyWrapped(mode: SparkSpaceTab) {
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const monthKey = toSparkMonthKey();

  const query = useQuery<MonthlyWrappedSummary>({
    queryKey: monthlyWrappedKey(uid, activeCoupleId, mode, monthKey),
    queryFn: () => getMonthlyWrappedSummary(mode, activeCoupleId, monthKey),
    enabled: Boolean(uid),
    staleTime: 60_000,
    retry: false,
  });

  return {
    summary: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

function useSparkController() {
  const { showLoading, hideLoading } = useLoading();
  const showToast = useToast((state) => state.showToast);
  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const queryClient = useQueryClient();
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const activeCoupleIdRef = useRef<string | null>(activeCoupleId);
  activeCoupleIdRef.current = activeCoupleId;

  const createSparkItemMutation = useMutation({
    mutationKey: ["createSparkItem"],
    mutationFn: (body: CreateSparkItemInput) =>
      createSparkItem(body, activeCoupleIdRef.current),
    onSuccess: (response) => {
      void queryClient.invalidateQueries({
        queryKey: sparkItemsKey(uid, activeCoupleIdRef.current),
      });
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const updateSparkItemMutation = useMutation({
    mutationKey: ["updateSparkItem"],
    mutationFn: (body: UpdateSparkItemInput) =>
      updateSparkItem(body, activeCoupleIdRef.current),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      void queryClient.invalidateQueries({
        queryKey: sparkItemsKey(uid, activeCoupleIdRef.current),
      });
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const deleteSparkItemMutation = useMutation({
    mutationKey: ["deleteSparkItem"],
    mutationFn: (body: DeleteSparkItemInput) =>
      deleteSparkItem(body, activeCoupleIdRef.current),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response, variables) => {
      queryClient.setQueryData<SparkItem[]>(
        sparkItemsKey(uid, activeCoupleIdRef.current),
        (current) =>
          current?.filter(
            (item) =>
              !(
                item.id === variables.id &&
                item.visibility === variables.visibility
              ),
          ),
      );
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const updateSparkStatusMutation = useMutation({
    mutationKey: ["updateSparkStatus"],
    mutationFn: (body: UpdateSparkItemStatusInput) =>
      updateSparkItemStatus(body, activeCoupleIdRef.current),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: sparkItemsKey(uid, activeCoupleIdRef.current),
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const toggleSparkFavoriteMutation = useMutation({
    mutationKey: ["toggleSparkFavorite"],
    mutationFn: (body: ToggleSparkFavoriteInput) =>
      toggleSparkItemFavorite(body, activeCoupleIdRef.current),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: sparkItemsKey(uid, activeCoupleIdRef.current),
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const reactToSparkItemMutation = useMutation({
    mutationKey: ["reactToSparkItem"],
    mutationFn: (body: ReactToSparkItemInput) =>
      reactToSparkItem(body, activeCoupleIdRef.current),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: sparkItemsKey(uid, activeCoupleIdRef.current),
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const toggleSparkOptionLikeMutation = useMutation({
    mutationKey: ["toggleSparkOptionLike"],
    mutationFn: (body: ToggleSparkOptionLikeInput) =>
      toggleSparkOptionLike(body, activeCoupleIdRef.current),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: sparkItemsKey(uid, activeCoupleIdRef.current),
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const submitDailySparkMutation = useMutation({
    mutationKey: ["submitDailySpark"],
    mutationFn: (body: SubmitDailySparkInput) =>
      submitDailySparkAnswer(body, activeCoupleIdRef.current),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response, variables) => {
      void queryClient.invalidateQueries({
        queryKey: dailySparkKey(
          uid,
          activeCoupleIdRef.current,
          variables.mode,
          variables.dateKey,
        ),
      });
      void queryClient.invalidateQueries({
        queryKey: sparkStreakDatesKey(
          uid,
          activeCoupleIdRef.current,
          variables.mode,
        ),
      });
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const savePendingCoupleSparkMutation = useMutation({
    mutationKey: ["savePendingCoupleSpark"],
    mutationFn: (body: SavePendingCoupleSparkInput) =>
      savePendingCoupleSpark(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      queryClient.setQueryData(pendingCoupleSparkKey(uid), response.data ?? null);
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const reactToDailySparkMutation = useMutation({
    mutationKey: ["reactToDailySpark"],
    mutationFn: (body: ReactToDailySparkInput) =>
      reactToDailySparkAnswer(body, activeCoupleIdRef.current),
    onSuccess: (_response, variables) => {
      void queryClient.invalidateQueries({
        queryKey: dailySparkKey(
          uid,
          activeCoupleIdRef.current,
          "shared",
          variables.dateKey,
        ),
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const sparkMagicMutation = useMutation({
    mutationKey: ["generateSparkMagic"],
    mutationFn: async (input: SparkMagicInput): Promise<SparkMagicResult> => {
      try {
        const result = await generateSparkMagic(input);
        if (result.usage) {
          queryClient.setQueryData(
            sparkMagicUsageKey(uid, result.usage.monthKey),
            result.usage,
          );
        } else {
          const nextUsage = await incrementSparkMagicUsage();
          queryClient.setQueryData(
            sparkMagicUsageKey(uid, nextUsage.monthKey),
            nextUsage,
          );
        }
        return result;
      } catch (err) {
        const errObj =
          err && typeof err === "object"
            ? (err as { code?: string; usage?: SparkMagicUsage })
            : null;
        if (errObj?.code === "QUOTA_EXCEEDED") {
          const monthKey = errObj.usage?.monthKey ?? toSparkMonthKey();
          queryClient.setQueryData(
            sparkMagicUsageKey(uid, monthKey),
            errObj.usage ?? { monthKey, usedCount: 3, limit: 3 },
          );
        }
        throw err;
      }
    },
  });

  const guardSparkTap = (): boolean => {
    const now = Date.now();
    if (allowSparkTapAction(now)) return true;
    if (now - lastRateLimitToastAt >= RATE_LIMIT_TOAST_THROTTLE_MS) {
      lastRateLimitToastAt = now;
      showToast("failed", RATE_LIMIT_MESSAGE);
    }
    return false;
  };

  return {
    createSparkItemService: (
      body: CreateSparkItemInput,
      onSuccess?: (item?: SparkItem) => void,
    ) =>
      createSparkItemMutation.mutate(body, {
        onSuccess: (response) => onSuccess?.(response.data ?? undefined),
      }),
    isCreatingSparkItem: createSparkItemMutation.isPending,
    updateSparkItemService: (
      body: UpdateSparkItemInput,
      onSuccess?: () => void,
    ) =>
      updateSparkItemMutation.mutate(body, {
        onSuccess: () => onSuccess?.(),
      }),
    isUpdatingSparkItem: updateSparkItemMutation.isPending,
    deleteSparkItemService: (
      body: DeleteSparkItemInput,
      onSuccess?: () => void,
    ) =>
      deleteSparkItemMutation.mutate(body, {
        onSuccess: () => onSuccess?.(),
      }),
    updateSparkStatusService: (
      body: UpdateSparkItemStatusInput,
      options?: { notify?: boolean; onSuccess?: () => void },
    ) =>
      updateSparkStatusMutation.mutate(body, {
        onSuccess: (response) => {
          if (options?.notify) {
            showToast("success", response.message);
          }
          options?.onSuccess?.();
        },
      }),
    isUpdatingSparkStatus: updateSparkStatusMutation.isPending,
    toggleSparkFavoriteService: (body: ToggleSparkFavoriteInput): boolean => {
      if (!guardSparkTap()) return false;
      if (toggleSparkFavoriteMutation.isPending) return false;
      toggleSparkFavoriteMutation.mutate(body);
      return true;
    },
    isTogglingFavorite: toggleSparkFavoriteMutation.isPending,
    reactToSparkItemService: (body: ReactToSparkItemInput): boolean => {
      if (!guardSparkTap()) return false;
      if (reactToSparkItemMutation.isPending) return false;
      reactToSparkItemMutation.mutate(body);
      return true;
    },
    isReactingSparkItem: reactToSparkItemMutation.isPending,
    toggleSparkOptionLikeService: (
      body: ToggleSparkOptionLikeInput,
    ): boolean => {
      if (!guardSparkTap()) return false;
      if (toggleSparkOptionLikeMutation.isPending) return false;
      toggleSparkOptionLikeMutation.mutate(body);
      return true;
    },
    isTogglingSparkOption: toggleSparkOptionLikeMutation.isPending,
    submitDailySparkService: (
      body: SubmitDailySparkInput,
      onSuccess?: (result: { isRevealed: boolean }) => void,
    ) =>
      submitDailySparkMutation.mutate(body, {
        onSuccess: (response) => {
          onSuccess?.(response.data ?? { isRevealed: false });
        },
      }),
    savePendingCoupleSparkService: (
      body: SavePendingCoupleSparkInput,
      onSuccess?: () => void,
    ) =>
      savePendingCoupleSparkMutation.mutate(body, {
        onSuccess: () => onSuccess?.(),
      }),
    reactToDailySparkService: (body: ReactToDailySparkInput): boolean => {
      if (!guardSparkTap()) return false;
      if (reactToDailySparkMutation.isPending) return false;
      reactToDailySparkMutation.mutate(body);
      return true;
    },
    isReactingDailySpark: reactToDailySparkMutation.isPending,
    generateSparkMagicService: (
      input: SparkMagicInput,
      callbacks?: {
        onSuccess?: (result: SparkMagicResult) => void;
        onError?: (error: unknown) => void;
      },
    ) =>
      sparkMagicMutation.mutate(input, {
        onSuccess: (data) => callbacks?.onSuccess?.(data),
        onError: (err) => callbacks?.onError?.(err),
      }),
    isGeneratingSparkMagic: sparkMagicMutation.isPending,
  };
}

export default useSparkController;
