import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import {
  InfoCircle,
  Profile2User,
  ShieldTick,
} from "iconsax-react-nativejs";
import { ScreenHeader, ToggleSwitch } from "@src/components/shared";
import useProfileController from "@src/controllers/profileController";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";

const PRIVACY_CARDS = [
  {
    key: "personal",
    title: "Personal stays private",
    copy: "Your personal tasks, diary entries, and sparks are private by default.",
    surface: colors["lavender"],
    Icon: null,
  },
  {
    key: "shared",
    title: "You choose what to share",
    copy: "Shared plans, memories, and sparks appear in the shared space when you share them.",
    surface: colors["green"],
    Icon: Profile2User,
  },
  {
    key: "connection",
    title: "Connecting keeps things private",
    copy: "A partner connection does not automatically expose your personal content.",
    surface: colors["yellow"],
    Icon: ShieldTick,
  },
  {
    key: "data",
    title: "Your data stays yours",
    copy: "Your account and space data are only used to run Alongio and are never sold to third parties.",
    surface: colors["indigo"],
    Icon: InfoCircle,
  },
] as const;

const PrivacySettings = () => {
  const [personalizeSparks, setPersonalizeSparks] = useState(
    () => useAuthStore.getState().profile?.personalizeSparks ?? true,
  );

  const savedPersonalizeSparks = useAuthStore(
    (state) => state.profile?.personalizeSparks,
  );

  const insets = useSafeAreaInsets();
  const { updatePersonalizeSparksService, isUpdatingPersonalizeSparks } =
    useProfileController();

  const handleTogglePersonalizeSparks = useCallback(() => {
    if (isUpdatingPersonalizeSparks) return;
    const previous = personalizeSparks;
    const next = !previous;
    setPersonalizeSparks(next);
    updatePersonalizeSparksService(next, () => {
      setPersonalizeSparks(previous);
    });
  }, [
    isUpdatingPersonalizeSparks,
    personalizeSparks,
    updatePersonalizeSparksService,
  ]);

  useEffect(() => {
    if (typeof savedPersonalizeSparks === "boolean") {
      setPersonalizeSparks(savedPersonalizeSparks);
    }
  }, [savedPersonalizeSparks]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <ScreenHeader title="Privacy" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.illustrationCard}>
          <Svg width={148} height={136} viewBox="0 0 148 136">
            <Circle cx={74} cy={70} r={58} fill={colors["indigo"]} />

            <Rect
              x={39}
              y={33}
              width={68}
              height={77}
              rx={16}
              fill={colors["cream"]}
              stroke={colors["ink"]}
              strokeWidth={1.2}
            />

            <Path
              d="M61 61 V53 C61 46.4 66.4 41 73 41 C79.6 41 85 46.4 85 53 V61"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <Rect
              x={58}
              y={61}
              width={30}
              height={27}
              rx={2.5}
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />

            <Path
              d="M73 71 V78"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2.2}
              strokeLinecap="round"
            />

            <Path
              d="M132 26 C132 32.67 135.33 36 142 36 C135.33 36 132 39.33 132 46 C132 39.33 128.67 36 122 36 C128.67 36 132 32.67 132 26 Z"
              fill={colors["ink"]}
            />
          </Svg>
        </View>

        <Text style={styles.sectionTitle}>Your space is yours</Text>

        {PRIVACY_CARDS.map(({ key, title, copy, surface, Icon }) => (
          <View
            key={key}
            style={[styles.infoCard, { backgroundColor: surface }]}
          >
            <View style={styles.cardHeader}>
              {Icon ? (
                <Icon size={20} color={colors["ink"]} />
              ) : (
                <View pointerEvents="none">
                  <Svg width={20} height={20} viewBox="0 0 20 20">
                    <Path
                      d="M6.2 9.5 V6.3 C6.2 4.2 7.9 2.5 10 2.5 C12.1 2.5 13.8 4.2 13.8 6.3 V9.5"
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={1.7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <Rect
                      x={4}
                      y={9.5}
                      width={12}
                      height={8.3}
                      rx={2.2}
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={1.7}
                      strokeLinejoin="round"
                    />
                    <Path
                      d="M10 12.2 V15.1"
                      fill="none"
                      stroke={colors["ink"]}
                      strokeWidth={1.7}
                      strokeLinecap="round"
                    />
                  </Svg>
                </View>
              )}
              <Text style={styles.cardTitle}>{title}</Text>
            </View>

            <Text style={styles.cardCopy}>{copy}</Text>
          </View>
        ))}

        <View style={styles.toggleCard}>
          <View style={styles.sparkBadge}>
            <View pointerEvents="none">
              <Svg width={18} height={18} viewBox="0 0 18 18">
                <Path
                  d="M9 1 Q9.6 7.8 17 9 Q9.6 10.2 9 17 Q8.4 10.2 1 9 Q8.4 7.8 9 1 Z"
                  fill={colors["ink"]}
                />
              </Svg>
            </View>
          </View>

          <View style={styles.toggleCopy}>
            <Text style={styles.toggleTitle}>Personalize Sparks</Text>
            <Text style={styles.toggleSubtitle}>
              Use my mood & planner pace
            </Text>
          </View>

          <ToggleSwitch
            value={personalizeSparks}
            disabled={isUpdatingPersonalizeSparks}
            label="Personalize Sparks"
            onToggle={handleTogglePersonalizeSparks}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default PrivacySettings;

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
    gap: 12,
  },
  illustrationCard: {
    height: 136,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  infoCard: {
    borderRadius: 16,
    padding: 12,
    gap: 4,
  },
  cardHeader: {
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  cardCopy: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  toggleCard: {
    minHeight: 68,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sparkBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["green"],
    alignItems: "center",
    justifyContent: "center",
  },
  toggleCopy: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    fontFamily: "SpaceBold",
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: -0.35,
    color: colors["ink"],
  },
  toggleSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 13,
    lineHeight: 17,
    color: colors["muted"],
  },
});
