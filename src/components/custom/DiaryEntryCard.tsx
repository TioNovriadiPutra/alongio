import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Lock } from "iconsax-react-nativejs";
import { PressableScale } from "@src/components/shared";
import { colors } from "@src/styles/colors";

type Props = {
  day: string;
  month: string;
  title: string;
  meta: string;
  variant: "personal" | "shared";
  onPress: () => void;
};

const DiaryEntryCard = ({
  day,
  month,
  title,
  meta,
  variant,
  onPress,
}: Props) => {
  const isShared = variant === "shared";

  return (
    <PressableScale
      scaleTo={0.98}
      haptic
      style={[styles.card, isShared && styles.cardShared]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${day} ${month}, ${meta}`}
    >
      <View style={styles.dateStamp}>
        <Text style={styles.dayText}>{day}</Text>
        <Text style={styles.monthText}>{month}</Text>
      </View>

      <View style={styles.textGroup}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
      </View>

      {isShared ? (
        <View style={styles.pairStamp} pointerEvents="none">
          <Svg width={52} height={52} viewBox="0 0 52 52" accessible={false}>
            <Circle
              cx={15}
              cy={27}
              r={13}
              fill={colors["pink"]}
              stroke={colors["ink"]}
              strokeWidth={1.3}
            />
            <Rect
              x={23}
              y={21}
              width={26}
              height={25}
              rx={8}
              fill={colors["indigo"]}
              stroke={colors["ink"]}
              strokeWidth={1.3}
            />
            <Circle cx={10.25} cy={23.25} r={1.25} fill={colors["ink"]} />
            <Circle cx={18.25} cy={23.25} r={1.25} fill={colors["ink"]} />
            <Circle cx={32.25} cy={30.25} r={1.25} fill={colors["ink"]} />
            <Circle cx={40.25} cy={30.25} r={1.25} fill={colors["ink"]} />
            <Path
              d="M10.5 28.5 Q14.25 32.5 18 28.5 M32.5 35.5 Q36.25 39 40 35.5"
              fill="none"
              stroke={colors["ink"]}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          </Svg>
        </View>
      ) : (
        <View style={styles.privateSeal}>
          <Lock size={20} color={colors["ink"]} />
        </View>
      )}
    </PressableScale>
  );
};

export default DiaryEntryCard;

const styles = StyleSheet.create({
  card: {
    minHeight: 96,
    borderRadius: 20,
    backgroundColor: colors["lavender"],
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardShared: {
    backgroundColor: colors["pink"],
  },
  dateStamp: {
    width: 48,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors["cream"],
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontFamily: "SpaceBold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  monthText: {
    fontFamily: "DMBold",
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors["ink"],
  },
  textGroup: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.55,
    color: colors["ink"],
  },
  meta: {
    fontFamily: "DMMedium",
    fontSize: 12,
    color: colors["ink"],
  },
  privateSeal: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors["pink"],
    alignItems: "center",
    justifyContent: "center",
  },
  pairStamp: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
});
