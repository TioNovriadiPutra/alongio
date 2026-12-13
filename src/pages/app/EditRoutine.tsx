import { useState } from "react";
import { Keyboard, StyleSheet, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { ConfirmDeleteSheet } from "@src/components/shared";
import { RoutineForm } from "@src/components/custom";
import type { RoutineFormValues } from "@src/components/custom/RoutineForm";
import useRoutineController, {
  usePlannerRoutines,
} from "@src/controllers/routineController";
import {
  AppNavigationProp,
  EditRoutineRouteProp,
} from "@src/utils/navigation";

const EditRoutine = () => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const nav = useNavigation<AppNavigationProp>();
  const route = useRoute<EditRoutineRouteProp>();
  const { routines } = usePlannerRoutines();
  const { updateRoutineService, deleteRoutineService } = useRoutineController();

  const routine = routines.find((item) => item.id === route.params.id);
  const initialValues: Partial<RoutineFormValues> | undefined = routine
    ? {
        title: routine.title,
        repeats: routine.repeats,
        time: routine.time,
        visibility: routine.visibility,
        completion: routine.completion,
      }
    : undefined;
  const routineTitle = routine?.title || "This routine";
  const deleteDescription =
    routine?.visibility === "Shared"
      ? `“${routineTitle}” and its check-in history will be removed from your planner and your partner’s shared routines.`
      : `“${routineTitle}” and its check-in history will be removed from your planner.`;

  const handleSaveChanges = (values: RoutineFormValues) => {
    if (!routine) return;
    updateRoutineService({ id: routine.id, data: values });
  };

  const handleOpenPause = () => {
    if (!routine) return;
    nav.navigate("PauseRoutine", { id: routine.id });
  };

  const handleOpenDeleteConfirm = () => {
    Keyboard.dismiss();
    setShowDeleteConfirm(true);
  };

  const handleCloseDeleteConfirm = () => {
    setShowDeleteConfirm(false);
  };

  const handleConfirmDelete = () => {
    if (!routine) return;
    deleteRoutineService(routine.id);
  };

  return (
    <View style={styles.container}>
      <RoutineForm
        key={routine?.id ?? "missing"}
        headerTitle="Edit routine"
        submitLabel="Save changes"
        isEdit
        isPaused={routine?.isPaused ?? false}
        initialValues={initialValues}
        onSubmit={handleSaveChanges}
        onPause={routine ? handleOpenPause : undefined}
        onDelete={routine ? handleOpenDeleteConfirm : undefined}
      />

      {showDeleteConfirm && (
        <ConfirmDeleteSheet
          title="Delete routine?"
          description={deleteDescription}
          confirmLabel="Delete routine"
          cancelLabel="Keep routine"
          closeOnConfirm={false}
          onConfirm={handleConfirmDelete}
          onClose={handleCloseDeleteConfirm}
        />
      )}
    </View>
  );
};

export default EditRoutine;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
