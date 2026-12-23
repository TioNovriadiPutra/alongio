import { useRoute } from "@react-navigation/native";
import { DiaryForm } from "@src/components/custom";
import type { DiaryFormValues } from "@src/components/custom/DiaryForm";
import useDiaryController from "@src/controllers/diaryController";
import { EditDiaryEntryRouteProp } from "@src/utils/navigation";

const EditDiaryEntry = () => {
  const route = useRoute<EditDiaryEntryRouteProp>();
  const { updateDiaryEntryService } = useDiaryController();
  const entry = route.params.entry;

  const handleSaveChanges = (values: DiaryFormValues) => {
    updateDiaryEntryService({
      id: entry.id,
      previousVisibility: entry.visibility,
      data: {
        title: values.title,
        story: values.story,
        mood: values.mood,
        photoUri: values.photoUri,
        visibility: values.visibility,
      },
    });
  };

  return (
    <DiaryForm
      key={entry.id}
      headerTitle="Edit entry"
      submitLabel="Save changes"
      initialValues={{
        title: entry.title,
        story: entry.story,
        mood: entry.mood,
        photoUri: entry.photoUri ?? null,
        visibility: entry.visibility,
      }}
      onSubmit={handleSaveChanges}
    />
  );
};

export default EditDiaryEntry;
