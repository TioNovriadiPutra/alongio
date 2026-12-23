import { useEffect, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CoupleInvite,
  CoupleSpace,
  getFirstName,
  getPartnerMember,
} from "@src/interfaces/coupleInterface";
import {
  acceptCoupleInvite,
  cancelCoupleInvite,
  CoupleLookupError,
  disconnectCoupleSpace,
  fetchCoupleInvite,
  fetchCoupleSpace,
  getOrCreateCoupleInvite,
  lookupCoupleInvite,
  subscribeCoupleInvite,
  subscribeCoupleSpace,
  syncAcceptedCoupleInvite,
  syncDisconnectedCouple,
} from "@src/services/coupleService";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useToast } from "@src/stores/pageStore";
import { AppNavigationProp } from "@src/utils/navigation";

const coupleSpaceKey = (coupleId: string | null) =>
  ["coupleSpace", coupleId] as const;
const coupleInviteKey = (code: string | null) =>
  ["coupleInvite", code] as const;

export function useCoupleSpace(options?: { live?: boolean }) {
  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const coupleId = useAuthStore((state) => state.profile?.coupleId ?? null);

  const queryClient = useQueryClient();
  const isLive = Boolean(options?.live);
  const syncedDisconnectRef = useRef<string | null>(null);

  const query = useQuery<CoupleSpace | null>({
    queryKey: coupleSpaceKey(coupleId),
    queryFn: () => (coupleId ? fetchCoupleSpace(coupleId) : Promise.resolve(null)),
    enabled: Boolean(coupleId),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!isLive || !coupleId) return;

    return subscribeCoupleSpace(coupleId, (nextCouple) => {
      queryClient.setQueryData(coupleSpaceKey(coupleId), nextCouple);

      if (
        nextCouple?.status === "disconnected" &&
        syncedDisconnectRef.current !== coupleId
      ) {
        syncedDisconnectRef.current = coupleId;
        if (uid) {
          queryClient.removeQueries({
            queryKey: ["plannerTasks", uid, coupleId],
          });
          queryClient.removeQueries({
            queryKey: ["plannerRoutines", uid, coupleId],
          });
          queryClient.removeQueries({
            queryKey: ["routineOccurrences", uid, coupleId],
          });
          queryClient.removeQueries({
            queryKey: ["routineOccurrence", uid, coupleId],
          });
          queryClient.removeQueries({
            queryKey: ["diaryEntries", uid, coupleId],
          });
        }
        void syncDisconnectedCouple().catch(() => null);
      }
    });
  }, [coupleId, isLive, queryClient, uid]);

  const couple = query.data ?? null;
  const isConnected = Boolean(coupleId) && couple?.status !== "disconnected";
  const partner = getPartnerMember(couple, uid);
  const partnerFirstName = getFirstName(partner?.name, "Partner");

  return {
    couple,
    coupleId,
    partner,
    partnerFirstName,
    isConnected,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

export function useActiveCoupleInvite(options?: {
  live?: boolean;
  onAccepted?: (coupleId: string) => void;
}) {
  const activeInviteCode = useAuthStore(
    (state) => state.profile?.activeInviteCode ?? null,
  );
  const coupleId = useAuthStore((state) => state.profile?.coupleId ?? null);

  const queryClient = useQueryClient();
  const isLive = Boolean(options?.live);
  const onAcceptedRef = useRef(options?.onAccepted);
  onAcceptedRef.current = options?.onAccepted;
  const syncedAcceptRef = useRef<string | null>(null);

  const query = useQuery<CoupleInvite | null>({
    queryKey: coupleInviteKey(activeInviteCode),
    queryFn: () =>
      activeInviteCode
        ? fetchCoupleInvite(activeInviteCode)
        : Promise.resolve(null),
    enabled: Boolean(activeInviteCode) && !coupleId,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (!isLive || !activeInviteCode || coupleId) return;

    return subscribeCoupleInvite(activeInviteCode, (nextInvite) => {
      queryClient.setQueryData(coupleInviteKey(activeInviteCode), nextInvite);

      if (
        nextInvite?.status === "accepted" &&
        nextInvite.coupleId &&
        syncedAcceptRef.current !== nextInvite.coupleId
      ) {
        syncedAcceptRef.current = nextInvite.coupleId;
        void syncAcceptedCoupleInvite(nextInvite.coupleId)
          .then(() => {
            onAcceptedRef.current?.(nextInvite.coupleId!);
          })
          .catch(() => null);
      }
    });
  }, [activeInviteCode, coupleId, isLive, queryClient]);

  return {
    activeInviteCode,
    invite: query.data ?? null,
    isLoading: query.isLoading,
    isRefetching: query.isRefetching,
    refetch: query.refetch,
  };
}

function useCoupleController() {
  const { showLoading, hideLoading } = useLoading();
  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const queryClient = useQueryClient();

  const ensureInviteMutation = useMutation({
    mutationKey: ["getOrCreateCoupleInvite"],
    mutationFn: () => getOrCreateCoupleInvite(),
    onSuccess: (response) => {
      if (response.data) {
        queryClient.setQueryData(
          coupleInviteKey(response.data.code),
          response.data,
        );
      }
    },
    onError: (error) => showToast("failed", error.message),
  });

  const cancelInviteMutation = useMutation({
    mutationKey: ["cancelCoupleInvite"],
    mutationFn: (code: string) => cancelCoupleInvite(code),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (_response, code) => {
      queryClient.setQueryData(coupleInviteKey(code), null);
      showToast("info", "Invitation canceled");
    },
    onError: (error) => showToast("failed", error.message),
  });

  const lookupInviteMutation = useMutation({
    mutationKey: ["lookupCoupleInvite"],
    mutationFn: (code: string) => lookupCoupleInvite(code),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      if (!response.data) return;
      nav.navigate("ConfirmPartner", {
        code: response.data.code,
        partnerName: response.data.inviterName,
      });
    },
    onError: (error) => {
      if (!(error instanceof CoupleLookupError)) {
        showToast("failed", error.message);
      }
    },
  });

  const acceptInviteMutation = useMutation({
    mutationKey: ["acceptCoupleInvite"],
    mutationFn: (code: string) => acceptCoupleInvite(code),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (response) => {
      if (!response.data) return;
      void queryClient.invalidateQueries({
        queryKey: coupleSpaceKey(response.data.coupleId),
      });
      showToast("success", "You’re connected!");
      nav.replace("PartnerConnected", {
        partnerName: response.data.partnerName,
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const disconnectCoupleMutation = useMutation({
    mutationKey: ["disconnectCoupleSpace"],
    mutationFn: (coupleId: string) => disconnectCoupleSpace(coupleId),
    onMutate: showLoading,
    onSettled: hideLoading,
    onSuccess: (_response, coupleId) => {
      const uid = useAuthStore.getState().user?.uid ?? null;
      queryClient.removeQueries({ queryKey: coupleSpaceKey(coupleId) });
      if (uid) {
        queryClient.removeQueries({
          queryKey: ["plannerTasks", uid, coupleId],
        });
        queryClient.removeQueries({
          queryKey: ["plannerRoutines", uid, coupleId],
        });
        queryClient.removeQueries({
          queryKey: ["routineOccurrences", uid, coupleId],
        });
        queryClient.removeQueries({
          queryKey: ["routineOccurrence", uid, coupleId],
        });
        queryClient.removeQueries({
          queryKey: ["diaryEntries", uid, coupleId],
        });
      }
      nav.navigate("MainApp", {
        screen: "Us",
        params: { disconnected: true },
      });
    },
    onError: (error) => showToast("failed", error.message),
  });

  const lookupError =
    lookupInviteMutation.error instanceof CoupleLookupError
      ? lookupInviteMutation.error
      : null;

  return {
    ensureInviteService: () => ensureInviteMutation.mutate(),
    ensuredInvite: ensureInviteMutation.data?.data ?? null,
    isEnsuringInvite: ensureInviteMutation.isPending,
    cancelInviteService: (code: string, onSuccess?: () => void) =>
      cancelInviteMutation.mutate(code, { onSuccess }),
    lookupInviteService: (code: string) => lookupInviteMutation.mutate(code),
    lookupError,
    clearLookupError: lookupInviteMutation.reset,
    acceptInviteService: (code: string) => acceptInviteMutation.mutate(code),
    disconnectCoupleService: (coupleId: string) =>
      disconnectCoupleMutation.mutate(coupleId),
  };
}

export default useCoupleController;
