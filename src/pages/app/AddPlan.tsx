import { PlanForm } from "@src/components/custom";
import type { PlanFormValues } from "@src/components/custom/PlanForm";

const AddPlan = () => {
  const handleCreateTask = (_values: PlanFormValues) => {};

  return (
    <PlanForm
      headerTitle="New task"
      submitLabel="Create task"
      onSubmit={handleCreateTask}
    />
  );
};

export default AddPlan;
