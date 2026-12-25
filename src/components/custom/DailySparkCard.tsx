import { StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import Svg, { Path, Rect } from "react-native-svg";
import { ArrowUp } from "iconsax-react-nativejs";
import { MascotAnimation, PressableScale } from "@src/components/shared";
import { SparkSpaceTab } from "@src/interfaces/sparkInterface";
import { colors } from "@src/styles/colors";

const PERSONAL_HERO_LOTTIE = require("@src/assets/animations/sparks-hero-personal.json");
const SHARED_HERO_LOTTIE = require("@src/assets/animations/sparks-hero-shared.json");

type DailySparkCardProps = {
  variant: SparkSpaceTab;
  deckBadge: string;
  question: string;
  streakCount?: number;
  statusLabel?: string | null;
  ctaLabel: string;
  onPressCta: () => void;
  onPressDecks: () => void;
  onPressWrapped?: () => void;
};

const DailySparkCard = ({
  variant,
  deckBadge,
  question,
  streakCount = 0,
  statusLabel = null,
  ctaLabel,
  onPressCta,
  onPressDecks,
  onPressWrapped,
}: DailySparkCardProps) => {
  const isFocused = useIsFocused();
  const isShared = variant === "shared";

  return (
    <View style={styles.stackWrap}>
      <View style={styles.card}>
        <View style={styles.artOverlay} pointerEvents="box-none">
          <MascotAnimation
            key={variant}
            source={isShared ? SHARED_HERO_LOTTIE : PERSONAL_HERO_LOTTIE}
            aspectRatio={164 / 240}
            borderRadius={0}
            isActive={isFocused}
            tapToReplay
          />
        </View>

        <View style={styles.topRow}>
          <View style={styles.deckPill}>
            <Text style={styles.deckPillText}>{deckBadge}</Text>
          </View>

          {(streakCount > 0 || onPressWrapped) && (
            <PressableScale
              scaleTo={0.95}
              haptic={Boolean(onPressWrapped)}
              disabled={!onPressWrapped}
              style={styles.streakPill}
              onPress={onPressWrapped}
              accessibilityRole="button"
              accessibilityLabel={
                streakCount > 0
                  ? `${streakCount}-day spark, open Monthly Wrapped`
                  : "Open Monthly Wrapped"
              }
            >
              <View pointerEvents="none">
                <Svg width={11} height={11} viewBox="0 0 12 12">
                  <Path
                    d="M6 0.5 Q6.5 5.2 11.5 6 Q6.5 6.8 6 11.5 Q5.5 6.8 0.5 6 Q5.5 5.2 6 0.5 Z"
                    fill={colors["ink"]}
                  />
                </Svg>
              </View>
              <Text style={styles.streakText}>
                {streakCount > 0 ? `${streakCount}-day spark` : "Wrapped"}
              </Text>
            </PressableScale>
          )}
        </View>

        <Text style={styles.question}>{question}</Text>

        {statusLabel && (
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText} numberOfLines={1}>
              {statusLabel}
            </Text>
          </View>
        )}

        <View style={styles.actionRow}>
          <PressableScale
            scaleTo={0.97}
            haptic
            containerStyle={styles.ctaWrap}
            style={styles.ctaButton}
            onPress={onPressCta}
            accessibilityRole="button"
            accessibilityLabel={ctaLabel}
          >
            <Text style={styles.ctaText} numberOfLines={1}>
              {ctaLabel}
            </Text>
            <ArrowUp
              size={15}
              color={colors["cream"]}
              style={{ transform: [{ rotate: "45deg" }] }}
            />
          </PressableScale>

          <PressableScale
            scaleTo={0.93}
            haptic
            style={styles.decksButton}
            onPress={onPressDecks}
            accessibilityRole="button"
            accessibilityLabel="Browse card decks"
          >
            <View pointerEvents="none">
              <Svg width={20} height={20} viewBox="0 0 20 20">
                <Rect
                  x={3}
                  y={5.5}
                  width={10.5}
                  height={11}
                  rx={2.2}
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={1.6}
                />
                <Path
                  d="M6.5 5.5 V4.5 C6.5 3.4 7.4 2.5 8.5 2.5 H15 C16.1 2.5 17 3.4 17 4.5 V11.5 C17 12.6 16.1 13.5 15 13.5 H13.5"
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
          </PressableScale>
        </View>
      </View>

      <View style={styles.deckPeekYellow} pointerEvents="none" />
      <View style={styles.deckPeekIndigo} pointerEvents="none" />
    </View>
  );
};

export default DailySparkCard;

const styles = StyleSheet.create({
  stackWrap: {
    alignItems: "center",
  },
  card: {
    position: "relative",
    width: "100%",
    borderRadius: 24,
    backgroundColor: colors["green"],
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 18,
    overflow: "hidden",
    zIndex: 2,
  },
  artOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 164,
    height: 240,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  deckPill: {
    height: 28,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  deckPillText: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  streakPill: {
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  streakText: {
    fontFamily: "DMBold",
    fontSize: 11.5,
    color: colors["ink"],
  },
  question: {
    marginTop: 16,
    paddingRight: 96,
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  statusPill: {
    marginTop: 14,
    alignSelf: "flex-start",
    maxWidth: "100%",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors["yellow"],
    borderWidth: 1.6,
    borderColor: colors["ink"],
  },
  statusText: {
    flexShrink: 1,
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["ink"],
  },
  actionRow: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  ctaWrap: {
    flex: 1,
  },
  ctaButton: {
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["ink"],
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  ctaText: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["cream"],
  },
  decksButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  deckPeekYellow: {
    width: "90%",
    height: 6,
    backgroundColor: colors["yellow"],
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  deckPeekIndigo: {
    width: "80%",
    height: 5,
    backgroundColor: colors["indigo"],
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
});
