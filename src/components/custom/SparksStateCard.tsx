import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";

type SparksStateCardProps = {
  variant: "error" | "unconnected";
  onPrimaryAction: () => void;
  onSecondaryAction?: () => void;
};

const SparksStateCard = ({
  variant,
  onPrimaryAction,
  onSecondaryAction,
}: SparksStateCardProps) => {
  if (variant === "error") {
    return (
      <View style={styles.wrapper}>
        <View style={[styles.heroCard, { backgroundColor: colors["lavender"] }]}>
          <View style={styles.orbitTopRight} pointerEvents="none" />
          <View style={styles.orbitBottomLeft} pointerEvents="none" />

          <View style={styles.errorArt} pointerEvents="none">
            <Svg width={180} height={144} viewBox="0 0 180 144">
              <Path
                d="M28 48 Q29 55 36 56 Q29 57 28 64 Q27 57 20 56 Q27 55 28 48 Z"
                fill={colors["pink"]}
              />
              <Rect
                x={0}
                y={0}
                width={94}
                height={110}
                rx={16}
                fill={colors["cream"]}
                stroke={colors["ink"]}
                strokeWidth={2.2}
                transform="matrix(0.9945 -0.1045 0.1045 0.9945 41 20)"
              />
              <Circle
                cx={92}
                cy={72}
                r={22}
                fill={colors["yellow"]}
                stroke={colors["ink"]}
                strokeWidth={2}
              />
              <Path
                d="M100 68 A9.5 9.5 0 1 0 101 75.5"
                fill="none"
                stroke={colors["ink"]}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
              <Path
                d="M95.5 68 H100.5 V63"
                fill="none"
                stroke={colors["ink"]}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>

          <Text style={styles.title}>Couldn’t load today’s sparks</Text>
          <Text style={styles.body}>
            Check your connection and try again. Your saved ideas are still
            safe.
          </Text>
        </View>

        <View style={styles.footer}>
          <PressableScale
            scaleTo={0.97}
            haptic
            style={styles.darkButton}
            onPress={onPrimaryAction}
            accessibilityRole="button"
            accessibilityLabel="Try again"
          >
            <Text style={styles.darkButtonText}>Try again</Text>
          </PressableScale>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <View style={[styles.heroCard, { backgroundColor: colors["indigo"] }]}>
        <View style={styles.orbitTopRight} pointerEvents="none" />
        <View style={styles.orbitBottomLeft} pointerEvents="none" />

        <View style={styles.pairArt} pointerEvents="none">
          <Svg width={200} height={104} viewBox="0 0 200 104">
            <Path
              d="M34 16 Q35.2 24.8 44 26 Q35.2 27.2 34 36 Q32.8 27.2 24 26 Q32.8 24.8 34 16 Z"
              fill={colors["cream"]}
            />
            <Circle
              cx={68}
              cy={58}
              r={26}
              fill={colors["pink"]}
              stroke={colors["ink"]}
              strokeWidth={2}
            />
            <Circle cx={60} cy={54} r={2.3} fill={colors["ink"]} />
            <Circle cx={76} cy={54} r={2.3} fill={colors["ink"]} />
            <Path
              d="M61.5 63 C64.5 67.5 71.5 67.5 74.5 63"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Path
              d="M104 49 C100.5 45.2 94.5 41.2 94.5 36.2 C94.5 32.4 97.6 30 100.8 30 C102.6 30 103.6 31.1 104 32.3 C104.4 31.1 105.4 30 107.2 30 C110.4 30 113.5 32.4 113.5 36.2 C113.5 41.2 107.5 45.2 104 49 Z"
              fill={colors["pink"]}
            />
            <Rect
              x={0}
              y={0}
              width={48}
              height={46}
              rx={12}
              fill={colors["cream"]}
              stroke={colors["ink"]}
              strokeWidth={2}
              transform="matrix(0.9848 -0.1736 0.1736 0.9848 118 42)"
            />
            <Circle cx={137} cy={58} r={2.3} fill={colors["ink"]} />
            <Circle cx={152} cy={55.5} r={2.3} fill={colors["ink"]} />
            <Path
              d="M139 66.5 C142.5 70.5 149.5 69.5 152.5 64.5"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2}
              strokeLinecap="round"
            />
          </Svg>
        </View>

        <Text style={styles.title}>{"Shared sparks are better in\ntwo."}</Text>
        <Text style={styles.body}>
          Connect with your partner to unlock Daily Sparks and build your shared
          wish jar.
        </Text>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoBadge}>
          <View pointerEvents="none">
            <Svg width={18} height={18} viewBox="0 0 18 18">
              <Path
                d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                fill={colors["ink"]}
              />
            </Svg>
          </View>
        </View>

        <View style={styles.infoCopy}>
          <Text style={styles.infoTitle}>Answer today’s spark first</Text>
          <Text style={styles.infoSubtitle}>
            We’ll seal it so your partner can unlock it right when they join.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.darkButton}
          onPress={onPrimaryAction}
          accessibilityRole="button"
          accessibilityLabel="Answer today’s spark first"
        >
          <Text style={styles.darkButtonText}>Answer today’s spark first</Text>
        </PressableScale>

        {onSecondaryAction && (
          <PressableScale
            scaleTo={0.97}
            haptic
            style={styles.greenButton}
            onPress={onSecondaryAction}
            accessibilityRole="button"
            accessibilityLabel="Invite or enter partner code"
          >
            <Text style={styles.greenButtonText}>
              Invite or enter partner code
            </Text>
          </PressableScale>
        )}
      </View>
    </View>
  );
};

export default SparksStateCard;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: "space-between",
    gap: 14,
  },
  heroCard: {
    position: "relative",
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 28,
    alignItems: "center",
    overflow: "hidden",
  },
  orbitTopRight: {
    position: "absolute",
    top: -36,
    right: -34,
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: colors["yellow"],
  },
  orbitBottomLeft: {
    position: "absolute",
    bottom: -44,
    left: -34,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors["green"],
  },
  errorArt: {
    marginBottom: 14,
  },
  pairArt: {
    marginBottom: 12,
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.45,
    color: colors["ink"],
    textAlign: "center",
  },
  body: {
    marginTop: 8,
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
    textAlign: "center",
    maxWidth: 288,
  },
  infoCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  infoCopy: {
    flex: 1,
    gap: 2,
  },
  infoTitle: {
    fontFamily: "SpaceBold",
    fontSize: 15.5,
    lineHeight: 20,
    letterSpacing: -0.3,
    color: colors["ink"],
  },
  infoSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    lineHeight: 17,
    color: colors["muted"],
  },
  footer: {
    marginTop: 20,
    gap: 10,
  },
  darkButton: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  darkButtonText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  greenButton: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["green"],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  greenButtonText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
