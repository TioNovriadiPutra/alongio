import { StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { ArrowLeft, Edit2, Refresh } from "iconsax-react-nativejs";
import { MascotAnimation, PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";

const EMPTY_STATE_LOTTIE = require("@src/assets/animations/diary-state-empty.json");
const CONNECT_STATE_LOTTIE = require("@src/assets/animations/diary-state-connect.json");
const PENDING_STATE_LOTTIE = require("@src/assets/animations/diary-state-pending.json");

type DiaryStateVariant = "empty" | "error" | "connect" | "pending";

type Props = {
  variant: DiaryStateVariant;
  isActive?: boolean;
  onAction: () => void;
};

const STATE_CONFIG: Record<
  DiaryStateVariant,
  {
    panelBg: string;
    heading: string;
    copy: string;
    ctaLabel: string;
    ctaBg: string;
    ctaWidth: number;
    gap: number;
    lottie?: number;
  }
> = {
  empty: {
    panelBg: colors["yellow"],
    heading: "Your first little memory",
    copy: "A feeling, a funny detail, or a quiet moment. It all belongs here.",
    ctaLabel: "Write an entry",
    ctaBg: colors["lavender"],
    ctaWidth: 164,
    gap: 12,
    lottie: EMPTY_STATE_LOTTIE,
  },
  error: {
    panelBg: colors["yellow"],
    heading: "We couldn’t open your diary",
    copy: "Your entries are still yours. Try opening the diary again.",
    ctaLabel: "Try again",
    ctaBg: colors["pink"],
    ctaWidth: 164,
    gap: 12,
  },
  connect: {
    panelBg: colors["lavender"],
    heading: "Make room for two",
    copy: "Connect with a partner from the Us tab to keep shared memories here. Your personal diary stays private.",
    ctaLabel: "Back to personal",
    ctaBg: colors["pink"],
    ctaWidth: 182,
    gap: 16,
    lottie: CONNECT_STATE_LOTTIE,
  },
  pending: {
    panelBg: colors["lavender"],
    heading: "Waiting for your partner",
    copy: "Your shared diary opens after your partner accepts the invitation. You can still use your personal diary.",
    ctaLabel: "Go to personal",
    ctaBg: colors["pink"],
    ctaWidth: 182,
    gap: 16,
    lottie: PENDING_STATE_LOTTIE,
  },
};

const DiaryStateCard = ({ variant, isActive = true, onAction }: Props) => {
  const isFocused = useIsFocused();
  const config = STATE_CONFIG[variant];

  return (
    <View style={[styles.container, { gap: config.gap }]}>
      <View style={[styles.artPanel, { backgroundColor: config.panelBg }]}>
        {config.lottie ? (
          <MascotAnimation
            key={variant}
            source={config.lottie}
            aspectRatio={350 / 132}
            borderRadius={20}
            isActive={isFocused && isActive}
            tapToReplay
          />
        ) : (
          <View pointerEvents="none">
            <Svg
              width={350}
              height={132}
              viewBox="0 0 350 132"
              accessible={false}
            >
              <Circle cx={264} cy={72} r={59} fill={colors["pink"]} />
              <Path
                d="M73 21 C73 31 78 36 88 36 C78 36 73 41 73 51 C73 41 68 36 58 36 C68 36 73 31 73 21 Z"
                fill={colors["ink"]}
              />
              <Path
                d="M296 83 C296 89 299 92 305 92 C299 92 296 95 296 101 C296 95 293 92 287 92 C293 92 296 89 296 83 Z"
                fill={colors["ink"]}
              />
              <Rect
                x={0}
                y={0}
                width={83}
                height={83}
                rx={16}
                fill={colors["cream"]}
                stroke={colors["ink"]}
                strokeWidth={1.6}
                transform="matrix(0.99 0.16 -0.16 0.99 140 18.02)"
              />
              <Path
                d="M149 78 L169 66 L186 80 L206 67"
                fill="none"
                stroke={colors["ink"]}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <G transform="translate(160 36.72) scale(0.8)">
                <Path
                  d="M15 27.28 C10 23.28 0 15.28 0 7.28 C0 -0.72 10 -2.72 15 4.28 C21 -2.72 30 -0.72 30 7.28 C30 15.28 20 23.28 15 27.28 Z"
                  fill={colors["pink"]}
                  stroke={colors["ink"]}
                  strokeWidth={1.6}
                  strokeLinejoin="round"
                />
              </G>
            </Svg>
          </View>
        )}
      </View>

      <Text style={styles.heading}>{config.heading}</Text>

      <Text style={styles.copy}>{config.copy}</Text>

      <PressableScale
        scaleTo={0.97}
        haptic
        style={[
          styles.ctaButton,
          { backgroundColor: config.ctaBg, minWidth: config.ctaWidth },
        ]}
        onPress={onAction}
        accessibilityRole="button"
        accessibilityLabel={config.ctaLabel}
      >
        {variant === "empty" && <Edit2 size={18} color={colors["ink"]} />}
        {variant === "error" && <Refresh size={18} color={colors["ink"]} />}
        {(variant === "connect" || variant === "pending") && (
          <ArrowLeft size={18} color={colors["ink"]} />
        )}
        <Text style={styles.ctaLabel}>{config.ctaLabel}</Text>
      </PressableScale>
    </View>
  );
};

export default DiaryStateCard;

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-start",
  },
  artPanel: {
    width: "100%",
    minHeight: 132,
    borderRadius: 20,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  copy: {
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  ctaButton: {
    height: 48,
    borderRadius: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
});
