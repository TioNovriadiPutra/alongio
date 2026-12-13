import { useState } from "react";
import { Keyboard, StyleSheet, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { ConfirmDeleteSheet } from "@src/components/shared";
import { PlanForm } from "@src/components/custom";
import type { PlanFormValues } from "@src/components/custom/PlanForm";
import { AppNavigationProp, EditPlanRouteProp } from "@src/utils/navigation";

// shortcut: static preview task records for Edit Task slicing, replace with plannerController query by id once wired
const PREVIEW_TASKS_BY_ID: Record<string, Partial<PlanFormValues>> = {
  "1": {
    title: "Pick up coffee",
    time: "8:30 AM",
    reminder: "15 min before",
    visibility: "Personal",
    notes: "Oat latte with less ice on the way home.",
  },
  "2": {
    title: "Dinner together",
    time: "7:00 PM",
    reminder: "15 min before",
    visibility: "Shared",
    notes: "Pick a place near home and book a table for two.",
  },
  "3": {
    title: "Water the plants",
    time: "8:30 PM",
    reminder: "At task time",
    visibility: "Personal",
    notes: "Check the balcony herbs too.",
  },
  "4": {
    title: "Pick up groceries",
    time: "5:30 PM",
    reminder: "30 min before",
    visibility: "Shared",
    notes: "Grab fresh tomatoes, basil, and milk.",
  },
};

const EditPlan = () => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<EditPlanRouteProp>();

  const initialValues =
    PREVIEW_TASKS_BY_ID[route.params.id] ?? PREVIEW_TASKS_BY_ID["2"];
  const taskTitle = initialValues.title ?? "This task";
  const deleteDescription =
    initialValues.visibility === "Shared"
      ? `“${taskTitle}” will be removed from your planner and your partner’s shared plans.`
      : `“${taskTitle}” will be removed from your planner.`;

  const handleSaveChanges = (_values: PlanFormValues) => {
    nav.goBack();
  };

  const handleOpenDeleteConfirm = () => {
    Keyboard.dismiss();
    setShowDeleteConfirm(true);
  };

  const handleCloseDeleteConfirm = () => {
    setShowDeleteConfirm(false);
  };

  const handleConfirmDelete = () => {
    setShowDeleteConfirm(false);
    nav.navigate("MainApp", { screen: "Plans" });
  };

  return (
    <View style={styles.container}>
      <PlanForm
        headerTitle="Edit task"
        submitLabel="Save changes"
        initialValues={initialValues}
        onSubmit={handleSaveChanges}
        onDelete={handleOpenDeleteConfirm}
      />

      {showDeleteConfirm && (
        <ConfirmDeleteSheet
          title="Delete task?"
          description={deleteDescription}
          confirmLabel="Delete task"
          cancelLabel="Keep task"
          onConfirm={handleConfirmDelete}
          onClose={handleCloseDeleteConfirm}
        />
      )}
    </View>
  );
};

export default EditPlan;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
