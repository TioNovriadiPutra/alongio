import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigation } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { subMonths } from "date-fns";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { useCoupleSpace } from "@src/controllers/coupleController";
import type { GrowthAchievement } from "@src/interfaces/coupleInterface";
import {
  CheckInRoutineInput,
  computeTogetherGrowthMonth,
  CreateRoutineInput,
  PlannerRoutine,
  RoutineOccurrence,
  TogglePauseRoutineInput,
  UpdateRoutineInput,
} from "@src/interfaces/routineInterface";
import { awardPerfectMonth } from "@src/services/coupleService";
import {
  checkInRoutine,
  createRoutine,
  deleteRoutine,
  getRoutineOccurrence,
  getRoutineOccurrences,
  getRoutines,
  setRoutinePaused,
  subscribeRoutineOccurrence,
  subscribeRoutines,
  updateRoutine,
} from "@src/services/routineService";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useTaskSync, useToast } from "@src/stores/pageStore";
import { AppNavigationProp } from "@src/utils/navigation";
import {
  cancelRoutineReminder,
  syncAllRoutineReminders,
  syncRoutineReminder,
} from "@src/utils/notificationHelper";

const CHECK_IN_DEBOUNCE_MS = 500;

export const routineCheckInSyncKey = (routineId: string, dateKey: string) =>
  `routine:${routineId}:${dateKey}`;

const plannerRoutinesKey = (uid: string | null, coupleId: string | null) =>
  ["plannerRoutines", uid, coupleId] as const;

const routineOccurrencesKey = (
  uid: string | null,
  coupleId: string | null,
  routineId: string,
  monthKey: string,
) => ["routineOccurrences", uid, coupleId, routineId, monthKey] as const;

const routineOccurrenceKey = (
  uid: string | null,
  coupleId: string | null,
  routineId: string,
  dateKey: string,
) => ["routineOccurrence", uid, coupleId, routineId, dateKey] as const;

// Per-occurrence debounce state shared across RoutineDetail and RoutineHistory to prevent rapid-tap spam writes.
const checkInTimers = new Map<string, ReturnType<typeof setTimeout>>();
const checkInBaselines = new Map<string, boolean>();
const pendingCheckInStates = new Map<string, boolean>();

const clearPendingCheckInsForRoutine = (routineId: string) => {
  const prefix = `${routineId}:`;
  checkInTimers.forEach((timer, key) => {
    if (key.startsWith(prefix)) {
      clearTimeout(timer);
      checkInTimers.delete(key);
    }
  });
  checkInBaselines.forEach((_v, key) => {
    if (key.startsWith(prefix)) checkInBaselines.delete(key);
  });
  pendingCheckInStates.forEach((_v, key) => {
    if (key.startsWith(prefix)) pendingCheckInStates.delete(key);
  });
};

const clearAllPendingCheckIns = () => {
  checkInTimers.forEach((timer) => clearTimeout(timer));
  checkInTimers.clear();
  checkInBaselines.clear();
  pendingCheckInStates.clear();
};

const applyCompletedDatesOverlay = (
  routine: PlannerRoutine,
): PlannerRoutine => {
  if (pendingCheckInStates.size === 0) return routine;
  const prefix = `${routine.id}:`;
  let nextDates: string[] | null = null;

  pendingCheckInStates.forEach((completed, key) => {
    if (!key.startsWith(prefix)) return;
    const dateKey = key.slice(prefix.length);
    if (!nextDates) nextDates = [...routine.completedDates];
    if (completed) {
      if (!nextDates.includes(dateKey)) nextDates.push(dateKey);
    } else {
      nextDates = nextDates.filter((item) => item !== dateKey);
    }
  });

  return nextDates ? { ...routine, completedDates: nextDates } : routine;
};

export function useRoutineOccurrence(
  routineId: string | undefined,
  dateKey: string,
  visibility: VisibilityOptionValue = "Personal",
) {
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const queryClient = useQueryClient();
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const enabled = Boolean(
    uid && routineId && dateKey && visibility === "Shared" && activeCoupleId,
  );

  const query = useQuery<RoutineOccurrence | null>({
    queryKey: routineOccurrenceKey(uid, activeCoupleId, routineId ?? "", dateKey),
    queryFn: () =>
      getRoutineOccurrence(routineId!, dateKey, visibility, activeCoupleId),
    enabled,
    staleTime: Infinity,
    retry: false,
  });

  useEffect(() => {
    if (!enabled || !uid || !routineId) return;

    return subscribeRoutineOccurrence(
      uid,
      activeCoupleId,
      visibility,
      routineId,
      dateKey,
      (nextOccurrence) => {
        queryClient.setQueryData(
          routineOccurrenceKey(uid, activeCoupleId, routineId, dateKey),
          nextOccurrence,
        );
      },
    );
  }, [activeCoupleId, dateKey, enabled, queryClient, routineId, uid, visibility]);

  return {
    occurrence: query.data ?? null,
    isLoading: query.isLoading,
  };
}

export function useRoutineOccurrences(
  routineId: string,
  monthKey: string,
  visibility: VisibilityOptionValue = "Personal",
) {
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;

  const query = useQuery<RoutineOccurrence[]>({
    queryKey: routineOccurrencesKey(uid, activeCoupleId, routineId, monthKey),
    queryFn: () =>
      getRoutineOccurrences(routineId, monthKey, visibility, activeCoupleId),
    enabled: Boolean(
      uid &&
        routineId &&
        monthKey &&
        (visibility !== "Shared" || activeCoupleId),
    ),
    retry: false,
  });

  return {
    occurrences: query.data ?? [],
    isLoading: query.isLoading,
    isRefetching: query.isRefetching,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function usePlannerRoutines(options?: { live?: boolean }) {
  const [liveError, setLiveError] = useState(false);
  const [subEpoch, setSubEpoch] = useState(0);

  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const taskRemindersEnabled = useAuthStore(
    (state) => state.profile?.notifications.taskReminders ?? true,
  );

  const queryClient = useQueryClient();
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const isLive = Boolean(options?.live);
  const lastBulkSyncKeyRef = useRef<string | null>(null);
  const liveErrorRef = useRef(false);

  const query = useQuery<PlannerRoutine[]>({
    queryKey: plannerRoutinesKey(uid, activeCoupleId),
    queryFn: () => getRoutines(activeCoupleId),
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
      lastBulkSyncKeyRef.current = null;
      clearAllPendingCheckIns();
      return;
    }
    if (!isLive) return;

    liveErrorRef.current = false;
    setLiveError(false);

    const unsubscribe = subscribeRoutines(
      uid,
      activeCoupleId,
      (routines, fromCache) => {
        if (liveErrorRef.current && fromCache) return;
        liveErrorRef.current = false;
        setLiveError(false);
        const merged =
          pendingCheckInStates.size === 0
            ? routines
            : routines.map(applyCompletedDatesOverlay);
        queryClient.setQueryData(plannerRoutinesKey(uid, activeCoupleId), merged);
      },
      () => {
        liveErrorRef.current = true;
        setLiveError(true);
      },
    );

    return unsubscribe;
  }, [activeCoupleId, isLive, queryClient, subEpoch, uid]);

  useEffect(() => {
    if (!isLive || !uid || !query.data) return;
    const syncKey = `${uid}:${activeCoupleId ?? "personal"}:${taskRemindersEnabled}`;
    // Only bulk-resync on initial load or preference flip; individual mutations sync their own reminder.
    if (lastBulkSyncKeyRef.current === syncKey) return;
    lastBulkSyncKeyRef.current = syncKey;
    void syncAllRoutineReminders(query.data, taskRemindersEnabled);
  }, [activeCoupleId, isLive, query.data, taskRemindersEnabled, uid]);

  return {
    routines: query.data ?? [],
    isLoading: query.isLoading && !liveError,
    isRefetching: query.isRefetching,
    isError: query.isError || liveError,
    refetch: retry,
  };
}

export function useTogetherGrowth(options?: { live?: boolean }) {
  const [newlyEarned, setNewlyEarned] = useState<GrowthAchievement | null>(null);

  const queryClient = useQueryClient();
  const {
    couple,
    coupleId,
    isConnected,
    isLoading: isCoupleLoading,
  } = useCoupleSpace();
  const { routines, isLoading: isRoutinesLoading } = usePlannerRoutines({
    live: options?.live,
  });
  const evaluatedMonthRef = useRef<string | null>(null);

  const currentMonth = useMemo(
    () => computeTogetherGrowthMonth(routines, new Date()),
    [routines],
  );

  const previousMonth = useMemo(
    () => computeTogetherGrowthMonth(routines, subMonths(new Date(), 1)),
    [routines],
  );

  const level = couple?.growth.level ?? 1;
  const achievements = couple?.growth.achievements ?? [];
  const isLoading = isCoupleLoading || isRoutinesLoading;
  const isEmpty =
    !isLoading && currentMonth.totalCount === 0 && achievements.length === 0;

  const clearNewlyEarned = useCallback(() => {
    setNewlyEarned(null);
  }, []);

  useEffect(() => {
    if (
      !isConnected ||
      !coupleId ||
      !couple ||
      isCoupleLoading ||
      isRoutinesLoading
    ) {
      return;
    }

    if (
      previousMonth.totalCount <= 0 ||
      previousMonth.completedCount < previousMonth.totalCount
    ) {
      return;
    }

    if (
      achievements.some((item) => item.monthKey === previousMonth.monthKey)
    ) {
      return;
    }

    const evalKey = `${coupleId}:${previousMonth.monthKey}`;
    if (evaluatedMonthRef.current === evalKey) return;
    evaluatedMonthRef.current = evalKey;

    let cancelled = false;
    void awardPerfectMonth(coupleId, previousMonth).then((earned) => {
      if (cancelled || !earned) return;
      setNewlyEarned(earned);
      void queryClient.invalidateQueries({
        queryKey: ["coupleSpace", coupleId],
      });
    });

    return () => {
      cancelled = true;
    };
  }, [
    achievements,
    couple,
    coupleId,
    isConnected,
    isCoupleLoading,
    isRoutinesLoading,
    previousMonth,
    queryClient,
  ]);

  return {
    level,
    ...currentMonth,
    achievements,
    isEmpty,
    isLoading: isCoupleLoading || isRoutinesLoading,
    newlyEarnedAchievement: newlyEarned,
    clearNewlyEarnedAchievement: clearNewlyEarned,
  };
}

type CheckInMutationInput = CheckInRoutineInput & {
  previousCompleted: boolean;
  coupleId: string | null;
};

type DeleteRoutineMutationInput = {
  id: string;
  visibility: VisibilityOptionValue;
};

function useRoutineController() {
  const { showLoading, hideLoading } = useLoading();
  const setTaskSyncing = useTaskSync((state) => state.setTaskSyncing);
  const showToast = useToast((state) => state.showToast);
  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const nav = useNavigation<AppNavigationProp>();
  const queryClient = useQueryClient();
  const { coupleId, isConnected } = useCoupleSpace();
  const activeCoupleId = isConnected ? coupleId : null;
  const activeCoupleIdRef = useRef<string | null>(activeCoupleId);
  activeCoupleIdRef.current = activeCoupleId;

  const updateCachedCheckIn = useCallback(
    (
      targetUid: string | null,
      targetCoupleId: string | null,
      routineId: string,
      dateKey: string,
      completed: boolean,
      completedBy?: string[],
    ) => {
      const routinesKey = plannerRoutinesKey(targetUid, targetCoupleId);
      const currentRoutines =
        queryClient.getQueryData<PlannerRoutine[]>(routinesKey);
      if (currentRoutines) {
        queryClient.setQueryData<PlannerRoutine[]>(
          routinesKey,
          currentRoutines.map((routine) => {
            if (routine.id !== routineId) return routine;
            const nextDates = completed
              ? Array.from(new Set([...routine.completedDates, dateKey]))
              : routine.completedDates.filter((item) => item !== dateKey);
            return { ...routine, completedDates: nextDates };
          }),
        );
      }

      const monthKey = dateKey.slice(0, 7);
      const resolvedBy =
        completedBy ?? (completed && targetUid ? [targetUid] : []);
      const nextOcc: RoutineOccurrence = {
        dateKey,
        monthKey,
        completed,
        completedBy: resolvedBy,
        completedAt: completed ? Date.now() : null,
      };

      const singleKey = routineOccurrenceKey(
        targetUid,
        targetCoupleId,
        routineId,
        dateKey,
      );
      if (queryClient.getQueryData(singleKey) !== undefined) {
        queryClient.setQueryData<RoutineOccurrence | null>(singleKey, nextOcc);
      }

      const occKey = routineOccurrencesKey(
        targetUid,
        targetCoupleId,
        routineId,
        monthKey,
      );
      const currentOccurrences =
        queryClient.getQueryData<RoutineOccurrence[]>(occKey);
      if (currentOccurrences) {
        const exists = currentOccurrences.some(
          (occ) => occ.dateKey === dateKey,
        );
        const nextOccurrences = exists
          ? currentOccurrences.map((occ) =>
              occ.dateKey === dateKey
                ? {
                    ...occ,
                    completed,
                    completedBy: resolvedBy,
                    completedAt: completed ? (occ.completedAt ?? Date.now()) : null,
                  }
                : occ,
            )
          : [...currentOccurrences, nextOcc];
        queryClient.setQueryData<RoutineOccurrence[]>(occKey, nextOccurrences);
      }
    },
    [queryClient],
  );

  const isRoutineRemindersEnabled = () =>
    useAuthStore.getState().profile?.notifications.taskReminders ?? true;

  const createRoutineMutation = useMutation({
    mutationKey: ["createRoutine"],
    mutationFn: (body: CreateRoutineInput) =>
      createRoutine(body, activeCoupleIdRef.current),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      if (response.data) {
        void syncRoutineReminder(response.data, {
          enabled: isRoutineRemindersEnabled(),
          requestIfUndetermined: true,
        });
      }
      queryClient.invalidateQueries({
        queryKey: plannerRoutinesKey(uid, activeCoupleIdRef.current),
      });
      showToast("success", response.message);
      nav.goBack();
    },
    onError: (error) => showToast("failed", error.message),
  });

  const updateRoutineMutation = useMutation({
    mutationKey: ["updateRoutine"],
    mutationFn: (body: UpdateRoutineInput) => {
      const current = queryClient.getQueryData<PlannerRoutine[]>(
        plannerRoutinesKey(uid, activeCoupleIdRef.current),
      );
      const existing = current?.find((item) => item.id === body.id);
      return updateRoutine(
        {
          ...body,
          previousVisibility:
            body.previousVisibility ?? existing?.visibility ?? body.data.visibility,
        },
        activeCoupleIdRef.current,
      );
    },
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response, { id, data }) => {
      const current = queryClient.getQueryData<PlannerRoutine[]>(
        plannerRoutinesKey(uid, activeCoupleIdRef.current),
      );
      const existing = current?.find((item) => item.id === id);
      void syncRoutineReminder(
        {
          id,
          title: data.title.trim(),
          repeats: data.repeats,
          time: data.time,
          isPaused: existing?.isPaused ?? false,
        },
        {
          enabled: isRoutineRemindersEnabled(),
          requestIfUndetermined: true,
        },
      );
      queryClient.invalidateQueries({
        queryKey: plannerRoutinesKey(uid, activeCoupleIdRef.current),
      });
      showToast("success", response.message);
      nav.goBack();
    },
    onError: (error) => showToast("failed", error.message),
  });

  const checkInRoutineMutation = useMutation({
    mutationKey: ["checkInRoutine"],
    mutationFn: ({
      routineId,
      dateKey,
      completed,
      visibility,
      coupleId: targetCoupleId,
    }: CheckInMutationInput) =>
      checkInRoutine({ routineId, dateKey, completed, visibility }, targetCoupleId),
    onMutate: ({ routineId, dateKey }) => {
      setTaskSyncing(routineCheckInSyncKey(routineId, dateKey), true);
    },
    onSuccess: (
      response,
      { routineId, dateKey, completed, coupleId: targetCoupleId, immediate },
    ) => {
      const currentUid = useAuthStore.getState().user?.uid ?? null;
      const resolvedCompleted = response.data?.completed ?? completed;
      const resolvedBy = response.data?.completedBy;
      if (immediate || resolvedBy) {
        updateCachedCheckIn(
          currentUid,
          targetCoupleId,
          routineId,
          dateKey,
          resolvedCompleted,
          resolvedBy,
        );
      }
      queryClient.invalidateQueries({
        queryKey: routineOccurrencesKey(
          currentUid,
          targetCoupleId,
          routineId,
          dateKey.slice(0, 7),
        ),
      });
    },
    onError: (
      error,
      {
        routineId,
        dateKey,
        previousCompleted,
        coupleId: targetCoupleId,
        immediate,
      },
    ) => {
      if (!immediate) {
        const currentUid = useAuthStore.getState().user?.uid ?? null;
        updateCachedCheckIn(
          currentUid,
          targetCoupleId,
          routineId,
          dateKey,
          previousCompleted,
        );
      }
      showToast("failed", error.message);
    },
    onSettled: (_data, _error, { routineId, dateKey }) => {
      pendingCheckInStates.delete(`${routineId}:${dateKey}`);
      setTaskSyncing(routineCheckInSyncKey(routineId, dateKey), false);
    },
  });

  const pauseRoutineMutation = useMutation({
    mutationKey: ["setRoutinePaused"],
    mutationFn: (body: TogglePauseRoutineInput) => {
      const current = queryClient.getQueryData<PlannerRoutine[]>(
        plannerRoutinesKey(uid, activeCoupleIdRef.current),
      );
      const existing = current?.find((item) => item.id === body.id);
      return setRoutinePaused(
        { ...body, visibility: body.visibility ?? existing?.visibility },
        activeCoupleIdRef.current,
      );
    },
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response, { id, isPaused }) => {
      if (isPaused) {
        void cancelRoutineReminder(id);
      } else {
        const current = queryClient.getQueryData<PlannerRoutine[]>(
          plannerRoutinesKey(uid, activeCoupleIdRef.current),
        );
        const existing = current?.find((item) => item.id === id);
        if (existing) {
          void syncRoutineReminder(
            { ...existing, isPaused: false },
            { enabled: isRoutineRemindersEnabled() },
          );
        }
      }
      queryClient.invalidateQueries({
        queryKey: plannerRoutinesKey(uid, activeCoupleIdRef.current),
      });
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const deleteRoutineMutation = useMutation({
    mutationKey: ["deleteRoutine"],
    mutationFn: ({ id, visibility }: DeleteRoutineMutationInput) =>
      deleteRoutine(id, visibility, activeCoupleIdRef.current),
    onMutate: ({ id }) => {
      clearPendingCheckInsForRoutine(id);
      showLoading();
    },
    onSettled: hideLoading,
    onSuccess: (response, { id }) => {
      void cancelRoutineReminder(id);
      queryClient.invalidateQueries({
        queryKey: plannerRoutinesKey(uid, activeCoupleIdRef.current),
      });
      showToast("success", response.message);
      nav.navigate("MainApp", { screen: "Plans", params: { tab: "routines" } });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const mutateCheckIn = checkInRoutineMutation.mutate;
  const mutateCheckInAsync = checkInRoutineMutation.mutateAsync;

  const checkInRoutineAsync = useCallback(
    async ({
      routineId,
      dateKey,
      completed,
      visibility,
    }: CheckInRoutineInput) => {
      const syncKey = routineCheckInSyncKey(routineId, dateKey);
      if (useTaskSync.getState().syncingIds[syncKey]) return;

      const currentUid = useAuthStore.getState().user?.uid ?? null;
      const targetCoupleId = activeCoupleIdRef.current;
      const occId = `${routineId}:${dateKey}`;
      const currentRoutines = queryClient.getQueryData<PlannerRoutine[]>(
        plannerRoutinesKey(currentUid, targetCoupleId),
      );
      const currentRoutine = currentRoutines?.find((r) => r.id === routineId);
      const resolvedVisibility = visibility ?? currentRoutine?.visibility;
      const wasDone =
        currentRoutine?.completedDates.includes(dateKey) ?? !completed;

      const existingTimer = checkInTimers.get(occId);
      if (existingTimer) {
        clearTimeout(existingTimer);
        checkInTimers.delete(occId);
      }
      checkInBaselines.delete(occId);
      pendingCheckInStates.delete(occId);

      setTaskSyncing(syncKey, true);
      try {
        await mutateCheckInAsync({
          routineId,
          dateKey,
          completed,
          visibility: resolvedVisibility,
          previousCompleted: wasDone,
          coupleId: targetCoupleId,
          immediate: true,
        });
        return true;
      } catch {
        // Error toast already handled by checkInRoutineMutation.onError.
        return false;
      }
    },
    [mutateCheckInAsync, queryClient, setTaskSyncing],
  );

  const checkInRoutineService = useCallback(
    ({
      routineId,
      dateKey,
      completed,
      visibility,
      immediate = false,
    }: CheckInRoutineInput) => {
      const syncKey = routineCheckInSyncKey(routineId, dateKey);
      if (useTaskSync.getState().syncingIds[syncKey]) return;

      const currentUid = useAuthStore.getState().user?.uid ?? null;
      const targetCoupleId = activeCoupleIdRef.current;
      const occId = `${routineId}:${dateKey}`;
      const currentRoutines = queryClient.getQueryData<PlannerRoutine[]>(
        plannerRoutinesKey(currentUid, targetCoupleId),
      );
      const currentRoutine = currentRoutines?.find((r) => r.id === routineId);
      const resolvedVisibility = visibility ?? currentRoutine?.visibility;
      const wasDone =
        currentRoutine?.completedDates.includes(dateKey) ?? !completed;

      if (immediate) {
        const existingTimer = checkInTimers.get(occId);
        if (existingTimer) {
          clearTimeout(existingTimer);
          checkInTimers.delete(occId);
        }
        checkInBaselines.delete(occId);
        pendingCheckInStates.delete(occId);

        // Mark syncing synchronously so the button shows a loading state on the very next frame.
        setTaskSyncing(syncKey, true);
        mutateCheckIn({
          routineId,
          dateKey,
          completed,
          visibility: resolvedVisibility,
          previousCompleted: wasDone,
          coupleId: targetCoupleId,
          immediate: true,
        });
        return;
      }

      if (!checkInBaselines.has(occId)) {
        checkInBaselines.set(occId, wasDone);
      }

      const existingTimer = checkInTimers.get(occId);
      if (existingTimer) {
        clearTimeout(existingTimer);
        checkInTimers.delete(occId);
      }

      startTransition(() => {
        updateCachedCheckIn(
          currentUid,
          targetCoupleId,
          routineId,
          dateKey,
          completed,
        );
      });

      const baseline = checkInBaselines.get(occId)!;
      if (completed === baseline) {
        checkInBaselines.delete(occId);
        pendingCheckInStates.delete(occId);
        return;
      }

      pendingCheckInStates.set(occId, completed);

      const timer = setTimeout(() => {
        checkInTimers.delete(occId);
        const savedBaseline = checkInBaselines.get(occId) ?? !completed;
        checkInBaselines.delete(occId);
        mutateCheckIn({
          routineId,
          dateKey,
          completed,
          visibility: resolvedVisibility,
          previousCompleted: savedBaseline,
          coupleId: targetCoupleId,
        });
      }, CHECK_IN_DEBOUNCE_MS);

      checkInTimers.set(occId, timer);
    },
    [mutateCheckIn, queryClient, setTaskSyncing, updateCachedCheckIn],
  );

  const deleteRoutineService = useCallback(
    (id: string) => {
      const current = queryClient.getQueryData<PlannerRoutine[]>(
        plannerRoutinesKey(uid, activeCoupleIdRef.current),
      );
      const existing = current?.find((routine) => routine.id === id);
      deleteRoutineMutation.mutate({
        id,
        visibility: existing?.visibility ?? "Personal",
      });
    },
    [deleteRoutineMutation, queryClient, uid],
  );

  return {
    createRoutineService: (body: CreateRoutineInput) =>
      createRoutineMutation.mutate(body),
    updateRoutineService: (body: UpdateRoutineInput) =>
      updateRoutineMutation.mutate(body),
    checkInRoutineService,
    checkInRoutineAsync,
    isCheckingIn: checkInRoutineMutation.isPending,
    pauseRoutineService: (body: TogglePauseRoutineInput) =>
      pauseRoutineMutation.mutate(body),
    deleteRoutineService,
  };
}

export default useRoutineController;
