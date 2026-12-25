import { ScrollView, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Calendar, Heart } from "iconsax-react-nativejs";
import { MascotAnimation, PressableScale } from "@src/components/shared";
import {
  formatPartnerReactionBadge,
  SPARK_REACTIONS,
  SparkReactionValue,
  SparkSpaceTab,
} from "@src/interfaces/sparkInterface";
import { colors } from "@src/styles/colors";

const REVEAL_LOTTIE = require("@src/assets/animations/sparks-reveal-celebration.json");

type DailySparkRevealProps = {
  mode: SparkSpaceTab;
  question: string;
  myName: string;
  myAnswer: string;
  partnerName: string;
  partnerAnswer: string | null;
  partnerReactionOnMine: string | null;
  myReactionOnPartner: string | null;
  aiReflection: string | null;
  playCelebration: boolean;
  isReacting?: boolean;
  bottomInset: number;
  onReact: (reaction: SparkReactionValue) => void;
  onEditPersonal?: () => void;
  onKeepInDiary: () => void;
  onPlanFollowUp: () => void;
};

const DailySparkReveal = ({
  mode,
  question,
  myName,
  myAnswer,
  partnerName,
  partnerAnswer,
  partnerReactionOnMine,
  myReactionOnPartner,
  aiReflection,
  playCelebration,
  isReacting = false,
  bottomInset,
  onReact,
  onEditPersonal,
  onKeepInDiary,
  onPlanFollowUp,
}: DailySparkRevealProps) => {
  const isShared = mode === "shared";
  const partnerBadge = formatPartnerReactionBadge(
    partnerName,
    partnerReactionOnMine,
  );

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(bottomInset, 20) + 12 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroCard}>
        <View style={styles.heroArt} pointerEvents="none">
          <Svg width={136} height={132} viewBox="0 0 136 132">
            <Circle cx={108} cy={38} r={54} fill={colors["yellow"]} />
            <Path
              d="M36 22 Q37 30 45 31 Q37 32 36 40 Q35 32 27 31 Q35 30 36 22 Z"
              fill={colors["cream"]}
            />
            {isShared ? (
              <>
                <Circle
                  cx={66}
                  cy={68}
                  r={21}
                  fill={colors["pink"]}
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                />
                <Circle cx={60} cy={64.5} r={2} fill={colors["ink"]} />
                <Circle cx={71.5} cy={64.5} r={2} fill={colors["ink"]} />
                <Path
                  d="M61 72.5 C63.5 76 68.5 76 71 72.5"
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
                <Rect
                  x={0}
                  y={0}
                  width={40}
                  height={38}
                  rx={10}
                  fill={colors["yellow"]}
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  transform="matrix(0.9848 -0.1736 0.1736 0.9848 78 58)"
                />
                <Circle cx={95} cy={72.5} r={2} fill={colors["ink"]} />
                <Circle cx={106.5} cy={70.5} r={2} fill={colors["ink"]} />
                <Path
                  d="M96.5 79 C99.5 82.5 104.5 82 107 77.5"
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <Circle
                  cx={92}
                  cy={66}
                  r={23}
                  fill={colors["pink"]}
                  stroke={colors["ink"]}
                  strokeWidth={1.8}
                />
                <Circle cx={85} cy={62} r={2} fill={colors["ink"]} />
                <Circle cx={99} cy={62} r={2} fill={colors["ink"]} />
                <Path
                  d="M86.5 70 C89.5 74 94.5 74 97.5 70"
                  fill="none"
                  stroke={colors["ink"]}
                  strokeWidth={1.9}
                  strokeLinecap="round"
                />
              </>
            )}
          </Svg>
        </View>

        <Text style={styles.heroEyebrow}>
          {isShared ? "TODAY · UNLOCKED TOGETHER" : "TODAY · SAVED PRIVATELY"}
        </Text>
        <Text style={styles.heroQuestion}>{question}</Text>
      </View>

      {isShared && playCelebration && (
        <View style={styles.celebrationWrap}>
          <MascotAnimation
            source={REVEAL_LOTTIE}
            aspectRatio={350 / 160}
            borderRadius={20}
            tapToReplay
          />
        </View>
      )}

      <View style={styles.myCard}>
        <View style={styles.cardHeader}>
          <View style={styles.authorRow}>
            <View style={styles.pinkDot} />
            <Text style={styles.authorText}>{myName.toUpperCase()}</Text>
          </View>

          {partnerBadge ? (
            <View style={styles.partnerReactPill}>
              <Heart size={13} color={colors["pink"]} variant="Bold" />
              <Text style={styles.partnerReactText}>{partnerBadge}</Text>
            </View>
          ) : !isShared && onEditPersonal ? (
            <PressableScale
              scaleTo={0.94}
              haptic
              style={styles.editButton}
              onPress={onEditPersonal}
              accessibilityRole="button"
              accessibilityLabel="Edit my answer"
            >
              <Text style={styles.editText}>Edit</Text>
            </PressableScale>
          ) : null}
        </View>

        <Text style={styles.answerText}>{myAnswer}</Text>
      </View>

      {isShared && partnerAnswer && (
        <View style={styles.partnerCard}>
          <View style={styles.authorRow}>
            <View style={styles.yellowSquareDot} />
            <Text style={styles.authorText}>{partnerName.toUpperCase()}</Text>
          </View>

          <Text style={styles.answerText}>{partnerAnswer}</Text>

          <View style={styles.reactionRow}>
            {SPARK_REACTIONS.map((reaction) => {
              const isSelected = myReactionOnPartner === reaction;
              return (
                <PressableScale
                  key={reaction}
                  scaleTo={0.94}
                  haptic
                  disabled={isReacting}
                  style={[
                    styles.reactionChip,
                    isSelected
                      ? styles.reactionChipActive
                      : styles.reactionChipIdle,
                  ]}
                  onPress={() => onReact(reaction)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`React ${reaction}`}
                >
                  {reaction === "Love this" && (
                    <Heart size={13} color={colors["pink"]} variant="Bold" />
                  )}
                  {reaction === "So true" && (
                    <View pointerEvents="none">
                      <Svg width={12} height={12} viewBox="0 0 12 12">
                        <Path
                          d="M6 0.5 Q6.5 5.2 11.5 6 Q6.5 6.8 6 11.5 Q5.5 6.8 0.5 6 Q5.5 5.2 6 0.5 Z"
                          fill={colors["indigo"]}
                        />
                      </Svg>
                    </View>
                  )}
                  <Text style={styles.reactionLabel}>{reaction}</Text>
                </PressableScale>
              );
            })}
          </View>
        </View>
      )}

      {aiReflection && (
        <View style={styles.reflectionCard}>
          <View style={styles.reflectionHeader}>
            <View style={styles.reflectionTitleRow}>
              <View pointerEvents="none">
                <Svg width={13} height={13} viewBox="0 0 18 18">
                  <Path
                    d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                    fill={colors["ink"]}
                  />
                </Svg>
              </View>
              <Text style={styles.reflectionEyebrow}>SPARK REFLECTION</Text>
            </View>

            <View style={styles.plusBadge}>
              <Text style={styles.plusText}>PLUS</Text>
            </View>
          </View>

          <Text style={styles.reflectionBody}>{aiReflection}</Text>
        </View>
      )}

      <View style={styles.actions}>
        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.diaryButton}
          onPress={onKeepInDiary}
          accessibilityRole="button"
          accessibilityLabel="Keep in Heart Diary"
        >
          <Heart size={18} color={colors["pink"]} variant="Bold" />
          <Text style={styles.diaryButtonText}>Keep in Heart Diary</Text>
        </PressableScale>

        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.planButton}
          onPress={onPlanFollowUp}
          accessibilityRole="button"
          accessibilityLabel="Plan a tiny follow-up"
        >
          <Calendar size={18} color={colors["ink"]} />
          <Text style={styles.planButtonText}>Plan a tiny follow-up</Text>
        </PressableScale>
      </View>
    </ScrollView>
  );
};

export default DailySparkReveal;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 14,
  },
  heroCard: {
    position: "relative",
    minHeight: 128,
    borderRadius: 24,
    backgroundColor: colors["green"],
    padding: 18,
    overflow: "hidden",
    gap: 8,
  },
  heroArt: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  heroQuestion: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.45,
    color: colors["ink"],
    paddingRight: 96,
  },
  celebrationWrap: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: colors["green"],
  },
  myCard: {
    borderRadius: 20,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    padding: 16,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pinkDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors["pink"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  yellowSquareDot: {
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: colors["yellow"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  authorText: {
    fontFamily: "DMBold",
    fontSize: 11.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  partnerReactPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors["yellow"],
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  partnerReactText: {
    fontFamily: "DMBold",
    fontSize: 11.5,
    color: colors["ink"],
  },
  editButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginVertical: -6,
    marginRight: -8,
  },
  editText: {
    fontFamily: "DMBold",
    fontSize: 13.5,
    color: colors["ink"],
  },
  answerText: {
    fontFamily: "DMRegular",
    fontSize: 15.5,
    lineHeight: 22,
    color: colors["ink"],
  },
  partnerCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 16,
    gap: 12,
  },
  reactionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  reactionChip: {
    height: 36,
    paddingHorizontal: 13,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  reactionChipActive: {
    backgroundColor: colors["yellow"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  reactionChipIdle: {
    backgroundColor: colors["cream"],
  },
  reactionLabel: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["ink"],
  },
  reflectionCard: {
    borderRadius: 20,
    backgroundColor: colors["yellow"],
    padding: 16,
    gap: 8,
  },
  reflectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  reflectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  reflectionEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  plusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors["ink"],
  },
  plusText: {
    fontFamily: "DMBold",
    fontSize: 10,
    letterSpacing: 0.7,
    color: colors["cream"],
  },
  reflectionBody: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 20,
    color: colors["ink"],
  },
  actions: {
    marginTop: 6,
    gap: 10,
  },
  diaryButton: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  diaryButtonText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  planButton: {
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
  planButtonText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
