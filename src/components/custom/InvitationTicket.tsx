import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Copy } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";

type InvitationTicketProps = {
  code: string;
  copied?: boolean;
  onCopy: () => void;
};

const InvitationTicket = ({
  code,
  copied = false,
  onCopy,
}: InvitationTicketProps) => {
  return (
    <View style={styles.ticket}>
      <View style={[styles.cutout, styles.cutoutLeft]} pointerEvents="none" />
      <View style={[styles.cutout, styles.cutoutRight]} pointerEvents="none" />

      <Text style={styles.caption}>YOUR INVITATION CODE</Text>

      <Text style={styles.code} selectable>
        {code}
      </Text>

      <PressableScale
        scaleTo={0.96}
        haptic
        style={styles.copyButton}
        onPress={onCopy}
        accessibilityRole="button"
        accessibilityLabel={
          copied ? "Invitation code copied" : `Copy invitation code ${code}`
        }
      >
        {copied ? (
          <View pointerEvents="none">
            <Svg width={18} height={14} viewBox="0 0 18 14">
              <Path
                d="M2 7.2 L6.8 12 L16 2"
                stroke={colors["ink"]}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          </View>
        ) : (
          <Copy size={18} color={colors["ink"]} />
        )}

        <Text style={styles.copyLabel}>{copied ? "Copied" : "Copy code"}</Text>
      </PressableScale>
    </View>
  );
};

export default InvitationTicket;

const styles = StyleSheet.create({
  ticket: {
    position: "relative",
    minHeight: 146,
    borderRadius: 20,
    backgroundColor: colors["yellow"],
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 14,
    overflow: "hidden",
    gap: 8,
  },
  cutout: {
    position: "absolute",
    top: 59,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors["cream"],
  },
  cutoutLeft: {
    left: -12,
  },
  cutoutRight: {
    right: -12,
  },
  caption: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  code: {
    fontFamily: "SpaceBold",
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: 3,
    color: colors["ink"],
  },
  copyButton: {
    alignSelf: "flex-start",
    minWidth: 132,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  copyLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
});
