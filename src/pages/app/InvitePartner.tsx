import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import { CoupleHeroArt, InvitationTicket } from "@src/components/custom";
import useCoupleController, {
  useActiveCoupleInvite,
  useCoupleSpace,
} from "@src/controllers/coupleController";
import { isInviteExpired } from "@src/interfaces/coupleInterface";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

const InvitePartner = () => {
  const [copied, setCopied] = useState(false);

  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const { isConnected } = useCoupleSpace();
  const { invite: activeInvite, isLoading: isInviteLoading } =
    useActiveCoupleInvite();
  const { ensureInviteService, ensuredInvite, isEnsuringInvite } =
    useCoupleController();
  const requestedRef = useRef(false);

  const validActiveInvite =
    activeInvite &&
    activeInvite.status === "pending" &&
    !isInviteExpired(activeInvite)
      ? activeInvite
      : null;
  const invite = ensuredInvite ?? validActiveInvite;
  const code = invite?.code ?? null;
  const isPreparing = !code && (isInviteLoading || isEnsuringInvite);

  const handleCopyCode = useCallback(async () => {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    showToast("success", "Invite code copied");
  }, [code, showToast]);

  const handleViewInvitation = useCallback(() => {
    if (!code) return;
    nav.replace("PartnerInvitation");
  }, [code, nav]);

  useEffect(() => {
    if (isConnected) {
      nav.replace("PartnerConnected");
    }
  }, [isConnected, nav]);

  useEffect(() => {
    if (
      isConnected ||
      isInviteLoading ||
      validActiveInvite ||
      requestedRef.current
    ) {
      return;
    }
    requestedRef.current = true;
    ensureInviteService();
  }, [ensureInviteService, isConnected, isInviteLoading, validActiveInvite]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader title="Invite partner" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.illustrationCard}>
          <CoupleHeroArt variant="unconnected" layout="centered" />
        </View>

        <Text style={styles.heading}>Make room for two</Text>

        <Text style={styles.copy}>
          Send this code to your partner. They can enter it in Alongio to
          connect with you.
        </Text>

        {code ? (
          <InvitationTicket
            code={code}
            copied={copied}
            onCopy={handleCopyCode}
          />
        ) : (
          <View style={styles.loadingTicket}>
            {isPreparing ? (
              <>
                <ActivityIndicator color={colors["ink"]} />
                <Text style={styles.loadingText}>
                  Preparing your invitation code…
                </Text>
              </>
            ) : (
              <PressableScale
                scaleTo={0.96}
                haptic
                style={styles.retryButton}
                onPress={() => ensureInviteService()}
                accessibilityRole="button"
                accessibilityLabel="Generate invitation code"
              >
                <Text style={styles.retryLabel}>Try again</Text>
              </PressableScale>
            )}
          </View>
        )}

        {copied && (
          <View style={styles.copiedBanner}>
            <View style={styles.copiedBadge}>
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

            <Text style={styles.copiedText}>Invitation code copied.</Text>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 20) + 8 },
        ]}
      >
        <PressableScale
          scaleTo={0.97}
          haptic={Boolean(code)}
          disabled={!code}
          style={[styles.primaryCta, !code && styles.primaryCtaDisabled]}
          onPress={handleViewInvitation}
          accessibilityRole="button"
          accessibilityState={{ disabled: !code }}
          accessibilityLabel="View invitation"
        >
          <View style={styles.ctaBadge}>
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
          </View>

          <Text style={[styles.ctaLabel, !code && styles.ctaLabelDisabled]}>
            View invitation
          </Text>
        </PressableScale>
      </View>
    </View>
  );
};

export default InvitePartner;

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
  illustrationCard: {
    height: 160,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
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
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  loadingTicket: {
    minHeight: 146,
    borderRadius: 20,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 20,
  },
  loadingText: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  retryButton: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  retryLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  copiedBanner: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["green"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  copiedBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  copiedText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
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
  primaryCtaDisabled: {
    backgroundColor: colors["lavender"],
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
  ctaLabelDisabled: {
    color: colors["muted"],
  },
});
