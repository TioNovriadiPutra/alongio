import { useCallback, useMemo, useState } from "react";
import { Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { ScreenHeader } from "@src/components/shared";
import {
  DailySparkComposer,
  DailySparkReveal,
  DailySparkSealedInvite,
  DailySparkWaiting,
} from "@src/components/custom";
import {
  useActiveCoupleInvite,
  useCoupleSpace,
} from "@src/controllers/coupleController";
import useSparkController, {
  usePendingCoupleSpark,
  useTodayDailySpark,
} from "@src/controllers/sparkController";
import { getFirstName } from "@src/interfaces/coupleInterface";
import { SparkReactionValue } from "@src/interfaces/sparkInterface";
import { getOrCreateCoupleInvite } from "@src/services/coupleService";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading, useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  DailySparkRouteProp,
} from "@src/utils/navigation";
import {
  findSparkPromptById,
  pickDailySparkPrompt,
} from "@src/utils/sparkPrompts";
import { dateFormatter } from "@src/utils/uiHelper";

const DECK_PILL_LABELS: Record<string, string> = {
  "everyday-warmth": "Warmth",
  "little-joys": "Joys",
  "night-call": "Night Call",
  "pillow-talk": "Pillow Talk",
  "deep-talk": "Deep",
  "future-dreams": "Future",
};

const DailySpark = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [isInviteBusy, setIsInviteBusy] = useState(false);

  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const profile = useAuthStore((state) => state.profile);
  const isLoading = useLoading((state) => state.show);
  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<DailySparkRouteProp>();
  const insets = useSafeAreaInsets();

  const mode = route.params?.mode ?? "personal";
  const isShared = mode === "shared";

  const { isConnected, partnerFirstName } = useCoupleSpace();
  const { activeInviteCode, invite } = useActiveCoupleInvite();
  const {
    todayKey,
    dailySpark,
    personalizeSparks,
    moodTag,
    loadTag,
  } = useTodayDailySpark(mode, { live: true });
  const { pendingSpark } = usePendingCoupleSpark({
    live: isShared && !isConnected,
  });
  const {
    submitDailySparkService,
    savePendingCoupleSparkService,
    reactToDailySparkService,
  } = useSparkController();

  const isPreConnection = isShared && !isConnected;
  const myName = getFirstName(profile?.username, "You");
  const partnerName = partnerFirstName;
  const liveInviteCode =
    invite?.status === "pending"
      ? invite.code
      : activeInviteCode ?? null;

  const resolvedPrompt = useMemo(() => {
    const requestedId =
      dailySpark?.promptId ||
      (isPreConnection ? pendingSpark?.promptId : undefined) ||
      route.params?.promptId;

    if (requestedId) {
      const found = findSparkPromptById(requestedId);
      if (found) return found;
    }

    return pickDailySparkPrompt({
      mode,
      vibe: route.params?.vibe ?? "Cozy",
      dateKey: todayKey,
      moodTag,
      loadTag,
      personalize: personalizeSparks,
    });
  }, [
    dailySpark?.promptId,
    isPreConnection,
    loadTag,
    mode,
    moodTag,
    pendingSpark?.promptId,
    personalizeSparks,
    route.params?.promptId,
    route.params?.vibe,
    todayKey,
  ]);

  const question =
    dailySpark?.question ||
    (isPreConnection ? pendingSpark?.question : undefined) ||
    route.params?.question ||
    resolvedPrompt.question;

  const deckLabel =
    DECK_PILL_LABELS[dailySpark?.deckId ?? resolvedPrompt.deckId] ?? "Warmth";

  const myAnswerEntry = useMemo(() => {
    if (!isShared) {
      return dailySpark?.answerText?.trim()
        ? { text: dailySpark.answerText.trim(), reaction: null }
        : null;
    }
    if (isPreConnection) {
      return pendingSpark?.answerText?.trim()
        ? { text: pendingSpark.answerText.trim(), reaction: null }
        : null;
    }
    if (!uid) return null;
    const entry = dailySpark?.answers[uid];
    return entry?.text?.trim()
      ? { text: entry.text.trim(), reaction: entry.reaction ?? null }
      : null;
  }, [dailySpark, isPreConnection, isShared, pendingSpark, uid]);

  const partnerAnswerEntry = useMemo(() => {
    if (!isShared || isPreConnection || !dailySpark) return null;
    const match = Object.entries(dailySpark.answers).find(
      ([answerUid, entry]) => answerUid !== uid && Boolean(entry.text?.trim()),
    );
    if (!match) return null;
    return {
      uid: match[0],
      text: match[1].text.trim(),
      reaction: match[1].reaction ?? null,
    };
  }, [dailySpark, isPreConnection, isShared, uid]);

  const isCoupleUnlocked =
    isShared &&
    !isPreConnection &&
    Boolean(myAnswerEntry) &&
    Boolean(partnerAnswerEntry);

  const viewState = useMemo<
    "composer" | "sealedInvite" | "waiting" | "reveal"
  >(() => {
    if (isEditing) return "composer";
    if (isPreConnection) {
      return myAnswerEntry ? "sealedInvite" : "composer";
    }
    if (!isShared) {
      return myAnswerEntry ? "reveal" : "composer";
    }
    if (isCoupleUnlocked) return "reveal";
    if (myAnswerEntry) return "waiting";
    return "composer";
  }, [isCoupleUnlocked, isEditing, isPreConnection, isShared, myAnswerEntry]);

  const ensureInviteCode = useCallback(async (): Promise<string | null> => {
    if (liveInviteCode) return liveInviteCode;
    setIsInviteBusy(true);
    try {
      const response = await getOrCreateCoupleInvite();
      return response.data?.code ?? null;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn't create invite code.";
      showToast("failed", message);
      return null;
    } finally {
      setIsInviteBusy(false);
    }
  }, [liveInviteCode, showToast]);

  const buildInviteShareText = useCallback((code: string | null) => {
    const base =
      "I just answered a secret question about us on Alongio — answer yours to unlock mine!";
    return code ? `${base}\n\nPartner code: ${code}` : base;
  }, []);

  const handleSubmitAnswer = useCallback(
    (answerText: string) => {
      if (isPreConnection) {
        savePendingCoupleSparkService(
          {
            promptId: resolvedPrompt.id,
            deckId: resolvedPrompt.deckId,
            question,
            answerText,
          },
          () => setIsEditing(false),
        );
        return;
      }

      submitDailySparkService(
        {
          dateKey: todayKey,
          mode,
          promptId: resolvedPrompt.id,
          deckId: resolvedPrompt.deckId,
          question,
          answerText,
        },
        ({ isRevealed }) => {
          setIsEditing(false);
          if (isShared && isRevealed) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setJustUnlocked(true);
          }
        },
      );
    },
    [
      isPreConnection,
      isShared,
      mode,
      question,
      resolvedPrompt.deckId,
      resolvedPrompt.id,
      savePendingCoupleSparkService,
      submitDailySparkService,
      todayKey,
    ],
  );

  const handleShareInvite = useCallback(async () => {
    const code = await ensureInviteCode();
    try {
      await Share.share({ message: buildInviteShareText(code) });
    } catch {
      showToast("failed", "Couldn't open share sheet right now.");
    }
  }, [buildInviteShareText, ensureInviteCode, showToast]);

  const handleCopyInvite = useCallback(async () => {
    const code = await ensureInviteCode();
    await Clipboard.setStringAsync(buildInviteShareText(code));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast("success", code ? `Invite copied (${code})` : "Invite copied!");
  }, [buildInviteShareText, ensureInviteCode, showToast]);

  const handleNudge = useCallback(async () => {
    try {
      await Share.share({
        message: `Hey ${partnerName}! I just answered today’s Daily Spark on Alongio — add yours whenever you have a minute so we can unlock both cards.`,
      });
    } catch {
      showToast("failed", "Couldn't open share sheet right now.");
    }
  }, [partnerName, showToast]);

  const handleReact = useCallback(
    (reaction: SparkReactionValue) => {
      if (!partnerAnswerEntry) return;
      const nextReaction =
        partnerAnswerEntry.reaction === reaction ? null : reaction;
      const accepted = reactToDailySparkService({
        dateKey: todayKey,
        targetUid: partnerAnswerEntry.uid,
        reaction: nextReaction,
      });
      if (accepted) Haptics.selectionAsync();
    },
    [partnerAnswerEntry, reactToDailySparkService, todayKey],
  );

  const handleKeepInDiary = useCallback(() => {
    const story =
      isShared && partnerAnswerEntry
        ? `${question}\n\n${myName}: ${myAnswerEntry?.text ?? ""}\n\n${partnerName}: ${partnerAnswerEntry.text}`
        : `${question}\n\n${myAnswerEntry?.text ?? ""}`;

    nav.navigate("AddDiaryEntry", {
      prefill: {
        title: question.length > 60 ? `${question.slice(0, 57)}…` : question,
        story,
        visibility: isShared ? "Shared" : "Personal",
      },
    });
  }, [
    isShared,
    myAnswerEntry?.text,
    myName,
    nav,
    partnerAnswerEntry,
    partnerName,
    question,
  ]);

  const handlePlanFollowUp = useCallback(() => {
    const notes =
      isShared && partnerAnswerEntry
        ? `From today’s Daily Spark: "${question}"\n${myName}: ${myAnswerEntry?.text ?? ""}\n${partnerName}: ${partnerAnswerEntry.text}`
        : `From today’s Daily Spark: "${question}"\n${myAnswerEntry?.text ?? ""}`;

    nav.navigate("AddPlan", {
      defaultVisibility: isShared ? "Shared" : "Personal",
      defaultTitle: "Follow up on today’s spark",
      defaultNotes: notes,
    });
  }, [
    isShared,
    myAnswerEntry?.text,
    myName,
    nav,
    partnerAnswerEntry,
    partnerName,
    question,
  ]);

  const handleStartEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  const headerRight = useMemo(() => {
    if (viewState === "sealedInvite") return undefined;
    if (viewState === "reveal") {
      return (
        <View style={styles.unlockedPill}>
          <Text style={styles.unlockedPillText}>
            {isShared ? "Unlocked" : "Saved"}
          </Text>
        </View>
      );
    }
    return (
      <View style={styles.deckPill}>
        <Text style={styles.deckPillText}>{deckLabel}</Text>
      </View>
    );
  }, [deckLabel, isShared, viewState]);

  const shortDate = dateFormatter(new Date(), "MMM d").toUpperCase();

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader
        title="Daily Spark"
        onBack={() => {
          if (isEditing && myAnswerEntry) {
            setIsEditing(false);
            return;
          }
          nav.goBack();
        }}
        right={headerRight}
      />

      {viewState === "composer" && (
        <DailySparkComposer
          mode={mode}
          isPreConnection={isPreConnection}
          partnerName={partnerName}
          question={question}
          initialAnswer={myAnswerEntry?.text ?? ""}
          partnerAnswered={Boolean(partnerAnswerEntry)}
          isLoading={isLoading}
          bottomInset={insets.bottom}
          onSubmit={handleSubmitAnswer}
        />
      )}

      {viewState === "sealedInvite" && (
        <DailySparkSealedInvite
          inviteCode={liveInviteCode}
          isBusy={isInviteBusy}
          bottomInset={insets.bottom}
          onShareInvite={handleShareInvite}
          onCopyInvite={handleCopyInvite}
          onEditAnswer={handleStartEdit}
        />
      )}

      {viewState === "waiting" && myAnswerEntry && (
        <DailySparkWaiting
          dateLabel={shortDate}
          question={question}
          myName={myName}
          myAnswer={myAnswerEntry.text}
          partnerName={partnerName}
          bottomInset={insets.bottom}
          onEdit={handleStartEdit}
          onNudge={handleNudge}
        />
      )}

      {viewState === "reveal" && myAnswerEntry && (
        <DailySparkReveal
          mode={mode}
          question={question}
          myName={myName}
          myAnswer={myAnswerEntry.text}
          partnerName={partnerName}
          partnerAnswer={partnerAnswerEntry?.text ?? null}
          partnerReactionOnMine={myAnswerEntry.reaction}
          myReactionOnPartner={partnerAnswerEntry?.reaction ?? null}
          aiReflection={dailySpark?.aiReflection ?? null}
          playCelebration={justUnlocked}
          bottomInset={insets.bottom}
          onReact={handleReact}
          onEditPersonal={!isShared ? handleStartEdit : undefined}
          onKeepInDiary={handleKeepInDiary}
          onPlanFollowUp={handlePlanFollowUp}
        />
      )}
    </View>
  );
};

export default DailySpark;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  deckPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  deckPillText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  unlockedPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors["green"],
    alignItems: "center",
    justifyContent: "center",
  },
  unlockedPillText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
});
