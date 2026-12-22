import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { ArrowRight2, Lock, Profile2User } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { toDateKey } from "@src/interfaces/plannerInterface";
import {
  formatRoutineSchedule,
  getRoutineMonthProgress,
  PlannerRoutine,
} from "@src/interfaces/routineInterface";
import { colors } from "@src/styles/colors";

type RoutineCardProps = {
  routine: PlannerRoutine;
  isPersonalMode?: boolean;
  referenceDate?: Date;
  compact?: boolean;
  onPress?: () => void;
};

const RoutineCard = ({
  routine,
  isPersonalMode = false,
  referenceDate,
  compact = false,
  onPress,
}: RoutineCardProps) => {
  const targetDate = referenceDate ?? new Date();
  const dateKey = toDateKey(targetDate);
  const isDoneOnDate = routine.completedDates.includes(dateKey);
  const baseSchedule = formatRoutineSchedule(routine);
  const schedule = routine.isPaused
    ? `Paused · ${baseSchedule}`
    : isDoneOnDate && referenceDate
      ? `${routine.time ? `${routine.time} · ` : ""}Completed`
      : baseSchedule;
  const { monthName, completedCount, totalCount, percent } =
    getRoutineMonthProgress(routine, targetDate);
  const isPersonalCard = isPersonalMode || routine.visibility === "Personal";

  if (compact) {
    return (
      <PressableScale
        scaleTo={0.985}
        style={[
          styles.compactCard,
          isDoneOnDate
            ? styles.compactCardDone
            : isPersonalCard
              ? styles.compactCardPersonal
              : styles.compactCardShared,
        ]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${routine.title}, ${schedule}`}
      >
        <View
          style={[
            styles.compactWell,
            isDoneOnDate && styles.compactWellDone,
          ]}
        >
          {isDoneOnDate ? (
            <Svg width={15} height={11} viewBox="0 0 18 13">
              <Path
                d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                stroke={colors["ink"]}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          ) : isPersonalCard ? (
            <Lock size={17} color={colors["ink"]} />
          ) : (
            <Profile2User size={17} color={colors["ink"]} />
          )}
        </View>

        <View style={styles.compactText}>
          <Text style={styles.compactTitle} numberOfLines={1}>
            {routine.title}
          </Text>
          <Text style={styles.compactMeta} numberOfLines={1}>
            {`Routine · ${schedule}`}
          </Text>
        </View>

        <View style={styles.chevronWell}>
          <ArrowRight2 size={15} color={colors["ink"]} />
        </View>
      </PressableScale>
    );
  }

  return (
    <PressableScale
      scaleTo={0.985}
      style={[styles.routineCard, isPersonalCard && styles.routineCardPersonal]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${routine.title}, ${schedule}`}
    >
      <View style={styles.routineTop}>
        <View style={styles.routineText}>
          <Text style={styles.routineTitle} numberOfLines={1}>
            {routine.title}
          </Text>
          <Text style={styles.routineSchedule} numberOfLines={1}>
            {schedule}
          </Text>
        </View>

        {isPersonalCard ? (
          <View
            style={[
              styles.personalLockWell,
              isDoneOnDate && referenceDate && styles.personalDoneWell,
            ]}
          >
            {isDoneOnDate && referenceDate ? (
              <Svg width={16} height={12} viewBox="0 0 18 13">
                <Path
                  d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                  stroke={colors["ink"]}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            ) : (
              <Lock size={20} color={colors["ink"]} />
            )}
          </View>
        ) : (
          <Svg
            width={74}
            height={44}
            viewBox="0 0 74 44"
            accessible={false}
          >
            <Circle cx={22} cy={22} r={21} fill={colors["pink"]} />
            <Circle cx={14.5} cy={17} r={1.85} fill={colors["ink"]} />
            <Circle cx={28.5} cy={17} r={1.85} fill={colors["ink"]} />
            <Path
              d="M15.5 23.5 Q21.5 29.5 27.5 23.5"
              stroke={colors["ink"]}
              strokeWidth={1.9}
              strokeLinecap="round"
              fill="none"
            />

            <Rect
              x={33}
              y={2}
              width={40}
              height={40}
              rx={10}
              fill={colors["indigo"]}
            />
            <Circle cx={46} cy={17} r={1.85} fill={colors["ink"]} />
            <Circle cx={60} cy={17} r={1.85} fill={colors["ink"]} />
            <Path
              d="M47 23.5 Q53 29.5 59 23.5"
              stroke={colors["ink"]}
              strokeWidth={1.9}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        )}
      </View>

      <View style={styles.progressGroup}>
        <Text style={styles.monthlyCount}>
          {`${monthName} · ${completedCount} of ${totalCount} complete`}
        </Text>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${percent}%` }]} />
        </View>
      </View>
    </PressableScale>
  );
};

export default memo(RoutineCard);

const styles = StyleSheet.create({
  routineCard: {
    width: "100%",
    minHeight: 116,
    borderRadius: 20,
    backgroundColor: colors["green"],
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: "space-between",
    gap: 12,
  },
  routineCardPersonal: {
    backgroundColor: colors["lavender"],
  },
  personalLockWell: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  personalDoneWell: {
    backgroundColor: colors["green"],
  },
  routineTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  routineText: {
    flex: 1,
    gap: 4,
  },
  routineTitle: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    color: colors["ink"],
  },
  routineSchedule: {
    fontFamily: "DMRegular",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  progressGroup: {
    gap: 7,
  },
  monthlyCount: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: colors["cream"],
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: colors["ink"],
  },
  compactCard: {
    width: "100%",
    minHeight: 60,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  compactCardPersonal: {
    backgroundColor: colors["lavender"],
  },
  compactCardShared: {
    backgroundColor: colors["green"],
  },
  compactCardDone: {
    backgroundColor: colors["green"],
  },
  compactWell: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  compactWellDone: {
    backgroundColor: colors["cream"],
  },
  compactText: {
    flex: 1,
    gap: 2,
  },
  compactTitle: {
    fontFamily: "DMBold",
    fontSize: 16,
    color: colors["ink"],
  },
  compactMeta: {
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["ink"],
  },
  chevronWell: {
    width: 20,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});
