import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReduceMotion, useReducedMotion } from "react-native-reanimated";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetScrollView,
  BottomSheetTextInput,
  TouchableOpacity as SheetTouchable,
  useBottomSheetTimingConfigs,
} from "@gorhom/bottom-sheet";
import { Controller, useForm } from "react-hook-form";
import * as Haptics from "expo-haptics";
import Svg, { Path, Rect } from "react-native-svg";
import { Profile2User } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { useCoupleSpace } from "@src/controllers/coupleController";
import {
  CreateSparkItemInput,
  MAX_SPARK_OPTIONS,
  SparkCategory,
  SparkOptionDraft,
  VALID_SPARK_CATEGORIES,
} from "@src/interfaces/sparkInterface";
import { colors } from "@src/styles/colors";
import { motion } from "@src/styles/motion";

type SparkFormValues = {
  title: string;
  category: SparkCategory;
  visibility: VisibilityOptionValue;
  notes: string;
  options?: SparkOptionDraft[];
};

type SparkFormSheetProps = {
  title?: string;
  submitLabel?: string;
  initialValues?: Partial<SparkFormValues>;
  isSaving?: boolean;
  onSubmit: (values: CreateSparkItemInput) => void;
  onDelete?: () => void;
  onClose: () => void;
};

const SparkFormSheet = ({
  title = "New Spark idea",
  submitLabel = "Save to Spark List",
  initialValues,
  isSaving = false,
  onSubmit,
  onDelete,
  onClose,
}: SparkFormSheetProps) => {
  const [options, setOptions] = useState<SparkOptionDraft[]>(
    () => initialValues?.options ?? [],
  );
  const [optionDraft, setOptionDraft] = useState("");
  const [showOptionInput, setShowOptionInput] = useState(false);

  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { isConnected } = useCoupleSpace();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: 320,
    easing: motion.easing.enter,
    reduceMotion: ReduceMotion.System,
  });

  const defaultVisibility: VisibilityOptionValue =
    initialValues?.visibility === "Shared" && isConnected
      ? "Shared"
      : "Personal";

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SparkFormValues>({
    defaultValues: {
      title: initialValues?.title ?? "",
      category: initialValues?.category ?? "Little Date",
      visibility: defaultVisibility,
      notes: initialValues?.notes ?? "",
    },
  });

  const selectedCategory = watch("category");
  const selectedVisibility = watch("visibility");

  const handleClose = useCallback(() => {
    if (isSaving) return;
    Keyboard.dismiss();
    sheetRef.current?.close();
  }, [isSaving]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.28}
        pressBehavior={isSaving ? "none" : "close"}
        style={[props.style, styles.backdrop]}
      />
    ),
    [isSaving],
  );

  const renderHandle = useCallback(
    () => (
      <View style={styles.handleWrap}>
        <View style={styles.handlePill} />
      </View>
    ),
    [],
  );

  const handleSelectCategory = (category: SparkCategory) => {
    if (isSaving) return;
    Haptics.selectionAsync();
    setValue("category", category);
  };

  const handleSelectVisibility = (visibility: VisibilityOptionValue) => {
    if (isSaving) return;
    if (visibility === "Shared" && !isConnected) return;
    Haptics.selectionAsync();
    setValue("visibility", visibility);
  };

  const handleAddOption = () => {
    const trimmed = optionDraft.trim();
    if (!trimmed || options.length >= MAX_SPARK_OPTIONS) {
      setShowOptionInput(false);
      setOptionDraft("");
      return;
    }
    Haptics.selectionAsync();
    setOptions((prev) => [...prev, { title: trimmed }]);
    setOptionDraft("");
    setShowOptionInput(false);
  };

  const handleRemoveOption = (index: number) => {
    if (isSaving) return;
    Haptics.selectionAsync();
    setOptions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleFormSubmit = (data: SparkFormValues) => {
    Keyboard.dismiss();
    const pendingDraft = optionDraft.trim();
    const finalOptions =
      pendingDraft && options.length < MAX_SPARK_OPTIONS
        ? [...options, { title: pendingDraft }]
        : options;

    onSubmit({
      title: data.title.trim(),
      category: data.category,
      visibility: data.visibility,
      notes: data.notes.trim(),
      options: finalOptions,
    });
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      enableDynamicSizing
      enablePanDownToClose={!isSaving}
      animateOnMount={!reducedMotion}
      animationConfigs={animationConfigs}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      backdropComponent={renderBackdrop}
      handleComponent={renderHandle}
      backgroundStyle={styles.sheetBackground}
      onClose={onClose}
    >
      <BottomSheetScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 20) + 12 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>{title}</Text>

          <SheetTouchable
            style={[styles.closeButton, isSaving && styles.disabled]}
            onPress={handleClose}
            disabled={isSaving}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close sheet"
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

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>IDEA TITLE</Text>
          <Controller
            control={control}
            name="title"
            rules={{
              validate: (val) =>
                val.trim().length > 0 || "Give your spark idea a title.",
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <BottomSheetTextInput
                style={[styles.input, errors.title && styles.inputError]}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="e.g. Late-night gelato walk"
                placeholderTextColor={colors["muted"]}
                maxLength={80}
                editable={!isSaving}
              />
            )}
          />
          {errors.title?.message && (
            <Text style={styles.errorText}>{errors.title.message}</Text>
          )}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>CATEGORY</Text>
          <View style={styles.categoryWrap}>
            {VALID_SPARK_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <PressableScale
                  key={category}
                  scaleTo={0.95}
                  disabled={isSaving}
                  style={[
                    styles.categoryChip,
                    isSelected
                      ? styles.categoryChipActive
                      : styles.categoryChipIdle,
                  ]}
                  onPress={() => handleSelectCategory(category)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={category}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      isSelected && styles.categoryTextActive,
                    ]}
                  >
                    {category}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>WHO CAN SEE THIS?</Text>
          <View style={styles.visibilityRow}>
            <PressableScale
              scaleTo={0.97}
              disabled={isSaving}
              containerStyle={styles.visibilityWrap}
              style={[
                styles.visibilityButton,
                selectedVisibility === "Personal"
                  ? styles.visibilityActive
                  : styles.visibilityIdle,
              ]}
              onPress={() => handleSelectVisibility("Personal")}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedVisibility === "Personal" }}
              accessibilityLabel="Personal"
            >
              <View pointerEvents="none">
                <Svg width={18} height={18} viewBox="0 0 20 20">
                  <Path
                    d="M6.2 9.5 V6.3 C6.2 4.2 7.9 2.5 10 2.5 C12.1 2.5 13.8 4.2 13.8 6.3 V9.5"
                    fill="none"
                    stroke={colors["ink"]}
                    strokeWidth={1.7}
                    strokeLinecap="round"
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
                  />
                </Svg>
              </View>
              <Text style={styles.visibilityText}>Personal</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.97}
              disabled={isSaving || !isConnected}
              containerStyle={styles.visibilityWrap}
              style={[
                styles.visibilityButton,
                selectedVisibility === "Shared"
                  ? styles.visibilityActive
                  : styles.visibilityIdle,
                !isConnected && styles.disabled,
              ]}
              onPress={() => handleSelectVisibility("Shared")}
              accessibilityRole="button"
              accessibilityState={{
                selected: selectedVisibility === "Shared",
                disabled: !isConnected,
              }}
              accessibilityLabel="Shared"
            >
              <Profile2User size={18} color={colors["ink"]} />
              <Text style={styles.visibilityText}>Shared</Text>
            </PressableScale>
          </View>
          {!isConnected && (
            <Text style={styles.hintText}>
              Connect with your partner in Us to add shared ideas.
            </Text>
          )}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>OPTIONS TO PICK (OPTIONAL)</Text>
          <View style={styles.optionsWrap}>
            {options.map((opt, idx) => (
              <PressableScale
                key={opt.id ?? `${opt.title}-${idx}`}
                scaleTo={0.95}
                disabled={isSaving}
                style={styles.optionChip}
                onPress={() => handleRemoveOption(idx)}
                accessibilityRole="button"
                accessibilityLabel={`Remove option ${opt.title}`}
              >
                <Text style={styles.optionChipText} numberOfLines={1}>
                  {opt.title}
                </Text>
                <View pointerEvents="none">
                  <Svg width={10} height={10} viewBox="0 0 12 12">
                    <Path
                      d="M2 2 L10 10 M10 2 L2 10"
                      stroke={colors["muted"]}
                      strokeWidth={1.8}
                      strokeLinecap="round"
                    />
                  </Svg>
                </View>
              </PressableScale>
            ))}

            {options.length < MAX_SPARK_OPTIONS && !showOptionInput && (
              <PressableScale
                scaleTo={0.95}
                disabled={isSaving}
                style={styles.addOptionPill}
                onPress={() => {
                  Haptics.selectionAsync();
                  setShowOptionInput(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Add option"
              >
                <Text style={styles.addOptionText}>+ Add option</Text>
              </PressableScale>
            )}
          </View>

          {showOptionInput && (
            <View style={styles.optionInputRow}>
              <BottomSheetTextInput
                style={styles.optionInput}
                value={optionDraft}
                onChangeText={setOptionDraft}
                placeholder="e.g. Afternoon coffee hunt"
                placeholderTextColor={colors["muted"]}
                maxLength={60}
                returnKeyType="done"
                autoFocus
                onSubmitEditing={handleAddOption}
                editable={!isSaving}
              />
              <PressableScale
                scaleTo={0.95}
                disabled={isSaving}
                style={styles.optionConfirmBtn}
                onPress={handleAddOption}
                accessibilityRole="button"
                accessibilityLabel="Save option"
              >
                <Text style={styles.optionConfirmText}>Add</Text>
              </PressableScale>
            </View>
          )}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>NOTES (OPTIONAL)</Text>
          <Controller
            control={control}
            name="notes"
            render={({ field: { onChange, onBlur, value } }) => (
              <BottomSheetTextInput
                style={styles.notesInput}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="Add a place, link, or tiny detail..."
                placeholderTextColor={colors["muted"]}
                multiline
                maxLength={240}
                textAlignVertical="top"
                editable={!isSaving}
              />
            )}
          />
        </View>

        <PressableScale
          scaleTo={0.97}
          haptic={!isSaving}
          disabled={isSaving}
          style={[styles.submitButton, isSaving && styles.disabled]}
          onPress={handleSubmit(handleFormSubmit)}
          accessibilityRole="button"
          accessibilityState={{ disabled: isSaving, busy: isSaving }}
          accessibilityLabel={submitLabel}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={colors["cream"]} />
          ) : (
            <Text style={styles.submitText}>{submitLabel}</Text>
          )}
        </PressableScale>

        {onDelete && (
          <PressableScale
            scaleTo={0.97}
            disabled={isSaving}
            style={styles.deleteLink}
            onPress={onDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete spark idea"
          >
            <Text style={styles.deleteLinkText}>Delete spark idea</Text>
          </PressableScale>
        )}
      </BottomSheetScrollView>
    </BottomSheet>
  );
};

export default SparkFormSheet;

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: colors["ink"],
  },
  sheetBackground: {
    backgroundColor: colors["cream"],
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1.4,
    borderLeftWidth: 1.4,
    borderRightWidth: 1.4,
    borderColor: colors["ink"],
  },
  handleWrap: {
    paddingTop: 10,
    paddingBottom: 6,
    alignItems: "center",
  },
  handlePill: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors["muted"],
    opacity: 0.45,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 4,
    gap: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerTitle: {
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.5,
    color: colors["ink"],
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["muted"],
  },
  input: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 14,
    fontFamily: "DMMedium",
    fontSize: 15.5,
    color: colors["ink"],
  },
  inputError: {
    borderColor: colors["pink"],
  },
  errorText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["pink"],
  },
  categoryWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryChipActive: {
    backgroundColor: colors["pink"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  categoryChipIdle: {
    backgroundColor: colors["lavender"],
  },
  categoryText: {
    fontFamily: "DMMedium",
    fontSize: 13,
    color: colors["ink"],
  },
  categoryTextActive: {
    fontFamily: "DMBold",
  },
  optionsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionChip: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    borderWidth: 1.2,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: "100%",
  },
  optionChipText: {
    fontFamily: "DMMedium",
    fontSize: 12.5,
    color: colors["ink"],
    flexShrink: 1,
  },
  addOptionPill: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    backgroundColor: colors["lavender"],
    alignItems: "center",
    justifyContent: "center",
  },
  addOptionText: {
    fontFamily: "DMBold",
    fontSize: 12.5,
    color: colors["ink"],
  },
  optionInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  optionInput: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.3,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 12,
    fontFamily: "DMMedium",
    fontSize: 14,
    color: colors["ink"],
  },
  optionConfirmBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors["yellow"],
    alignItems: "center",
    justifyContent: "center",
  },
  optionConfirmText: {
    fontFamily: "DMBold",
    fontSize: 13.5,
    color: colors["ink"],
  },
  visibilityRow: {
    flexDirection: "row",
    gap: 10,
  },
  visibilityWrap: {
    flex: 1,
  },
  visibilityButton: {
    height: 48,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  visibilityActive: {
    backgroundColor: colors["green"],
    borderWidth: 1.4,
    borderColor: colors["ink"],
  },
  visibilityIdle: {
    backgroundColor: colors["lavender"],
  },
  visibilityText: {
    fontFamily: "DMBold",
    fontSize: 14,
    color: colors["ink"],
  },
  hintText: {
    fontFamily: "DMRegular",
    fontSize: 12,
    color: colors["muted"],
  },
  notesInput: {
    minHeight: 88,
    borderRadius: 16,
    borderWidth: 1.4,
    borderColor: colors["ink"],
    backgroundColor: colors["cream"],
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "DMRegular",
    fontSize: 14.5,
    lineHeight: 20,
    color: colors["ink"],
  },
  submitButton: {
    marginTop: 4,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    fontFamily: "DMBold",
    fontSize: 15,
    color: colors["cream"],
  },
  deleteLink: {
    alignSelf: "center",
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  deleteLinkText: {
    fontFamily: "DMBold",
    fontSize: 13.5,
    color: colors["muted"],
  },
  disabled: {
    opacity: 0.55,
  },
});
