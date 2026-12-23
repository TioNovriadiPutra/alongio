import { DiaryForm } from "@src/components/custom";
import type { DiaryFormValues } from "@src/components/custom/DiaryForm";
import useDiaryController from "@src/controllers/diaryController";

const AddDiaryEntry = () => {
  const { createDiaryEntryService } = useDiaryController();

  const handleSaveEntry = (values: DiaryFormValues) => {
    createDiaryEntryService({
      title: values.title,
      story: values.story,
      mood: values.mood,
      photoUri: values.photoUri,
      visibility: values.visibility,
    });
  };

  return (
    <DiaryForm
      headerTitle="New entry"
      submitLabel="Save entry"
      onSubmit={handleSaveEntry}
    />
  );
};

export default AddDiaryEntry;
