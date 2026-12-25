import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";

type DailySparkSealedInviteProps = {
  inviteCode: string | null;
  isBusy?: boolean;
  bottomInset: number;
  onShareInvite: () => void;
  onCopyInvite: () => void;
  onEditAnswer?: () => void;
};

const DailySparkSealedInvite = ({
  inviteCode,
  isBusy = false,
  bottomInset,
  onShareInvite,
  onCopyInvite,
  onEditAnswer,
}: DailySparkSealedInviteProps) => {
  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(bottomInset, 20) + 12 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.artCard}>
        <View style={styles.orbitTopRight} pointerEvents="none" />
        <View style={styles.orbitBottomLeft} pointerEvents="none" />

        <View pointerEvents="none">
          <Svg width={296} height={196} viewBox="0 0 296 196">
            <Path
              d="M36 30 Q37.2 38.8 46 40 Q37.2 41.2 36 50 Q34.8 41.2 26 40 Q34.8 38.8 36 30 Z"
              fill={colors["cream"]}
            />
            <Circle cx={264} cy={104} r={7.5} fill={colors["pink"]} />
            <Path
              d="M252 132 Q252.8 138.2 259 139 Q252.8 139.8 252 146 Q251.2 139.8 245 139 Q251.2 138.2 252 132 Z"
              fill={colors["ink"]}
            />

            <Rect
              x={0}
              y={0}
              width={92}
              height={120}
              rx={16}
              fill={colors["indigo"]}
              stroke={colors["ink"]}
              strokeWidth={2.2}
              transform="matrix(0.9781 0.2079 -0.2079 0.9781 84 26)"
            />

            <Rect
              x={0}
              y={0}
              width={106}
              height={130}
              rx={16}
              fill={colors["cream"]}
              stroke={colors["ink"]}
              strokeWidth={2.2}
              transform="matrix(0.9945 -0.1045 0.1045 0.9945 110 30)"
            />

            <Rect
              x={136}
              y={54}
              width={56}
              height={7}
              rx={3.5}
              fill={colors["lavender"]}
            />
            <Rect
              x={136}
              y={67}
              width={44}
              height={7}
              rx={3.5}
              fill={colors["lavender"]}
            />
            <Rect
              x={136}
              y={128}
              width={54}
              height={7}
              rx={3.5}
              fill={colors["lavender"]}
            />

            <Circle
              cx={166}
              cy={96}
              r={24}
              fill={colors["yellow"]}
              stroke={colors["ink"]}
              strokeWidth={2}
            />
            <Path
              d="M159.5 95.5 V91.5 C159.5 87.9 162.4 85 166 85 C169.6 85 172.5 87.9 172.5 91.5 V95.5"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2.1}
              strokeLinecap="round"
            />
            <Rect
              x={156.5}
              y={95.5}
              width={19}
              height={13.5}
              rx={3.5}
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2.1}
            />

            <Circle
              cx={64}
              cy={128}
              r={21}
              fill={colors["pink"]}
              stroke={colors["ink"]}
              strokeWidth={2}
            />
            <Circle cx={58} cy={124.5} r={2} fill={colors["ink"]} />
            <Circle cx={70} cy={124.5} r={2} fill={colors["ink"]} />
            <Path
              d="M59 132 C61.5 135.5 66.5 135.5 69 132"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={1.9}
              strokeLinecap="round"
            />
          </Svg>
        </View>
      </View>

      <View style={styles.copyBlock}>
        <Text style={styles.eyebrow}>FIRST SPARK SEALED</Text>
        <Text style={styles.title}>Sealed & waiting for two.</Text>
        <Text style={styles.description}>
          Your answer is tucked safely away. Send your invite so your partner
          can answer and unlock both cards right away.
        </Text>
      </View>

      <View style={styles.previewCard}>
        <View style={styles.previewHeader}>
          <Text style={styles.previewEyebrow}>INVITE MESSAGE PREVIEW</Text>
          {inviteCode && (
            <View style={styles.codeBadge}>
              <Text style={styles.codeBadgeText}>{inviteCode}</Text>
            </View>
          )}
        </View>
        <Text style={styles.previewQuote}>
          “I just answered a secret question about us on Alongio — answer yours
          to unlock mine!”
        </Text>
      </View>

      {onEditAnswer && (
        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.editLink}
          onPress={onEditAnswer}
          accessibilityRole="button"
          accessibilityLabel="Edit my sealed answer"
        >
          <Text style={styles.editLinkText}>Edit my sealed answer</Text>
        </PressableScale>
      )}

      <View style={styles.spacer} />

      <View style={styles.actions}>
        <PressableScale
          scaleTo={0.97}
          haptic={!isBusy}
          disabled={isBusy}
          style={[styles.primaryButton, isBusy && styles.disabled]}
          onPress={onShareInvite}
          accessibilityRole="button"
          accessibilityLabel="Share invite to unlock"
        >
          {isBusy ? (
            <ActivityIndicator size="small" color={colors["cream"]} />
          ) : (
            <Text style={styles.primaryText}>Share invite to unlock</Text>
          )}
        </PressableScale>

        <PressableScale
          scaleTo={0.97}
          haptic={!isBusy}
          disabled={isBusy}
          style={[styles.secondaryButton, isBusy && styles.disabled]}
          onPress={onCopyInvite}
          accessibilityRole="button"
          accessibilityLabel="Copy invite link"
        >
          <Text style={styles.secondaryText}>Copy invite link</Text>
        </PressableScale>
      </View>
    </ScrollView>
  );
};

export default DailySparkSealedInvite;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 16,
  },
  artCard: {
    position: "relative",
    height: 214,
    borderRadius: 24,
    backgroundColor: colors["green"],
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  orbitTopRight: {
    position: "absolute",
    top: -36,
    right: -30,
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: colors["yellow"],
  },
  orbitBottomLeft: {
    position: "absolute",
    bottom: -48,
    left: -34,
    width: 142,
    height: 142,
    borderRadius: 71,
    backgroundColor: colors["indigo"],
  },
  copyBlock: {
    gap: 6,
  },
  eyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 28,
    lineHeight: 33,
    letterSpacing: -0.6,
    color: colors["ink"],
  },
  description: {
    fontFamily: "DMRegular",
    fontSize: 14.5,
    lineHeight: 21,
    color: colors["muted"],
  },
  previewCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 16,
    gap: 8,
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  previewEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors["muted"],
  },
  codeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: colors["cream"],
  },
  codeBadgeText: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors["ink"],
  },
  previewQuote: {
    fontFamily: "DMMedium",
    fontSize: 15,
    lineHeight: 22,
    color: colors["ink"],
  },
  editLink: {
    alignSelf: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  editLinkText: {
    fontFamily: "DMBold",
    fontSize: 13.5,
    color: colors["muted"],
  },
  spacer: {
    flex: 1,
    minHeight: 8,
  },
  actions: {
    gap: 10,
  },
  primaryButton: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  secondaryButton: {
    height: 54,
    borderRadius: 27,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  disabled: {
    opacity: 0.7,
  },
});
