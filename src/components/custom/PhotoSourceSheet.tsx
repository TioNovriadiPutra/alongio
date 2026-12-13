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
import * as ImagePicker from "expo-image-picker";
import Svg, { Path } from "react-native-svg";
import { ArrowRight2, Camera, Gallery } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { useToast } from "@src/stores/pageStore";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

type PhotoSourceSheetProps = {
  onPickPhoto: (dataUri: string) => void;
  onRequestCameraAccess: () => void;
  onClose: () => void;
};

export const PROFILE_PHOTO_PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
  base64: true,
};

const PhotoSourceSheet = ({
  onPickPhoto,
  onRequestCameraAccess,
  onClose,
}: PhotoSourceSheetProps) => {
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
      onPickPhoto(`data:${mime};base64,${asset.base64}`);
    },
    [onPickPhoto],
  );

  const handleCamera = useCallback(async () => {
    const existing = await ImagePicker.getCameraPermissionsAsync();
    if (!existing.granted) {
      onRequestCameraAccess();
      return;
    }

    sheetRef.current?.close();
    const result = await ImagePicker.launchCameraAsync(
      PROFILE_PHOTO_PICKER_OPTIONS,
    );
    handlePickerResult(result);
  }, [handlePickerResult, onRequestCameraAccess]);

  const handleGallery = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showToast("info", "Photo library access is needed to pick a photo.");
      return;
    }

    sheetRef.current?.close();
    const result = await ImagePicker.launchImageLibraryAsync(
      PROFILE_PHOTO_PICKER_OPTIONS,
    );
    handlePickerResult(result);
  }, [handlePickerResult, showToast]);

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

  const renderHandle = useCallback(
    () => (
      <View style={styles.header}>
        <View style={styles.handlePill} />

        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Change profile photo</Text>

          <SheetTouchable
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close photo picker"
          >
            <Svg width={14} height={14} viewBox="0 0 14 14">
              <Path
                d="M1.5 1.5 L12.5 12.5 M12.5 1.5 L1.5 12.5"
                stroke={colors["ink"]}
                strokeWidth={2}
                strokeLinecap="round"
              />
            </Svg>
          </SheetTouchable>
        </View>
      </View>
    ),
    [handleClose],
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
        <Text style={styles.subtitle}>Choose a photo or take a new one.</Text>

        <View style={styles.options}>
          <PressableScale
            scaleTo={0.98}
            haptic
            style={styles.optionRow}
            onPress={handleCamera}
            accessibilityRole="button"
            accessibilityLabel="Camera, Take a profile photo"
          >
            <View
              style={[styles.iconBadge, { backgroundColor: colors["yellow"] }]}
            >
              <Camera size={20} color={colors["ink"]} />
            </View>

            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Camera</Text>
              <Text style={styles.optionDetail}>Take a profile photo</Text>
            </View>

            <ArrowRight2 size={18} color={colors["ink"]} />
          </PressableScale>

          <PressableScale
            scaleTo={0.98}
            haptic
            style={styles.optionRow}
            onPress={handleGallery}
            accessibilityRole="button"
            accessibilityLabel="Gallery, Pick a photo from your device"
          >
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: colors["lavender"] },
              ]}
            >
              <Gallery size={20} color={colors["ink"]} />
            </View>

            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Gallery</Text>
              <Text style={styles.optionDetail}>
                Pick a photo from your device
              </Text>
            </View>

            <ArrowRight2 size={18} color={colors["ink"]} />
          </PressableScale>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default PhotoSourceSheet;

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
    fontSize: 14,
    lineHeight: 19,
    color: colors["ink"],
  },
  options: {
    gap: 12,
  },
  optionRow: {
    minHeight: 64,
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
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    fontFamily: "DMBold",
    fontSize: 16,
    color: colors["ink"],
  },
  optionDetail: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
});
