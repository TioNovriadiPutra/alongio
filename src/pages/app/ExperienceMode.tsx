import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { ArrowRight2, Profile2User, User } from "iconsax-react-nativejs";
import Svg, { Path } from "react-native-svg";
import { BackButton, PressableScale } from "@src/components/shared";
import { MeProfileAvatar, SwitchModeSheet } from "@src/components/custom";
import useProfileController from "@src/controllers/profileController";
import { UserMode } from "@src/interfaces/stateInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

const ExperienceMode = () => {
  const [pendingMode, setPendingMode] = useState<UserMode | null>(null);

  const mode = useAuthStore((state) => state.profile?.mode ?? "personal");

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const { updateModeService } = useProfileController();

  const isPersonalMode = mode === "personal";

  const handleBack = useCallback(() => {
    nav.goBack();
  }, [nav]);

  const handleSelectMode = useCallback(
    (nextMode: UserMode) => {
      if (nextMode === mode) return;
      setPendingMode(nextMode);
    },
    [mode],
  );

  const handleCloseSheet = useCallback(() => {
    setPendingMode(null);
  }, []);

  const handleConfirmSwitch = useCallback(
    (nextMode: UserMode) => {
      updateModeService(nextMode);
    },
    [updateModeService],
  );

  const handleOpenPartnerConnection = useCallback(() => {
    nav.navigate("MainApp", { screen: "Us" });
  }, [nav]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <View style={styles.header}>
        <BackButton onPress={handleBack} />
        <Text style={styles.headerTitle}>Experience mode</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.bannerCard}>
          <View style={styles.bannerCopy}>
            <Text style={styles.bannerTitle}>Your space, your way</Text>
            <Text style={styles.bannerSubtitle}>
              Switch how you use Alongio.
            </Text>
          </View>

          <View style={styles.bannerArt} pointerEvents="none">
            <MeProfileAvatar size={95} />
          </View>
        </View>

        <PressableScale
          scaleTo={0.98}
          haptic={!isPersonalMode}
          disabled={isPersonalMode}
          style={[
            styles.modeCard,
            isPersonalMode ? styles.personalActiveCard : styles.inactiveCard,
          ]}
          onPress={() => handleSelectMode("personal")}
          accessibilityRole="button"
          accessibilityState={{ selected: isPersonalMode }}
          accessibilityLabel={`Personal Mode, Your own private space, ${isPersonalMode ? "Active" : "Switch"}`}
        >
          <View
            style={[
              styles.modeIconBadge,
              !isPersonalMode && styles.personalIconTint,
            ]}
          >
            <User size={20} color={colors["ink"]} />
          </View>

          <View style={styles.modeText}>
            <Text style={styles.modeTitle}>Personal Mode</Text>
            <Text
              style={[
                styles.modeSubtitle,
                !isPersonalMode && styles.inactiveSubtitle,
              ]}
            >
              Your own private space
            </Text>
          </View>

          {isPersonalMode ? (
            <View style={styles.activeBadge}>
              <View pointerEvents="none">
                <Svg width={11} height={10} viewBox="0 0 11 10">
                  <Path
                    d="M1.5 5.2 L4.2 8 L9.5 2"
                    stroke={colors["cream"]}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              </View>
              <Text style={styles.activeBadgeLabel}>Active</Text>
            </View>
          ) : (
            <View style={styles.switchCue}>
              <Text style={styles.switchLabel}>Switch</Text>
              <ArrowRight2 size={14} color={colors["ink"]} />
            </View>
          )}
        </PressableScale>

        <PressableScale
          scaleTo={0.98}
          haptic={isPersonalMode}
          disabled={!isPersonalMode}
          style={[
            styles.modeCard,
            !isPersonalMode ? styles.coupleActiveCard : styles.inactiveCard,
          ]}
          onPress={() => handleSelectMode("couple")}
          accessibilityRole="button"
          accessibilityState={{ selected: !isPersonalMode }}
          accessibilityLabel={`Couple Mode, A shared space for two, ${!isPersonalMode ? "Active" : "Switch"}`}
        >
          <View
            style={[
              styles.modeIconBadge,
              isPersonalMode && styles.coupleIconTint,
            ]}
          >
            <Profile2User size={20} color={colors["ink"]} />
          </View>

          <View style={styles.modeText}>
            <Text style={styles.modeTitle}>Couple Mode</Text>
            <Text
              style={[
                styles.modeSubtitle,
                isPersonalMode && styles.inactiveSubtitle,
              ]}
            >
              A shared space for two
            </Text>
          </View>

          {!isPersonalMode ? (
            <View style={styles.activeBadge}>
              <View pointerEvents="none">
                <Svg width={11} height={10} viewBox="0 0 11 10">
                  <Path
                    d="M1.5 5.2 L4.2 8 L9.5 2"
                    stroke={colors["cream"]}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              </View>
              <Text style={styles.activeBadgeLabel}>Active</Text>
            </View>
          ) : (
            <View style={styles.switchCue}>
              <Text style={styles.switchLabel}>Switch</Text>
              <ArrowRight2 size={14} color={colors["ink"]} />
            </View>
          )}
        </PressableScale>

        <PressableScale
          scaleTo={0.98}
          haptic
          style={styles.partnerRow}
          onPress={handleOpenPartnerConnection}
          accessibilityRole="button"
          accessibilityLabel="Partner connection, Manage your connection in Us"
        >
          <View style={styles.partnerBadge}>
            <Profile2User size={20} color={colors["ink"]} />
          </View>

          <View style={styles.partnerText}>
            <Text style={styles.partnerTitle}>Partner connection</Text>
            <Text style={styles.partnerSubtitle}>
              Manage your connection in Us
            </Text>
          </View>

          <ArrowRight2 size={18} color={colors["ink"]} />
        </PressableScale>

        <Text style={styles.footnote}>
          Switching experience modes and managing a partner connection are
          separate choices.
        </Text>
      </ScrollView>

      {pendingMode && (
        <SwitchModeSheet
          targetMode={pendingMode}
          onConfirm={handleConfirmSwitch}
          onClose={handleCloseSheet}
        />
      )}
    </View>
  );
};

export default ExperienceMode;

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
    gap: 12,
  },
  bannerCard: {
    position: "relative",
    minHeight: 112,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
  },
  bannerCopy: {
    paddingTop: 20,
    paddingRight: 131,
    paddingBottom: 24,
    paddingLeft: 16,
    gap: 4,
  },
  bannerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  bannerSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  bannerArt: {
    position: "absolute",
    top: 5,
    right: 32,
  },
  modeCard: {
    minHeight: 88,
    borderRadius: 20,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  personalActiveCard: {
    backgroundColor: colors["green"],
    borderWidth: 2,
    borderColor: colors["ink"],
  },
  coupleActiveCard: {
    backgroundColor: colors["pink"],
    borderWidth: 2,
    borderColor: colors["ink"],
  },
  inactiveCard: {
    backgroundColor: colors["cream"],
    borderWidth: 1.5,
    borderColor: colors["lavender"],
  },
  modeIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  personalIconTint: {
    backgroundColor: colors["green"],
  },
  coupleIconTint: {
    backgroundColor: colors["pink"],
  },
  modeText: {
    flex: 1,
    gap: 4,
  },
  modeTitle: {
    fontFamily: "SpaceBold",
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  modeSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
  inactiveSubtitle: {
    color: colors["muted"],
  },
  activeBadge: {
    height: 28,
    borderRadius: 999,
    paddingLeft: 8,
    paddingRight: 10,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  activeBadgeLabel: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["cream"],
  },
  switchCue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingRight: 4,
  },
  switchLabel: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["ink"],
  },
  partnerRow: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  partnerBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["pink"],
    alignItems: "center",
    justifyContent: "center",
  },
  partnerText: {
    flex: 1,
    gap: 4,
  },
  partnerTitle: {
    fontFamily: "DMBold",
    fontSize: 16,
    color: colors["ink"],
  },
  partnerSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
  footnote: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["muted"],
  },
});
