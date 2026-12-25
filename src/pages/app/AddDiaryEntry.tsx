import { useRoute } from "@react-navigation/native";
import { DiaryForm } from "@src/components/custom";
import type { DiaryFormValues } from "@src/components/custom/DiaryForm";
import useDiaryController from "@src/controllers/diaryController";
import useSparkController from "@src/controllers/sparkController";
import { AddDiaryEntryRouteProp } from "@src/utils/navigation";

const AddDiaryEntry = () => {
  const route = useRoute<AddDiaryEntryRouteProp>();
  const { createDiaryEntryService } = useDiaryController();
  const { updateSparkStatusService } = useSparkController();

  const initialValues: Partial<DiaryFormValues> | undefined =
    route.params?.prefill;
  const sourceSpark = route.params?.sourceSpark;

  const handleSaveEntry = (values: DiaryFormValues) => {
    createDiaryEntryService(
      {
        title: values.title,
        story: values.story,
        mood: values.mood,
        photoUri: values.photoUri,
        visibility: values.visibility,
      },
      (entryId) => {
        if (sourceSpark) {
          updateSparkStatusService({
            id: sourceSpark.id,
            visibility: sourceSpark.visibility,
            status: "done",
            linkedDiaryId: entryId ?? null,
          });
        }
      },
    );
  };

  return (
    <DiaryForm
      headerTitle="New entry"
      submitLabel="Save entry"
      initialValues={initialValues}
      onSubmit={handleSaveEntry}
    />
  );
};

export default AddDiaryEntry;
