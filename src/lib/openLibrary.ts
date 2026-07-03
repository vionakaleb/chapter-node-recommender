import { z } from "zod";
import { config } from "../config.js";
import { cacheGet, cacheSet } from "./cache.js";
import { prisma } from "../db/client.js";
import type { CandidateBook } from "../types/index.js";

const SearchDocSchema = z.object({
  key: z.string(),
  title: z.string().optional(),
  author_name: z.array(z.string()).optional(),
  subject: z.array(z.string()).optional(),
  first_publish_year: z.number().optional(),
  cover_i: z.number().optional(),
  ratings_average: z.number().optional(),
});

const SearchResponseSchema = z.object({
  docs: z.array(SearchDocSchema),
});

type SearchDoc = z.infer<typeof SearchDocSchema>;

const FIELDS =
  "key,title,author_name,subject,first_publish_year,cover_i,ratings_average";

function docToCandidate(doc: SearchDoc): CandidateBook | null {
  if (!doc.title) return null;
  return {
    workKey: doc.key,
    title: doc.title,
    authors: doc.author_name ?? [],
    subjects: doc.subject ?? [],
    firstPublished: doc.first_publish_year,
    averageRating: doc.ratings_average,
    coverUrl: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : undefined,
  };
}

async function fetchOpenLibrary(path: string): Promise<unknown> {
  const url = `${config.openLibrary.baseUrl}${path}`;
  const res = await fetch(url, {
    headers: { "User-Agent": config.openLibrary.userAgent },
  });
  if (res.status === 429) throw new Error("RATE_LIMITED");
  if (!res.ok) throw new Error(`OPEN_LIBRARY_ERROR_${res.status}`);
  return res.json();
}

export async function searchBySubject(
  subject: string,
  limit = 20,
): Promise<CandidateBook[]> {
  const key = `subject:${subject.toLowerCase()}`;
  const cached = await cacheGet<CandidateBook[]>(key);
  if (cached) return cached;

  const path = `/search.json?subject=${encodeURIComponent(subject)}&limit=${limit}&fields=${FIELDS}`;
  const raw = await fetchOpenLibrary(path);
  const parsed = SearchResponseSchema.parse(raw);
  const candidates = parsed.docs
    .map(docToCandidate)
    .filter((c): c is CandidateBook => c !== null);

  await cacheSet(key, candidates);
  return candidates;
}

export async function lookupBook(
  title: string,
  author: string,
): Promise<CandidateBook | null> {
  const cacheKey = `search:${title.toLowerCase()}|${author.toLowerCase()}`;
  const cached = await cacheGet<CandidateBook | null>(cacheKey);
  if (cached !== null) return cached;

  const q = encodeURIComponent(`${title} ${author}`);
  const path = `/search.json?q=${q}&limit=1&fields=${FIELDS}`;
  const raw = await fetchOpenLibrary(path);
  const parsed = SearchResponseSchema.parse(raw);
  const doc = parsed.docs[0];
  if (!doc) {
    await cacheSet(cacheKey, null, 6);
    return null;
  }

  const candidate = docToCandidate(doc);
  if (!candidate) return null;

  await cacheSet(cacheKey, candidate);
  // Also write through to the Book table so the gateway can query it later
  await prisma.book.upsert({
    where: { workKey: candidate.workKey },
    update: {
      title: candidate.title,
      authors: candidate.authors,
      subjects: candidate.subjects,
      coverId: doc.cover_i,
      firstPublished: candidate.firstPublished,
      averageRating: candidate.averageRating,
    },
    create: {
      workKey: candidate.workKey,
      title: candidate.title,
      authors: candidate.authors,
      subjects: candidate.subjects,
      coverId: doc.cover_i,
      firstPublished: candidate.firstPublished,
      averageRating: candidate.averageRating,
    },
  });

  return candidate;
}
