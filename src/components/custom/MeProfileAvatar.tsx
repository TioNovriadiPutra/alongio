import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "@src/styles/colors";

type MeProfileAvatarProps = {
  photoUri?: string | null;
  size?: number;
};

const MeProfileAvatar = ({ photoUri, size = 136 }: MeProfileAvatarProps) => {
  const radius = size / 2;

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: radius },
      ]}
    >
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={{ width: size, height: size }}
          contentFit="cover"
          contentPosition="center"
        />
      ) : (
        <Svg width={size} height={size} viewBox="0 0 136 136">
          <Circle cx={68} cy={68} r={64} fill={colors["lavender"]} />

          <Path
            d="M16 116 C16 87.28 39.28 64 68 64 C96.72 64 120 87.28 120 116 Z"
            fill={colors["yellow"]}
          />

          <Rect
            x={0}
            y={0}
            width={62}
            height={64}
            rx={22}
            fill={colors["pink"]}
            stroke={colors["ink"]}
            strokeWidth={1.2}
            transform="matrix(0.984808 0.173648 -0.173648 0.984808 43.03 26.1)"
          />

          <Circle cx={57} cy={58} r={2} fill={colors["ink"]} />
          <Circle cx={78} cy={58} r={2} fill={colors["ink"]} />

          <Path
            d="M57 68 C63.67 76 70 76 76 68"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <Path
            d="M52 90 L48 103 M77 89 L82 101"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <Path
            d="M19 39 C19 43.67 21.33 46 26 46 C21.33 46 19 48.33 19 53 C19 48.33 16.67 46 12 46 C16.67 46 19 43.67 19 39 Z"
            fill={colors["ink"]}
          />

          <Path
            d="M111 22 C111 28.67 114.33 32 121 32 C114.33 32 111 35.33 111 42 C111 35.33 107.67 32 101 32 C107.67 32 111 28.67 111 22 Z"
            fill={colors["cream"]}
          />
        </Svg>
      )}
    </View>
  );
};

export default MeProfileAvatar;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors["lavender"],
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
});
