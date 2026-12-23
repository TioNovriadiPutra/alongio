import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { Image } from "expo-image";
import { ScreenHeader } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import { DiaryEntryPhotoRouteProp } from "@src/utils/navigation";

const DiaryEntryPhoto = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute<DiaryEntryPhotoRouteProp>();
  const { title, shortDate, author, visibility, photoUri } = route.params;

  const attribution =
    visibility === "Shared"
      ? `From ${author}’s shared entry`
      : `From ${author}’s private entry`;

  return (
    <View style={styles.screen}>
      <View style={{ paddingTop: Math.max(insets.top, 48) }}>
        <ScreenHeader title="Entry photo" />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mat}>
          <View style={styles.polaroid}>
            <View style={styles.photoViewport}>
              {photoUri && (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.photo}
                  contentFit="cover"
                />
              )}
            </View>

            <View style={styles.captionRow}>
              <Text style={styles.captionTitle} numberOfLines={1}>
                {title}
              </Text>
              <Text style={styles.captionDate}>{shortDate}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.attribution}>{attribution}</Text>
      </ScrollView>
    </View>
  );
};

export default DiaryEntryPhoto;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  mat: {
    width: "100%",
    minHeight: 512,
    borderRadius: 24,
    backgroundColor: colors["ink"],
    paddingHorizontal: 8,
    justifyContent: "center",
  },
  polaroid: {
    borderRadius: 12,
    backgroundColor: colors["cream"],
    padding: 8,
    gap: 8,
  },
  photoViewport: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: colors["lavender"],
  },
  photo: {
    width: "100%",
    aspectRatio: 318 / 168,
  },
  captionRow: {
    height: 44,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  captionTitle: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  captionDate: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  attribution: {
    marginTop: 28,
    fontFamily: "DMRegular",
    fontSize: 14,
    color: colors["muted"],
  },
});
