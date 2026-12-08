import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  Add,
  ArrowSwapHorizontal,
  Calendar,
  Category,
  TextalignLeft,
} from "iconsax-react-nativejs";
import { PressableScale, SlidingTabs } from "@src/components/shared";
import { colors } from "@src/styles/colors";
import { dateFormatter } from "@src/utils/uiHelper";

const PLANNER_TABS = [
  { key: "overview", label: "Overview", Icon: Category },
  { key: "agenda", label: "Agenda", Icon: TextalignLeft },
  { key: "calendar", label: "Calendar", Icon: Calendar },
  { key: "routines", label: "Routines", Icon: ArrowSwapHorizontal },
] as const;

type PlannerTabKey = (typeof PLANNER_TABS)[number]["key"];

const Plans = () => {
  const [activeTab, setActiveTab] = useState<PlannerTabKey>("overview");

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.headline}>
          <Text style={styles.date}>
            {dateFormatter(new Date()).toUpperCase()}
          </Text>
          <Text style={styles.title}>Tiny Planner</Text>
        </View>

        <PressableScale
          scaleTo={0.93}
          haptic
          style={styles.addButton}
          onPress={() => {}}
        >
          <Add size={24} color={colors["ink"]} />
        </PressableScale>
      </View>

      <SlidingTabs
        tabs={PLANNER_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
      />
    </ScrollView>
  );
};

export default Plans;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["cream"],
    paddingHorizontal: 20,
    paddingTop: 49,
  },
  content: {
    paddingBottom: 112,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headline: {
    gap: 1,
  },
  date: {
    fontFamily: "DMBold",
    fontSize: 12,
    color: colors["muted"],
    letterSpacing: 0.85,
  },
  title: {
    fontFamily: "SpaceBold",
    fontSize: 33,
    letterSpacing: -1.25,
    color: colors["ink"],
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors["yellow"],
    borderWidth: 1,
    borderColor: colors["ink"],
    alignItems: "center",
    justifyContent: "center",
  },
});
