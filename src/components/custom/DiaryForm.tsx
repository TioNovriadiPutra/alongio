import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Controller, useForm } from "react-hook-form";
import * as Haptics from "expo-haptics";
import {
  ArrowRight2,
  Edit2,
  Gallery,
  Heart,
  Lock,
  Warning2,
} from "iconsax-react-nativejs";
import { PressableScale, ScreenHeader } from "@src/components/shared";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { useCoupleSpace } from "@src/controllers/coupleController";
import { useLoading, useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { AppNavigationProp } from "@src/utils/navigation";
import DiaryDiscardSheet from "./DiaryDiscardSheet";
import DiaryMoodSheet, { DiaryMoodValue } from "./DiaryMoodSheet";
import DiaryPhotoSheet from "./DiaryPhotoSheet";
import DiaryVisibilitySheet from "./DiaryVisibilitySheet";

export type DiaryFormValues = {
  title: string;
  story: string;
  mood: DiaryMoodValue | null;
  photoUri: string | null;
  visibility: VisibilityOptionValue;
};

type Props = {
  headerTitle: string;
  submitLabel: string;
  initialValues?: Partial<DiaryFormValues>;
  onSubmit: (values: DiaryFormValues) => void;
};

type ActiveSheet = "mood" | "photo" | "visibility" | "discard" | null;

const DiaryForm = ({
  headerTitle,
  submitLabel,
  initialValues,
  onSubmit,
}: Props) => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [showValidationError, setShowValidationError] = useState(false);

  const isLoading = useLoading((state) => state.show);
  const showToast = useToast((state) => state.showToast);

  const insets = useSafeAreaInsets();
  const nav = useNavigation<AppNavigationProp>();
  const { coupleId, isConnected, partnerFirstName } = useCoupleSpace();
  const canShare = isConnected && Boolean(coupleId);
  const initialTitle = initialValues?.title ?? "";
  const initialStory = initialValues?.story ?? "";
  const initialMood = initialValues?.mood ?? null;
  const initialPhoto = initialValues?.photoUri ?? null;
  const initialVisibility: VisibilityOptionValue =
    initialValues?.visibility === "Shared"
      ? "Shared"
      : canShare
        ? (initialValues?.visibility ?? "Personal")
        : "Personal";

  const { control, handleSubmit, setValue, watch } =
    useForm<DiaryFormValues>({
      defaultValues: {
        title: initialTitle,
        story: initialStory,
        mood: initialMood,
        photoUri: initialPhoto,
        visibility: initialVisibility,
      },
    });

  const [title, story, mood, photoUri, visibility] = watch([
    "title",
    "story",
    "mood",
    "photoUri",
    "visibility",
  ]);
  const effectiveVisibility: VisibilityOptionValue =
    canShare || initialVisibility === "Shared" ? visibility : "Personal";
  const isShared = effectiveVisibility === "Shared";
  const hasPhoto = Boolean(photoUri);
  const titleMissing = showValidationError && title.trim().length === 0;
  const storyMissing = showValidationError && story.trim().length === 0;
  const hasDraftChanges =
    title !== initialTitle ||
    story !== initialStory ||
    mood !== initialMood ||
    photoUri !== initialPhoto ||
    effectiveVisibility !== initialVisibility;

  const handleBack = useCallback(() => {
    if (isLoading) return;
    if (hasDraftChanges) {
      Keyboard.dismiss();
      setActiveSheet("discard");
      return;
    }
    nav.goBack();
  }, [hasDraftChanges, isLoading, nav]);

  const handleDiscard = useCallback(() => {
    nav.goBack();
  }, [nav]);

  const handleOpenSheet = (sheet: Exclude<ActiveSheet, null | "discard">) => {
    if (sheet === "visibility" && !canShare) {
      showToast("info", "Connect with your partner in Us to share entries.");
      return;
    }
    Keyboard.dismiss();
    setActiveSheet(sheet);
  };

  const handleCloseSheet = () => {
    setActiveSheet(null);
  };

  const handleConfirmMood = (nextMood: DiaryMoodValue) => {
    setValue("mood", nextMood, { shouldDirty: true });
  };

  const handleSelectPhoto = (uri: string) => {
    setValue("photoUri", uri, { shouldDirty: true });
  };

  const handleRemovePhoto = () => {
    setValue("photoUri", null, { shouldDirty: true });
  };

  const handleConfirmVisibility = (nextVisibility: VisibilityOptionValue) => {
    setValue("visibility", nextVisibility, { shouldDirty: true });
  };

  const handleSubmitForm = (values: DiaryFormValues) => {
    if (values.title.trim().length === 0 || values.story.trim().length === 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setShowValidationError(true);
      return;
    }

    setShowValidationError(false);
    onSubmit({
      ...values,
      title: values.title.trim(),
      story: values.story.trim(),
      visibility: canShare ? values.visibility : "Personal",
    });
  };

  useEffect(() => {
    if (
      showValidationError &&
      title.trim().length > 0 &&
      story.trim().length > 0
    ) {
      setShowValidationError(false);
    }
  }, [showValidationError, story, title]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (activeSheet) {
        setActiveSheet(null);
        return true;
      }
      if (hasDraftChanges) {
        Keyboard.dismiss();
        setActiveSheet("discard");
        return true;
      }
      return false;
    });

    return () => sub.remove();
  }, [activeSheet, hasDraftChanges]);

  const privacyHint = isShared
    ? `${partnerFirstName} can see this entry${hasPhoto ? " and its photo" : ""} when you save.`
    : "Private until you choose to share.";

  const settingRows = [
    {
      key: "mood",
      label: "Mood",
      value: mood ?? "Choose",
      wellColor: colors["pink"],
      Icon: Heart,
      locked: false,
      onPress: () => handleOpenSheet("mood"),
    },
    {
      key: "photo",
      label: "Photos",
      value: hasPhoto ? "1 attached" : "Add a photo",
      wellColor: colors["yellow"],
      Icon: Gallery,
      locked: false,
      onPress: () => handleOpenSheet("photo"),
    },
    {
      key: "visibility",
      label: "Visibility",
      value: isShared ? `Shared with ${partnerFirstName}` : "Only you",
      wellColor: colors["green"],
      Icon: Lock,
      locked: !canShare,
      onPress: () => handleOpenSheet("visibility"),
    },
  ] as const;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={[
          styles.headerWrap,
          { paddingTop: Math.max(insets.top, 48) },
        ]}
      >
        <ScreenHeader title={headerTitle} onBack={handleBack} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Entry title</Text>
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="Give it a title"
                placeholderTextColor={
                  titleMissing ? colors["ink"] : colors["muted"]
                }
                style={[styles.titleInput, titleMissing && styles.inputError]}
                returnKeyType="next"
                maxLength={80}
                accessibilityLabel="Entry title"
              />
            )}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Your story</Text>
          <Controller
            control={control}
            name="story"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="What do you want to remember?"
                placeholderTextColor={
                  storyMissing ? colors["ink"] : colors["muted"]
                }
                style={[styles.storyInput, storyMissing && styles.inputError]}
                multiline
                textAlignVertical="top"
                accessibilityLabel="Your story"
              />
            )}
          />
        </View>

        <View style={styles.rowsGroup}>
          {settingRows.map(
            ({ key, label, value, wellColor, Icon, locked, onPress }) => (
              <PressableScale
                key={key}
                scaleTo={0.985}
                haptic
                style={styles.settingRow}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityLabel={`${label}, ${value}`}
              >
                <View
                  style={[styles.rowIconWell, { backgroundColor: wellColor }]}
                >
                  <Icon size={20} color={colors["ink"]} />
                </View>

                <Text style={styles.rowLabel}>{label}</Text>

                <Text
                  style={[styles.rowValue, locked && styles.rowValueLocked]}
                  numberOfLines={1}
                >
                  {value}
                </Text>

                <ArrowRight2
                  size={18}
                  color={locked ? colors["muted"] : colors["ink"]}
                />
              </PressableScale>
            ),
          )}
        </View>

        {showValidationError && (
          <View style={styles.validationBanner} accessibilityRole="alert">
            <View style={styles.validationIconWell}>
              <Warning2 size={20} color={colors["ink"]} />
            </View>
            <Text style={styles.validationText}>
              Add a title and a few words to save.
            </Text>
          </View>
        )}

        <Text
          style={[styles.privacyHint, isShared && styles.privacyHintShared]}
        >
          {privacyHint}
        </Text>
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
          disabled={isLoading}
          style={[styles.submitButton, isLoading && styles.submitDisabled]}
          onPress={handleSubmit(handleSubmitForm)}
          accessibilityRole="button"
          accessibilityState={{ disabled: isLoading, busy: isLoading }}
          accessibilityLabel={submitLabel}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={colors["cream"]} />
          ) : (
            <View style={styles.submitIconWell}>
              <Edit2 size={16} color={colors["ink"]} />
            </View>
          )}
          <Text style={styles.submitLabel}>{submitLabel}</Text>
        </PressableScale>
      </View>

      {activeSheet === "mood" && (
        <DiaryMoodSheet
          selectedMood={mood}
          onConfirm={handleConfirmMood}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "photo" && (
        <DiaryPhotoSheet
          photoUri={photoUri}
          entryTitle={title}
          onSelectPhoto={handleSelectPhoto}
          onRemovePhoto={handleRemovePhoto}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "visibility" && (
        <DiaryVisibilitySheet
          selectedVisibility={effectiveVisibility}
          partnerFirstName={partnerFirstName}
          onConfirm={handleConfirmVisibility}
          onClose={handleCloseSheet}
        />
      )}

      {activeSheet === "discard" && (
        <DiaryDiscardSheet
          onDiscard={handleDiscard}
          onClose={handleCloseSheet}
        />
      )}
    </KeyboardAvoidingView>
  );
};

export default DiaryForm;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors["cream"],
  },
  headerWrap: {
    backgroundColor: colors["cream"],
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 12,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  titleInput: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 16,
    fontFamily: "DMRegular",
    fontSize: 16,
    color: colors["ink"],
  },
  storyInput: {
    minHeight: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: "DMRegular",
    fontSize: 16,
    lineHeight: 22,
    color: colors["ink"],
  },
  inputError: {
    backgroundColor: colors["pink"],
  },
  rowsGroup: {
    gap: 12,
  },
  settingRow: {
    height: 60,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  rowValue: {
    maxWidth: 140,
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["ink"],
  },
  rowValueLocked: {
    color: colors["muted"],
  },
  validationBanner: {
    minHeight: 60,
    borderRadius: 16,
    backgroundColor: colors["pink"],
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  validationIconWell: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  validationText: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  privacyHint: {
    fontFamily: "DMRegular",
    fontSize: 14,
    lineHeight: 19,
    color: colors["muted"],
  },
  privacyHintShared: {
    color: colors["ink"],
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors["cream"],
  },
  submitButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: colors["ink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  submitDisabled: {
    opacity: 0.7,
  },
  submitIconWell: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  submitLabel: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
});
