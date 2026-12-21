import { useCallback, useEffect, useState } from "react";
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
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { ArrowLeft, Clock, Lock } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import {
  CoupleHeroArt,
  DiscardChangesSheet,
  InvitationTicket,
} from "@src/components/custom";
import useCoupleController, {
  useActiveCoupleInvite,
  useCoupleSpace,
} from "@src/controllers/coupleController";
import { isInviteExpired } from "@src/interfaces/coupleInterface";
import { syncAcceptedCoupleInvite } from "@src/services/coupleService";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

const PartnerInvitation = () => {
  const [copied, setCopied] = useState(false);
  const [isCanceled, setIsCanceled] = useState(false);
  const [showCancelSheet, setShowCancelSheet] = useState(false);

  const showToast = useToast((state) => state.showToast);

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const { isConnected } = useCoupleSpace();
  const {
    activeInviteCode,
    invite,
    isLoading,
    isRefetching,
    refetch,
  } = useActiveCoupleInvite();
  const { cancelInviteService } = useCoupleController();

  const code = invite?.code ?? activeInviteCode ?? "";
  const isExpired = invite ? isInviteExpired(invite) : false;
  const showCanceledView =
    isCanceled || invite?.status === "canceled" || (!isLoading && !code);

  const handleCopyCode = useCallback(async () => {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    showToast("success", "Invite code copied");
  }, [code, showToast]);

  const handleCheckInvitation = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { data } = await refetch();

    if (data?.status === "accepted" && data.coupleId) {
      await syncAcceptedCoupleInvite(data.coupleId);
      showToast("success", "You’re connected!");
      nav.replace("PartnerConnected");
      return;
    }

    if (data?.status === "canceled") {
      setIsCanceled(true);
      return;
    }

    if (data && isInviteExpired(data)) {
      showToast("info", "This invitation has expired. Create a new one from Us.");
      return;
    }

    showToast("info", "Waiting for your partner to confirm the code.");
  }, [nav, refetch, showToast]);

  const handleOpenCancelSheet = useCallback(() => {
    setShowCancelSheet(true);
  }, []);

  const handleCloseCancelSheet = useCallback(() => {
    setShowCancelSheet(false);
  }, []);

  const handleConfirmCancel = useCallback(() => {
    if (!code) return;
    cancelInviteService(code, () => {
      setShowCancelSheet(false);
      setIsCanceled(true);
    });
  }, [cancelInviteService, code]);

  const handleBackToUs = useCallback(() => {
    nav.navigate("MainApp", { screen: "Us" });
  }, [nav]);

  useEffect(() => {
    if (isConnected) {
      nav.replace("PartnerConnected");
    }
  }, [isConnected, nav]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader title="Partner invitation" />

      {showCanceledView ? (
        <>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.canceledContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.canceledHeroCard}>
              <CoupleHeroArt variant="unconnected" />

              <View style={styles.canceledHeroCopy}>
                <Text style={styles.heroEyebrow}>COUPLE SPACE</Text>
                <Text style={styles.heading}>Room for two</Text>
                <Text style={styles.copy}>
                  Create a new invitation whenever you want to connect.
                </Text>
              </View>
            </View>

            <View style={styles.canceledBanner}>
              <View style={styles.statusBadge}>
                <Lock size={20} color={colors["ink"]} />
              </View>
              <Text style={styles.statusText}>Invitation canceled.</Text>
            </View>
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
              style={styles.secondaryCta}
              onPress={handleBackToUs}
              accessibilityRole="button"
              accessibilityLabel="Back to Us"
            >
              <View style={styles.ctaBadge}>
                <ArrowLeft size={16} color={colors["ink"]} />
              </View>
              <Text style={styles.ctaLabel}>Back to Us</Text>
            </PressableScale>
          </View>
        </>
      ) : (
        <>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.envelopeCard}>
              <View pointerEvents="none">
                <Svg width={230} height={116} viewBox="70 10 230 116">
                  <Circle
                    cx={244.5}
                    cy={64.5}
                    r={51.5}
                    fill={colors["indigo"]}
                  />

                  <Path
                    d="M85 22 C85 28.67 88.33 32 95 32 C88.33 32 85 35.33 85 42 C85 35.33 81.67 32 75 32 C81.67 32 85 28.67 85 22 Z"
                    fill={colors["ink"]}
                  />

                  <Rect
                    x={0}
                    y={0}
                    width={113}
                    height={73}
                    rx={12}
                    fill={colors["cream"]}
                    stroke={colors["ink"]}
                    strokeWidth={1.6}
                    transform="matrix(0.99 0.1 -0.1 0.99 122.12 36.29)"
                  />

                  <Path
                    d="M120 49 L174 81 L227 42"
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <Path
                    d="M174 86 C169 82 159 74 159 66 C159 58 169 56 174 63 C180 56 189 58 189 66 C189 74 179 82 174 86 Z"
                    fill={colors["pink"]}
                    stroke={colors["ink"]}
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
            </View>

            <Text style={styles.heading}>Waiting for your partner</Text>

            <Text style={styles.copy}>
              When your partner enters the code and confirms, your shared space
              opens. You can keep using your personal space in the meantime.
            </Text>

            <View
              style={[
                styles.pendingBanner,
                isExpired && styles.expiredBanner,
              ]}
            >
              <View style={styles.statusBadge}>
                <Clock size={20} color={colors["ink"]} />
              </View>
              <Text style={styles.statusText}>
                {isExpired ? "Invitation expired" : "Invitation pending"}
              </Text>
            </View>

            {code ? (
              <InvitationTicket
                code={code}
                copied={copied}
                onCopy={handleCopyCode}
              />
            ) : (
              <View style={styles.loadingTicket}>
                <ActivityIndicator color={colors["ink"]} />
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
              haptic
              disabled={isRefetching}
              style={styles.primaryCta}
              onPress={() => {
                void handleCheckInvitation();
              }}
              accessibilityRole="button"
              accessibilityState={{ busy: isRefetching }}
              accessibilityLabel="Check invitation"
            >
              <View style={styles.ctaBadge}>
                {isRefetching ? (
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
              <Text style={styles.ctaLabel}>Check invitation</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.secondaryCta}
              onPress={handleOpenCancelSheet}
              accessibilityRole="button"
              accessibilityLabel="Cancel invitation"
            >
              <View style={styles.ctaBadge}>
                <ArrowLeft size={16} color={colors["ink"]} />
              </View>
              <Text style={styles.ctaLabel}>Cancel invitation</Text>
            </PressableScale>
          </View>
        </>
      )}

      {showCancelSheet && (
        <DiscardChangesSheet
          title="Cancel this invitation?"
          description="Your partner won’t be able to join with this code. You can create a new invitation when you’re ready."
          confirmLabel="Cancel invitation"
          cancelLabel="Keep invitation"
          cancelVariant="lavender"
          closeOnConfirm={false}
          onDiscard={handleConfirmCancel}
          onClose={handleCloseCancelSheet}
        />
      )}
    </View>
  );
};

export default PartnerInvitation;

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
  envelopeCard: {
    height: 144,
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
  pendingBanner: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["yellow"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  expiredBanner: {
    backgroundColor: colors["pink"],
  },
  loadingTicket: {
    minHeight: 146,
    borderRadius: 20,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  canceledContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 24,
  },
  canceledHeroCard: {
    position: "relative",
    minHeight: 216,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
  },
  canceledHeroCopy: {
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
  canceledBanner: {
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
