import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useIsFocused,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import * as Haptics from "expo-haptics";
import Svg, { Path, Rect } from "react-native-svg";
import { ArrowUp, Heart, Refresh2 } from "iconsax-react-nativejs";
import {
  MascotAnimation,
  PressableScale,
  ScreenHeader,
} from "@src/components/shared";
import { LiveDrawCardFace } from "@src/components/custom";
import { getLiveDrawCardTheme } from "@src/components/custom/LiveDrawCardFace";
import useSparkController from "@src/controllers/sparkController";
import { getSparkDeckById } from "@src/interfaces/sparkInterface";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";
import {
  AppNavigationProp,
  LiveDrawModeRouteProp,
} from "@src/utils/navigation";
import { getDeckDrawCards } from "@src/utils/sparkPrompts";

const DECK_COMPLETE_LOTTIE = require("@src/assets/animations/sparks-deck-complete.json");

const SWIPE_THRESHOLD = -86;
const SWIPE_VELOCITY_THRESHOLD = -620;

const LiveDrawMode = () => {
  const [cardIndex, setCardIndex] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [savedPromptIds, setSavedPromptIds] = useState<string[]>([]);

  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<LiveDrawModeRouteProp>();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { width: screenWidth } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const { createSparkItemService, isCreatingSparkItem } = useSparkController();

  const deck = useMemo(
    () => getSparkDeckById(route.params.deckId),
    [route.params.deckId],
  );
  const mode = route.params.mode ?? "shared";
  const isShared = mode === "shared";

  const cards = useMemo(
    () => getDeckDrawCards(deck.id, mode, shuffleSeed),
    [deck.id, mode, shuffleSeed],
  );

  const isComplete = cardIndex >= cards.length;
  const currentCard = isComplete ? null : cards[cardIndex];
  const nextCard = cardIndex + 1 < cards.length ? cards[cardIndex + 1] : null;
  const thirdCard = cardIndex + 2 < cards.length ? cards[cardIndex + 2] : null;
  const isCurrentSaved = Boolean(
    currentCard && savedPromptIds.includes(currentCard.id),
  );

  const flyOutX = -(screenWidth + 140);
  const translateX = useSharedValue(0);
  const isFlyingOut = useSharedValue(false);

  const commitNextCard = useCallback(() => {
    Haptics.selectionAsync();
    setCardIndex((prev) => prev + 1);
  }, []);

  const handleDrawNext = useCallback(() => {
    if (isComplete || isFlyingOut.value) return;
    if (reducedMotion) {
      commitNextCard();
      return;
    }
    isFlyingOut.value = true;
    translateX.value = withTiming(
      flyOutX,
      { duration: 300, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) {
          scheduleOnRN(commitNextCard);
        } else {
          isFlyingOut.value = false;
        }
      },
    );
  }, [commitNextCard, flyOutX, isComplete, isFlyingOut, reducedMotion, translateX]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-12, 12])
        .onUpdate((event) => {
          "worklet";
          if (isFlyingOut.value) return;
          if (event.translationX < 0) {
            translateX.value = event.translationX;
          } else {
            translateX.value = event.translationX * 0.22;
          }
        })
        .onEnd((event) => {
          "worklet";
          if (isFlyingOut.value) return;
          if (
            event.translationX <= SWIPE_THRESHOLD ||
            event.velocityX <= SWIPE_VELOCITY_THRESHOLD
          ) {
            if (reducedMotion) {
              scheduleOnRN(commitNextCard);
              return;
            }
            isFlyingOut.value = true;
            const remaining = Math.max(0, Math.abs(flyOutX - translateX.value));
            const duration = Math.max(
              170,
              Math.min(300, Math.round((remaining / Math.abs(flyOutX)) * 300)),
            );
            translateX.value = withTiming(
              flyOutX,
              { duration, easing: Easing.out(Easing.cubic) },
              (finished) => {
                if (finished) {
                  scheduleOnRN(commitNextCard);
                } else {
                  isFlyingOut.value = false;
                }
              },
            );
          } else {
            translateX.value = withSpring(0, motion.spring.mascot);
          }
        }),
    [commitNextCard, flyOutX, isFlyingOut, reducedMotion, translateX],
  );

  const frontCardStyle = useAnimatedStyle(() => {
    const absX = Math.abs(Math.min(0, translateX.value));
    const rotateDeg = interpolate(
      translateX.value,
      [-screenWidth, 0, 120],
      [-18, 0, 4],
      Extrapolation.CLAMP,
    );
    const arcY = interpolate(
      absX,
      [0, screenWidth],
      [0, 26],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      absX,
      [screenWidth * 0.55, Math.abs(flyOutX)],
      [1, 0],
      Extrapolation.CLAMP,
    );
    return {
      opacity,
      transform: [
        { translateX: translateX.value },
        { translateY: arcY },
        { rotate: `${rotateDeg}deg` },
      ],
    };
  });

  const nextCardStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      Math.abs(Math.min(0, translateX.value)),
      [0, screenWidth * 0.72],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return {
      opacity: interpolate(progress, [0, 1], [0.95, 1], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(progress, [0, 1], [16, 0], Extrapolation.CLAMP) },
        { scale: interpolate(progress, [0, 1], [0.94, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  const thirdCardStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      Math.abs(Math.min(0, translateX.value)),
      [0, screenWidth * 0.72],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return {
      opacity: interpolate(progress, [0, 1], [0.85, 0.95], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(progress, [0, 1], [30, 16], Extrapolation.CLAMP) },
        { scale: interpolate(progress, [0, 1], [0.88, 0.94], Extrapolation.CLAMP) },
      ],
    };
  });

  const handleSaveToSparkList = useCallback(() => {
    if (!currentCard || isCurrentSaved || isCreatingSparkItem) return;
    Haptics.selectionAsync();
    createSparkItemService(
      {
        title: currentCard.question,
        category: "Little Talk",
        visibility: isShared ? "Shared" : "Personal",
        notes: `Drawn from ${deck.name} deck.`,
      },
      () => {
        setSavedPromptIds((prev) => [...prev, currentCard.id]);
      },
    );
  }, [
    createSparkItemService,
    currentCard,
    deck.name,
    isCreatingSparkItem,
    isCurrentSaved,
    isShared,
  ]);

  const handleKeepInDiary = useCallback(() => {
    if (!currentCard) return;
    nav.navigate("AddDiaryEntry", {
      prefill: {
        title: deck.name,
        story: `${currentCard.question}\n\n`,
        visibility: isShared ? "Shared" : "Personal",
      },
    });
  }, [currentCard, deck.name, isShared, nav]);

  const handleShuffleReplay = useCallback(() => {
    Haptics.selectionAsync();
    setShuffleSeed((prev) => prev + 1);
    setCardIndex(0);
  }, []);

  const handleSwitchDeck = useCallback(() => {
    nav.goBack();
  }, [nav]);

  const handleCustomQuestion = useCallback(() => {
    nav.navigate("SparkMagic", { mode, initialKind: "question" });
  }, [mode, nav]);

  // shortcut: Alongio Plus paywall opens in subscription phase
  const handleOpenPlus = useCallback(() => {
    showToast("info", "Pillow Talk is included in Alongio Plus.");
  }, [showToast]);

  // Reset drag position synchronously on commit so promoted card never flashes.
  useLayoutEffect(() => {
    translateX.value = 0;
    isFlyingOut.value = false;
  }, [cardIndex, isFlyingOut, shuffleSeed, translateX]);

  const counterText = isComplete
    ? `${cards.length} / ${cards.length}`
    : `${Math.min(cardIndex + 1, cards.length)} / ${cards.length}`;

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader
        title={deck.name}
        right={
          <View
            style={[
              styles.counterPill,
              isComplete && styles.counterPillComplete,
            ]}
          >
            <Text style={styles.counterText}>{counterText}</Text>
          </View>
        }
      />

      {isComplete ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.completeContent,
            { paddingBottom: Math.max(insets.bottom, 24) + 12 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.completeCard}>
            <View style={styles.completeStage}>
              <MascotAnimation
                source={DECK_COMPLETE_LOTTIE}
                aspectRatio={350 / 240}
                borderRadius={0}
                isActive={isFocused && isComplete}
                tapToReplay
              />
              <View style={styles.completeBadgeWrap} pointerEvents="none">
                <View style={styles.completeBadge}>
                  <View pointerEvents="none">
                    <Svg width={13} height={13} viewBox="0 0 20 20">
                      <Path
                        d="M12.5 3.2 C8.5 3.6 5.5 7 5.5 11.1 C5.5 15.1 8.8 18 12.8 18 C14.6 18 16.2 17.3 17.4 16.2 C16.3 16.5 15.2 16.5 14 16.1 C10.9 15.1 9.3 11.7 10.3 8.5 C10.8 6.8 11.9 5.5 13.3 4.7 C13 4.1 12.8 3.6 12.5 3.2 Z"
                        fill={colors["ink"]}
                      />
                    </Svg>
                  </View>
                  <Text style={styles.badgeLabel}>
                    {`${deck.name.toUpperCase()} · COMPLETE`}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.completeCopy}>
              <Text style={styles.completeTitle}>
                {`You finished ${deck.name}!`}
              </Text>
              <Text style={styles.completeSubtitle}>
                {`All ${cards.length} cozy prompts drawn. Pick how you’d like to keep the night going.`}
              </Text>
            </View>
          </View>

          <View style={styles.completeActions}>
            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.inkCta}
              onPress={handleCustomQuestion}
              accessibilityRole="button"
              accessibilityLabel="Spark a custom question"
            >
              <View pointerEvents="none">
                <Svg width={15} height={15} viewBox="0 0 18 18">
                  <Path
                    d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                    fill={colors["yellow"]}
                  />
                </Svg>
              </View>
              <Text style={styles.inkCtaText}>Spark a custom question</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.greenCta}
              onPress={handleSwitchDeck}
              accessibilityRole="button"
              accessibilityLabel="Switch to another deck"
            >
              <View pointerEvents="none">
                <Svg width={18} height={16} viewBox="0 0 20 18">
                  <Rect
                    x={2}
                    y={4}
                    width={12}
                    height={12}
                    rx={3}
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                  />
                  <Path
                    d="M6 4 V3 C6 1.9 6.9 1 8 1 H16 C17.1 1 18 1.9 18 3 V11 C18 12.1 17.1 13 16 13 H14"
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                </Svg>
              </View>
              <Text style={styles.greenCtaText}>Switch to another deck</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.outlineCta}
              onPress={handleShuffleReplay}
              accessibilityRole="button"
              accessibilityLabel={`Shuffle and replay ${deck.name}`}
            >
              <Refresh2 size={18} color={colors["ink"]} />
              <Text style={styles.outlineCtaText}>
                {`Shuffle & replay ${deck.name}`}
              </Text>
            </PressableScale>
          </View>

          <PressableScale
            scaleTo={0.98}
            haptic
            style={styles.plusUpsellCard}
            onPress={handleOpenPlus}
            accessibilityRole="button"
            accessibilityLabel="Ready for Pillow Talk? Deeper late-night call prompts in Plus"
          >
            <View style={styles.upsellIconWell}>
              <View pointerEvents="none">
                <Svg width={18} height={18} viewBox="0 0 20 20">
                  <Path
                    d="M12.5 3.2 C8.5 3.6 5.5 7 5.5 11.1 C5.5 15.1 8.8 18 12.8 18 C14.6 18 16.2 17.3 17.4 16.2 C16.3 16.5 15.2 16.5 14 16.1 C10.9 15.1 9.3 11.7 10.3 8.5 C10.8 6.8 11.9 5.5 13.3 4.7 C13 4.1 12.8 3.6 12.5 3.2 Z"
                    fill={colors["ink"]}
                  />
                </Svg>
              </View>
            </View>

            <View style={styles.upsellCopy}>
              <Text style={styles.upsellTitle}>Ready for Pillow Talk?</Text>
              <Text style={styles.upsellSubtitle}>
                Deeper late-night call prompts in Plus
              </Text>
            </View>

            <View style={styles.upsellPlusPill}>
              <View pointerEvents="none">
                <Svg width={12} height={12} viewBox="0 0 18 18">
                  <Path
                    d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                    fill={colors["yellow"]}
                  />
                </Svg>
              </View>
              <Text style={styles.upsellPlusText}>Plus</Text>
            </View>
          </PressableScale>
        </ScrollView>
      ) : (
        <View
          style={[
            styles.drawBody,
            { paddingBottom: Math.max(insets.bottom, 20) + 12 },
          ]}
        >
          <View style={styles.deckStackWrap}>
            {thirdCard && (
              <Animated.View
                key={`third-${thirdCard.id}-${shuffleSeed}`}
                style={[styles.stackedLayer, styles.thirdLayer, thirdCardStyle]}
                pointerEvents="none"
              >
                <LiveDrawCardFace
                  deckName={deck.name}
                  deckIcon={deck.icon}
                  question={thirdCard.question}
                  isShared={isShared}
                  theme={getLiveDrawCardTheme(deck.accent, cardIndex + 2)}
                  interactive={false}
                />
              </Animated.View>
            )}

            {nextCard && (
              <Animated.View
                key={`next-${nextCard.id}-${shuffleSeed}`}
                style={[styles.stackedLayer, styles.nextLayer, nextCardStyle]}
                pointerEvents="none"
              >
                <LiveDrawCardFace
                  deckName={deck.name}
                  deckIcon={deck.icon}
                  question={nextCard.question}
                  isShared={isShared}
                  theme={getLiveDrawCardTheme(deck.accent, cardIndex + 1)}
                  interactive={false}
                />
              </Animated.View>
            )}

            {currentCard && (
              <GestureDetector gesture={panGesture}>
                <Animated.View
                  key={`front-${currentCard.id}-${shuffleSeed}`}
                  style={[styles.frontLayer, frontCardStyle]}
                >
                  <LiveDrawCardFace
                    deckName={deck.name}
                    deckIcon={deck.icon}
                    question={currentCard.question}
                    isShared={isShared}
                    theme={getLiveDrawCardTheme(deck.accent, cardIndex)}
                    interactive
                    onKeepInDiary={handleKeepInDiary}
                  />
                </Animated.View>
              </GestureDetector>
            )}
          </View>

          <View style={styles.bottomControls}>
            <View style={styles.controlsRow}>
              <PressableScale
                scaleTo={0.93}
                disabled={isCreatingSparkItem}
                style={[
                  styles.saveHeartBtn,
                  isCurrentSaved && styles.saveHeartBtnSaved,
                ]}
                onPress={handleSaveToSparkList}
                accessibilityRole="button"
                accessibilityLabel={
                  isCurrentSaved
                    ? "Saved to Spark List"
                    : "Save prompt to Spark List"
                }
              >
                <Heart size={20} color={colors["pink"]} variant="Bold" />
              </PressableScale>

              <PressableScale
                scaleTo={0.97}
                haptic
                containerStyle={styles.drawCtaWrap}
                style={styles.drawCtaBtn}
                onPress={handleDrawNext}
                accessibilityRole="button"
                accessibilityLabel="Draw next card"
              >
                <Text style={styles.drawCtaText}>Draw next card</Text>
                <ArrowUp
                  size={17}
                  color={colors["cream"]}
                  style={{ transform: [{ rotate: "45deg" }] }}
                />
              </PressableScale>
            </View>

            <Text style={styles.swipeHint}>
              Swipe card left or tap Draw next card
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default LiveDrawMode;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  counterPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  counterPillComplete: {
    backgroundColor: colors["green"],
  },
  counterText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  drawBody: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    justifyContent: "space-between",
  },
  deckStackWrap: {
    position: "relative",
    height: 476,
  },
  stackedLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  thirdLayer: {
    zIndex: 1,
  },
  nextLayer: {
    zIndex: 2,
  },
  frontLayer: {
    position: "relative",
    zIndex: 3,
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
  badgeLabel: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  bottomControls: {
    gap: 10,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  saveHeartBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  saveHeartBtnSaved: {
    backgroundColor: colors["yellow"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  drawCtaWrap: {
    flex: 1,
  },
  drawCtaBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  drawCtaText: {
    fontFamily: "DMBold",
    fontSize: 15.5,
    color: colors["cream"],
  },
  swipeHint: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["muted"],
    textAlign: "center",
  },
  scroll: {
    flex: 1,
  },
  completeContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 14,
  },
  completeCard: {
    borderRadius: 26,
    backgroundColor: colors["indigo"],
    overflow: "hidden",
    paddingBottom: 22,
  },
  completeStage: {
    position: "relative",
  },
  completeBadgeWrap: {
    position: "absolute",
    top: 16,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  completeBadge: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  completeCopy: {
    paddingHorizontal: 20,
    marginTop: -6,
    alignItems: "center",
    gap: 6,
  },
  completeTitle: {
    fontFamily: "SpaceBold",
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.55,
    color: colors["ink"],
    textAlign: "center",
  },
  completeSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
    textAlign: "center",
    paddingHorizontal: 10,
  },
  completeActions: {
    gap: 10,
  },
  inkCta: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  inkCtaText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  greenCta: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["green"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  greenCtaText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  outlineCta: {
    height: 54,
    borderRadius: 27,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  outlineCtaText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  plusUpsellCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  upsellIconWell: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  upsellCopy: {
    flex: 1,
    gap: 2,
  },
  upsellTitle: {
    fontFamily: "SpaceBold",
    fontSize: 15.5,
    color: colors["ink"],
  },
  upsellSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    lineHeight: 17,
    color: colors["muted"],
  },
  upsellPlusPill: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  upsellPlusText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["cream"],
  },
});
