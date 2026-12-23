import { StyleSheet, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { colors } from "@src/styles/colors";
import * as Haptics from "expo-haptics";
import { BottomTabButton } from ".";

const CustomBottomTab = ({ state, navigation }: BottomTabBarProps) => {
  return (
    <View style={styles.container}>
      {state.routes.map((item, index) => {
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: item.key,
            canPreventDefault: true,
          });

          if (event.defaultPrevented) return;

          if (!isFocused) {
            Haptics.selectionAsync();
            navigation.navigate(item.name, item.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: item.key,
          });
        };

        return (
          <BottomTabButton
            key={item.key}
            name={item.name}
            buttonData={item}
            isFocused={isFocused}
            onPress={onPress}
            onLongPress={onLongPress}
          />
        );
      })}
    </View>
  );
};

export default CustomBottomTab;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 12,
    height: 68,
    backgroundColor: colors["ink"],
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
  },
});
