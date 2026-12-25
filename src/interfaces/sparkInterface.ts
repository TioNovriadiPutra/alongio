import type { DiaryMoodValue } from "@src/components/custom/DiaryMoodGlyph";
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";

export type SparkSpaceTab = "personal" | "shared";

export type SparkVibe = "Cozy" | "Playful" | "Deep" | "Surprise";

export type SparkCategory =
  | "Little Date"
  | "Cozy Home"
  | "Adventure"
  | "Me-Time"
  | "Dream Someday"
  | "Little Talk";

export type SparkItemStatus = "idea" | "planned" | "done";

export type SparkItemReaction = "love" | "talk" | "later";

export const SPARK_ITEM_REACTIONS: readonly {
  value: SparkItemReaction;
  label: string;
}[] = [
  { value: "love", label: "Love it" },
  { value: "talk", label: "Let’s talk" },
  { value: "later", label: "Maybe later" },
] as const;

export const MAX_SPARK_OPTIONS = 5;

export type SparkOptionItem = {
  id: string;
  title: string;
  likedByUids: string[];
};

export type SparkDeckId =
  | "everyday-warmth"
  | "little-joys"
  | "night-call"
  | "pillow-talk"
  | "deep-talk"
  | "future-dreams"
  | "money-life-talks"
  | "long-distance-love"
  | "gentle-healing"
  | "playful-flirty";

export type SparkDeckIconKind = "star" | "heart" | "moon";

export type SparkDeckDefinition = {
  id: SparkDeckId;
  name: string;
  description: string;
  tier: "free" | "plus";
  accent: "green" | "yellow" | "indigo" | "lavender";
  icon: SparkDeckIconKind;
};

export const SPARK_DECKS: readonly SparkDeckDefinition[] = [
  {
    id: "everyday-warmth",
    name: "Everyday Warmth",
    description: "Gentle check-ins for any day",
    tier: "free",
    accent: "green",
    icon: "star",
  },
  {
    id: "little-joys",
    name: "Little Joys",
    description: "Playful gratitude & tiny wins",
    tier: "free",
    accent: "yellow",
    icon: "heart",
  },
  {
    id: "night-call",
    name: "Night Call",
    description: "Cozy prompts for evening calls",
    tier: "free",
    accent: "indigo",
    icon: "moon",
  },
  {
    id: "pillow-talk",
    name: "Pillow Talk",
    description: "Late-night soft & deep calls",
    tier: "plus",
    accent: "lavender",
    icon: "moon",
  },
  {
    id: "deep-talk",
    name: "Deep Talk",
    description: "Meaningful stories & honest feelings",
    tier: "plus",
    accent: "lavender",
    icon: "heart",
  },
  {
    id: "future-dreams",
    name: "Future & Dreams",
    description: "Someday adventures & shared goals",
    tier: "plus",
    accent: "lavender",
    icon: "star",
  },
  {
    id: "money-life-talks",
    name: "Money & Life Talks",
    description: "Honest chats about rhythm & priorities",
    tier: "plus",
    accent: "lavender",
    icon: "star",
  },
  {
    id: "long-distance-love",
    name: "Long-Distance Love",
    description: "Warm bridges across time zones",
    tier: "plus",
    accent: "lavender",
    icon: "moon",
  },
  {
    id: "gentle-healing",
    name: "Gentle Healing",
    description: "Soft repair & emotional care",
    tier: "plus",
    accent: "lavender",
    icon: "heart",
  },
  {
    id: "playful-flirty",
    name: "Playful & Flirty",
    description: "Lighthearted sparks & teasing",
    tier: "plus",
    accent: "lavender",
    icon: "star",
  },
] as const;

export const getSparkDeckById = (id: SparkDeckId): SparkDeckDefinition =>
  SPARK_DECKS.find((deck) => deck.id === id) ?? SPARK_DECKS[0];

export type SparkContextMoodTag = "cozy_care" | "playful" | "reflective" | "warm";
export type SparkContextLoadTag = "busy_week" | "light_day" | "weekend_free";

export type SparkPrompt = {
  id: string;
  mode: SparkSpaceTab;
  vibe: Exclude<SparkVibe, "Surprise">;
  deckId: SparkDeckId;
  deckBadge: string;
  question: string;
  moodTags: SparkContextMoodTag[];
  loadTags: SparkContextLoadTag[];
  isWarmStarter?: boolean;
};

export type DailySparkAnswer = {
  text: string;
  answeredAt: number;
  reaction?: string | null;
};

export type DailySparkRecord = {
  dateKey: string;
  promptId: string;
  deckId: SparkDeckId;
  question: string;
  mode: SparkSpaceTab;
  /** Personal mode stores a single answer; Couple mode maps uid -> answer. */
  answerText: string | null;
  answeredAt: number | null;
  answers: Record<string, DailySparkAnswer>;
  isRevealed: boolean;
  aiReflection: string | null;
  savedToDiaryId: string | null;
  updatedAt: number;
};

export type PendingCoupleSpark = {
  promptId: string;
  deckId: SparkDeckId;
  question: string;
  answerText: string;
  answeredAt: number;
};

export type SparkItem = {
  id: string;
  title: string;
  category: SparkCategory;
  notes: string;
  status: SparkItemStatus;
  visibility: VisibilityOptionValue;
  createdByUid: string;
  favoriteByUids: string[];
  reactions: Record<string, SparkItemReaction>;
  options: SparkOptionItem[];
  linkedTaskId: string | null;
  linkedDiaryId: string | null;
  createdAt: number;
  updatedAt: number;
};

export type SparkOptionDraft = {
  id?: string;
  title: string;
};

export type CreateSparkItemInput = {
  title: string;
  category: SparkCategory;
  notes?: string;
  visibility: VisibilityOptionValue;
  options?: SparkOptionDraft[];
};

export type UpdateSparkItemInput = {
  id: string;
  previousVisibility: VisibilityOptionValue;
  data: CreateSparkItemInput;
};

export type DeleteSparkItemInput = {
  id: string;
  visibility: VisibilityOptionValue;
};

export type UpdateSparkItemStatusInput = {
  id: string;
  visibility: VisibilityOptionValue;
  status: SparkItemStatus;
  linkedTaskId?: string | null;
  linkedDiaryId?: string | null;
};

export type ToggleSparkFavoriteInput = {
  id: string;
  favoriteByUids: string[];
};

export type ReactToSparkItemInput = {
  id: string;
  visibility: VisibilityOptionValue;
  reaction: SparkItemReaction | null;
};

export type ToggleSparkOptionLikeInput = {
  id: string;
  visibility: VisibilityOptionValue;
  optionId: string;
};

export type SparkListFilter = "All" | SparkCategory | "Done";

export const SPARK_LIST_FILTERS: readonly SparkListFilter[] = [
  "All",
  "Little Date",
  "Cozy Home",
  "Adventure",
  "Me-Time",
  "Dream Someday",
  "Little Talk",
  "Done",
] as const;

export type SparkReactionValue = "Love this" | "So true" | "Made me smile";

export const SPARK_REACTIONS: readonly SparkReactionValue[] = [
  "Love this",
  "So true",
  "Made me smile",
] as const;

export type SubmitDailySparkInput = {
  dateKey: string;
  mode: SparkSpaceTab;
  promptId: string;
  deckId: SparkDeckId;
  question: string;
  answerText: string;
};

export type SavePendingCoupleSparkInput = {
  promptId: string;
  deckId: SparkDeckId;
  question: string;
  answerText: string;
};

export type ReactToDailySparkInput = {
  dateKey: string;
  targetUid: string;
  reaction: SparkReactionValue | null;
};

export const formatPartnerReactionBadge = (
  partnerName: string,
  reaction: string | null | undefined,
): string | null => {
  if (!reaction) return null;
  if (reaction === "Love this") return `${partnerName} loved this`;
  if (reaction === "Made me smile") return `${partnerName} smiled at this`;
  if (reaction === "So true") return `${partnerName}: So true`;
  return `${partnerName} · ${reaction}`;
};

export const VALID_SPARK_CATEGORIES: readonly SparkCategory[] = [
  "Little Date",
  "Cozy Home",
  "Adventure",
  "Me-Time",
  "Dream Someday",
  "Little Talk",
] as const;

export const VALID_SPARK_STATUSES: readonly SparkItemStatus[] = [
  "idea",
  "planned",
  "done",
] as const;

export const SPARK_VIBES: readonly SparkVibe[] = [
  "Cozy",
  "Playful",
  "Deep",
  "Surprise",
] as const;

export const STARTER_SPARK_IDEAS: Record<
  SparkSpaceTab,
  readonly { title: string; category: SparkCategory }[]
> = {
  personal: [
    { title: "Solo cafe reading", category: "Me-Time" },
    { title: "Sunset walk", category: "Adventure" },
    { title: "Rewatch a comfort movie", category: "Cozy Home" },
  ],
  shared: [
    { title: "Afternoon coffee hunt", category: "Little Date" },
    { title: "Phone-free evening walk", category: "Adventure" },
    { title: "Mini snack rating night", category: "Cozy Home" },
  ],
};

export const toSparkDateKey = (date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const toSparkMonthKey = (date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

export const FREE_SPARK_MAGIC_LIMIT = 3;

export type SparkMagicKind = "ideas" | "question";

export type SparkMagicIdea = {
  title: string;
  description: string;
  category: SparkCategory;
  duration: string;
};

export type SparkMagicInput = {
  kind: SparkMagicKind;
  mode: SparkSpaceTab;
  prompt: string;
  filters: string[];
  contextHint: string;
};

export type SparkMagicResult = {
  kind: SparkMagicKind;
  source: "gemini" | "curated";
  ideas?: SparkMagicIdea[];
  question?: string;
  subtitle?: string;
  usage?: SparkMagicUsage;
};

export type SparkMagicUsage = {
  monthKey: string;
  usedCount: number;
  limit: number;
};

export type MonthlyWrappedSummary = {
  monthKey: string;
  monthLabel: string;
  answeredCount: number;
  completedSparksCount: number;
  longestStreak: number;
  topVibe: Exclude<SparkVibe, "Surprise">;
  plannedCount: number;
  diaryCount: number;
  recapHeadline: string;
  recapBody: string;
  mostLovedQuestion: string | null;
  mostLovedSnippet: string | null;
  mostLovedDateLabel: string | null;
};

export const getMatchedSparkOption = (
  item: SparkItem,
): SparkOptionItem | null =>
  item.options.find((opt) => opt.likedByUids.length >= 2) ?? null;

export const getEffectiveSparkReactions = (
  item: SparkItem,
): Record<string, SparkItemReaction> => {
  const merged: Record<string, SparkItemReaction> = {};
  item.favoriteByUids.forEach((favUid) => {
    merged[favUid] = "love";
  });
  Object.entries(item.reactions).forEach(([reactUid, value]) => {
    merged[reactUid] = value;
  });
  return merged;
};

export const formatSparkItemMeta = (item: SparkItem): string => {
  if (item.status === "planned") return `${item.category} · Planned`;
  if (item.status === "done") return `${item.category} · Completed`;
  if (item.options.length > 0) {
    return `${item.category} · ${item.options.length} ${
      item.options.length === 1 ? "option" : "options"
    }`;
  }
  return `${item.category} · ${item.visibility === "Shared" ? "Shared" : "Idea"}`;
};

export const deriveMoodTag = (
  mood: DiaryMoodValue | null,
): SparkContextMoodTag | null => {
  if (!mood) return null;
  if (mood === "Heavy" || mood === "Restless") return "cozy_care";
  if (mood === "Bright") return "playful";
  if (mood === "Tender") return "reflective";
  return "warm";
};

export const deriveLoadTag = (
  pendingTaskCount: number,
  date = new Date(),
): SparkContextLoadTag => {
  const day = date.getDay();
  if (day === 0 || day === 6) return "weekend_free";
  if (pendingTaskCount >= 5) return "busy_week";
  return "light_day";
};

export const sortSparkItems = (items: SparkItem[]): SparkItem[] =>
  [...items].sort((a, b) => {
    const statusOrder: Record<SparkItemStatus, number> = {
      planned: 0,
      idea: 1,
      done: 2,
    };
    const diff = statusOrder[a.status] - statusOrder[b.status];
    if (diff !== 0) return diff;
    return b.updatedAt - a.updatedAt;
  });

export const calculateSparkStreak = (
  answeredDateKeys: string[],
  todayKey = toSparkDateKey(),
): number => {
  if (answeredDateKeys.length === 0) return 0;
  const set = new Set(answeredDateKeys);

  const [y, m, d] = todayKey.split("-").map(Number);
  const cursor = new Date(y, (m || 1) - 1, d || 1);

  // If today isn't answered yet, still show the active streak up to yesterday.
  if (!set.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (set.has(toSparkDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};
