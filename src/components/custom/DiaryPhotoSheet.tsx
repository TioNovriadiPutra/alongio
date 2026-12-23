import { useCallback, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReduceMotion, useReducedMotion } from "react-native-reanimated";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetView,
  TouchableOpacity as SheetTouchable,
  useBottomSheetTimingConfigs,
} from "@gorhom/bottom-sheet";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import Svg, { Path } from "react-native-svg";
import { ArrowRight2, Camera, Gallery, Trash } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

const DIARY_PHOTO_PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [16, 10],
  quality: 0.8,
  base64: true,
};

type Props = {
  photoUri: string | null;
  entryTitle: string;
  onSelectPhoto: (uri: string) => void;
  onRemovePhoto: () => void;
  onClose: () => void;
};

const DiaryPhotoSheet = ({
  photoUri,
  entryTitle,
  onSelectPhoto,
  onRemovePhoto,
  onClose,
}: Props) => {
  const showToast = useToast((state) => state.showToast);

  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: 360,
    easing: motion.easing.enter,
    reduceMotion: ReduceMotion.System,
  });

  const handleClose = useCallback(() => {
    sheetRef.current?.close();
  }, []);

  const handlePickerResult = useCallback(
    (result: ImagePicker.ImagePickerResult) => {
      if (result.canceled || !result.assets[0]?.base64) return;
      const asset = result.assets[0];
      const mime = asset.mimeType ?? "image/jpeg";
      onSelectPhoto(`data:${mime};base64,${asset.base64}`);
    },
    [onSelectPhoto],
  );

  const handlePickLibrary = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showToast("info", "Photo library access is needed to pick a photo.");
      return;
    }

    sheetRef.current?.close();
    const result = await ImagePicker.launchImageLibraryAsync(
      DIARY_PHOTO_PICKER_OPTIONS,
    );
    handlePickerResult(result);
  }, [handlePickerResult, showToast]);

  const handleTakePhoto = useCallback(async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showToast("info", "Camera access is needed to take a photo.");
      return;
    }

    sheetRef.current?.close();
    const result = await ImagePicker.launchCameraAsync(
      DIARY_PHOTO_PICKER_OPTIONS,
    );
    handlePickerResult(result);
  }, [handlePickerResult, showToast]);

  const handleRemove = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRemovePhoto();
    sheetRef.current?.close();
  }, [onRemovePhoto]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.38}
        pressBehavior="close"
        style={[props.style, styles.backdrop]}
      />
    ),
    [],
  );

  const hasPhoto = Boolean(photoUri);
  const headerTitle = hasPhoto ? "Attached photo" : "Add a photo";

  const renderHandle = useCallback(
    () => (
      <View style={styles.header}>
        <View style={styles.handlePill} />

        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>{headerTitle}</Text>

          <SheetTouchable
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={`Close ${headerTitle}`}
          >
            <View pointerEvents="none">
              <Svg width={14} height={14} viewBox="0 0 14 14">
                <Path
                  d="M1.5 1.5 L12.5 12.5 M12.5 1.5 L1.5 12.5"
                  stroke={colors["ink"]}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </Svg>
            </View>
          </SheetTouchable>
        </View>
      </View>
    ),
    [handleClose, headerTitle],
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      enableDynamicSizing
      enablePanDownToClose
      animateOnMount={!reducedMotion}
      animationConfigs={animationConfigs}
      backdropComponent={renderBackdrop}
      handleComponent={renderHandle}
      backgroundStyle={styles.sheetBackground}
      onClose={onClose}
    >
      <BottomSheetView
        style={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 20) + 12 },
        ]}
      >
        {hasPhoto ? (
          <>
            <Text style={styles.subtitle} numberOfLines={1}>
              {entryTitle.trim() || "Untitled entry"}
            </Text>

            <View style={styles.previewFrame}>
              {photoUri && (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.previewImage}
                  contentFit="cover"
                />
              )}
            </View>

            <View style={styles.previewActions}>
              <PressableScale
                scaleTo={0.97}
                haptic
                containerStyle={styles.previewActionWrap}
                style={styles.removeButton}
                onPress={handleRemove}
                accessibilityRole="button"
                accessibilityLabel="Remove photo"
              >
                <Trash size={18} color={colors["ink"]} />
                <Text style={styles.actionLabel}>Remove photo</Text>
              </PressableScale>

              <PressableScale
                scaleTo={0.97}
                haptic
                containerStyle={styles.previewActionWrap}
                style={styles.doneButton}
                onPress={handleClose}
                accessibilityRole="button"
                accessibilityLabel="Done"
              >
                <View pointerEvents="none">
                  <Svg width={16} height={12} viewBox="0 0 18 13">
                    <Path
                      d="M1.5 6.5 L6.5 11.5 L16.5 1.5"
                      stroke={colors["ink"]}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </Svg>
                </View>
                <Text style={styles.actionLabel}>Done</Text>
              </PressableScale>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.subtitle}>
              Keep a little piece of the day with your entry.
            </Text>

            <View style={styles.options}>
              <PressableScale
                scaleTo={0.98}
                haptic
                style={styles.optionRow}
                onPress={handlePickLibrary}
                accessibilityRole="button"
                accessibilityLabel="Photo library, Choose"
              >
                <View style={styles.libraryIconWell}>
                  <Gallery size={20} color={colors["ink"]} />
                </View>

                <Text style={styles.optionTitle}>Photo library</Text>
                <Text style={styles.optionDetail}>Choose</Text>
                <ArrowRight2 size={18} color={colors["ink"]} />
              </PressableScale>

              <PressableScale
                scaleTo={0.98}
                haptic
                style={styles.optionRow}
                onPress={handleTakePhoto}
                accessibilityRole="button"
                accessibilityLabel="Camera, Take photo"
              >
                <View style={styles.cameraIconWell}>
                  <Camera size={20} color={colors["ink"]} />
                </View>

                <Text style={styles.optionTitle}>Camera</Text>
                <Text style={styles.optionDetail}>Take photo</Text>
                <ArrowRight2 size={18} color={colors["ink"]} />
              </PressableScale>
            </View>
          </>
        )}
      </BottomSheetView>
    </BottomSheet>
  );
};

export default DiaryPhotoSheet;

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: colors["ink"],
  },
  sheetBackground: {
    backgroundColor: colors["cream"],
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handlePill: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 4,
    backgroundColor: colors["muted"],
  },
  headerRow: {
    marginTop: 10,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerTitle: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  closeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 16,
  },
  subtitle: {
    fontFamily: "DMRegular",
    fontSize: 15,
    lineHeight: 20,
    color: colors["ink"],
  },
  options: {
    gap: 12,
  },
  optionRow: {
    height: 60,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  libraryIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraIconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["pink"],
    alignItems: "center",
    justifyContent: "center",
  },
  optionTitle: {
    flex: 1,
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  optionDetail: {
    fontFamily: "DMRegular",
    fontSize: 13,
    color: colors["ink"],
  },
  previewFrame: {
    width: "100%",
    height: 180,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  previewActions: {
    flexDirection: "row",
    gap: 12,
  },
  previewActionWrap: {
    flex: 1,
  },
  removeButton: {
    height: 48,
    borderRadius: 16,
    backgroundColor: colors["lavender"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  doneButton: {
    height: 48,
    borderRadius: 16,
    backgroundColor: colors["pink"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
});
