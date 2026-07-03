export type BookStatus = "TO_READ" | "READING" | "READ" | "DNF";

export interface ProfileBook {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  subjects?: string[];
  workKey?: string;
}

export interface CandidateBook {
  workKey: string;
  title: string;
  authors: string[];
  subjects: string[];
  description?: string;
  coverUrl?: string;
  firstPublished?: number;
  averageRating?: number;
}

export interface Recommendation extends CandidateBook {
  score: number;
  reason: string;
}

export interface Profile {
  subjects: Map<string, number>;
  authors: Map<string, number>;
  ownedWorkKeys: Set<string>;
  books: ProfileBook[];
}
