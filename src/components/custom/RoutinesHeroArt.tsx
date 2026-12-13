import { StyleSheet, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { MascotAnimation } from "@src/components/shared";
import { colors } from "@src/styles/colors";

type RoutinesHeroArtProps = {
  showCorner?: boolean;
  compact?: boolean;
  isActive?: boolean;
};

const RoutinesHeroArt = ({
  showCorner = true,
  compact = false,
  isActive = true,
}: RoutinesHeroArtProps) => {
  const isFocused = useIsFocused();

  return (
    <View
      style={[styles.container, compact && styles.containerCompact]}
      pointerEvents="box-none"
    >
      {showCorner && (
        <Svg
          width={85}
          height={87}
          viewBox="0 0 85 87"
          style={styles.indigoCorner}
          pointerEvents="none"
        >
          <Path
            d="M0 0 L85 0 L85 87 C38 86 2 49 0 0 Z"
            fill={colors["indigo"]}
          />
        </Svg>
      )}

      <View
        style={[styles.mascotWrap, compact && styles.mascotWrapCompact]}
        pointerEvents="box-none"
      >
        <MascotAnimation
          source={require("@src/assets/animations/routine-couple-mascots.json")}
          aspectRatio={140 / 150}
          borderRadius={0}
          isActive={isFocused && isActive}
          tapToReplay
        />
      </View>
    </View>
  );
};

export default RoutinesHeroArt;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: 156,
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  containerCompact: {
    width: 136,
    justifyContent: "center",
  },
  indigoCorner: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  mascotWrap: {
    width: 140,
    marginRight: 4,
    marginBottom: 4,
  },
  mascotWrapCompact: {
    width: 126,
    marginRight: 6,
    marginBottom: 0,
  },
});
