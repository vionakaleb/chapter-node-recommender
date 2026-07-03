import type { ProfileBook, Profile, BookStatus } from "../types/index.js";

const STATUS_WEIGHT: Record<BookStatus, number> = {
  READING: 1.0,
  READ: 0.6,
  TO_READ: 0.3,
  DNF: -0.5,
};

const AUTHOR_DAMP = 0.5;

export function buildProfile(books: ProfileBook[]): Profile {
  const subjects = new Map<string, number>();
  const authors = new Map<string, number>();
  const ownedWorkKeys = new Set<string>();

  for (const book of books) {
    const weight = STATUS_WEIGHT[book.status];
    if (weight === undefined) continue;
    if (book.workKey) ownedWorkKeys.add(book.workKey);

    for (const subject of book.subjects ?? []) {
      const key = subject.toLowerCase().trim();
      if (!key) continue;
      subjects.set(key, (subjects.get(key) ?? 0) + weight);
    }

    const author = book.author.toLowerCase().trim();
    if (author) {
      authors.set(author, (authors.get(author) ?? 0) + weight * AUTHOR_DAMP);
    }
  }

  return { subjects, authors, ownedWorkKeys, books };
}
