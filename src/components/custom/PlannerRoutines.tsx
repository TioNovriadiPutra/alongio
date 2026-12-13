import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { format } from "date-fns";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Lock } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import RoutinesHeroArt from "./RoutinesHeroArt";

type RoutinePreviewItem = {
  id: string;
  title: string;
  schedule: string;
  monthLabel: string;
  completedCount: number;
  totalCount: number;
};

// shortcut: static preview routines for Couple Mode slicing, replace with routineController data once wired
const PREVIEW_ROUTINES: RoutinePreviewItem[] = [
  {
    id: "r1",
    title: "Evening walk",
    schedule: "Today · 7:30 PM · Both check in",
    monthLabel: "November",
    completedCount: 8,
    totalCount: 13,
  },
  {
    id: "r2",
    title: "Sunday meal prep",
    schedule: "Weekly · Either partner",
    monthLabel: "November",
    completedCount: 3,
    totalCount: 5,
  },
];

const PREVIEW_PERSONAL_ROUTINES: RoutinePreviewItem[] = [
  {
    id: "p1",
    title: "Morning stretch",
    schedule: "Daily · 8:00 AM",
    monthLabel: "November",
    completedCount: 12,
    totalCount: 30,
  },
  {
    id: "p2",
    title: "Water the plants",
    schedule: "Weekly · Sunday",
    monthLabel: "November",
    completedCount: 3,
    totalCount: 5,
  },
];

type PlannerRoutinesProps = {
  isActive?: boolean;
  isPersonalMode?: boolean;
  onOpenGrowth?: () => void;
  onSelectRoutine?: (id: string) => void;
  onNewRoutine?: () => void;
};

const PlannerRoutines = ({
  isActive = true,
  isPersonalMode = false,
  onOpenGrowth,
  onSelectRoutine,
  onNewRoutine,
}: PlannerRoutinesProps) => {
  const routines = isPersonalMode
    ? PREVIEW_PERSONAL_ROUTINES
    : PREVIEW_ROUTINES;

  return (
    <View style={styles.container}>
      <View
        style={[styles.heroCard, isPersonalMode && styles.heroCardPersonal]}
      >
        {isPersonalMode ? (
          <View style={styles.personalHeroArt} pointerEvents="none">
            <Svg
              width={85}
              height={87}
              viewBox="0 0 85 87"
              style={styles.personalIndigoCorner}
            >
              <Path
                d="M0 0 L85 0 L85 87 C38 86 2 49 0 0 Z"
                fill={colors["indigo"]}
              />
            </Svg>

            <Svg
              width={118}
              height={118}
              viewBox="0 0 118 118"
              style={styles.personalMascotSvg}
            >
              <Path
                d="M16 44 C16 50 12 54 6 54 C12 54 16 58 16 64 C16 58 20 54 26 54 C20 54 16 50 16 44 Z"
                fill={colors["indigo"]}
              />
              <Circle cx={65} cy={46} r={24} fill={colors["pink"]} />
              <Circle cx={56.5} cy={41.5} r={2.2} fill={colors["ink"]} />
              <Circle cx={73.5} cy={41.5} r={2.2} fill={colors["ink"]} />
              <Path
                d="M57.5 48.5 Q65 56 72.5 48.5"
                stroke={colors["ink"]}
                strokeWidth={2.2}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M60 80 C60 88 55 93 47 93 C55 93 60 98 60 106 C60 98 65 93 73 93 C65 93 60 88 60 80 Z"
                fill={colors["ink"]}
              />
            </Svg>
          </View>
        ) : (
          <RoutinesHeroArt isActive={isActive} />
        )}

        <View style={styles.heroContent}>
          <View>
            <Text style={styles.heroEyebrow}>
              {isPersonalMode ? "PERSONAL MODE" : "COUPLE MODE"}
            </Text>
            <Text style={styles.heroTitle}>
              {isPersonalMode
                ? "Find your\nown rhythm."
                : "Small habits,\nshared roots."}
            </Text>
          </View>

          {isPersonalMode ? (
            <Text style={styles.personalHeroCopy}>
              Recurring routines are private.
            </Text>
          ) : (
            <PressableScale
              scaleTo={0.95}
              haptic
              style={styles.growthButton}
              onPress={onOpenGrowth}
              accessibilityRole="button"
              accessibilityLabel="Together Growth"
            >
              <Svg width={18} height={17} viewBox="0 0 20 19">
                <Path
                  d="M10 17.5 L10 9 M10 12.5 C4.5 12.5 2 9.5 2 4.5 C7 4.5 10 7.2 10 12.5 Z M10 10 C15.5 10 18 7 18 2 C13 2 10 4.7 10 10 Z"
                  stroke={colors["ink"]}
                  strokeWidth={1.7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
              <Text style={styles.growthLabel}>Together Growth</Text>
            </PressableScale>
          )}
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        {isPersonalMode
          ? "Your routines"
          : `Today · ${format(new Date(), "EEE, MMM d")}`}
      </Text>

      <View style={styles.routineList}>
        {routines.map((routine) => {
          const progressPct = Math.min(
            100,
            Math.round((routine.completedCount / routine.totalCount) * 100)
          );

          return (
            <PressableScale
              key={routine.id}
              scaleTo={0.985}
              style={[
                styles.routineCard,
                isPersonalMode && styles.routineCardPersonal,
              ]}
              onPress={() => onSelectRoutine?.(routine.id)}
              accessibilityRole="button"
              accessibilityLabel={`${routine.title}, ${routine.schedule}`}
            >
              <View style={styles.routineTop}>
                <View style={styles.routineText}>
                  <Text style={styles.routineTitle} numberOfLines={1}>
                    {routine.title}
                  </Text>
                  <Text style={styles.routineSchedule} numberOfLines={1}>
                    {routine.schedule}
                  </Text>
                </View>

                {isPersonalMode ? (
                  <View style={styles.personalLockWell}>
                    <Lock size={20} color={colors["ink"]} />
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
                  {`${routine.monthLabel} · ${routine.completedCount} of ${routine.totalCount} complete`}
                </Text>

                <View style={styles.progressTrack}>
                  <View
                    style={[styles.progressFill, { width: `${progressPct}%` }]}
                  />
                </View>
              </View>
            </PressableScale>
          );
        })}
      </View>

      <PressableScale
        scaleTo={0.97}
        haptic
        style={styles.newRoutineCta}
        onPress={onNewRoutine}
        accessibilityRole="button"
        accessibilityLabel="New routine"
      >
        <View style={styles.ctaIconWell}>
          <Svg width={20} height={20} viewBox="0 0 22 22">
            <Path
              d="M11 1 C11 7 7 11 1 11 C7 11 11 15 11 21 C11 15 15 11 21 11 C15 11 11 7 11 1 Z"
              stroke={colors["ink"]}
              strokeWidth={1.8}
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </View>
        <Text style={styles.ctaLabel}>New routine</Text>
      </PressableScale>
    </View>
  );
};

export default memo(PlannerRoutines);

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
  },
  heroCard: {
    width: "100%",
    minHeight: 198,
    borderRadius: 24,
    backgroundColor: colors["green"],
    overflow: "hidden",
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  heroCardPersonal: {
    backgroundColor: colors["yellow"],
  },
  personalHeroArt: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: 146,
    alignItems: "flex-end",
    justifyContent: "flex-end",
  },
  personalIndigoCorner: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  personalMascotSvg: {
    marginRight: 18,
    marginBottom: 22,
  },
  personalHeroCopy: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["ink"],
    marginBottom: 14,
  },
  heroContent: {
    flex: 1,
    justifyContent: "space-between",
    gap: 20,
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 12,
    lineHeight: 17,
    color: colors["ink"],
  },
  heroTitle: {
    marginTop: 4,
    fontFamily: "SpaceBold",
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  growthButton: {
    alignSelf: "flex-start",
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  growthLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  sectionTitle: {
    marginTop: 14,
    marginBottom: 8,
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  routineList: {
    gap: 12,
  },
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
  newRoutineCta: {
    marginTop: 14,
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  ctaLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
