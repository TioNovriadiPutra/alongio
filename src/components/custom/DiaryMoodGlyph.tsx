import { View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { colors } from "@src/styles/colors";

export type DiaryMoodValue =
  | "Soft"
  | "Bright"
  | "Tender"
  | "Heavy"
  | "Restless";

type Props = {
  mood: DiaryMoodValue;
  size?: number;
};

const DiaryMoodGlyph = ({ mood, size = 36 }: Props) => {
  return (
    <View pointerEvents="none">
      {mood === "Soft" && (
        <Svg width={size} height={size} viewBox="0 0 36 36" accessible={false}>
          <Circle
            cx={18}
            cy={18}
            r={14}
            fill={colors["lavender"]}
            stroke={colors["ink"]}
            strokeWidth={1.6}
          />
          <Circle cx={13.5} cy={16} r={1.5} fill={colors["ink"]} />
          <Circle cx={22.5} cy={16} r={1.5} fill={colors["ink"]} />
          <Path
            d="M13.5 21.5 C16 24.5 20 24.5 22.5 21.5"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      )}

      {mood === "Bright" && (
        <Svg width={size} height={size} viewBox="0 0 36 36" accessible={false}>
          <Circle cx={18} cy={2} r={1.1} fill={colors["ink"]} />
          <Circle cx={18} cy={34} r={1.1} fill={colors["ink"]} />
          <Circle cx={2} cy={18} r={1.1} fill={colors["ink"]} />
          <Circle cx={34} cy={18} r={1.1} fill={colors["ink"]} />
          <Circle
            cx={18}
            cy={18}
            r={13}
            fill={colors["yellow"]}
            stroke={colors["ink"]}
            strokeWidth={1.6}
          />
          <Circle cx={13.8} cy={16} r={1.5} fill={colors["ink"]} />
          <Circle cx={22.2} cy={16} r={1.5} fill={colors["ink"]} />
          <Path
            d="M13.8 21.2 C16.2 24 19.8 24 22.2 21.2"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      )}

      {mood === "Tender" && (
        <Svg width={size} height={size} viewBox="0 0 36 36" accessible={false}>
          <G transform="translate(3 4.5)">
            <Path
              d="M15 27.28 C10 23.28 0 15.28 0 7.28 C0 -0.72 10 -2.72 15 4.28 C21 -2.72 30 -0.72 30 7.28 C30 15.28 20 23.28 15 27.28 Z"
              fill={colors["pink"]}
              stroke={colors["ink"]}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
          </G>
          <Circle cx={13.8} cy={15} r={1.4} fill={colors["ink"]} />
          <Circle cx={22.2} cy={15} r={1.4} fill={colors["ink"]} />
          <Path
            d="M14.5 19.8 C16.5 22 19.5 22 21.5 19.8"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </Svg>
      )}

      {mood === "Heavy" && (
        <Svg width={size} height={size} viewBox="0 0 36 36" accessible={false}>
          <Rect
            x={4}
            y={4}
            width={28}
            height={28}
            rx={9}
            fill={colors["indigo"]}
            stroke={colors["ink"]}
            strokeWidth={1.6}
          />
          <Circle cx={13.8} cy={16} r={1.5} fill={colors["ink"]} />
          <Circle cx={22.2} cy={16} r={1.5} fill={colors["ink"]} />
          <Path
            d="M14 23.5 C16.3 21 19.7 21 22 23.5"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      )}

      {mood === "Restless" && (
        <Svg width={size} height={size} viewBox="0 0 36 36" accessible={false}>
          <G transform="rotate(45 18 18)">
            <Rect
              x={6.5}
              y={6.5}
              width={23}
              height={23}
              rx={3}
              fill={colors["green"]}
              stroke={colors["ink"]}
              strokeWidth={1.6}
            />
          </G>
          <Circle cx={14.5} cy={16} r={1.4} fill={colors["ink"]} />
          <Circle cx={21.5} cy={16} r={1.4} fill={colors["ink"]} />
          <Path
            d="M14.8 21 C16.8 23.2 19.2 23.2 21.2 21"
            fill="none"
            stroke={colors["ink"]}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </Svg>
      )}
    </View>
  );
};

export default DiaryMoodGlyph;
