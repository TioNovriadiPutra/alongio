import { useState } from "react";
import { Keyboard, StyleSheet, View } from "react-native";
import { useRoute } from "@react-navigation/native";
import { ConfirmDeleteSheet } from "@src/components/shared";
import { PlanForm } from "@src/components/custom";
import type { PlanFormValues } from "@src/components/custom/PlanForm";
import usePlannerController, {
  usePlannerTasks,
} from "@src/controllers/plannerController";
import { fromDateKey } from "@src/interfaces/plannerInterface";
import { EditPlanRouteProp } from "@src/utils/navigation";

const EditPlan = () => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const route = useRoute<EditPlanRouteProp>();
  const { tasks } = usePlannerTasks();
  const { updateTaskService, deleteTaskService } = usePlannerController();

  const task = tasks.find((item) => item.id === route.params.id);
  const initialValues: Partial<PlanFormValues> | undefined = task
    ? {
        title: task.title,
        date: fromDateKey(task.dateKey),
        time: task.time,
        reminder: task.reminder,
        visibility: task.visibility,
        notes: task.notes,
      }
    : undefined;
  const taskTitle = task?.title || "This task";
  const deleteDescription =
    task?.visibility === "Shared"
      ? `“${taskTitle}” will be removed from your planner and your partner’s shared plans.`
      : `“${taskTitle}” will be removed from your planner.`;

  const handleSaveChanges = (values: PlanFormValues) => {
    if (!task) return;
    updateTaskService({ id: task.id, data: values });
  };

  const handleOpenDeleteConfirm = () => {
    Keyboard.dismiss();
    setShowDeleteConfirm(true);
  };

  const handleCloseDeleteConfirm = () => {
    setShowDeleteConfirm(false);
  };

  const handleConfirmDelete = () => {
    if (!task) return;
    deleteTaskService(task.id);
  };

  return (
    <View style={styles.container}>
      <PlanForm
        key={task?.id ?? "missing"}
        headerTitle="Edit task"
        submitLabel="Save changes"
        initialValues={initialValues}
        onSubmit={handleSaveChanges}
        onDelete={task ? handleOpenDeleteConfirm : undefined}
      />

      {showDeleteConfirm && (
        <ConfirmDeleteSheet
          title="Delete task?"
          description={deleteDescription}
          confirmLabel="Delete task"
          cancelLabel="Keep task"
          closeOnConfirm={false}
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
