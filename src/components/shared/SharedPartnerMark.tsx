import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "@src/styles/colors";

const SharedPartnerMark = () => {
  return (
    <Svg width={32} height={20} viewBox="0 0 32 20" accessible={false}>
      <Circle
        cx={7}
        cy={10}
        r={6.4}
        fill={colors["pink"]}
        stroke={colors["ink"]}
        strokeWidth={1.2}
      />
      <Rect
        x={14.6}
        y={2.6}
        width={13.8}
        height={13.8}
        rx={3.8}
        fill={colors["indigo"]}
        stroke={colors["ink"]}
        strokeWidth={1.2}
      />
      <Circle cx={4.85} cy={8.85} r={0.85} fill={colors["ink"]} />
      <Circle cx={9.15} cy={8.85} r={0.85} fill={colors["ink"]} />
      <Circle cx={19.15} cy={7.85} r={0.85} fill={colors["ink"]} />
      <Circle cx={23.85} cy={7.85} r={0.85} fill={colors["ink"]} />
      <Path
        d="M5 11.2 Q7 12.8 9 11.2"
        stroke={colors["ink"]}
        strokeWidth={1}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M19 10.2 Q21.5 11.8 24 10.2"
        stroke={colors["ink"]}
        strokeWidth={1}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
};

export default SharedPartnerMark;
