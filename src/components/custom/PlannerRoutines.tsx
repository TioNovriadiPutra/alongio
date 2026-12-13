import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { format } from "date-fns";
import Svg, { Circle, Path } from "react-native-svg";
import { ArrowSwapHorizontal } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { PlannerRoutine } from "@src/interfaces/routineInterface";
import { colors } from "@src/styles/colors";
import PlannerErrorState from "./PlannerErrorState";
import PlannerSkeleton from "./PlannerSkeleton";
import RoutineCard from "./RoutineCard";
import RoutinesHeroArt from "./RoutinesHeroArt";

type PlannerRoutinesProps = {
  routines: PlannerRoutine[];
  isLoading?: boolean;
  isError?: boolean;
  isRetrying?: boolean;
  isActive?: boolean;
  isPersonalMode?: boolean;
  onRetry?: () => void;
  onOpenGrowth?: () => void;
  onSelectRoutine?: (id: string) => void;
  onNewRoutine?: () => void;
};

const PlannerRoutines = ({
  routines,
  isLoading = false,
  isError = false,
  isRetrying = false,
  isActive = true,
  isPersonalMode = false,
  onRetry,
  onOpenGrowth,
  onSelectRoutine,
  onNewRoutine,
}: PlannerRoutinesProps) => {
  if (isError) {
    return (
      <PlannerErrorState
        variant="routines"
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
    );
  }

  if (routines.length === 0) {
    if (isLoading) {
      return <PlannerSkeleton variant="routines" />;
    }

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyCard}>
          <View style={styles.emptyArtWrap} pointerEvents="none">
            <Svg width={212} height={122} viewBox="0 0 212 122">
              <Path
                d="M14 21 C14 28.7 7.7 35 0 35 C7.7 35 14 41.3 14 49 C14 41.3 20.3 35 28 35 C20.3 35 14 28.7 14 21 Z"
                fill={colors["indigo"]}
              />
              <Circle cx={101} cy={61} r={61} fill={colors["yellow"]} />
              <Path
                d="M189 44 C189 50.1 184.1 55 178 55 C184.1 55 189 59.9 189 66 C189 59.9 193.9 55 200 55 C193.9 55 189 50.1 189 44 Z"
                fill={colors["ink"]}
              />
            </Svg>

            <View style={styles.emptyOrbitIcon} pointerEvents="none">
              <ArrowSwapHorizontal size={22} color={colors["ink"]} />
            </View>
          </View>

          <Text style={styles.emptyTitle}>Make a little rhythm.</Text>
          <Text style={styles.emptySubtitle}>
            Start with something you’ll enjoy doing again.
          </Text>
        </View>

        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.emptyCta}
          onPress={onNewRoutine}
          accessibilityRole="button"
          accessibilityLabel="Create a routine"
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
          <Text style={styles.ctaLabel}>Create a routine</Text>
        </PressableScale>
      </View>
    );
  }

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
        {routines.map((routine) => (
          <RoutineCard
            key={routine.id}
            routine={routine}
            isPersonalMode={isPersonalMode}
            onPress={() => onSelectRoutine?.(routine.id)}
          />
        ))}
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
  emptyContainer: {
    marginTop: 26,
  },
  emptyCard: {
    width: "100%",
    minHeight: 388,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    paddingTop: 48,
    paddingHorizontal: 24,
    paddingBottom: 42,
  },
  emptyArtWrap: {
    alignSelf: "center",
    width: 212,
    height: 122,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyOrbitIcon: {
    position: "absolute",
    left: 101 - 22,
    top: 61 - 22,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 37,
    fontFamily: "SpaceBold",
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  emptySubtitle: {
    marginTop: 18,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  emptyCta: {
    marginTop: 20,
    width: "100%",
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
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
