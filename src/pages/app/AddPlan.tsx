import { PlanForm } from "@src/components/custom";
import type { PlanFormValues } from "@src/components/custom/PlanForm";
import usePlannerController from "@src/controllers/plannerController";

const AddPlan = () => {
  const { createTaskService } = usePlannerController();

  const handleCreateTask = (values: PlanFormValues) => {
    createTaskService(values);
  };

  return (
    <PlanForm
      headerTitle="New task"
      submitLabel="Create task"
      onSubmit={handleCreateTask}
    />
  );
};

export default AddPlan;
