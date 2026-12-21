import { ReactNode, useCallback } from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { colors } from "@src/styles/colors";
import BackButton from "./BackButton";

type ScreenHeaderProps = {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const ScreenHeader = ({ title, onBack, right, style }: ScreenHeaderProps) => {
  const nav = useNavigation();

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
      return;
    }
    if (nav.canGoBack()) {
      nav.goBack();
    }
  }, [nav, onBack]);

  return (
    <View style={[styles.container, style]}>
      <BackButton onPress={handleBack} />
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
};

export default ScreenHeader;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  title: {
    flex: 1,
    fontFamily: "SpaceBold",
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
});
