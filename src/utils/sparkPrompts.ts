import {
  SparkContextLoadTag,
  SparkContextMoodTag,
  SparkDeckId,
  SparkPrompt,
  SparkSpaceTab,
  SparkVibe,
} from "@src/interfaces/sparkInterface";

export const SPARK_PROMPTS: readonly SparkPrompt[] = [
  // Personal · Cozy
  {
    id: "p-cozy-01",
    mode: "personal",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "DAILY SPARK · WARMTH",
    question: "What small moment made you smile this week?",
    moodTags: ["warm", "cozy_care"],
    loadTags: ["light_day", "busy_week", "weekend_free"],
    isWarmStarter: true,
  },
  {
    id: "p-cozy-02",
    mode: "personal",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "DAILY SPARK · WARMTH",
    question: "What’s one gentle thing you can do for yourself tonight?",
    moodTags: ["cozy_care", "warm"],
    loadTags: ["busy_week", "light_day"],
    isWarmStarter: true,
  },
  {
    id: "p-cozy-03",
    mode: "personal",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "DAILY SPARK · COZY",
    question: "Which sound, scent, or drink instantly makes you feel safe?",
    moodTags: ["cozy_care", "reflective"],
    loadTags: ["light_day", "weekend_free"],
  },
  {
    id: "p-cozy-04",
    mode: "personal",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "DAILY SPARK · WARMTH",
    question: "What’s something ordinary today that deserves a tiny thank-you?",
    moodTags: ["warm", "cozy_care"],
    loadTags: ["light_day", "busy_week"],
  },

  // Personal · Playful
  {
    id: "p-play-01",
    mode: "personal",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "DAILY SPARK · JOYS",
    question: "If you had a surprise 2-hour break right now, how would you spend it?",
    moodTags: ["playful", "warm"],
    loadTags: ["busy_week", "weekend_free", "light_day"],
    isWarmStarter: true,
  },
  {
    id: "p-play-02",
    mode: "personal",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "DAILY SPARK · JOYS",
    question: "What tiny treat always turns an average day into a good one?",
    moodTags: ["playful", "cozy_care"],
    loadTags: ["light_day", "busy_week"],
  },
  {
    id: "p-play-03",
    mode: "personal",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "DAILY SPARK · JOYS",
    question: "Which song would be the opening credits of your week so far?",
    moodTags: ["playful", "warm"],
    loadTags: ["light_day", "weekend_free"],
  },
  {
    id: "p-play-04",
    mode: "personal",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "DAILY SPARK · JOYS",
    question: "What’s a tiny hobby or skill you’d love to try with zero pressure?",
    moodTags: ["playful", "reflective"],
    loadTags: ["weekend_free", "light_day"],
  },

  // Personal · Deep
  {
    id: "p-deep-01",
    mode: "personal",
    vibe: "Deep",
    deckId: "deep-talk",
    deckBadge: "DAILY SPARK · DEEP",
    question: "What’s one quiet win from this month you haven’t celebrated yet?",
    moodTags: ["reflective", "warm"],
    loadTags: ["busy_week", "light_day", "weekend_free"],
    isWarmStarter: true,
  },
  {
    id: "p-deep-02",
    mode: "personal",
    vibe: "Deep",
    deckId: "deep-talk",
    deckBadge: "DAILY SPARK · DEEP",
    question: "What gave you energy lately, and what quietly drained it?",
    moodTags: ["reflective", "cozy_care"],
    loadTags: ["busy_week", "light_day"],
  },
  {
    id: "p-deep-03",
    mode: "personal",
    vibe: "Deep",
    deckId: "future-dreams",
    deckBadge: "DAILY SPARK · DEEP",
    question: "What kind of pace do you want next month to feel like?",
    moodTags: ["reflective", "warm"],
    loadTags: ["weekend_free", "light_day"],
  },
  {
    id: "p-deep-04",
    mode: "personal",
    vibe: "Deep",
    deckId: "deep-talk",
    deckBadge: "DAILY SPARK · DEEP",
    question: "What would your kinder, calmer self say to you right now?",
    moodTags: ["cozy_care", "reflective"],
    loadTags: ["busy_week", "light_day"],
  },

  // Shared · Cozy
  {
    id: "s-cozy-01",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "DAILY SPARK · WARMTH",
    question: "What’s one tiny ritual you never want us to outgrow?",
    moodTags: ["warm", "cozy_care"],
    loadTags: ["light_day", "busy_week", "weekend_free"],
    isWarmStarter: true,
  },
  {
    id: "s-cozy-02",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "DAILY SPARK · WARMTH",
    question: "What small thing I did recently made you feel cared for?",
    moodTags: ["warm", "cozy_care"],
    loadTags: ["light_day", "busy_week"],
    isWarmStarter: true,
  },
  {
    id: "s-cozy-03",
    mode: "shared",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "DAILY SPARK · NIGHT CALL",
    question: "If we had a slow Sunday morning together, what happens first?",
    moodTags: ["cozy_care", "warm"],
    loadTags: ["weekend_free", "busy_week"],
  },
  {
    id: "s-cozy-04",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "DAILY SPARK · WARMTH",
    question: "What’s a quiet moment with me you’d happily replay?",
    moodTags: ["warm", "reflective"],
    loadTags: ["light_day", "weekend_free"],
  },

  // Shared · Playful
  {
    id: "s-play-01",
    mode: "shared",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "DAILY SPARK · JOYS",
    question: "If we teleported anywhere for a 1-hour snack date, where are we going?",
    moodTags: ["playful", "warm"],
    loadTags: ["light_day", "weekend_free", "busy_week"],
    isWarmStarter: true,
  },
  {
    id: "s-play-02",
    mode: "shared",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "DAILY SPARK · JOYS",
    question: "What’s our funniest inside joke or accidental tradition?",
    moodTags: ["playful", "warm"],
    loadTags: ["light_day", "weekend_free"],
  },
  {
    id: "s-play-03",
    mode: "shared",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "DAILY SPARK · JOYS",
    question: "If we swapped routines for a whole day, what would surprise you most?",
    moodTags: ["playful", "cozy_care"],
    loadTags: ["busy_week", "light_day"],
  },
  {
    id: "s-play-04",
    mode: "shared",
    vibe: "Playful",
    deckId: "night-call",
    deckBadge: "DAILY SPARK · JOYS",
    question: "What tiny spontaneous date should we sneak into this week?",
    moodTags: ["playful", "warm"],
    loadTags: ["weekend_free", "light_day"],
  },

  // Shared · Deep
  {
    id: "s-deep-01",
    mode: "shared",
    vibe: "Deep",
    deckId: "deep-talk",
    deckBadge: "DAILY SPARK · DEEP",
    question: "What’s one way we’ve grown closer over the past few months?",
    moodTags: ["reflective", "warm"],
    loadTags: ["light_day", "weekend_free", "busy_week"],
    isWarmStarter: true,
  },
  {
    id: "s-deep-02",
    mode: "shared",
    vibe: "Deep",
    deckId: "deep-talk",
    deckBadge: "DAILY SPARK · DEEP",
    question: "How can I make your busiest days feel a little softer?",
    moodTags: ["cozy_care", "reflective"],
    loadTags: ["busy_week", "light_day"],
  },
  {
    id: "s-deep-03",
    mode: "shared",
    vibe: "Deep",
    deckId: "future-dreams",
    deckBadge: "DAILY SPARK · FUTURE",
    question: "What’s one simple memory you hope we make before this year ends?",
    moodTags: ["reflective", "warm"],
    loadTags: ["weekend_free", "light_day"],
  },
  {
    id: "s-deep-04",
    mode: "shared",
    vibe: "Deep",
    deckId: "pillow-talk",
    deckBadge: "DAILY SPARK · DEEP",
    question: "When do you feel most understood by me?",
    moodTags: ["reflective", "cozy_care"],
    loadTags: ["light_day", "weekend_free"],
  },

  // Live Draw · Everyday Warmth (Shared & Personal)
  {
    id: "ld-warmth-s-01",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "What part of today would you love to rewind and relive for five minutes?",
    moodTags: ["warm", "cozy_care"],
    loadTags: ["light_day", "weekend_free"],
  },
  {
    id: "ld-warmth-s-02",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "What’s a tiny habit of mine that quietly makes you smile?",
    moodTags: ["warm"],
    loadTags: ["light_day"],
  },
  {
    id: "ld-warmth-s-03",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "Which meal or drink feels most like a hug when we share it?",
    moodTags: ["cozy_care", "warm"],
    loadTags: ["busy_week", "weekend_free"],
  },
  {
    id: "ld-warmth-s-04",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "What’s one thing you’re looking forward to doing together this weekend?",
    moodTags: ["warm", "playful"],
    loadTags: ["weekend_free", "light_day"],
  },
  {
    id: "ld-warmth-s-05",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "If we built a tiny cozy corner just for two, what three things go in it?",
    moodTags: ["cozy_care", "warm"],
    loadTags: ["weekend_free"],
  },
  {
    id: "ld-warmth-s-06",
    mode: "shared",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "What’s a small compliment you’ve been meaning to tell me lately?",
    moodTags: ["warm", "reflective"],
    loadTags: ["light_day", "busy_week"],
  },
  {
    id: "ld-warmth-p-01",
    mode: "personal",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "What small kindness did you receive or give today?",
    moodTags: ["warm", "cozy_care"],
    loadTags: ["light_day"],
  },
  {
    id: "ld-warmth-p-02",
    mode: "personal",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "Which room or spot in your day felt calmest?",
    moodTags: ["cozy_care"],
    loadTags: ["busy_week", "light_day"],
  },
  {
    id: "ld-warmth-p-03",
    mode: "personal",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "What’s one worry you can set down for the rest of tonight?",
    moodTags: ["cozy_care", "reflective"],
    loadTags: ["busy_week"],
  },
  {
    id: "ld-warmth-p-04",
    mode: "personal",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "Who made your week a tiny bit lighter without even knowing?",
    moodTags: ["warm"],
    loadTags: ["light_day", "weekend_free"],
  },
  {
    id: "ld-warmth-p-05",
    mode: "personal",
    vibe: "Cozy",
    deckId: "everyday-warmth",
    deckBadge: "EVERYDAY WARMTH · LIVE DRAW",
    question: "What small morning or evening ritual feels best right now?",
    moodTags: ["cozy_care", "warm"],
    loadTags: ["light_day"],
  },

  // Live Draw · Little Joys (Shared & Personal)
  {
    id: "ld-joys-s-01",
    mode: "shared",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "What’s a tiny win from this week we should high-five over right now?",
    moodTags: ["playful", "warm"],
    loadTags: ["light_day", "busy_week"],
  },
  {
    id: "ld-joys-s-02",
    mode: "shared",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "If we had to rate today as a weather forecast, what would it be?",
    moodTags: ["playful"],
    loadTags: ["light_day"],
  },
  {
    id: "ld-joys-s-03",
    mode: "shared",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "What snack combo sounds ridiculously good right now?",
    moodTags: ["playful", "cozy_care"],
    loadTags: ["weekend_free", "light_day"],
  },
  {
    id: "ld-joys-s-04",
    mode: "shared",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "Which movie or show should be our next cozy rewatch together?",
    moodTags: ["playful", "cozy_care"],
    loadTags: ["weekend_free"],
  },
  {
    id: "ld-joys-s-05",
    mode: "shared",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "What’s the most random photo in your camera roll from this week?",
    moodTags: ["playful", "warm"],
    loadTags: ["light_day"],
  },
  {
    id: "ld-joys-p-01",
    mode: "personal",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "What tiny thing made you laugh or grin today?",
    moodTags: ["playful", "warm"],
    loadTags: ["light_day"],
  },
  {
    id: "ld-joys-p-02",
    mode: "personal",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "What’s a simple pleasure that costs nothing but always lifts you?",
    moodTags: ["playful", "cozy_care"],
    loadTags: ["light_day", "weekend_free"],
  },
  {
    id: "ld-joys-p-03",
    mode: "personal",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "If you picked a theme snack for this season, what would it be?",
    moodTags: ["playful"],
    loadTags: ["weekend_free"],
  },
  {
    id: "ld-joys-p-04",
    mode: "personal",
    vibe: "Playful",
    deckId: "little-joys",
    deckBadge: "LITTLE JOYS · LIVE DRAW",
    question: "What small task did you finish lately that secretly felt awesome?",
    moodTags: ["playful", "warm"],
    loadTags: ["busy_week", "light_day"],
  },

  // Live Draw · Night Call (Shared & Personal)
  {
    id: "ld-night-s-01",
    mode: "shared",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "What’s something small that happened today you didn’t get to tell me yet?",
    moodTags: ["cozy_care", "warm"],
    loadTags: ["light_day", "busy_week"],
  },
  {
    id: "ld-night-s-02",
    mode: "shared",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "How heavy or light did today feel on a scale from cloud to backpack?",
    moodTags: ["cozy_care", "reflective"],
    loadTags: ["busy_week", "light_day"],
  },
  {
    id: "ld-night-s-03",
    mode: "shared",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "What’s one thing tomorrow you want me to cheer you on for?",
    moodTags: ["warm", "cozy_care"],
    loadTags: ["busy_week", "light_day"],
  },
  {
    id: "ld-night-s-04",
    mode: "shared",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "If we were sitting on the same couch right now, what would we be doing?",
    moodTags: ["cozy_care", "warm"],
    loadTags: ["light_day", "weekend_free"],
  },
  {
    id: "ld-night-s-05",
    mode: "shared",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "What’s a quiet thought that popped into your head today?",
    moodTags: ["reflective", "cozy_care"],
    loadTags: ["light_day"],
  },
  {
    id: "ld-night-s-06",
    mode: "shared",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "What song or vibe matches how your evening feels right now?",
    moodTags: ["cozy_care", "playful"],
    loadTags: ["weekend_free", "light_day"],
  },
  {
    id: "ld-night-p-01",
    mode: "personal",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "What part of today are you proud you showed up for?",
    moodTags: ["cozy_care", "warm"],
    loadTags: ["busy_week", "light_day"],
  },
  {
    id: "ld-night-p-02",
    mode: "personal",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "What’s one tiny thing that will make tomorrow morning kinder?",
    moodTags: ["cozy_care", "reflective"],
    loadTags: ["light_day", "busy_week"],
  },
  {
    id: "ld-night-p-03",
    mode: "personal",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "If tonight had a slow soundtrack, what’s playing in the background?",
    moodTags: ["cozy_care", "playful"],
    loadTags: ["weekend_free", "light_day"],
  },
  {
    id: "ld-night-p-04",
    mode: "personal",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "What thought feels ready to rest until tomorrow?",
    moodTags: ["reflective", "cozy_care"],
    loadTags: ["busy_week"],
  },
  {
    id: "ld-night-p-05",
    mode: "personal",
    vibe: "Cozy",
    deckId: "night-call",
    deckBadge: "NIGHT CALL · LIVE DRAW",
    question: "What small detail from today do you want to remember?",
    moodTags: ["warm", "reflective"],
    loadTags: ["light_day"],
  },
];

export const getDeckCardCount = (
  deckId: SparkDeckId,
  mode: SparkSpaceTab,
): number =>
  SPARK_PROMPTS.filter(
    (prompt) => prompt.deckId === deckId && prompt.mode === mode,
  ).length;

export const getDeckDrawCards = (
  deckId: SparkDeckId,
  mode: SparkSpaceTab,
  shuffleSeed = 0,
): SparkPrompt[] => {
  const cards = SPARK_PROMPTS.filter(
    (prompt) => prompt.deckId === deckId && prompt.mode === mode,
  );
  if (shuffleSeed === 0) return [...cards];
  const copy = [...cards];
  // Deterministic Fisher-Yates shuffle keyed by shuffleSeed for replay
  let seed = hashSeed(`${deckId}:${mode}:${shuffleSeed}`) || 1;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
};

const hashSeed = (seed: string): number => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export const findSparkPromptById = (id: string): SparkPrompt | null =>
  SPARK_PROMPTS.find((prompt) => prompt.id === id) ?? null;

export const pickDailySparkPrompt = (params: {
  mode: SparkSpaceTab;
  vibe: SparkVibe;
  dateKey: string;
  moodTag: SparkContextMoodTag | null;
  loadTag: SparkContextLoadTag | null;
  personalize: boolean;
  surpriseNonce?: number;
}): SparkPrompt => {
  const {
    mode,
    vibe,
    dateKey,
    moodTag,
    loadTag,
    personalize,
    surpriseNonce = 0,
  } = params;

  const byMode = SPARK_PROMPTS.filter((prompt) => prompt.mode === mode);
  const candidates =
    vibe === "Surprise"
      ? byMode
      : byMode.filter((prompt) => prompt.vibe === vibe);
  const pool = candidates.length > 0 ? candidates : byMode;

  if (vibe === "Surprise") {
    const idx = hashSeed(`${dateKey}:${mode}:surprise:${surpriseNonce}`) % pool.length;
    return pool[idx];
  }

  if (personalize && (moodTag || loadTag)) {
    const scored = pool.map((prompt) => {
      let score = 0;
      if (moodTag && prompt.moodTags.includes(moodTag)) score += 2;
      if (loadTag && prompt.loadTags.includes(loadTag)) score += 1;
      return { prompt, score };
    });
    const maxScore = Math.max(...scored.map((item) => item.score));
    const topMatches = scored
      .filter((item) => item.score === maxScore)
      .map((item) => item.prompt);
    const idx = hashSeed(`${dateKey}:${mode}:${vibe}`) % topMatches.length;
    return topMatches[idx];
  }

  const starters = pool.filter((prompt) => prompt.isWarmStarter);
  const fallbackPool = starters.length > 0 ? starters : pool;
  const idx = hashSeed(`${dateKey}:${mode}:${vibe}`) % fallbackPool.length;
  return fallbackPool[idx];
};
