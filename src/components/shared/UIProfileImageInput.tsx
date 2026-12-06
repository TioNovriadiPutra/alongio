import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ControllerRenderProps } from "react-hook-form";
import { colors } from "@src/styles/colors";
import {
  ArrowRight2,
  Camera,
  CloseCircle,
  Gallery,
  Trash,
} from "iconsax-react-nativejs";
import { colorWithOpacity } from "@src/utils/uiHelper";
import { useEffect, useState } from "react";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";

type Props = {
  field: ControllerRenderProps<any, any>;
};

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
  base64: true,
};

const UIProfileImageInput = ({ field }: Props) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const dropdownAnim = useSharedValue(0);

  const dropdownAnimatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(dropdownAnim.value, [0, 1], [100, 0]);

    return {
      transform: [{ translateY: `${translateY}%` }],
    };
  });

  const onHandleClose = () => {
    dropdownAnim.value = withTiming(0, { duration: 300 });

    setTimeout(() => {
      setShowDropdown(false);
    }, 300);
  };

  const onHandleCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (permission.granted) {
      onHandleClose();

      const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const mime = asset.mimeType ?? "image/jpeg";

        field.onChange(`data:${mime};base64,${asset.base64}`);
      }
    }
  };

  const onHandleGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permission.granted) {
      onHandleClose();

      const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const mime = asset.mimeType ?? "image/jpeg";

        field.onChange(`data:${mime};base64,${asset.base64}`);
      }
    }
  };

  useEffect(() => {
    if (showDropdown) {
      dropdownAnim.value = withTiming(1);
    }
  }, [showDropdown]);

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        {field.value ? (
          <Image
            source={{ uri: field.value }}
            style={styles.avatar}
            contentFit="cover"
            contentPosition="center"
          />
        ) : (
          <Camera size={20} color={colors["ink"]} />
        )}
      </View>

      <TouchableOpacity onPress={() => setShowDropdown(true)}>
        <Text style={styles.buttonLabel}>Add a photo</Text>
      </TouchableOpacity>

      <Modal visible={showDropdown} transparent>
        <View style={styles.backdrop}>
          <Animated.View style={[styles.sheet, dropdownAnimatedStyle]}>
            <View style={styles.sheetHeader}>
              <Text style={styles.title}>Add profile photo</Text>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={onHandleClose}
              >
                <CloseCircle size={24} color={colors["ink"]} />
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              <TouchableOpacity
                style={styles.optionButton}
                onPress={onHandleCamera}
              >
                <View
                  style={[styles.icon, { backgroundColor: colors["yellow"] }]}
                >
                  <Camera size={24} color={colors["ink"]} />
                </View>

                <View style={styles.contentDesc}>
                  <Text style={styles.contentTitle}>Camera</Text>

                  <Text style={styles.contentSubTitle}>
                    Take a profile photo
                  </Text>
                </View>

                <ArrowRight2 size={20} color={colors["ink"]} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.optionButton}
                onPress={onHandleGallery}
              >
                <View
                  style={[styles.icon, { backgroundColor: colors["lavender"] }]}
                >
                  <Gallery size={24} color={colors["ink"]} />
                </View>

                <View style={styles.contentDesc}>
                  <Text style={styles.contentTitle}>Gallery</Text>

                  <Text style={styles.contentSubTitle}>
                    Pick a photo from your device
                  </Text>
                </View>

                <ArrowRight2 size={20} color={colors["ink"]} />
              </TouchableOpacity>

              {field.value && (
                <TouchableOpacity style={styles.optionButton}>
                  <View
                    style={[styles.icon, { backgroundColor: colors["pink"] }]}
                  >
                    <Trash size={24} color={colors["ink"]} />
                  </View>

                  <View style={styles.contentDesc}>
                    <Text style={styles.contentTitle}>Remove photo</Text>

                    <Text style={styles.contentSubTitle}>
                      Use the default placeholder instead
                    </Text>
                  </View>

                  <ArrowRight2 size={20} color={colors["ink"]} />
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

export default UIProfileImageInput;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 10,
  },
  imageContainer: {
    width: 92,
    height: 92,
    borderRadius: "50%",
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatar: {
    width: 92,
    height: 92,
  },
  buttonLabel: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  backdrop: {
    flex: 1,
    backgroundColor: colorWithOpacity(colors["ink"], 0.43),
    justifyContent: "flex-end",
  },
  sheet: {
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 97,
    backgroundColor: colors["cream"],
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    color: colors["ink"],
    lineHeight: 29,
    letterSpacing: -0.55,
  },
  closeButton: {
    width: 48,
    height: 48,
    backgroundColor: colors["lavender"],
    borderRadius: "50%",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    gap: 12,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors["lavender"],
    borderRadius: 16,
    gap: 12,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  contentDesc: {
    flex: 1,
    gap: 4,
  },
  contentTitle: {
    fontFamily: "DMBold",
    fontSize: 16,
    color: colors["ink"],
  },
  contentSubTitle: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["ink"],
  },
});
