import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "@src/styles/colors";

type UsModuleTileArtProps = {
  kind: "planner" | "diary" | "kitchen";
};

const UsModuleTileArt = ({ kind }: UsModuleTileArtProps) => {
  if (kind === "planner") {
    return (
      <View pointerEvents="none">
        <Svg width={66} height={60} viewBox="0 0 66 60">
          <Circle cx={32} cy={27} r={24} fill={colors["pink"]} />
          <Rect
            x={15}
            y={8}
            width={34}
            height={39}
            rx={8}
            fill={colors["cream"]}
            stroke={colors["ink"]}
            strokeWidth={1.6}
          />
          <Path
            d="M16 19 L49 19 M23 5 L23 15 M39 5 L39 15 M21 33 L27 39 L38 28"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );
  }

  if (kind === "diary") {
    return (
      <View pointerEvents="none">
        <Svg width={51} height={46} viewBox="0 0 51 46">
          <Circle cx={24.64} cy={20.79} r={18.48} fill={colors["yellow"]} />
          <Rect
            x={0}
            y={0}
            width={26.18}
            height={33.11}
            rx={6.16}
            fill={colors["cream"]}
            stroke={colors["ink"]}
            strokeWidth={1.4}
            transform="matrix(0.98 0.21 -0.21 0.98 14.51 5.34)"
          />
          <Path
            d="M15.4 10.01 L21.56 37.73"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
          <Path
            d="M25.1 26.73 C23.41 25.38 20.02 22.67 20.02 19.96 C20.02 17.25 23.41 16.57 25.1 18.94 C27.13 16.57 30.18 17.25 30.18 19.96 C30.18 22.67 26.8 25.38 25.1 26.73 Z"
            fill={colors["pink"]}
          />
        </Svg>
      </View>
    );
  }

  return (
    <View pointerEvents="none">
      <Svg width={51} height={46} viewBox="0 0 51 46">
        <Circle cx={24.64} cy={20.79} r={18.48} fill={colors["yellow"]} />
        <Path
          d="M9.24 22.33 L39.27 22.33 C36.7 33.11 31.83 38.5 24.64 38.5 C17.45 38.5 12.32 33.11 9.24 22.33 Z"
          fill={colors["cream"]}
          stroke={colors["ink"]}
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M9.24 22.33 C18.99 17.2 29 17.2 39.27 22.33 C29.52 27.46 19.51 27.46 9.24 22.33 Z"
          fill={colors["pink"]}
          stroke={colors["ink"]}
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M30.03 23.1 L40.04 9.24"
          fill="none"
          stroke={colors["ink"]}
          strokeWidth={1.85}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
};

export default UsModuleTileArt;
