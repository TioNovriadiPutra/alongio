import { useCallback, useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Svg, { Path, Rect } from "react-native-svg";
import { Heart } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import {
  SPARK_DECKS,
  SparkDeckDefinition,
} from "@src/interfaces/sparkInterface";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp, CardDecksRouteProp } from "@src/utils/navigation";
import { getDeckCardCount } from "@src/utils/sparkPrompts";

const CardDecks = () => {
  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<CardDecksRouteProp>();
  const insets = useSafeAreaInsets();

  const mode = route.params?.mode ?? "shared";

  const starterDecks = useMemo(
    () => SPARK_DECKS.filter((deck) => deck.tier === "free"),
    [],
  );

  const plusDecks = useMemo(
    () => SPARK_DECKS.filter((deck) => deck.tier === "plus"),
    [],
  );

  const handleOpenArchive = useCallback(() => {
    nav.navigate("SparkArchive", { mode });
  }, [mode, nav]);

  // shortcut: Alongio Plus paywall is unlocked in a later subscription phase
  const handleSelectDeck = useCallback(
    (deck: SparkDeckDefinition) => {
      if (deck.tier === "plus") {
        showToast("info", `${deck.name} is included in Alongio Plus.`);
        return;
      }
      nav.navigate("LiveDrawMode", { deckId: deck.id, mode });
    },
    [mode, nav, showToast],
  );

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader
        title="Card Decks"
        right={
          <PressableScale
            scaleTo={0.95}
            haptic
            style={styles.archivePill}
            onPress={handleOpenArchive}
            accessibilityRole="button"
            accessibilityLabel="Open Spark Archive"
          >
            <Text style={styles.archivePillText}>Archive</Text>
          </PressableScale>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionEyebrow}>STARTER DECKS · FREE</Text>

        <View style={styles.deckList}>
          {starterDecks.map((deck, index) => {
            const cardCount = getDeckCardCount(deck.id, mode);
            const isActiveDeck = index === 0;
            const bgColor =
              deck.accent === "green"
                ? colors["green"]
                : deck.accent === "yellow"
                  ? colors["yellow"]
                  : colors["indigo"];

            return (
              <PressableScale
                key={deck.id}
                scaleTo={0.98}
                haptic
                style={[
                  styles.deckCard,
                  { backgroundColor: bgColor },
                  isActiveDeck && styles.deckCardActive,
                ]}
                onPress={() => handleSelectDeck(deck)}
                accessibilityRole="button"
                accessibilityLabel={`${deck.name}, ${deck.description}, ${cardCount} cards`}
              >
                <View style={styles.iconWell}>
                  {deck.icon === "heart" ? (
                    <Heart size={20} color={colors["ink"]} variant="Bold" />
                  ) : deck.icon === "moon" ? (
                    <View pointerEvents="none">
                      <Svg width={20} height={20} viewBox="0 0 20 20">
                        <Path
                          d="M12.5 3.2 C8.5 3.6 5.5 7 5.5 11.1 C5.5 15.1 8.8 18 12.8 18 C14.6 18 16.2 17.3 17.4 16.2 C16.3 16.5 15.2 16.5 14 16.1 C10.9 15.1 9.3 11.7 10.3 8.5 C10.8 6.8 11.9 5.5 13.3 4.7 C13 4.1 12.8 3.6 12.5 3.2 Z"
                          fill={colors["ink"]}
                        />
                      </Svg>
                    </View>
                  ) : (
                    <View pointerEvents="none">
                      <Svg width={20} height={20} viewBox="0 0 20 20">
                        <Path
                          d="M10 1.5 Q10.8 8.8 18.5 10 Q10.8 11.2 10 18.5 Q9.2 11.2 1.5 10 Q9.2 8.8 10 1.5 Z"
                          fill={colors["ink"]}
                        />
                      </Svg>
                    </View>
                  )}
                </View>

                <View style={styles.deckCopy}>
                  <Text style={styles.deckTitle}>{deck.name}</Text>
                  <Text style={styles.deckDesc}>
                    {`${deck.description} · ${cardCount} cards`}
                  </Text>
                </View>

                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>
                    {isActiveDeck ? "Active" : `${cardCount} cards`}
                  </Text>
                </View>
              </PressableScale>
            );
          })}
        </View>

        <View style={styles.plusHeaderRow}>
          <Text style={styles.sectionEyebrow}>THEMED DECKS · ALONGIO PLUS</Text>
          <Text style={styles.plusCount}>{`${plusDecks.length} decks`}</Text>
        </View>

        <View style={styles.deckList}>
          {plusDecks.map((deck) => (
            <PressableScale
              key={deck.id}
              scaleTo={0.98}
              haptic
              style={styles.plusCard}
              onPress={() => handleSelectDeck(deck)}
              accessibilityRole="button"
              accessibilityLabel={`${deck.name}, ${deck.description}, Alongio Plus`}
            >
              <View style={styles.iconWell}>
                {deck.icon === "heart" ? (
                  <Heart size={20} color={colors["ink"]} variant="Bold" />
                ) : deck.icon === "moon" ? (
                  <View pointerEvents="none">
                    <Svg width={20} height={20} viewBox="0 0 20 20">
                      <Path
                        d="M12.5 3.2 C8.5 3.6 5.5 7 5.5 11.1 C5.5 15.1 8.8 18 12.8 18 C14.6 18 16.2 17.3 17.4 16.2 C16.3 16.5 15.2 16.5 14 16.1 C10.9 15.1 9.3 11.7 10.3 8.5 C10.8 6.8 11.9 5.5 13.3 4.7 C13 4.1 12.8 3.6 12.5 3.2 Z"
                        fill={colors["ink"]}
                      />
                    </Svg>
                  </View>
                ) : (
                  <View pointerEvents="none">
                    <Svg width={20} height={20} viewBox="0 0 20 20">
                      <Path
                        d="M10 1.5 Q10.8 8.8 18.5 10 Q10.8 11.2 10 18.5 Q9.2 11.2 1.5 10 Q9.2 8.8 10 1.5 Z"
                        fill={colors["ink"]}
                      />
                    </Svg>
                  </View>
                )}
              </View>

              <View style={styles.deckCopy}>
                <Text style={styles.deckTitle}>{deck.name}</Text>
                <Text style={styles.deckDescMuted}>{deck.description}</Text>
              </View>

              <View style={styles.plusPill}>
                <View pointerEvents="none">
                  <Svg width={13} height={13} viewBox="0 0 20 20">
                    <Path
                      d="M6.2 9.5 V6.3 C6.2 4.2 7.9 2.5 10 2.5 C12.1 2.5 13.8 4.2 13.8 6.3 V9.5"
                      fill="none"
                      stroke={colors["yellow"]}
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                    <Rect
                      x={4}
                      y={9.5}
                      width={12}
                      height={8.3}
                      rx={2.2}
                      fill="none"
                      stroke={colors["yellow"]}
                      strokeWidth={2}
                    />
                  </Svg>
                </View>
                <Text style={styles.plusPillText}>Plus</Text>
              </View>
            </PressableScale>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default CardDecks;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  archivePill: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  archivePillText: {
    fontFamily: "DMBold",
    fontSize: 13.5,
    color: colors["ink"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 12,
  },
  sectionEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["muted"],
  },
  plusHeaderRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  plusCount: {
    fontFamily: "DMMedium",
    fontSize: 12.5,
    color: colors["muted"],
  },
  deckList: {
    gap: 12,
  },
  deckCard: {
    minHeight: 88,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  deckCardActive: {
    borderWidth: 1.5,
    borderColor: colors["ink"],
  },
  plusCard: {
    minHeight: 82,
    borderRadius: 22,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWell: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  deckCopy: {
    flex: 1,
    gap: 3,
  },
  deckTitle: {
    fontFamily: "SpaceBold",
    fontSize: 17.5,
    lineHeight: 22,
    letterSpacing: -0.35,
    color: colors["ink"],
  },
  deckDesc: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["ink"],
  },
  deckDescMuted: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["muted"],
  },
  countPill: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  countPillText: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  plusPill: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  plusPillText: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["cream"],
  },
});
