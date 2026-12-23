import { format } from "date-fns";
import type { DiaryMoodValue } from "@src/components/custom/DiaryMoodGlyph";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import { getFirstName } from "@src/interfaces/coupleInterface";
import { fromDateKey, toDateKey } from "@src/interfaces/plannerInterface";
import type { DiaryEntryDetailParam } from "@src/utils/navigation";

export const VALID_DIARY_MOODS: readonly DiaryMoodValue[] = [
  "Soft",
  "Bright",
  "Tender",
  "Heavy",
  "Restless",
];

export interface DiaryEntry {
  id: string;
  title: string;
  story: string;
  mood: DiaryMoodValue | null;
  photoUrl: string | null;
  photoPath: string | null;
  visibility: VisibilityOptionValue;
  authorUid: string;
  authorName: string;
  dateKey: string;
  createdAt: number;
  updatedAt: number;
}

export interface CreateDiaryEntryInput {
  title: string;
  story: string;
  mood: DiaryMoodValue | null;
  photoUri: string | null;
  visibility: VisibilityOptionValue;
}

export interface UpdateDiaryEntryInput {
  id: string;
  data: CreateDiaryEntryInput;
  previousVisibility?: VisibilityOptionValue;
}

export interface DeleteDiaryEntryInput {
  id: string;
  visibility: VisibilityOptionValue;
  photoUrl?: string | null;
  photoPath?: string | null;
}

export interface DailyMoodRecord {
  dateKey: string;
  mood: DiaryMoodValue;
  updatedAt: number;
}

export const sortDiaryEntries = (entries: DiaryEntry[]): DiaryEntry[] =>
  [...entries].sort((a, b) => {
    const dateDiff = b.dateKey.localeCompare(a.dateKey);
    if (dateDiff !== 0) return dateDiff;
    const createdDiff = b.createdAt - a.createdAt;
    if (createdDiff !== 0) return createdDiff;
    return a.title.localeCompare(b.title);
  });

export const formatDiaryEntryDates = (entry: DiaryEntry) => {
  const date = entry.dateKey
    ? fromDateKey(entry.dateKey)
    : new Date(entry.createdAt || Date.now());

  return {
    day: format(date, "dd"),
    month: format(date, "MMM").toUpperCase(),
    shortDate: `${format(date, "dd")} ${format(date, "MMM").toUpperCase()}`,
    dateLabel: format(date, "d MMMM yyyy").toUpperCase(),
    monthGroup: format(date, "MMMM yyyy"),
  };
};

export const formatDiaryEntryMeta = (entry: DiaryEntry): string => {
  const author = getFirstName(entry.authorName, "You");
  return entry.mood ? `${author} · ${entry.mood}` : author;
};

export const toDiaryDetailParam = (
  entry: DiaryEntry,
  currentUid: string | null,
): DiaryEntryDetailParam => {
  const { dateLabel, shortDate } = formatDiaryEntryDates(entry);
  const isOwnEntry = !entry.authorUid || entry.authorUid === currentUid;

  return {
    id: entry.id,
    dateLabel,
    shortDate,
    title: entry.title,
    author: getFirstName(entry.authorName, isOwnEntry ? "You" : "Partner"),
    mood: entry.mood,
    story: entry.story,
    visibility: entry.visibility,
    isOwnEntry,
    photoUri: entry.photoUrl,
  };
};

export const toDiaryDateKey = (date: Date = new Date()): string =>
  toDateKey(date);
