import { useCallback } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import {
  InfoCircle,
  Lock,
  Profile2User,
  ShieldTick,
} from "iconsax-react-nativejs";
import { BackButton } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";

const PRIVACY_CARDS = [
  {
    key: "personal",
    title: "Personal stays private",
    copy: "Your personal tasks, diary entries, and meal plans are private by default.",
    surface: colors["lavender"],
    Icon: Lock,
  },
  {
    key: "shared",
    title: "You choose what to share",
    copy: "Shared plans, memories, and meals appear in the shared space when you share them.",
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
  const nav = useNavigation<AppNavigationProp>();
  const insets = useSafeAreaInsets();

  const handleBack = useCallback(() => {
    nav.goBack();
  }, [nav]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 48) }]}>
      <View style={styles.header}>
        <BackButton onPress={handleBack} />
        <Text style={styles.headerTitle}>Privacy</Text>
      </View>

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
              <Icon size={20} color={colors["ink"]} />
              <Text style={styles.cardTitle}>{title}</Text>
            </View>

            <Text style={styles.cardCopy}>{copy}</Text>
          </View>
        ))}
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
});
