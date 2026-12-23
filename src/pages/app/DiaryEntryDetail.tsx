import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Image } from "expo-image";
import { Edit2, Gallery, Heart, Lock, Trash } from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import { DiaryDiscardSheet, DiaryMoodGlyph } from "@src/components/custom";
import useDiaryController, {
  useDiaryEntries,
} from "@src/controllers/diaryController";
import { toDiaryDetailParam } from "@src/interfaces/diaryInterface";
import { useAuthStore } from "@src/stores/authStore";
import { colors } from "@src/styles/colors";
import {
  AppNavigationProp,
  DiaryEntryDetailRouteProp,
} from "@src/utils/navigation";

const DiaryEntryDetail = () => {
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);

  const uid = useAuthStore((state) => state.user?.uid ?? null);
  const { deleteDiaryEntryService } = useDiaryController();

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<DiaryEntryDetailRouteProp>();
  const { entries } = useDiaryEntries();
  const liveEntry = entries.find((item) => item.id === route.params.entry.id);
  const entry = liveEntry
    ? toDiaryDetailParam(liveEntry, uid)
    : route.params.entry;

  const isShared = entry.visibility === "Shared";
  const hasPhoto = Boolean(entry.photoUri);

  const handleOpenPhoto = useCallback(() => {
    nav.navigate("DiaryEntryPhoto", {
      title: entry.title,
      shortDate: entry.shortDate,
      author: entry.author,
      visibility: entry.visibility,
      photoUri: entry.photoUri,
    });
  }, [entry, nav]);

  const handleEdit = useCallback(() => {
    nav.navigate("EditDiaryEntry", { entry });
  }, [entry, nav]);

  const handleConfirmDelete = useCallback(() => {
    deleteDiaryEntryService(
      {
        id: entry.id,
        visibility: entry.visibility,
        photoUrl: liveEntry?.photoUrl ?? entry.photoUri ?? null,
        photoPath: liveEntry?.photoPath ?? null,
      },
      {
        onBeforeNavigate: () => setShowDeleteSheet(false),
      },
    );
  }, [
    deleteDiaryEntryService,
    entry.id,
    entry.photoUri,
    entry.visibility,
    liveEntry?.photoPath,
    liveEntry?.photoUrl,
  ]);

  const handleBackToShared = useCallback(() => {
    nav.goBack();
  }, [nav]);

  const deleteDescription = isShared
    ? hasPhoto
      ? "This shared entry and its photo will disappear from both diaries."
      : "This shared entry will disappear from both diaries."
    : "This entry will be removed from your personal diary.";

  return (
    <View style={styles.screen}>
      <View style={{ paddingTop: Math.max(insets.top, 48) }}>
        <ScreenHeader title="Diary entry" />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.paperCard, isShared && styles.paperCardShared]}>
          <View style={styles.metaRow}>
            <Text style={styles.metaCaption}>{entry.dateLabel}</Text>
            <Text style={styles.metaCaption}>
              {isShared ? "SHARED" : "PRIVATE"}
            </Text>
          </View>

          <Text style={styles.entryTitle}>{entry.title}</Text>

          <View style={styles.authorRow}>
            {entry.mood && <DiaryMoodGlyph mood={entry.mood} size={42} />}
            <Text style={styles.authorLabel}>
              {entry.mood ? `${entry.author} · ${entry.mood}` : entry.author}
            </Text>
          </View>

          <Text style={styles.storyCopy}>{entry.story}</Text>
        </View>

        {hasPhoto ? (
          <PressableScale
            scaleTo={0.985}
            haptic
            style={styles.polaroidCard}
            onPress={handleOpenPhoto}
            accessibilityRole="button"
            accessibilityLabel={`Open photo for ${entry.title}`}
          >
            <View style={styles.polaroidViewport}>
              {entry.photoUri && (
                <Image
                  source={{ uri: entry.photoUri }}
                  style={styles.polaroidImage}
                  contentFit="cover"
                />
              )}
            </View>

            <View style={styles.polaroidFooter}>
              <Text style={styles.polaroidTitle} numberOfLines={1}>
                {entry.title}
              </Text>
              <Gallery size={20} color={colors["ink"]} />
            </View>
          </PressableScale>
        ) : (
          <View style={styles.infoBanner}>
            <View style={styles.infoIconWell}>
              <Lock size={18} color={colors["ink"]} />
            </View>
            <Text style={styles.infoText}>
              {entry.isOwnEntry
                ? isShared
                  ? "Both you and your partner can see this entry."
                  : "Only you can see this entry."
                : `${entry.author} shared this memory with you.`}
            </Text>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 20) + 8 },
        ]}
      >
        {entry.isOwnEntry ? (
          <>
            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.editButton}
              onPress={handleEdit}
              accessibilityRole="button"
              accessibilityLabel="Edit entry"
            >
              <View style={styles.editIconWell}>
                <Edit2 size={16} color={colors["ink"]} />
              </View>
              <Text style={styles.editLabel}>Edit entry</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.97}
              haptic
              style={styles.deleteButton}
              onPress={() => setShowDeleteSheet(true)}
              accessibilityRole="button"
              accessibilityLabel="Delete entry"
            >
              <View style={styles.lightIconWell}>
                <Trash size={17} color={colors["ink"]} />
              </View>
              <Text style={styles.darkLabel}>Delete entry</Text>
            </PressableScale>
          </>
        ) : (
          <PressableScale
            scaleTo={0.97}
            haptic
            style={styles.backSharedButton}
            onPress={handleBackToShared}
            accessibilityRole="button"
            accessibilityLabel="Back to shared diary"
          >
            <View style={styles.lightIconWell}>
              <Heart size={18} color={colors["ink"]} />
            </View>
            <Text style={styles.darkLabel}>Back to shared diary</Text>
          </PressableScale>
        )}
      </View>

      {showDeleteSheet && (
        <DiaryDiscardSheet
          title="Delete this memory?"
          description={deleteDescription}
          confirmLabel="Delete entry"
          cancelLabel="Keep entry"
          closeOnConfirm={false}
          onDiscard={handleConfirmDelete}
          onClose={() => setShowDeleteSheet(false)}
        />
      )}
    </View>
  );
};

export default DiaryEntryDetail;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 12,
  },
  paperCard: {
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    padding: 16,
    gap: 12,
  },
  paperCardShared: {
    backgroundColor: colors["pink"],
  },
  metaRow: {
    height: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  metaCaption: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  entryTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  authorRow: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  authorLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  storyCopy: {
    fontFamily: "DMRegular",
    fontSize: 16,
    lineHeight: 21,
    color: colors["ink"],
  },
  polaroidCard: {
    borderRadius: 20,
    backgroundColor: colors["cream"],
    borderWidth: 1,
    borderColor: colors["lavender"],
    padding: 16,
    gap: 8,
  },
  polaroidViewport: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: colors["lavender"],
  },
  polaroidImage: {
    width: "100%",
    aspectRatio: 318 / 168,
  },
  polaroidFooter: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  polaroidTitle: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  infoBanner: {
    minHeight: 60,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoIconWell: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 16,
    backgroundColor: colors["cream"],
  },
  editButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  editIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  editLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  deleteButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["pink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  backSharedButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  lightIconWell: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  darkLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["ink"],
  },
});
