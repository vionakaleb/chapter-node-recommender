import type { CandidateBook, Profile, ProfileBook } from "../types/index.js";

export function buildReason(book: CandidateBook, profile: Profile): string {
  const bookSubjects = (book.subjects ?? [])
    .map((s) => s.toLowerCase().trim())
    .filter(Boolean);

  const sharedSubjects = bookSubjects.filter((s) => profile.subjects.has(s));

  if (sharedSubjects.length === 0) {
    const sharedAuthor = (book.authors ?? []).find((a) =>
      profile.authors.has(a.toLowerCase().trim()),
    );
    if (sharedAuthor)
      return `Another book by ${sharedAuthor}, an author you've read.`;
    return `Recommended based on your library.`;
  }

  const topSubject = sharedSubjects.sort(
    (a, b) => (profile.subjects.get(b) ?? 0) - (profile.subjects.get(a) ?? 0),
  )[0];

  const sourceBook = pickSourceBook(profile.books, topSubject);
  if (sourceBook) {
    const verb = sourceBook.status === "READING" ? "are reading" : "read";
    return `Because you ${verb} "${sourceBook.title}", you might enjoy this take on ${topSubject}.`;
  }

  return `Shares themes with your library: ${sharedSubjects.slice(0, 2).join(", ")}.`;
}

function pickSourceBook(
  books: ProfileBook[],
  subject: string,
): ProfileBook | undefined {
  const priority = { READING: 0, READ: 1, TO_READ: 2, DNF: 3 };
  return books
    .filter((b) =>
      (b.subjects ?? []).some((s) => s.toLowerCase().trim() === subject),
    )
    .sort((a, b) => priority[a.status] - priority[b.status])[0];
}
