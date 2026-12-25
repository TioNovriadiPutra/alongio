import { useCallback } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { ArrowLeft, Lock } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import { CoupleHeroArt } from "@src/components/custom";
import useCoupleController from "@src/controllers/coupleController";
import { getFirstName } from "@src/interfaces/coupleInterface";
import { useAuthStore } from "@src/stores/authStore";
import { useLoading } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  ConfirmPartnerRouteProp,
} from "@src/utils/navigation";

const ConfirmPartner = () => {
  const profile = useAuthStore((state) => state.profile);
  const isLoading = useLoading((state) => state.show);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<ConfirmPartnerRouteProp>();
  const insets = useSafeAreaInsets();
  const { acceptInviteService } = useCoupleController();

  const code = route.params?.code ?? "";
  const myFirstName = getFirstName(profile?.username, "You");
  const partnerFirstName = getFirstName(route.params?.partnerName, "Partner");

  const handleConnect = useCallback(() => {
    if (!code || isLoading) return;
    acceptInviteService(code);
  }, [acceptInviteService, code, isLoading]);

  const handleDifferentCode = useCallback(() => {
    if (isLoading) return;
    nav.goBack();
  }, [isLoading, nav]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader title="Confirm partner" onBack={handleDifferentCode} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <CoupleHeroArt variant="connected" />

          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>INVITATION FOUND</Text>

            <Text style={styles.heroHeading} numberOfLines={2}>
              {`${myFirstName} & ${partnerFirstName}`}
            </Text>

            <Text style={styles.heroSubtitle}>
              {`${partnerFirstName}’s invitation is ready. Confirm to open your shared space.`}
            </Text>
          </View>
        </View>

        <View style={styles.privacyBanner}>
          <View style={styles.statusBadge}>
            <Lock size={20} color={colors["ink"]} />
          </View>
          <Text style={styles.statusText}>
            Your personal space stays private.
          </Text>
        </View>

        <Text style={styles.consentCopy}>
          Shared plans, memories, and sparks will appear in Us once you connect.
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
          haptic={!isLoading}
          disabled={!code || isLoading}
          style={[
            styles.primaryCta,
            (!code || isLoading) && styles.disabledCta,
          ]}
          onPress={handleConnect}
          accessibilityRole="button"
          accessibilityState={{ disabled: !code || isLoading, busy: isLoading }}
          accessibilityLabel={`Connect with ${partnerFirstName}`}
        >
          <View style={styles.ctaBadge}>
            {isLoading ? (
              <ActivityIndicator size="small" color={colors["ink"]} />
            ) : (
              <View pointerEvents="none">
                <Svg width={16} height={12} viewBox="0 0 18 14">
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
            )}
          </View>
          <Text style={styles.ctaLabel}>
            {isLoading ? "Connecting…" : `Connect with ${partnerFirstName}`}
          </Text>
        </PressableScale>

        <PressableScale
          scaleTo={0.97}
          haptic={!isLoading}
          disabled={isLoading}
          style={styles.secondaryCta}
          onPress={handleDifferentCode}
          accessibilityRole="button"
          accessibilityState={{ disabled: isLoading }}
          accessibilityLabel="Use a different code"
        >
          <View style={styles.ctaBadge}>
            <ArrowLeft size={16} color={colors["ink"]} />
          </View>
          <Text style={styles.ctaLabel}>Use a different code</Text>
        </PressableScale>
      </View>
    </View>
  );
};

export default ConfirmPartner;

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
  privacyBanner: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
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
  consentCopy: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
  },
  primaryCta: {
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["green"],
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  disabledCta: {
    opacity: 0.7,
  },
  secondaryCta: {
    height: 56,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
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
