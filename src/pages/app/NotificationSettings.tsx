import { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { InfoCircle, Notification } from "iconsax-react-nativejs";
import { BackButton, Button, ToggleSwitch } from "@src/components/shared";
import { NotificationPermissionSheet } from "@src/components/custom";
import useProfileController from "@src/controllers/profileController";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NotificationPreferences,
} from "@src/interfaces/stateInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

const PREFERENCE_ITEMS = [
  { key: "taskReminders", label: "Task & routine reminders" },
  { key: "sharedActivity", label: "Shared activity updates" },
  { key: "sharedDiary", label: "Shared diary entries" },
  { key: "mealReminders", label: "Meal reminders" },
  { key: "partnerUpdates", label: "Partner connection updates" },
  { key: "togetherGrowth", label: "Together Growth awards" },
] as const;

type PreferenceKey = keyof NotificationPreferences;
type PermissionUiState = "checking" | "granted" | "undetermined" | "denied";

const ensureAndroidChannel = async () => {
  if (Platform.OS !== "android") return;

  await Notifications.setNotificationChannelAsync("default", {
    name: "Alongio",
    importance: Notifications.AndroidImportance.DEFAULT,
  });
};

const NotificationSettings = () => {
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFERENCES,
  );
  const [permissionState, setPermissionState] =
    useState<PermissionUiState>("checking");
  const [showPermissionSheet, setShowPermissionSheet] = useState(false);

  const savedPreferences = useAuthStore((state) => state.profile?.notifications);

  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();
  const { updateNotificationsService } = useProfileController();
  const hasPromptedRef = useRef(false);

  const deviceNotificationsOff =
    permissionState === "denied" ||
    (permissionState === "undetermined" && !showPermissionSheet);

  const syncPermissionStatus = useCallback(async (allowPrompt: boolean) => {
    // Android 13+ requires at least one notification channel before requesting permission.
    await ensureAndroidChannel();

    const status = await Notifications.getPermissionsAsync();

    if (status.granted) {
      setPermissionState("granted");
      setShowPermissionSheet(false);
      return;
    }

    if (status.status === "undetermined" || status.canAskAgain) {
      setPermissionState("undetermined");
      if (allowPrompt && !hasPromptedRef.current) {
        hasPromptedRef.current = true;
        setShowPermissionSheet(true);
      }
      return;
    }

    setPermissionState("denied");
    setShowPermissionSheet(false);
  }, []);

  const handleBack = useCallback(() => {
    nav.goBack();
  }, [nav]);

  const handleAllowNotifications = useCallback(async () => {
    await ensureAndroidChannel();
    const result = await Notifications.requestPermissionsAsync();
    setPermissionState(result.granted ? "granted" : "denied");
  }, []);

  const handleClosePermissionSheet = useCallback(() => {
    setShowPermissionSheet(false);
  }, []);

  const handleToggle = useCallback(
    (key: PreferenceKey) => {
      setPreferences((prev) => {
        const next = { ...prev, [key]: !prev[key] };
        updateNotificationsService(next);
        return next;
      });
    },
    [updateNotificationsService],
  );

  const handleOpenDeviceSettings = useCallback(() => {
    Linking.openSettings();
  }, []);

  useEffect(() => {
    if (savedPreferences) {
      setPreferences(savedPreferences);
    }
  }, [savedPreferences]);

  useEffect(() => {
    syncPermissionStatus(true);

    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        syncPermissionStatus(false);
      }
    });

    return () => subscription.remove();
  }, [syncPermissionStatus]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <View style={styles.header}>
        <BackButton onPress={handleBack} />
        <Text style={styles.headerTitle}>Notifications</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.noticeCard,
            deviceNotificationsOff && styles.noticeCardWarning,
          ]}
        >
          <View style={styles.noticeBadge}>
            {deviceNotificationsOff ? (
              <Notification size={20} color={colors["ink"]} />
            ) : (
              <InfoCircle size={20} color={colors["ink"]} />
            )}
          </View>

          <Text style={styles.noticeText}>
            {deviceNotificationsOff
              ? "Notifications are off on this device."
              : "Choose what you want to hear about."}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Preferences</Text>

        {PREFERENCE_ITEMS.map(({ key, label }) => (
          <View key={key} style={styles.preferenceRow}>
            <View style={styles.rowBadge}>
              <Notification size={18} color={colors["ink"]} />
            </View>

            <Text style={styles.rowLabel}>{label}</Text>

            <ToggleSwitch
              value={!deviceNotificationsOff && preferences[key]}
              disabled={deviceNotificationsOff || permissionState === "checking"}
              label={label}
              onToggle={() => handleToggle(key)}
            />
          </View>
        ))}

        {deviceNotificationsOff && (
          <Text style={styles.deviceHint}>
            Turn on Alongio notifications in your device settings to receive
            these alerts.
          </Text>
        )}
      </ScrollView>

      {deviceNotificationsOff && (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 20) + 8 },
          ]}
        >
          <Button
            label="Open device settings"
            onPress={handleOpenDeviceSettings}
          />
        </View>
      )}

      {showPermissionSheet && (
        <NotificationPermissionSheet
          onAllow={handleAllowNotifications}
          onClose={handleClosePermissionSheet}
        />
      )}
    </View>
  );
};

export default NotificationSettings;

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
    gap: 8,
  },
  noticeCard: {
    minHeight: 64,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  noticeCardWarning: {
    backgroundColor: colors["yellow"],
  },
  noticeBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  noticeText: {
    flex: 1,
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
  preferenceRow: {
    minHeight: 60,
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
  rowBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  deviceHint: {
    marginTop: 4,
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
