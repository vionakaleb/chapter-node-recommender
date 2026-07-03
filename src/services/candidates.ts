import { searchBySubject } from "../lib/openLibrary.js";
import type { Profile, CandidateBook } from "../types/index.js";

const TOP_SUBJECTS = 5;
const PER_SUBJECT_LIMIT = 20;

export async function fetchCandidates(
  profile: Profile,
): Promise<CandidateBook[]> {
  const topSubjects = [...profile.subjects.entries()]
    .filter(([, score]) => score > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, TOP_SUBJECTS)
    .map(([subject]) => subject);

  if (topSubjects.length === 0) return [];

  const results = await Promise.allSettled(
    topSubjects.map((s) => searchBySubject(s, PER_SUBJECT_LIMIT)),
  );

  const seen = new Set<string>();
  const pool: CandidateBook[] = [];

  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const book of result.value) {
      if (seen.has(book.workKey)) continue;
      seen.add(book.workKey);
      pool.push(book);
    }
  }

  return pool;
}
