import "dotenv/config";

export const config = {
  port: Number(process.env.PORT ?? 3001),
  databaseUrl: process.env.DATABASE_URL!,
  openLibrary: {
    baseUrl: process.env.OPEN_LIBRARY_BASE_URL ?? "https://openlibrary.org",
    userAgent:
      process.env.OPEN_LIBRARY_USER_AGENT ??
      "ChapterNode/0.1 (contact@example.com)",
  },
  cacheTtlHours: Number(process.env.CACHE_TTL_HOURS ?? 24),
};
