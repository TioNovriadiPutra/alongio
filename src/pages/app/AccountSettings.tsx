import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { ArrowRight2, Key, Logout, Trash } from "iconsax-react-nativejs";
import { BackButton, PressableScale } from "@src/components/shared";
import { DiscardChangesSheet, ModeSwitchedSheet } from "@src/components/custom";
import useProfileController from "@src/controllers/profileController";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import {
  AccountSettingsNavigationProp,
  AccountSettingsRouteProp,
} from "@src/utils/navigation";

type ActiveSheet = "logout" | "delete" | "passwordUpdated" | null;

const AccountSettings = () => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);

  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);

  const nav = useNavigation<AccountSettingsNavigationProp>();
  const route = useRoute<AccountSettingsRouteProp>();
  const insets = useSafeAreaInsets();
  const { logoutService } = useProfileController();

  const email = user?.email || profile?.email || "mia@example.com";
  const isVerified = user ? user.emailVerified : true;

  const handleBack = useCallback(() => {
    nav.goBack();
  }, [nav]);

  const handleOpenChangePassword = useCallback(() => {
    nav.navigate("AccountPassword");
  }, [nav]);

  const handleOpenLogout = useCallback(() => {
    setActiveSheet("logout");
  }, []);

  const handleOpenDelete = useCallback(() => {
    setActiveSheet("delete");
  }, []);

  const handleCloseSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const handleConfirmLogout = useCallback(() => {
    logoutService();
  }, [logoutService]);

  useEffect(() => {
    if (!route.params?.passwordUpdated) return;

    setActiveSheet("passwordUpdated");
    nav.setParams({ passwordUpdated: undefined });
  }, [nav, route.params?.passwordUpdated]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <View style={styles.header}>
        <BackButton onPress={handleBack} />
        <Text style={styles.headerTitle}>Account</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.emailCard}>
          <Text style={styles.eyebrow}>EMAIL ADDRESS</Text>

          <Text
            style={styles.email}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {email}
          </Text>

          <View style={styles.verifiedRow}>
            <Svg width={18} height={14} viewBox="0 0 18 14">
              <Path
                d="M2 7.5 L6.8 12 L16 2"
                fill="none"
                stroke={colors["ink"]}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.verifiedText}>
              {isVerified ? "Verified" : "Pending verification"}
            </Text>
          </View>
        </View>

        <PressableScale
          scaleTo={0.98}
          haptic
          style={styles.actionRow}
          onPress={handleOpenChangePassword}
          accessibilityRole="button"
          accessibilityLabel="Change password, Update your sign-in password"
        >
          <View
            style={[styles.iconBadge, { backgroundColor: colors["indigo"] }]}
          >
            <Key size={20} color={colors["ink"]} />
          </View>

          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Change password</Text>
            <Text style={styles.rowDetail}>Update your sign-in password</Text>
          </View>

          <ArrowRight2 size={18} color={colors["ink"]} />
        </PressableScale>

        <Text style={styles.sectionTitle}>Account actions</Text>

        <PressableScale
          scaleTo={0.98}
          haptic
          style={styles.actionRow}
          onPress={handleOpenLogout}
          accessibilityRole="button"
          accessibilityLabel="Log out, Sign out on this device"
        >
          <View
            style={[styles.iconBadge, { backgroundColor: colors["lavender"] }]}
          >
            <Logout size={20} color={colors["ink"]} />
          </View>

          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Log out</Text>
            <Text style={styles.rowDetail}>Sign out on this device</Text>
          </View>

          <ArrowRight2 size={18} color={colors["ink"]} />
        </PressableScale>

        <PressableScale
          scaleTo={0.98}
          haptic
          style={styles.actionRow}
          onPress={handleOpenDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete account, Review account deletion"
        >
          <View style={[styles.iconBadge, { backgroundColor: colors["pink"] }]}>
            <Trash size={20} color={colors["ink"]} />
          </View>

          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Delete account</Text>
            <Text style={styles.rowDetail}>Review account deletion</Text>
          </View>

          <ArrowRight2 size={18} color={colors["ink"]} />
        </PressableScale>
      </ScrollView>

      {activeSheet === "logout" && (
        <DiscardChangesSheet
          title="Log out of Alongio?"
          description="You’ll need to sign in again to get back to your space."
          confirmLabel="Log out"
          cancelLabel="Stay signed in"
          closeOnConfirm={false}
          onDiscard={handleConfirmLogout}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "delete" && (
        <DiscardChangesSheet
          title="Delete your account?"
          description={`This concerns the account for ${email}. Account deletion is currently unavailable here.`}
          confirmLabel="Delete account"
          cancelLabel="Keep my account"
          confirmDisabled
          showConfirmIcon={false}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "passwordUpdated" && (
        <ModeSwitchedSheet
          title="Password updated"
          notice="Your new password is ready to use."
          buttonLabel="Back to account"
          onClose={handleCloseSheet}
        />
      )}
    </View>
  );
};

export default AccountSettings;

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
  emailCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 16,
    gap: 8,
  },
  eyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  email: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  verifiedRow: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  verifiedText: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  sectionTitle: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  actionRow: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    borderWidth: 1,
    borderColor: colors["lavender"],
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
    gap: 4,
  },
  rowTitle: {
    fontFamily: "DMBold",
    fontSize: 16,
    color: colors["ink"],
  },
  rowDetail: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
});
