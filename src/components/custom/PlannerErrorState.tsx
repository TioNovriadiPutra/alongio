import { memo } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";

export type PlannerErrorVariant = "plans" | "routines";

type PlannerErrorStateProps = {
  variant?: PlannerErrorVariant;
  title?: string;
  subtitle?: string;
  retryLabel?: string;
  isRetrying?: boolean;
  onRetry?: () => void;
};

const DEFAULT_COPY: Record<
  PlannerErrorVariant,
  { title: string; subtitle: string }
> = {
  plans: {
    title: "Couldn’t load\nyour plans.",
    subtitle: "Try again to see today’s tasks and what’s coming up.",
  },
  routines: {
    title: "Routines didn’t load.",
    subtitle: "Try again to see your routines and check-ins.",
  },
};

const PlannerErrorState = ({
  variant = "plans",
  title,
  subtitle,
  retryLabel = "Try again",
  isRetrying = false,
  onRetry,
}: PlannerErrorStateProps) => {
  const copy = DEFAULT_COPY[variant];
  const resolvedTitle = title ?? copy.title;
  const resolvedSubtitle = subtitle ?? copy.subtitle;
  const isPlans = variant === "plans";

  return (
    <View
      style={[
        styles.container,
        isPlans ? styles.plansContainer : styles.routinesContainer,
      ]}
    >
      {isPlans ? (
        <View style={styles.plansCard}>
          <View style={styles.butterCorner} pointerEvents="none">
            <Svg width={104} height={87} viewBox="0 0 104 87">
              <Path
                d="M0 0 L80 0 C93.25 0 104 10.75 104 24 L104 87 C52.6 87.69 8.4 50.72 0 0 Z"
                fill={colors["yellow"]}
              />
            </Svg>
          </View>

          <View style={styles.pinkCorner} pointerEvents="none">
            <Svg width={99} height={58} viewBox="0 0 99 58">
              <Path
                d="M0 1 C42.23 -5.27 83.22 18.33 99 58 L24 58 C10.75 58 0 47.25 0 34 Z"
                fill={colors["pink"]}
              />
            </Svg>
          </View>

          <Svg width={236} height={148} viewBox="57 41 236 148">
            <Path
              d="M82 68 C82 75.2 76.2 81 69 81 C76.2 81 82 86.8 82 94 C82 86.8 87.8 81 95 81 C87.8 81 82 75.2 82 68 Z"
              fill={colors["ink"]}
            />
            <Circle cx={175} cy={110} r={69} fill={colors["indigo"]} />
            <Path
              d="M123 100 C157.67 70 192.33 70 227 100 M138 113 C162.67 93.67 187.33 93.67 212 113 M152 126 C167.33 114 182.67 114 198 126 M168 140 C172.67 136.67 177.33 136.67 182 140"
              stroke={colors["ink"]}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <Circle cx={175} cy={156} r={5} fill={colors["ink"]} />
            <Circle cx={235} cy={161} r={24} fill={colors["pink"]} />
            <Path
              d="M227 153 L243 170 M243 153 L227 170"
              stroke={colors["ink"]}
              strokeWidth={2.5}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M277 133 C277 138 273 142 268 142 C273 142 277 146 277 151 C277 146 281 142 286 142 C281 142 277 138 277 133 Z"
              fill={colors["ink"]}
            />
          </Svg>

          <Text style={styles.plansTitle}>{resolvedTitle}</Text>
          <Text style={styles.plansSubtitle}>{resolvedSubtitle}</Text>
        </View>
      ) : (
        <View style={styles.routinesCard}>
          <View style={styles.routinesArtWrap} pointerEvents="none">
            <Svg width={212} height={122} viewBox="0 0 212 122">
              <Path
                d="M14 21 C14 28.7 7.7 35 0 35 C7.7 35 14 41.3 14 49 C14 41.3 20.3 35 28 35 C20.3 35 14 28.7 14 21 Z"
                fill={colors["indigo"]}
              />
              <Circle cx={101} cy={61} r={61} fill={colors["pink"]} />
              <Path
                d="M94 54 L108 68 M108 54 L94 68"
                stroke={colors["ink"]}
                strokeWidth={2.2}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M189 44 C189 50.1 184.1 55 178 55 C184.1 55 189 59.9 189 66 C189 59.9 193.9 55 200 55 C193.9 55 189 50.1 189 44 Z"
                fill={colors["ink"]}
              />
            </Svg>
          </View>

          <Text style={styles.routinesTitle}>{resolvedTitle}</Text>
          <Text style={styles.routinesSubtitle}>{resolvedSubtitle}</Text>
        </View>
      )}

      {onRetry && (
        <PressableScale
          scaleTo={0.97}
          haptic
          disabled={isRetrying}
          style={[styles.retryCta, isRetrying && styles.retryCtaDisabled]}
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityState={{ disabled: isRetrying, busy: isRetrying }}
          accessibilityLabel={retryLabel}
        >
          <View style={styles.ctaIconWell}>
            {isRetrying ? (
              <ActivityIndicator size="small" color={colors["ink"]} />
            ) : (
              <Svg width={20} height={20} viewBox="0 0 22 22">
                <Path
                  d="M11 1 C11 7 7 11 1 11 C7 11 11 15 11 21 C11 15 15 11 21 11 C15 11 11 7 11 1 Z"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            )}
          </View>
          <Text style={styles.ctaLabel}>
            {isRetrying ? "Trying again..." : retryLabel}
          </Text>
        </PressableScale>
      )}
    </View>
  );
};

export default memo(PlannerErrorState);

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  plansContainer: {
    marginTop: 14,
  },
  routinesContainer: {
    marginTop: 26,
  },
  plansCard: {
    position: "relative",
    width: "100%",
    minHeight: 435,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
    alignItems: "center",
    paddingTop: 41,
    paddingHorizontal: 30,
    paddingBottom: 48,
  },
  butterCorner: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  pinkCorner: {
    position: "absolute",
    bottom: 0,
    left: 0,
  },
  plansTitle: {
    marginTop: 35,
    fontFamily: "SpaceBold",
    fontSize: 29,
    lineHeight: 35,
    letterSpacing: -0.7,
    color: colors["ink"],
    textAlign: "center",
  },
  plansSubtitle: {
    marginTop: 31,
    maxWidth: 280,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 21,
    color: colors["ink"],
    textAlign: "center",
  },
  routinesCard: {
    width: "100%",
    minHeight: 388,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    paddingTop: 48,
    paddingHorizontal: 24,
    paddingBottom: 42,
  },
  routinesArtWrap: {
    alignSelf: "center",
    width: 212,
    height: 122,
    alignItems: "center",
    justifyContent: "center",
  },
  routinesTitle: {
    marginTop: 37,
    fontFamily: "SpaceBold",
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.7,
    color: colors["ink"],
  },
  routinesSubtitle: {
    marginTop: 18,
    maxWidth: 298,
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  retryCta: {
    marginTop: 20,
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  retryCtaDisabled: {
    opacity: 0.72,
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
