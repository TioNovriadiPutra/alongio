import { useRoute } from "@react-navigation/native";
import { PlanForm } from "@src/components/custom";
import type { PlanFormValues } from "@src/components/custom/PlanForm";
import usePlannerController from "@src/controllers/plannerController";
import useSparkController from "@src/controllers/sparkController";
import { AddPlanRouteProp } from "@src/utils/navigation";

const AddPlan = () => {
  const route = useRoute<AddPlanRouteProp>();
  const { createTaskService } = usePlannerController();
  const { updateSparkStatusService } = useSparkController();

  const initialValues: Partial<PlanFormValues> | undefined =
    route.params?.defaultVisibility ||
    route.params?.defaultTitle ||
    route.params?.defaultNotes
      ? {
          ...(route.params?.defaultVisibility
            ? { visibility: route.params.defaultVisibility }
            : {}),
          ...(route.params?.defaultTitle
            ? { title: route.params.defaultTitle }
            : {}),
          ...(route.params?.defaultNotes
            ? { notes: route.params.defaultNotes }
            : {}),
        }
      : undefined;
  const sourceSpark = route.params?.sourceSpark;

  const handleCreateTask = (values: PlanFormValues) => {
    createTaskService(values, (taskId) => {
      if (sourceSpark) {
        updateSparkStatusService({
          id: sourceSpark.id,
          visibility: sourceSpark.visibility,
          status: "planned",
          linkedTaskId: taskId ?? null,
        });
      }
    });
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
