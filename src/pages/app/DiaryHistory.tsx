import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Lock, Profile2User } from "iconsax-react-nativejs";
import {
  PullToRefreshScrollView,
  ScreenHeader,
  SlidingTabs,
} from "@src/components/shared";
import {
  DiaryEntryCard,
  DiarySkeleton,
  DiaryStateCard,
} from "@src/components/custom";
import {
  useActiveCoupleInvite,
  useCoupleSpace,
} from "@src/controllers/coupleController";
import { useDiaryEntries } from "@src/controllers/diaryController";
import {
  DiaryEntry,
  formatDiaryEntryDates,
  formatDiaryEntryMeta,
  toDiaryDetailParam,
} from "@src/interfaces/diaryInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  DiaryHistoryRouteProp,
  DiarySpaceTab,
} from "@src/utils/navigation";

const HISTORY_TABS = [
  { key: "personal", label: "Personal", Icon: Lock },
  { key: "shared", label: "Shared", Icon: Profile2User },
] as const;

const DiaryHistory = () => {
  const [activeSpace, setActiveSpace] = useState<DiarySpaceTab>("personal");

  const uid = useAuthStore((state) => state.user?.uid ?? null);

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<DiaryHistoryRouteProp>();
  const {
    isConnected,
    isLoading: isCoupleLoading,
    refetch: refetchCouple,
  } = useCoupleSpace();
  const { activeInviteCode, invite } = useActiveCoupleInvite();
  const {
    personalEntries,
    sharedEntries,
    isLoading: isDiaryLoading,
    isRefetching: isDiaryRefetching,
    isError: isDiaryError,
    refetch: refetchDiary,
  } = useDiaryEntries({ live: true });

  const isShared = activeSpace === "shared";
  const isInvitePending =
    !isConnected &&
    Boolean(activeInviteCode) &&
    invite?.status !== "canceled" &&
    invite?.status !== "accepted";
  const showCoupleGate = isShared && !isConnected;

  const monthSections = useMemo(() => {
    const source = isShared ? sharedEntries : personalEntries;
    const grouped: { month: string; items: DiaryEntry[] }[] = [];

    for (const item of source) {
      const { monthGroup } = formatDiaryEntryDates(item);
      const existing = grouped.find((group) => group.month === monthGroup);
      if (existing) {
        existing.items.push(item);
      } else {
        grouped.push({ month: monthGroup, items: [item] });
      }
    }

    return grouped;
  }, [isShared, personalEntries, sharedEntries]);

  const handleOpenEntry = useCallback(
    (entry: DiaryEntry) => {
      nav.navigate("DiaryEntryDetail", {
        entry: toDiaryDetailParam(entry, uid),
      });
    },
    [nav, uid],
  );

  const handleNewEntry = useCallback(() => {
    nav.navigate("AddDiaryEntry");
  }, [nav]);

  const handleRefresh = useCallback(() => {
    void refetchDiary();
    if (isShared) {
      void refetchCouple();
    }
  }, [isShared, refetchCouple, refetchDiary]);

  useEffect(() => {
    const requestedTab = route.params?.tab;
    if (!requestedTab) return;
    setActiveSpace(requestedTab);
    nav.setParams({ tab: undefined });
  }, [nav, route.params?.tab]);

  const showLoading = showCoupleGate
    ? isCoupleLoading
    : isDiaryLoading && monthSections.length === 0;
  const showError =
    !showCoupleGate && isDiaryError && monthSections.length === 0;

  return (
    <View style={styles.screen}>
      <View style={{ paddingTop: Math.max(insets.top, 48) }}>
        <ScreenHeader title="Diary history" />
      </View>

      <PullToRefreshScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={isDiaryRefetching}
        onRefresh={handleRefresh}
      >
        <SlidingTabs
          tabs={HISTORY_TABS}
          activeTab={activeSpace}
          onChange={setActiveSpace}
          indicatorColor={colors["pink"]}
          size="regular"
        />

        <View style={styles.stack}>
          {showLoading ? (
            <DiarySkeleton />
          ) : showCoupleGate ? (
            <DiaryStateCard
              variant={isInvitePending ? "pending" : "connect"}
              onAction={() => setActiveSpace("personal")}
            />
          ) : showError ? (
            <DiaryStateCard variant="error" onAction={handleRefresh} />
          ) : monthSections.length === 0 ? (
            <DiaryStateCard variant="empty" onAction={handleNewEntry} />
          ) : (
            monthSections.map((section, index) => (
              <View
                key={section.month}
                style={[styles.monthGroup, index > 0 && styles.monthGroupGap]}
              >
                <Text style={styles.monthHeading}>{section.month}</Text>

                {section.items.map((entry) => {
                  const { day, month } = formatDiaryEntryDates(entry);

                  return (
                    <DiaryEntryCard
                      key={entry.id}
                      day={day}
                      month={month}
                      title={entry.title}
                      meta={formatDiaryEntryMeta(entry)}
                      variant={activeSpace}
                      onPress={() => handleOpenEntry(entry)}
                    />
                  );
                })}
              </View>
            ))
          )}
        </View>
      </PullToRefreshScrollView>
    </View>
  );
};

export default DiaryHistory;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  stack: {
    marginTop: 20,
  },
  monthGroup: {
    gap: 12,
  },
  monthGroupGap: {
    marginTop: 16,
  },
  monthHeading: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
});
