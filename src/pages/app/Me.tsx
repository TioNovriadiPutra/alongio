import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import {
  ArrowRight2,
  Edit2,
  InfoCircle,
  Notification,
  Profile2User,
  ShieldTick,
  User,
} from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { MeProfileAvatar, ModeSwitchedSheet } from "@src/components/custom";
import { UserMode } from "@src/interfaces/stateInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp, MeRouteProp } from "@src/utils/navigation";

const SETTINGS_ITEMS = [
  {
    key: "account",
    title: "Account",
    detail: "Email, password and sign out",
    badgeColor: colors["indigo"],
    Icon: User,
  },
  {
    key: "privacy",
    title: "Privacy",
    detail: "How personal and shared spaces work",
    badgeColor: colors["lavender"],
    Icon: ShieldTick,
  },
  {
    key: "notifications",
    title: "Notifications",
    detail: "Reminders and shared updates",
    badgeColor: colors["yellow"],
    Icon: Notification,
  },
  {
    key: "about",
    title: "About Alongio",
    detail: "A little more about your companion",
    badgeColor: colors["green"],
    Icon: InfoCircle,
  },
] as const;

type FeedbackSheetState =
  | { kind: "mode"; mode: UserMode }
  | { kind: "profile" }
  | null;

const Me = () => {
  const [feedbackSheet, setFeedbackSheet] = useState<FeedbackSheetState>(null);

  const profile = useAuthStore((state) => state.profile);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<MeRouteProp>();
  const insets = useSafeAreaInsets();

  // shortcut: static preview partner name until Couple Space document is wired
  const displayName = profile?.username?.trim() || "Mia";
  const partnerName = "Alex";
  const isPersonalMode = (profile?.mode ?? "personal") === "personal";
  const modeTitle = isPersonalMode ? "Personal Mode" : "Couple Mode";
  const modeDetail = isPersonalMode
    ? "Your own space"
    : profile?.coupleId
      ? `Your space with ${partnerName}`
      : "A shared space for two";

  const handleOpenEditProfile = useCallback(() => {
    nav.navigate("EditProfile");
  }, [nav]);

  const handleOpenExperienceMode = useCallback(() => {
    nav.navigate("ExperienceMode");
  }, [nav]);

  const handleOpenSettingsItem = useCallback(
    (key: (typeof SETTINGS_ITEMS)[number]["key"]) => {
      if (key === "account") {
        nav.navigate("AccountSettings");
      } else if (key === "privacy") {
        nav.navigate("PrivacySettings");
      } else if (key === "notifications") {
        nav.navigate("NotificationSettings");
      } else if (key === "about") {
        nav.navigate("AboutAlongio");
      }
    },
    [nav],
  );

  const handleCloseFeedbackSheet = useCallback(() => {
    setFeedbackSheet(null);
  }, []);

  useEffect(() => {
    const nextSwitched = route.params?.switchedMode;
    if (nextSwitched) {
      setFeedbackSheet({ kind: "mode", mode: nextSwitched });
      nav.setParams({ switchedMode: undefined });
      return;
    }

    if (route.params?.profileUpdated) {
      setFeedbackSheet({ kind: "profile" });
      nav.setParams({ profileUpdated: undefined });
    }
  }, [nav, route.params?.profileUpdated, route.params?.switchedMode]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 8, 57) }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Me</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.paperPorthole} pointerEvents="none" />

          <Svg
            width={223}
            height={72}
            viewBox="0 0 223 72"
            style={styles.creamPocket}
            pointerEvents="none"
          >
            <Path d="M0 72 L159 0 L223 72 Z" fill={colors["cream"]} />
          </Svg>

          <Svg
            width={18}
            height={18}
            viewBox="0 0 18 18"
            style={styles.heroStar}
            pointerEvents="none"
          >
            <Path
              d="M9 0 C9 6 12 9 18 9 C12 9 9 12 9 18 C9 12 6 9 0 9 C6 9 9 6 9 0 Z"
              fill={colors["ink"]}
            />
          </Svg>

          <View style={styles.avatarWrap}>
            <MeProfileAvatar photoUri={profile?.profile_pic} />
          </View>

          <View style={styles.identityColumn}>
            <Text style={styles.eyebrow}>YOUR ALONGIO PROFILE</Text>

            <Text style={styles.displayName} numberOfLines={2}>
              {displayName}
            </Text>

            <PressableScale
              scaleTo={0.96}
              haptic
              style={styles.editButton}
              onPress={handleOpenEditProfile}
              accessibilityRole="button"
              accessibilityLabel="Edit profile"
            >
              <Edit2 size={18} color={colors["ink"]} />
              <Text style={styles.editButtonLabel}>Edit profile</Text>
            </PressableScale>
          </View>
        </View>

        <View style={styles.settingsGroup}>
          <PressableScale
            scaleTo={0.98}
            haptic
            style={styles.modeCard}
            onPress={handleOpenExperienceMode}
            accessibilityRole="button"
            accessibilityLabel={`${modeTitle}, ${modeDetail}`}
          >
            <View style={[styles.iconBadge, { backgroundColor: colors["pink"] }]}>
              <Profile2User size={20} color={colors["ink"]} />
            </View>

            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{modeTitle}</Text>
              <Text style={styles.rowDetail}>{modeDetail}</Text>
            </View>

            <ArrowRight2 size={18} color={colors["ink"]} />
          </PressableScale>

          <Text style={styles.sectionTitle}>Settings</Text>

          {SETTINGS_ITEMS.map(({ key, title, detail, badgeColor, Icon }) => (
            <PressableScale
              key={key}
              scaleTo={0.98}
              haptic
              style={styles.settingsRow}
              onPress={() => handleOpenSettingsItem(key)}
              accessibilityRole="button"
              accessibilityLabel={`${title}, ${detail}`}
            >
              <View style={[styles.iconBadge, { backgroundColor: badgeColor }]}>
                <Icon size={20} color={colors["ink"]} />
              </View>

              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{title}</Text>
                <Text style={styles.rowDetail}>{detail}</Text>
              </View>

              <ArrowRight2 size={18} color={colors["ink"]} />
            </PressableScale>
          ))}
        </View>
      </ScrollView>

      {feedbackSheet && (
        <ModeSwitchedSheet
          mode={feedbackSheet.kind === "mode" ? feedbackSheet.mode : undefined}
          title={
            feedbackSheet.kind === "profile" ? "Profile updated" : undefined
          }
          notice={
            feedbackSheet.kind === "profile"
              ? "Your profile changes are saved."
              : undefined
          }
          onClose={handleCloseFeedbackSheet}
        />
      )}
    </View>
  );
};

export default Me;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 36,
    lineHeight: 41,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 112,
  },
  heroCard: {
    position: "relative",
    minHeight: 180,
    borderRadius: 24,
    backgroundColor: colors["indigo"],
    overflow: "hidden",
  },
  paperPorthole: {
    position: "absolute",
    top: -53,
    right: -39,
    width: 149,
    height: 149,
    borderRadius: 74.5,
    backgroundColor: colors["lavender"],
  },
  creamPocket: {
    position: "absolute",
    left: -8,
    bottom: -7,
  },
  heroStar: {
    position: "absolute",
    top: 25,
    right: 28,
  },
  avatarWrap: {
    position: "absolute",
    left: 12,
    top: 22,
  },
  identityColumn: {
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 43,
    paddingLeft: 162,
    gap: 8,
  },
  eyebrow: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  displayName: {
    fontFamily: "SpaceBold",
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  editButton: {
    alignSelf: "flex-start",
    minWidth: 139,
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  editButtonLabel: {
    fontFamily: "DMBold",
    fontSize: 13,
    color: colors["ink"],
  },
  settingsGroup: {
    marginTop: 20,
    gap: 8,
  },
  modeCard: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    borderWidth: 1,
    borderColor: colors["lavender"],
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sectionTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  settingsRow: {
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
