import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigation } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckInRoutineInput,
  CreateRoutineInput,
  PlannerRoutine,
  RoutineOccurrence,
  TogglePauseRoutineInput,
  UpdateRoutineInput,
} from "@src/interfaces/routineInterface";
import {
  checkInRoutine,
  createRoutine,
  deleteRoutine,
  getRoutineOccurrences,
  getRoutines,
  setRoutinePaused,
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

const plannerRoutinesKey = (uid: string | null) =>
  ["plannerRoutines", uid] as const;

const routineOccurrencesKey = (
  uid: string | null,
  routineId: string,
  monthKey: string,
) => ["routineOccurrences", uid, routineId, monthKey] as const;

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

export function useRoutineOccurrences(routineId: string, monthKey: string) {
  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const query = useQuery<RoutineOccurrence[]>({
    queryKey: routineOccurrencesKey(uid, routineId, monthKey),
    queryFn: () => getRoutineOccurrences(routineId, monthKey),
    enabled: Boolean(uid && routineId && monthKey),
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
  const isLive = Boolean(options?.live);
  const lastBulkSyncKeyRef = useRef<string | null>(null);
  const liveErrorRef = useRef(false);

  const query = useQuery<PlannerRoutine[]>({
    queryKey: plannerRoutinesKey(uid),
    queryFn: getRoutines,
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

    const unsubscribe = subscribeRoutines(
      uid,
      (routines, fromCache) => {
        if (liveErrorRef.current && fromCache) return;
        liveErrorRef.current = false;
        setLiveError(false);
        const merged =
          pendingCheckInStates.size === 0
            ? routines
            : routines.map(applyCompletedDatesOverlay);
        queryClient.setQueryData(plannerRoutinesKey(uid), merged);
      },
      () => {
        liveErrorRef.current = true;
        setLiveError(true);
      },
    );

    return unsubscribe;
  }, [isLive, queryClient, subEpoch, uid]);

  useEffect(() => {
    if (!isLive || !uid || !query.data) return;
    const syncKey = `${uid}:${taskRemindersEnabled}`;
    // Only bulk-resync on initial load or preference flip; individual mutations sync their own reminder.
    if (lastBulkSyncKeyRef.current === syncKey) return;
    lastBulkSyncKeyRef.current = syncKey;
    void syncAllRoutineReminders(query.data, taskRemindersEnabled);
  }, [isLive, query.data, taskRemindersEnabled, uid]);

  return {
    routines: query.data ?? [],
    isLoading: query.isLoading && !liveError,
    isRefetching: query.isRefetching,
    isError: query.isError || liveError,
    refetch: retry,
  };
}

type CheckInMutationInput = CheckInRoutineInput & {
  previousCompleted: boolean;
};

function useRoutineController() {
  const { showLoading, hideLoading } = useLoading();
  const setTaskSyncing = useTaskSync((state) => state.setTaskSyncing);
  const showToast = useToast((state) => state.showToast);
  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const nav = useNavigation<AppNavigationProp>();
  const queryClient = useQueryClient();

  const updateCachedCheckIn = useCallback(
    (
      targetUid: string | null,
      routineId: string,
      dateKey: string,
      completed: boolean,
    ) => {
      const routinesKey = plannerRoutinesKey(targetUid);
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
      const occKey = routineOccurrencesKey(targetUid, routineId, monthKey);
      const currentOccurrences =
        queryClient.getQueryData<RoutineOccurrence[]>(occKey);
      if (currentOccurrences) {
        const exists = currentOccurrences.some(
          (occ) => occ.dateKey === dateKey,
        );
        const nextOccurrences = exists
          ? currentOccurrences.map((occ) =>
              occ.dateKey === dateKey ? { ...occ, completed } : occ,
            )
          : [
              ...currentOccurrences,
              {
                dateKey,
                monthKey,
                completed,
                completedBy: completed && targetUid ? [targetUid] : [],
                completedAt: completed ? Date.now() : null,
              },
            ];
        queryClient.setQueryData<RoutineOccurrence[]>(occKey, nextOccurrences);
      }
    },
    [queryClient],
  );

  const isRoutineRemindersEnabled = () =>
    useAuthStore.getState().profile?.notifications.taskReminders ?? true;

  const createRoutineMutation = useMutation({
    mutationKey: ["createRoutine"],
    mutationFn: (body: CreateRoutineInput) => createRoutine(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      if (response.data) {
        void syncRoutineReminder(response.data, {
          enabled: isRoutineRemindersEnabled(),
          requestIfUndetermined: true,
        });
      }
      queryClient.invalidateQueries({ queryKey: plannerRoutinesKey(uid) });
      showToast("success", response.message);
      nav.goBack();
    },
    onError: (error) => showToast("failed", error.message),
  });

  const updateRoutineMutation = useMutation({
    mutationKey: ["updateRoutine"],
    mutationFn: (body: UpdateRoutineInput) => updateRoutine(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response, { id, data }) => {
      const current = queryClient.getQueryData<PlannerRoutine[]>(
        plannerRoutinesKey(uid),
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
      queryClient.invalidateQueries({ queryKey: plannerRoutinesKey(uid) });
      showToast("success", response.message);
      nav.goBack();
    },
    onError: (error) => showToast("failed", error.message),
  });

  const checkInRoutineMutation = useMutation({
    mutationKey: ["checkInRoutine"],
    mutationFn: ({ routineId, dateKey, completed }: CheckInMutationInput) =>
      checkInRoutine({ routineId, dateKey, completed }),
    onMutate: ({ routineId, dateKey }) => {
      setTaskSyncing(routineCheckInSyncKey(routineId, dateKey), true);
    },
    onSuccess: (_data, { routineId, dateKey }) => {
      const currentUid = useAuthStore.getState().user?.uid ?? null;
      queryClient.invalidateQueries({
        queryKey: routineOccurrencesKey(
          currentUid,
          routineId,
          dateKey.slice(0, 7),
        ),
      });
    },
    onError: (error, { routineId, dateKey, previousCompleted }) => {
      const currentUid = useAuthStore.getState().user?.uid ?? null;
      updateCachedCheckIn(currentUid, routineId, dateKey, previousCompleted);
      showToast("failed", error.message);
    },
    onSettled: (_data, _error, { routineId, dateKey }) => {
      pendingCheckInStates.delete(`${routineId}:${dateKey}`);
      setTaskSyncing(routineCheckInSyncKey(routineId, dateKey), false);
    },
  });

  const pauseRoutineMutation = useMutation({
    mutationKey: ["setRoutinePaused"],
    mutationFn: (body: TogglePauseRoutineInput) => setRoutinePaused(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response, { id, isPaused }) => {
      if (isPaused) {
        void cancelRoutineReminder(id);
      } else {
        const current = queryClient.getQueryData<PlannerRoutine[]>(
          plannerRoutinesKey(uid),
        );
        const existing = current?.find((item) => item.id === id);
        if (existing) {
          void syncRoutineReminder(
            { ...existing, isPaused: false },
            { enabled: isRoutineRemindersEnabled() },
          );
        }
      }
      queryClient.invalidateQueries({ queryKey: plannerRoutinesKey(uid) });
      showToast("success", response.message);
    },
    onError: (error) => showToast("failed", error.message),
  });

  const deleteRoutineMutation = useMutation({
    mutationKey: ["deleteRoutine"],
    mutationFn: (id: string) => deleteRoutine(id),
    onMutate: (id) => {
      clearPendingCheckInsForRoutine(id);
      showLoading();
    },
    onSettled: hideLoading,
    onSuccess: (response, id) => {
      void cancelRoutineReminder(id);
      queryClient.invalidateQueries({ queryKey: plannerRoutinesKey(uid) });
      showToast("success", response.message);
      nav.navigate("MainApp", { screen: "Plans", params: { tab: "routines" } });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const mutateCheckIn = checkInRoutineMutation.mutate;

  const checkInRoutineService = useCallback(
    ({ routineId, dateKey, completed }: CheckInRoutineInput) => {
      const syncKey = routineCheckInSyncKey(routineId, dateKey);
      if (useTaskSync.getState().syncingIds[syncKey]) return;

      const currentUid = useAuthStore.getState().user?.uid ?? null;
      const occId = `${routineId}:${dateKey}`;
      const currentRoutines = queryClient.getQueryData<PlannerRoutine[]>(
        plannerRoutinesKey(currentUid),
      );
      const currentRoutine = currentRoutines?.find((r) => r.id === routineId);

      if (!checkInBaselines.has(occId)) {
        const wasDone =
          currentRoutine?.completedDates.includes(dateKey) ?? !completed;
        checkInBaselines.set(occId, wasDone);
      }

      const existingTimer = checkInTimers.get(occId);
      if (existingTimer) {
        clearTimeout(existingTimer);
        checkInTimers.delete(occId);
      }

      startTransition(() => {
        updateCachedCheckIn(currentUid, routineId, dateKey, completed);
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
          previousCompleted: savedBaseline,
        });
      }, CHECK_IN_DEBOUNCE_MS);

      checkInTimers.set(occId, timer);
    },
    [mutateCheckIn, queryClient, updateCachedCheckIn],
  );

  return {
    createRoutineService: (body: CreateRoutineInput) =>
      createRoutineMutation.mutate(body),
    updateRoutineService: (body: UpdateRoutineInput) =>
      updateRoutineMutation.mutate(body),
    checkInRoutineService,
    pauseRoutineService: (body: TogglePauseRoutineInput) =>
      pauseRoutineMutation.mutate(body),
    deleteRoutineService: (id: string) => deleteRoutineMutation.mutate(id),
  };
}

export default useRoutineController;
