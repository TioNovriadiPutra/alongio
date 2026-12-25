import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Heart } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import {
  SparkDeckDefinition,
  SparkDeckIconKind,
} from "@src/interfaces/sparkInterface";
import { colors } from "@src/styles/colors";

export type LiveDrawCardTheme = {
  bg: string;
  topOrbit: string;
  bottomOrbit: string;
  sparkle: string;
};

const CARD_THEMES: Record<
  "indigo" | "yellow" | "green" | "lavender",
  LiveDrawCardTheme
> = {
  indigo: {
    bg: colors["indigo"],
    topOrbit: colors["yellow"],
    bottomOrbit: colors["green"],
    sparkle: colors["pink"],
  },
  yellow: {
    bg: colors["yellow"],
    topOrbit: colors["pink"],
    bottomOrbit: colors["green"],
    sparkle: colors["indigo"],
  },
  green: {
    bg: colors["green"],
    topOrbit: colors["yellow"],
    bottomOrbit: colors["indigo"],
    sparkle: colors["pink"],
  },
  lavender: {
    bg: colors["lavender"],
    topOrbit: colors["yellow"],
    bottomOrbit: colors["green"],
    sparkle: colors["pink"],
  },
};

const DECK_THEME_CYCLE: Record<
  SparkDeckDefinition["accent"],
  readonly ("indigo" | "yellow" | "green" | "lavender")[]
> = {
  indigo: ["indigo", "yellow", "green", "lavender"],
  green: ["green", "yellow", "indigo", "lavender"],
  yellow: ["yellow", "green", "indigo", "lavender"],
  lavender: ["lavender", "yellow", "green", "indigo"],
};

export const getLiveDrawCardTheme = (
  deckAccent: SparkDeckDefinition["accent"],
  cardIndex: number,
): LiveDrawCardTheme => {
  const cycle = DECK_THEME_CYCLE[deckAccent] ?? DECK_THEME_CYCLE.indigo;
  return CARD_THEMES[cycle[cardIndex % cycle.length]];
};

type LiveDrawCardFaceProps = {
  deckName: string;
  deckIcon: SparkDeckIconKind;
  question: string;
  isShared: boolean;
  theme: LiveDrawCardTheme;
  interactive?: boolean;
  onKeepInDiary?: () => void;
};

const LiveDrawCardFace = ({
  deckName,
  deckIcon,
  question,
  isShared,
  theme,
  interactive = true,
  onKeepInDiary,
}: LiveDrawCardFaceProps) => {
  return (
    <View
      style={[styles.card, { backgroundColor: theme.bg }]}
      pointerEvents={interactive ? "auto" : "none"}
    >
      <View
        style={[styles.topOrbit, { backgroundColor: theme.topOrbit }]}
        pointerEvents="none"
      />
      <View
        style={[styles.bottomOrbit, { backgroundColor: theme.bottomOrbit }]}
        pointerEvents="none"
      />

      <View style={styles.topRow}>
        <View style={styles.liveBadge}>
          {deckIcon === "heart" ? (
            <Heart size={12} color={colors["ink"]} variant="Bold" />
          ) : deckIcon === "moon" ? (
            <View pointerEvents="none">
              <Svg width={12} height={12} viewBox="0 0 20 20">
                <Path
                  d="M12.5 3.2 C8.5 3.6 5.5 7 5.5 11.1 C5.5 15.1 8.8 18 12.8 18 C14.6 18 16.2 17.3 17.4 16.2 C16.3 16.5 15.2 16.5 14 16.1 C10.9 15.1 9.3 11.7 10.3 8.5 C10.8 6.8 11.9 5.5 13.3 4.7 C13 4.1 12.8 3.6 12.5 3.2 Z"
                  fill={colors["ink"]}
                />
              </Svg>
            </View>
          ) : (
            <View pointerEvents="none">
              <Svg width={12} height={12} viewBox="0 0 20 20">
                <Path
                  d="M10 1.5 Q10.8 8.8 18.5 10 Q10.8 11.2 10 18.5 Q9.2 11.2 1.5 10 Q9.2 8.8 10 1.5 Z"
                  fill={colors["ink"]}
                />
              </Svg>
            </View>
          )}
          <Text style={styles.badgeLabel}>
            {`${deckName.toUpperCase()} · LIVE DRAW`}
          </Text>
        </View>
      </View>

      <View style={styles.sparkleAccent} pointerEvents="none">
        <Svg width={22} height={22} viewBox="0 0 22 22">
          <Path
            d="M11 1 Q12 9.8 21 11 Q12 12.2 11 21 Q10 12.2 1 11 Q10 9.8 11 1 Z"
            fill={colors["cream"]}
          />
        </Svg>
      </View>

      <View style={styles.questionWrap}>
        <Text style={styles.questionText}>{question}</Text>
        <Text style={styles.questionHint}>
          {isShared
            ? "Take turns answering out loud on your call — or save this moment to Heart Diary."
            : "Reflect on this at your own pace — or save this moment to Heart Diary."}
        </Text>
      </View>

      <View style={styles.footerRow}>
        <PressableScale
          scaleTo={0.96}
          haptic
          disabled={!interactive}
          style={styles.diaryPill}
          onPress={onKeepInDiary}
          accessibilityRole="button"
          accessibilityLabel="Keep in Heart Diary"
        >
          <Heart size={14} color={colors["pink"]} variant="Bold" />
          <Text style={styles.diaryPillText}>Keep in Heart Diary</Text>
        </PressableScale>

        <View pointerEvents="none">
          <Svg width={94} height={62} viewBox="0 0 94 62">
            <Path
              d="M78 2 Q79 9 86 10 Q79 11 78 18 Q77 11 70 10 Q77 9 78 2 Z"
              fill={theme.sparkle}
            />
            <Circle
              cx={28}
              cy={36}
              r={20}
              fill={colors["pink"]}
              stroke={colors["ink"]}
              strokeWidth={1.8}
            />
            <Circle cx={22} cy={32.5} r={2} fill={colors["ink"]} />
            <Circle cx={33.5} cy={32.5} r={2} fill={colors["ink"]} />
            <Path
              d="M23 40 C26 43.5 30 43.5 33 40"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            {isShared && (
              <>
                <Rect
                  x={0}
                  y={0}
                  width={38}
                  height={36}
                  rx={10}
                  fill={colors["yellow"]}
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  transform="matrix(0.9848 -0.1736 0.1736 0.9848 42 22)"
                />
                <Circle cx={57} cy={36} r={2} fill={colors["ink"]} />
                <Circle cx={68.5} cy={34} r={2} fill={colors["ink"]} />
                <Path
                  d="M58.5 42.5 C61.5 46 66 45.5 68.5 41"
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </>
            )}
          </Svg>
        </View>
      </View>
    </View>
  );
};

export default LiveDrawCardFace;

const styles = StyleSheet.create({
  card: {
    position: "relative",
    height: 444,
    borderRadius: 28,
    padding: 20,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  topOrbit: {
    position: "absolute",
    top: -36,
    right: -36,
    width: 144,
    height: 144,
    borderRadius: 72,
  },
  bottomOrbit: {
    position: "absolute",
    bottom: -42,
    left: -38,
    width: 158,
    height: 158,
    borderRadius: 79,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  liveBadge: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  badgeLabel: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  sparkleAccent: {
    marginTop: 14,
    marginLeft: 10,
  },
  questionWrap: {
    gap: 14,
    marginVertical: 12,
  },
  questionText: {
    fontFamily: "SpaceBold",
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: colors["ink"],
  },
  questionHint: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
    opacity: 0.85,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 10,
  },
  diaryPill: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  diaryPillText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["ink"],
  },
});
