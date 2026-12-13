import { useEffect, useRef } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FlatList } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import { colors } from "@src/styles/colors";

const ITEM_HEIGHT = 48;

type TimeWheelColumnProps = {
  values: readonly number[];
  selectedValue: number;
  onSelect: (value: number) => void;
  accessibilityLabel: string;
};

const TimeWheelColumn = ({
  values,
  selectedValue,
  onSelect,
  accessibilityLabel,
}: TimeWheelColumnProps) => {
  const listRef = useRef<FlatList<number>>(null);
  const lastCommittedRef = useRef(selectedValue);
  const count = values.length;
  // Repeat 3x so top/bottom neighbors wrap smoothly (e.g. 59 / 00 / 01)
  const loopedValues = [...values, ...values, ...values];

  const selectedPos = Math.max(0, values.indexOf(selectedValue));
  const middleIndex = count + selectedPos;

  const commitScrollIndex = (rawIndex: number) => {
    const normalized = ((rawIndex % count) + count) % count;
    const nextValue = values[normalized];
    if (nextValue !== selectedValue) {
      lastCommittedRef.current = nextValue;
      Haptics.selectionAsync();
      onSelect(nextValue);
    }

    const centeredIndex = count + normalized;
    if (rawIndex !== centeredIndex) {
      listRef.current?.scrollToIndex({
        index: centeredIndex,
        animated: false,
      });
    }
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    commitScrollIndex(index);
  };

  const handleTapItem = (index: number, value: number) => {
    listRef.current?.scrollToIndex({ index, animated: true });
    if (value !== selectedValue) {
      lastCommittedRef.current = value;
      Haptics.selectionAsync();
      onSelect(value);
    }
  };

  useEffect(() => {
    if (lastCommittedRef.current === selectedValue) return;
    lastCommittedRef.current = selectedValue;
    listRef.current?.scrollToIndex({
      index: middleIndex,
      animated: false,
    });
  }, [middleIndex, selectedValue]);

  return (
    <View style={styles.column} accessibilityLabel={accessibilityLabel}>
      <View pointerEvents="none" style={styles.selectionPill} />

      <FlatList
        ref={listRef}
        data={loopedValues}
        keyExtractor={(_, idx) => `${idx}`}
        initialScrollIndex={middleIndex}
        initialNumToRender={7}
        maxToRenderPerBatch={7}
        windowSize={3}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        onMomentumScrollEnd={handleMomentumEnd}
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        renderItem={({ item, index }) => {
          const isSelected = item === selectedValue;

          return (
            <Pressable
              style={styles.itemRow}
              onPress={() => handleTapItem(index, item)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                style={[styles.itemText, isSelected && styles.itemTextSelected]}
              >
                {String(item).padStart(2, "0")}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

export default TimeWheelColumn;

const styles = StyleSheet.create({
  column: {
    flex: 1,
    height: ITEM_HEIGHT * 3,
    borderRadius: 17,
    backgroundColor: colors["indigo"],
    overflow: "hidden",
  },
  selectionPill: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: 8,
    right: 8,
    height: ITEM_HEIGHT,
    borderRadius: 12,
    backgroundColor: colors["yellow"],
  },
  listContent: {
    paddingVertical: ITEM_HEIGHT,
  },
  itemRow: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: {
    fontFamily: "DMRegular",
    fontSize: 16,
    color: colors["ink"],
  },
  itemTextSelected: {
    fontFamily: "DMBold",
    fontSize: 24,
  },
});
