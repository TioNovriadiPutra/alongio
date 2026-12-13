import { RoutineForm } from "@src/components/custom";
import type { RoutineFormValues } from "@src/components/custom/RoutineForm";
import useRoutineController from "@src/controllers/routineController";

const AddRoutine = () => {
  const { createRoutineService } = useRoutineController();

  const handleCreateRoutine = (values: RoutineFormValues) => {
    createRoutineService(values);
  };

  return (
    <RoutineForm
      headerTitle="New routine"
      submitLabel="Create routine"
      onSubmit={handleCreateRoutine}
    />
  );
};

export default AddRoutine;
