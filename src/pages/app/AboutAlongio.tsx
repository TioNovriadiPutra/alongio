import { useCallback } from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import {
  ArrowRight2,
  Code1,
  InfoCircle,
  ShieldTick,
} from "iconsax-react-nativejs";
import { BackButton, PressableScale } from "@src/components/shared";
import { MeProfileAvatar } from "@src/components/custom";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

const GITHUB_URL = "https://github.com/TioNovriadiPutra";

const AboutAlongio = () => {
  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();

  const handleBack = useCallback(() => {
    nav.goBack();
  }, [nav]);

  const handleOpenGitHub = useCallback(async () => {
    try {
      await Linking.openURL(GITHUB_URL);
    } catch {
      showToast("failed", "Couldn't open link right now.");
    }
  }, [showToast]);

  const handleOpenPrivacy = useCallback(() => {
    nav.navigate("PrivacySettings");
  }, [nav]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <View style={styles.header}>
        <BackButton onPress={handleBack} />
        <Text style={styles.headerTitle}>About Alongio</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandCard}>
          <View style={styles.warmOrbit} pointerEvents="none" />
          <MeProfileAvatar size={136} />
        </View>

        <View style={styles.introBlock}>
          <View style={styles.wordmarkRow}>
            <Text style={styles.wordmark}>alongio</Text>
            <View style={styles.wordmarkDot} />
          </View>

          <Text style={styles.tagline}>A little more together</Text>

          <Text style={styles.description}>
            A calm companion for the little plans, memories, and meals that make
            a day yours.
          </Text>
        </View>

        <View style={styles.founderCard}>
          <View style={styles.founderOrbit} pointerEvents="none" />

          <Svg
            width={14}
            height={14}
            viewBox="0 0 14 14"
            style={styles.founderStar}
            pointerEvents="none"
          >
            <Path
              d="M7 0 C7 4.67 9.33 7 14 7 C9.33 7 7 9.33 7 14 C7 9.33 4.67 7 0 7 C4.67 7 7 4.67 7 0 Z"
              fill={colors["ink"]}
            />
          </Svg>

          <Text style={styles.founderEyebrow}>CRAFTED BY</Text>
          <Text style={styles.founderName}>Tio Novriadi Putra</Text>
          <Text style={styles.founderRole}>Founder & Mobile Developer</Text>
          <Text style={styles.founderNote}>
            Designed and built independently with care—so everyday routines feel
            softer and calmer.
          </Text>
        </View>

        <View style={styles.linksGroup}>
          <Text style={styles.sectionTitle}>App & links</Text>

          <View style={styles.linkRow}>
            <View
              style={[styles.iconBadge, { backgroundColor: colors["green"] }]}
            >
              <InfoCircle size={20} color={colors["ink"]} />
            </View>

            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Version</Text>
              <Text style={styles.rowDetail}>Alongio mobile app</Text>
            </View>

            <Text style={styles.versionTag}>v1.0.0</Text>
          </View>

          <PressableScale
            scaleTo={0.98}
            haptic
            style={styles.linkRow}
            onPress={handleOpenGitHub}
            accessibilityRole="link"
            accessibilityLabel="GitHub, github.com/TioNovriadiPutra"
          >
            <View
              style={[styles.iconBadge, { backgroundColor: colors["indigo"] }]}
            >
              <Code1 size={20} color={colors["ink"]} />
            </View>

            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>GitHub</Text>
              <Text style={styles.rowDetail}>github.com/TioNovriadiPutra</Text>
            </View>

            <ArrowRight2 size={18} color={colors["ink"]} />
          </PressableScale>

          <PressableScale
            scaleTo={0.98}
            haptic
            style={styles.linkRow}
            onPress={handleOpenPrivacy}
            accessibilityRole="button"
            accessibilityLabel="Privacy & data, How Alongio keeps your space private"
          >
            <View
              style={[styles.iconBadge, { backgroundColor: colors["yellow"] }]}
            >
              <ShieldTick size={20} color={colors["ink"]} />
            </View>

            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Privacy & data</Text>
              <Text style={styles.rowDetail}>
                How Alongio keeps your space private
              </Text>
            </View>

            <ArrowRight2 size={18} color={colors["ink"]} />
          </PressableScale>
        </View>

        <Text style={styles.footerNote}>
          Made with care by Tio Novriadi Putra · © 2026 Alongio
        </Text>
      </ScrollView>
    </View>
  );
};

export default AboutAlongio;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  headerTitle: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 10,
  },
  brandCard: {
    position: "relative",
    height: 148,
    borderRadius: 24,
    backgroundColor: colors["indigo"],
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  warmOrbit: {
    position: "absolute",
    top: -36,
    right: -28,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors["yellow"],
  },
  introBlock: {
    gap: 4,
  },
  wordmarkRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  wordmark: {
    fontFamily: "SpaceBold",
    fontSize: 29,
    letterSpacing: -1.5,
    color: colors["ink"],
  },
  wordmarkDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors["pink"],
    marginBottom: 7,
  },
  tagline: {
    fontFamily: "SpaceBold",
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  description: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  founderCard: {
    position: "relative",
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 4,
    overflow: "hidden",
  },
  founderOrbit: {
    position: "absolute",
    top: -24,
    right: -26,
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors["pink"],
  },
  founderStar: {
    position: "absolute",
    top: 14,
    right: 18,
  },
  founderEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  founderName: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
    paddingRight: 64,
  },
  founderRole: {
    fontFamily: "DMBold",
    fontSize: 13,
    lineHeight: 17,
    color: colors["muted"],
  },
  founderNote: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 18,
    color: colors["ink"],
  },
  linksGroup: {
    gap: 8,
  },
  sectionTitle: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  linkRow: {
    minHeight: 58,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors["lavender"],
    backgroundColor: colors["cream"],
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
  rowDetail: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
  versionTag: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["muted"],
  },
  footerNote: {
    fontFamily: "DMRegular",
    fontSize: 12,
    lineHeight: 16,
    color: colors["muted"],
  },
});
