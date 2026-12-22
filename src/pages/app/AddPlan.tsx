import { useRoute } from "@react-navigation/native";
import { PlanForm } from "@src/components/custom";
import type { PlanFormValues } from "@src/components/custom/PlanForm";
import usePlannerController from "@src/controllers/plannerController";
import { AddPlanRouteProp } from "@src/utils/navigation";

const AddPlan = () => {
  const route = useRoute<AddPlanRouteProp>();
  const { createTaskService } = usePlannerController();

  const initialValues: Partial<PlanFormValues> | undefined = route.params
    ?.defaultVisibility
    ? { visibility: route.params.defaultVisibility }
    : undefined;

  const handleCreateTask = (values: PlanFormValues) => {
    createTaskService(values);
  };

  return (
    <PlanForm
      headerTitle="New task"
      submitLabel="Create task"
      initialValues={initialValues}
      onSubmit={handleCreateTask}
    />
  );
};

export default AddPlan;
