import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 3001),
  isVercel: Boolean(process.env.VERCEL),
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  cloudinary: {
    cloudName: required("CLOUDINARY_CLOUD_NAME"),
    apiKey: required("CLOUDINARY_API_KEY"),
    apiSecret: required("CLOUDINARY_API_SECRET"),
    allowedPrefix: (process.env.CLOUDINARY_ALLOWED_PREFIX ?? "").trim(),
  },
  firebase: {
    projectId: required("FIREBASE_PROJECT_ID"),
    clientEmail: required("FIREBASE_CLIENT_EMAIL"),
    privateKey: required("FIREBASE_PRIVATE_KEY").replace(/\\n/g, "\n"),
  },
  gemini: {
    enabled: process.env.SPARK_MAGIC_ENABLED !== "false",
    apiKey: (process.env.GEMINI_API_KEY ?? "").trim(),
    model: (process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite").trim(),
    timeoutMs: 12_000,
    freeMonthlyLimit: Math.max(
      1,
      Number(process.env.SPARK_MAGIC_FREE_LIMIT ?? 3) || 3,
    ),
    plusMonthlyLimit: Math.max(
      1,
      Number(process.env.SPARK_MAGIC_PLUS_LIMIT ?? 40) || 40,
    ),
    dailyGlobalCap: Math.max(
      1,
      Number(process.env.GEMINI_DAILY_CAP ?? 300) || 300,
    ),
  },
};
