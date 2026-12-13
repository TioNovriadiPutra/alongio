import { StyleSheet, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { colors } from "@src/styles/colors";

const CreateTaskBanner = () => {
  return (
    <View style={styles.container} accessible={false}>
      <Svg width="100%" height="100%" viewBox="0 0 350 61">
        <Path
          d="M0 0 L54 0 C84 0 103 26 108 61 L0 61 Z"
          fill={colors["yellow"]}
        />
        <Path
          d="M213 61 C219 22 246 0 298 0 L350 0 L350 61 Z"
          fill={colors["pink"]}
        />
        <Path
          d="M118 20 C118.67 27.33 122.67 31.33 130 32 C122.67 32.67 118.67 36.67 118 44 C117.33 36.67 113.33 32.67 106 32 C113.33 31.33 117.33 27.33 118 20 Z"
          fill={colors["ink"]}
        />
        <Path
          d="M192 36 L183 31 M198 28 L194 19"
          stroke={colors["ink"]}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Rect
          x={0}
          y={0}
          width={55}
          height={17}
          rx={6}
          fill={colors["yellow"]}
          stroke={colors["ink"]}
          strokeWidth={2}
          transform="translate(269.6 4.55) rotate(24)"
        />
        <Path
          d="M249 45 L261 32 L267 42 Z"
          fill={colors["cream"]}
          stroke={colors["ink"]}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M322 31 C322.67 37 326 40.33 332 41 C326 41.67 322.67 45 322 51 C321.33 45 318 41.67 312 41 C318 40.33 321.33 37 322 31 Z"
          fill={colors["cream"]}
        />
      </Svg>
    </View>
  );
};

export default CreateTaskBanner;

const styles = StyleSheet.create({
  container: {
    width: "100%",
    aspectRatio: 350 / 61,
    borderRadius: 18,
    backgroundColor: colors["lavender"],
    overflow: "hidden",
  },
});
