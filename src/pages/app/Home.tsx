import { useIsFocused, useNavigation } from "@react-navigation/native";
import { MascotAnimation, PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";
import { dateFormatter } from "@src/utils/uiHelper";
import { Image } from "expo-image";
import { ArrowUp, Notification } from "iconsax-react-nativejs";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const Home = () => {
  const isFocused = useIsFocused();

  const nav = useNavigation<AppNavigationProp>();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 112 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Image
          source={require("@src/assets/images/logoFull.webp")}
          style={styles.logo}
          contentFit="contain"
          contentPosition="center"
        />

        <TouchableOpacity style={styles.notifButton}>
          <Notification size={17} color={colors["ink"]} />
        </TouchableOpacity>
      </View>

      <View style={styles.headline}>
        <Text style={styles.date}>
          {dateFormatter(new Date()).toUpperCase()}
        </Text>

        <Text style={styles.headlineTitle}>Hello, lovebirds!</Text>

        <Text style={styles.headlineSubTitle}>
          Let’s make today a good day.
        </Text>
      </View>

      <View style={styles.heroCard}>
        <MascotAnimation
          source={require("@src/assets/animations/home-shared-space-mascots.json")}
          aspectRatio={354 / 163}
          borderRadius={24}
          isActive={isFocused}
          tapToReplay
        />

        <View
          style={[StyleSheet.absoluteFill, styles.heroOverlay]}
          pointerEvents="box-none"
        >
          <View pointerEvents="none">
            <Text style={styles.heroEyebrow}>YOUR SHARED SPACE</Text>

            <Text style={styles.heroTitle}>Life is{"\n"}better in two.</Text>
          </View>

          <PressableScale scaleTo={0.93} style={styles.heroButton}>
            <Text style={styles.heroButtonText}>Our space</Text>

            <ArrowUp
              size={14}
              color={colors["cream"]}
              style={{ transform: [{ rotate: "45deg" }] }}
            />
          </PressableScale>
        </View>
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.contentTitle}>Your little things.</Text>

        <PressableScale
          style={styles.plannerCard}
          onPress={() => nav.navigate("Plans")}
        >
          <View style={styles.plannerLeft}>
            <ArrowUp
              size={20}
              strokeWidth={2.45}
              color={colors["ink"]}
              style={{ transform: [{ rotate: "45deg" }] }}
            />

            <View style={styles.plannerTextGroup}>
              <Text style={styles.plannerTitle}>Tiny Planner</Text>
              <Text style={styles.plannerSubtitle}>
                Little plans, big days.
              </Text>
            </View>
          </View>

          <Image
            source={require("@src/assets/images/homePlanner.webp")}
            style={styles.plannerIllustration}
            contentFit="contain"
          />
        </PressableScale>

        <View style={styles.grid}>
          <PressableScale
            containerStyle={{ flex: 1 }}
            style={[styles.gridButton, { backgroundColor: colors["pink"] }]}
          >
            <ArrowUp
              size={20}
              strokeWidth={2.45}
              color={colors["ink"]}
              style={[styles.arrow, { transform: [{ rotate: "45deg" }] }]}
            />

            <Image
              source={require("@src/assets/images/homeDiary.webp")}
              style={styles.gridButtonIllustration}
              contentFit="contain"
            />

            <View style={styles.gridDescription}>
              <Text style={styles.gridTitle}>Heart Diary</Text>

              <Text style={styles.gridSubTitle}>Dear little heart.</Text>
            </View>
          </PressableScale>

          <PressableScale
            containerStyle={{ flex: 1 }}
            style={[styles.gridButton, { backgroundColor: colors["green"] }]}
          >
            <ArrowUp
              size={20}
              strokeWidth={2.45}
              color={colors["ink"]}
              style={[styles.arrow, { transform: [{ rotate: "45deg" }] }]}
            />

            <Image
              source={require("@src/assets/images/homeKitchen.webp")}
              style={styles.gridButtonIllustration}
              contentFit="contain"
            />

            <View style={styles.gridDescription}>
              <Text style={styles.gridTitle}>Little Kitchen</Text>

              <Text style={styles.gridSubTitle}>Made with love.</Text>
            </View>
          </PressableScale>
        </View>
      </View>
    </ScrollView>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors["cream"],
    paddingHorizontal: 18,
    paddingTop: 44,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  logo: {
    width: 125,
    height: 45,
  },
  notifButton: {
    width: 40,
    height: 40,
    backgroundColor: colors["lavender"],
    borderRadius: "50%",
    alignItems: "center",
    justifyContent: "center",
  },
  headline: {
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  date: {
    fontFamily: "DMBold",
    fontSize: 11,
    color: colors["muted"],
    letterSpacing: 0.85,
  },
  headlineTitle: {
    fontFamily: "SpaceBold",
    fontSize: 33,
    letterSpacing: -1.25,
    color: colors["ink"],
  },
  headlineSubTitle: {
    fontFamily: "DMRegular",
    fontSize: 14,
    color: colors["muted"],
  },
  heroCard: {
    position: "relative",
    width: "100%",
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: colors["indigo"],
    marginBottom: 12,
  },
  heroOverlay: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  heroEyebrow: {
    fontFamily: "DMBold",
    fontSize: 10.5,
    letterSpacing: 1.1,
    color: colors["ink"],
    opacity: 0.75,
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: "SpaceBold",
    fontSize: 23,
    lineHeight: 27,
    letterSpacing: -0.6,
    color: colors["ink"],
  },
  heroButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors["ink"],
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  heroButtonText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["cream"],
  },
  contentContainer: {
    gap: 8,
  },
  contentTitle: {
    fontFamily: "SpaceBold",
    fontSize: 23,
    color: colors["ink"],
    letterSpacing: -0.7,
  },
  plannerCard: {
    width: "100%",
    minHeight: 128,
    backgroundColor: colors["yellow"],
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  plannerLeft: {
    paddingRight: 8,
  },
  plannerTextGroup: {
    gap: 2,
  },
  plannerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 25,
    letterSpacing: -0.8,
    color: colors["ink"],
  },
  plannerSubtitle: {
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["muted"],
  },
  plannerIllustration: {
    width: 127.5,
    height: 99.14,
  },
  grid: {
    flexDirection: "row",
    gap: 8,
  },
  gridButton: {
    flex: 1,
    backgroundColor: colors["yellow"],
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  gridButtonIllustration: {
    width: 123,
    height: 75,
    alignSelf: "center",
  },
  gridDescription: {
    gap: 2,
    marginTop: 3.28,
  },
  gridTitle: {
    fontFamily: "SpaceBold",
    fontSize: 19.5,
    color: colors["ink"],
    letterSpacing: -0.55,
  },
  gridSubTitle: {
    fontFamily: "DMRegular",
    fontSize: 12.5,
    color: colors["muted"],
  },
  arrow: {
    position: "absolute",
    top: 20,
    left: 18,
  },
});
