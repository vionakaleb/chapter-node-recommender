import type { CandidateBook, Profile } from "../types/index.js";

export function scoreBook(book: CandidateBook, profile: Profile): number {
  if (profile.ownedWorkKeys.has(book.workKey)) return -Infinity;

  const bookSubjects = new Set(
    (book.subjects ?? []).map((s) => s.toLowerCase().trim()).filter(Boolean),
  );
  if (bookSubjects.size === 0) return 0;

  let subjectScore = 0;
  for (const subject of bookSubjects) {
    subjectScore += profile.subjects.get(subject) ?? 0;
  }
  subjectScore /= Math.sqrt(bookSubjects.size);

  let authorScore = 0;
  for (const author of book.authors ?? []) {
    authorScore += profile.authors.get(author.toLowerCase().trim()) ?? 0;
  }

  const popularityBoost = Math.log1p(book.averageRating ?? 0) * 0.3;

  return subjectScore + authorScore + popularityBoost;
}
