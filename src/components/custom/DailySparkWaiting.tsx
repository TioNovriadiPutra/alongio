import { ScrollView, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";

type DailySparkWaitingProps = {
  dateLabel: string;
  question: string;
  myName: string;
  myAnswer: string;
  partnerName: string;
  bottomInset: number;
  onEdit: () => void;
  onNudge: () => void;
};

const DailySparkWaiting = ({
  dateLabel,
  question,
  myName,
  myAnswer,
  partnerName,
  bottomInset,
  onEdit,
  onNudge,
}: DailySparkWaitingProps) => {
  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(bottomInset, 20) + 12 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.questionCard}>
        <Text style={styles.questionEyebrow}>{`TODAY · ${dateLabel}`}</Text>
        <Text style={styles.questionText}>{question}</Text>
      </View>

      <View style={styles.myAnswerCard}>
        <View style={styles.myAnswerHeader}>
          <View style={styles.myAuthorRow}>
            <View style={styles.pinkDot} />
            <Text style={styles.authorLabel}>
              {`${myName.toUpperCase()} · ANSWERED`}
            </Text>
          </View>

          <PressableScale
            scaleTo={0.94}
            haptic
            style={styles.editButton}
            onPress={onEdit}
            accessibilityRole="button"
            accessibilityLabel="Edit my answer"
          >
            <Text style={styles.editText}>Edit</Text>
          </PressableScale>
        </View>

        <Text style={styles.myAnswerText}>{myAnswer}</Text>
      </View>

      <View style={styles.sealedCard}>
        <View style={styles.sealedArtTopRight} pointerEvents="none">
          <Svg width={116} height={116} viewBox="0 0 116 116">
            <Circle cx={92} cy={18} r={54} fill={colors["yellow"]} />
            <Rect
              x={0}
              y={0}
              width={44}
              height={42}
              rx={11}
              fill={colors["yellow"]}
              stroke={colors["ink"]}
              strokeWidth={1.9}
              transform="matrix(0.9848 -0.1736 0.1736 0.9848 50 56)"
            />
            <Circle cx={68} cy={72} r={2.1} fill={colors["ink"]} />
            <Circle cx={80} cy={70} r={2.1} fill={colors["ink"]} />
            <Path
              d="M69.5 79 C72.5 82.5 78 82 80.5 77.5"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={1.9}
              strokeLinecap="round"
            />
          </Svg>
        </View>

        <View style={styles.sealedSparkle} pointerEvents="none">
          <Svg width={22} height={22} viewBox="0 0 22 22">
            <Path
              d="M11 1 Q12.1 9.6 21 11 Q12.1 12.4 11 21 Q9.9 12.4 1 11 Q9.9 9.6 11 1 Z"
              fill={colors["cream"]}
            />
          </Svg>
        </View>

        <View style={styles.sealedBadge}>
          <View style={styles.yellowSquareDot} />
          <Text style={styles.sealedBadgeText}>
            {`${partnerName.toUpperCase()} · SEALED`}
          </Text>
        </View>

        <View style={styles.lockWell} pointerEvents="none">
          <Svg width={26} height={26} viewBox="0 0 24 24">
            <Path
              d="M7.5 11.2 V7.8 C7.5 5.3 9.5 3.3 12 3.3 C14.5 3.3 16.5 5.3 16.5 7.8 V11.2"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2.1}
              strokeLinecap="round"
            />
            <Rect
              x={5}
              y={11.2}
              width={14}
              height={9.8}
              rx={2.8}
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2.1}
            />
          </Svg>
        </View>

        <View style={styles.redactedWide} />
        <View style={styles.redactedShort} />

        <Text style={styles.waitingTitle}>
          {`Waiting for ${partnerName} to reply`}
        </Text>
        <Text style={styles.waitingSubtitle}>
          {`Both cards unlock automatically the moment ${partnerName} answers today’s spark.`}
        </Text>
      </View>

      <View style={styles.spacer} />

      <View style={styles.footer}>
        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.nudgeButton}
          onPress={onNudge}
          accessibilityRole="button"
          accessibilityLabel="Send a gentle nudge"
        >
          <View pointerEvents="none">
            <Svg width={15} height={15} viewBox="0 0 18 18">
              <Path
                d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                fill={colors["ink"]}
              />
            </Svg>
          </View>
          <Text style={styles.nudgeText}>Send a gentle nudge</Text>
        </PressableScale>

        <Text style={styles.nudgeCaption}>
          One warm reminder — never pushy.
        </Text>
      </View>
    </ScrollView>
  );
};

export default DailySparkWaiting;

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
  questionCard: {
    borderRadius: 20,
    backgroundColor: colors["yellow"],
    padding: 16,
    gap: 6,
  },
  questionEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  questionText: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.45,
    color: colors["ink"],
  },
  myAnswerCard: {
    borderRadius: 20,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    padding: 16,
    gap: 10,
  },
  myAnswerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  myAuthorRow: {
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
  authorLabel: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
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
  myAnswerText: {
    fontFamily: "DMRegular",
    fontSize: 15.5,
    lineHeight: 22,
    color: colors["ink"],
  },
  sealedCard: {
    position: "relative",
    borderRadius: 24,
    backgroundColor: colors["indigo"],
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 24,
    alignItems: "center",
    overflow: "hidden",
  },
  sealedArtTopRight: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  sealedSparkle: {
    position: "absolute",
    right: 26,
    bottom: 66,
  },
  sealedBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  yellowSquareDot: {
    width: 13,
    height: 13,
    borderRadius: 4,
    backgroundColor: colors["yellow"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  sealedBadgeText: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  lockWell: {
    marginTop: 22,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["yellow"],
    borderWidth: 1.8,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  redactedWide: {
    marginTop: 16,
    width: "66%",
    height: 10,
    borderRadius: 5,
    backgroundColor: colors["lavender"],
    opacity: 0.85,
  },
  redactedShort: {
    marginTop: 8,
    width: "46%",
    height: 10,
    borderRadius: 5,
    backgroundColor: colors["lavender"],
    opacity: 0.7,
  },
  waitingTitle: {
    marginTop: 18,
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.4,
    color: colors["ink"],
    textAlign: "center",
  },
  waitingSubtitle: {
    marginTop: 6,
    fontFamily: "DMRegular",
    fontSize: 13.5,
    lineHeight: 19,
    color: colors["ink"],
    textAlign: "center",
    maxWidth: 276,
  },
  spacer: {
    flex: 1,
    minHeight: 12,
  },
  footer: {
    gap: 8,
  },
  nudgeButton: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["green"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nudgeText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  nudgeCaption: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["muted"],
    textAlign: "center",
  },
});
