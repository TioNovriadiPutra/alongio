import { StyleSheet, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { MascotAnimation } from "@src/components/shared";

const PERSONAL_HERO_LOTTIE = require("@src/assets/animations/diary-hero-personal.json");
const SHARED_HERO_LOTTIE = require("@src/assets/animations/diary-hero-shared.json");

type Props = {
  variant: "personal" | "shared";
  isActive?: boolean;
};

const DiaryHeroArt = ({ variant, isActive = true }: Props) => {
  const isFocused = useIsFocused();

  return (
    <View style={styles.container} pointerEvents="box-none">
      <MascotAnimation
        key={variant}
        source={variant === "shared" ? SHARED_HERO_LOTTIE : PERSONAL_HERO_LOTTIE}
        aspectRatio={167 / 168}
        borderRadius={0}
        isActive={isFocused && isActive}
        tapToReplay
      />
    </View>
  );
};

export default DiaryHeroArt;

const styles = StyleSheet.create({
  container: {
    width: 167,
    height: 168,
  },
});
