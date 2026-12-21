import { StyleSheet, View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { colors } from "@src/styles/colors";

type CoupleHeroArtProps = {
  variant?: "connected" | "unconnected";
  layout?: "hero" | "centered";
};

const CoupleHeroArt = ({
  variant = "connected",
  layout = "hero",
}: CoupleHeroArtProps) => {
  const isConnected = variant === "connected";
  const isCentered = layout === "centered";

  const charactersSvg = (
    <Svg width={152} height={132} viewBox="0 0 152 132">
      <Circle cx={88} cy={66} r={57} fill={colors["indigo"]} />

      <Path
        d="M10 115 C10 84.62 34.62 60 65 60 C95.38 60 120 84.62 120 115 Z"
        fill={colors["yellow"]}
      />

      <Path
        d="M124 22 C124 28 127 31 133 31 C127 31 124 34 124 40 C124 34 121 31 115 31 C121 31 124 28 124 22 Z"
        fill={colors["cream"]}
      />

      <Path
        d="M26 42 C26 46.67 28.33 49 33 49 C28.33 49 26 51.33 26 56 C26 51.33 23.67 49 19 49 C23.67 49 26 46.67 26 42 Z"
        fill={colors["ink"]}
      />

      <G transform="translate(22 47)">
        <Path
          d="M15 52 L11 63 M36 52 L40 62"
          fill="none"
          stroke={colors["ink"]}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle
          cx={27}
          cy={27}
          r={26.2}
          fill={colors["pink"]}
          stroke={colors["ink"]}
          strokeWidth={1.6}
        />
        <Circle cx={17} cy={23} r={2} fill={colors["ink"]} />
        <Circle cx={37} cy={23} r={2} fill={colors["ink"]} />
        <Path
          d="M18 33 C24 40.33 30 40.33 36 33"
          fill="none"
          stroke={colors["ink"]}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>

      <G transform="translate(74 59)">
        <Path
          d="M15 52 L11 63 M36 52 L40 62"
          fill="none"
          stroke={colors["ink"]}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Rect
          x={0}
          y={0}
          width={54}
          height={54}
          rx={15}
          fill={isConnected ? colors["green"] : colors["cream"]}
          stroke={colors["ink"]}
          strokeWidth={1.6}
          transform="matrix(0.99 -0.14 0.14 0.99 -3.49 4.02)"
        />
        {isConnected ? (
          <>
            <Circle cx={17} cy={23} r={2} fill={colors["ink"]} />
            <Circle cx={37} cy={23} r={2} fill={colors["ink"]} />
            <Path
              d="M18 33 C24 40.33 30 40.33 36 33"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <Path
            d="M17 29 L37 29 M27 19 L27 39"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </G>

      {isConnected && (
        <Path
          d="M67 81 C73 87 78.33 87.33 83 82"
          fill="none"
          stroke={colors["ink"]}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );

  if (isCentered) {
    return <View pointerEvents="none">{charactersSvg}</View>;
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.creamCorner} />

      <View style={styles.greenSill}>
        <Svg width={149} height={73} viewBox="0 0 149 73">
          <Path d="M0 73 L149 0 L149 73 Z" fill={colors["green"]} />
        </Svg>
      </View>

      <View style={styles.charactersWrap}>{charactersSvg}</View>
    </View>
  );
};

export default CoupleHeroArt;

const styles = StyleSheet.create({
  creamCorner: {
    position: "absolute",
    top: -42,
    right: -48,
    width: 142,
    height: 142,
    borderRadius: 71,
    backgroundColor: colors["cream"],
  },
  greenSill: {
    position: "absolute",
    right: 0,
    bottom: 0,
  },
  charactersWrap: {
    position: "absolute",
    right: 14,
    bottom: 27,
  },
});
