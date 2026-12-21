import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import { CoupleHeroArt, DiscardChangesSheet } from "@src/components/custom";
import useCoupleController, {
  useCoupleSpace,
} from "@src/controllers/coupleController";
import { getFirstName } from "@src/interfaces/coupleInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

const PartnerConnection = () => {
  const [showDisconnectSheet, setShowDisconnectSheet] = useState(false);

  const profile = useAuthStore((state) => state.profile);

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const { coupleId, isConnected, partnerFirstName } = useCoupleSpace();
  const { disconnectCoupleService } = useCoupleController();

  const myFirstName = getFirstName(profile?.username, "You");

  const handleOpenDisconnect = useCallback(() => {
    setShowDisconnectSheet(true);
  }, []);

  const handleCloseDisconnect = useCallback(() => {
    setShowDisconnectSheet(false);
  }, []);

  const handleConfirmDisconnect = useCallback(() => {
    if (!coupleId) return;
    disconnectCoupleService(coupleId);
  }, [coupleId, disconnectCoupleService]);

  useEffect(() => {
    if (!isConnected && !coupleId) {
      nav.navigate("MainApp", {
        screen: "Us",
        params: { disconnected: true },
      });
    }
  }, [coupleId, isConnected, nav]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader title="Connection" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <CoupleHeroArt variant="connected" />

          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>CONNECTED</Text>

            <Text style={styles.heroHeading} numberOfLines={2}>
              {`${myFirstName} & ${partnerFirstName}`}
            </Text>

            <Text style={styles.heroSubtitle}>
              You can open shared plans, memories, and meals from Us.
            </Text>
          </View>
        </View>

        <View style={styles.connectedBanner}>
          <View style={styles.statusBadge}>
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
          </View>

          <Text style={styles.statusText}>
            {`Connected with ${partnerFirstName}`}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Shared space</Text>

        <Text style={styles.sectionCopy}>
          Each of you keeps a personal space. Your partner can see the items you
          choose to share.
        </Text>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 20) + 8 },
        ]}
      >
        <PressableScale
          scaleTo={0.97}
          haptic
          style={styles.disconnectCta}
          onPress={handleOpenDisconnect}
          accessibilityRole="button"
          accessibilityLabel="Disconnect"
        >
          <View style={styles.ctaBadge}>
            <View pointerEvents="none">
              <Svg width={14} height={14} viewBox="0 0 14 14">
                <Path
                  d="M2 2 L12 12 M12 2 L2 12"
                  stroke={colors["ink"]}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </Svg>
            </View>
          </View>

          <Text style={styles.ctaLabel}>Disconnect</Text>
        </PressableScale>
      </View>

      {showDisconnectSheet && (
        <DiscardChangesSheet
          title={`Disconnect from ${partnerFirstName}?`}
          description="Your shared space will close. You’ll stop sharing plans, memories, and meals through Us. Your personal space stays private."
          confirmLabel="Disconnect"
          cancelLabel="Stay connected"
          cancelVariant="lavender"
          closeOnConfirm={false}
          onDiscard={handleConfirmDisconnect}
          onClose={handleCloseDisconnect}
        />
      )}
    </View>
  );
};

export default PartnerConnection;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 16,
  },
  heroCard: {
    position: "relative",
    minHeight: 216,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
    marginBottom: 8,
  },
  heroCopy: {
    paddingTop: 23,
    paddingRight: 156,
    paddingBottom: 24,
    paddingLeft: 16,
    gap: 8,
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  heroHeading: {
    fontFamily: "SpaceBold",
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  heroSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  connectedBanner: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["green"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statusBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  statusText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  sectionTitle: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  sectionCopy: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  disconnectCta: {
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["pink"],
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaBadge: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  ctaLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
});
