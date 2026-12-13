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
  CreateTaskInput,
  PlannerTask,
  toDateKey,
  ToggleTaskInput,
  UpdateTaskInput,
} from "@src/interfaces/plannerInterface";
import {
  createTask,
  deleteTask,
  getTasks,
  subscribeTasks,
  toggleTaskComplete,
  updateTask,
} from "@src/services/plannerService";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useTaskSync, useToast } from "@src/stores/pageStore";
import { AppNavigationProp } from "@src/utils/navigation";
import {
  cancelTaskReminder,
  syncAllTaskReminders,
  syncTaskReminder,
} from "@src/utils/notificationHelper";

const TOGGLE_DEBOUNCE_MS = 500;
const plannerTasksKey = (uid: string | null) => ["plannerTasks", uid] as const;

// Per-task debounce state shared across Plans tabs and PlanDetail to prevent rapid-tap spam writes.
const toggleTimers = new Map<string, ReturnType<typeof setTimeout>>();
const toggleBaselines = new Map<string, boolean>();
const pendingToggleStates = new Map<string, boolean>();

const clearAllPendingToggles = () => {
  toggleTimers.forEach((timer) => clearTimeout(timer));
  toggleTimers.clear();
  toggleBaselines.clear();
  pendingToggleStates.clear();
  useTaskSync.getState().clearTaskSyncing();
};

export function usePlannerTasks(options?: { live?: boolean }) {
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

  const query = useQuery<PlannerTask[]>({
    queryKey: plannerTasksKey(uid),
    queryFn: getTasks,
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
      clearAllPendingToggles();
      return;
    }
    if (!isLive) return;

    const unsubscribe = subscribeTasks(
      uid,
      (tasks, fromCache) => {
        if (liveErrorRef.current && fromCache) return;
        liveErrorRef.current = false;
        setLiveError(false);
        const merged =
          pendingToggleStates.size === 0
            ? tasks
            : tasks.map((task) => {
                const pending = pendingToggleStates.get(task.id);
                return pending === undefined
                  ? task
                  : { ...task, isCompleted: pending };
              });
        queryClient.setQueryData(plannerTasksKey(uid), merged);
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
    void syncAllTaskReminders(query.data, taskRemindersEnabled);
  }, [isLive, query.data, taskRemindersEnabled, uid]);

  return {
    tasks: query.data ?? [],
    isLoading: query.isLoading && !liveError,
    isRefetching: query.isRefetching,
    isError: query.isError || liveError,
    refetch: retry,
  };
}

type ToggleMutationInput = ToggleTaskInput & {
  previousCompleted: boolean;
};

function usePlannerController() {
  const { showLoading, hideLoading } = useLoading();
  const setTaskSyncing = useTaskSync((state) => state.setTaskSyncing);
  const showToast = useToast((state) => state.showToast);
  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const nav = useNavigation<AppNavigationProp>();
  const queryClient = useQueryClient();

  const isTaskRemindersEnabled = () =>
    useAuthStore.getState().profile?.notifications.taskReminders ?? true;

  const createTaskMutation = useMutation({
    mutationKey: ["createTask"],
    mutationFn: (body: CreateTaskInput) => createTask(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      if (response.data) {
        void syncTaskReminder(response.data, {
          enabled: isTaskRemindersEnabled(),
          requestIfUndetermined: true,
        });
      }
      queryClient.invalidateQueries({ queryKey: plannerTasksKey(uid) });
      showToast("success", response.message);
      nav.goBack();
    },
    onError: (error) => showToast("failed", error.message),
  });

  const updateTaskMutation = useMutation({
    mutationKey: ["updateTask"],
    mutationFn: (body: UpdateTaskInput) => updateTask(body),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response, { id, data }) => {
      const current = queryClient.getQueryData<PlannerTask[]>(
        plannerTasksKey(uid),
      );
      const existing = current?.find((item) => item.id === id);
      void syncTaskReminder(
        {
          id,
          title: data.title.trim(),
          dateKey: toDateKey(data.date),
          time: data.time,
          reminder: data.reminder,
          notes: data.notes.trim(),
          isCompleted: existing?.isCompleted ?? false,
        },
        {
          enabled: isTaskRemindersEnabled(),
          requestIfUndetermined: true,
        },
      );
      queryClient.invalidateQueries({ queryKey: plannerTasksKey(uid) });
      showToast("success", response.message);
      nav.goBack();
    },
    onError: (error) => showToast("failed", error.message),
  });

  const toggleTaskMutation = useMutation({
    mutationKey: ["toggleTaskComplete"],
    mutationFn: ({ id, isCompleted }: ToggleMutationInput) =>
      toggleTaskComplete({ id, isCompleted }),
    onMutate: ({ id }) => {
      setTaskSyncing(id, true);
    },
    onSuccess: (_response, { id, isCompleted }) => {
      if (isCompleted) {
        void cancelTaskReminder(id);
        return;
      }
      const currentUid = useAuthStore.getState().user?.uid ?? null;
      const current = queryClient.getQueryData<PlannerTask[]>(
        plannerTasksKey(currentUid),
      );
      const task = current?.find((item) => item.id === id);
      if (task) {
        void syncTaskReminder(
          { ...task, isCompleted: false },
          { enabled: isTaskRemindersEnabled() },
        );
      }
    },
    onError: (error, { id, previousCompleted }) => {
      const key = plannerTasksKey(uid);
      const current = queryClient.getQueryData<PlannerTask[]>(key);
      if (current) {
        queryClient.setQueryData<PlannerTask[]>(
          key,
          current.map((task) =>
            task.id === id ? { ...task, isCompleted: previousCompleted } : task,
          ),
        );
      }
      showToast("failed", error.message);
    },
    onSettled: (_data, _error, { id }) => {
      pendingToggleStates.delete(id);
      setTaskSyncing(id, false);
    },
  });

  const deleteTaskMutation = useMutation({
    mutationKey: ["deleteTask"],
    mutationFn: (id: string) => deleteTask(id),
    onMutate: (id) => {
      const pendingTimer = toggleTimers.get(id);
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        toggleTimers.delete(id);
      }
      toggleBaselines.delete(id);
      pendingToggleStates.delete(id);
      showLoading();
    },
    onSettled: hideLoading,
    onSuccess: (response, id) => {
      void cancelTaskReminder(id);
      queryClient.invalidateQueries({ queryKey: plannerTasksKey(uid) });
      showToast("success", response.message);
      nav.navigate("MainApp", { screen: "Plans" });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const mutateToggleTask = toggleTaskMutation.mutate;

  const toggleTaskService = useCallback(
    ({ id, isCompleted }: ToggleTaskInput) => {
      if (useTaskSync.getState().syncingIds[id]) return;

      const currentUid = useAuthStore.getState().user?.uid ?? null;
      const key = plannerTasksKey(currentUid);
      const current = queryClient.getQueryData<PlannerTask[]>(key);
      const existingTask = current?.find((task) => task.id === id);

      if (!toggleBaselines.has(id)) {
        toggleBaselines.set(id, existingTask?.isCompleted ?? !isCompleted);
      }

      const existingTimer = toggleTimers.get(id);
      if (existingTimer) {
        clearTimeout(existingTimer);
        toggleTimers.delete(id);
      }

      if (current) {
        startTransition(() => {
          queryClient.setQueryData<PlannerTask[]>(
            key,
            current.map((task) =>
              task.id === id
                ? {
                    ...task,
                    isCompleted,
                    completedAt: isCompleted ? Date.now() : null,
                  }
                : task,
            ),
          );
        });
      }

      const baseline = toggleBaselines.get(id)!;
      if (isCompleted === baseline) {
        toggleBaselines.delete(id);
        pendingToggleStates.delete(id);
        return;
      }

      pendingToggleStates.set(id, isCompleted);

      const timer = setTimeout(() => {
        toggleTimers.delete(id);
        const savedBaseline = toggleBaselines.get(id) ?? !isCompleted;
        toggleBaselines.delete(id);
        mutateToggleTask({
          id,
          isCompleted,
          previousCompleted: savedBaseline,
        });
      }, TOGGLE_DEBOUNCE_MS);

      toggleTimers.set(id, timer);
    },
    [mutateToggleTask, queryClient],
  );

  return {
    createTaskService: (body: CreateTaskInput) =>
      createTaskMutation.mutate(body),
    updateTaskService: (body: UpdateTaskInput) =>
      updateTaskMutation.mutate(body),
    toggleTaskService,
    deleteTaskService: (id: string) => deleteTaskMutation.mutate(id),
  };
}

export default usePlannerController;
