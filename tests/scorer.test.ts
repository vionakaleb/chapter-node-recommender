import { describe, it, expect } from "vitest";
import { scoreBook } from "../src/services/scorer.js";
import { buildProfile } from "../src/services/profile.js";

describe("scoreBook", () => {
  it("scores higher when subjects overlap with READING books", () => {
    const profile = buildProfile([
      {
        id: "1",
        title: "Thinking, Fast and Slow",
        author: "Daniel Kahneman",
        status: "READING",
        subjects: ["psychology", "decision making"],
      },
    ]);

    const matching = {
      workKey: "/works/A",
      title: "Predictably Irrational",
      authors: ["Dan Ariely"],
      subjects: ["psychology", "behavioral economics"],
    };
    const unrelated = {
      workKey: "/works/B",
      title: "Sapiens",
      authors: ["Yuval Harari"],
      subjects: ["history", "anthropology"],
    };

    expect(scoreBook(matching, profile)).toBeGreaterThan(
      scoreBook(unrelated, profile),
    );
  });

  it("excludes books already in the library", () => {
    const profile = buildProfile([
      {
        id: "1",
        title: "Test",
        author: "Author",
        status: "READING",
        subjects: ["test"],
        workKey: "/works/OWNED",
      },
    ]);

    const owned = {
      workKey: "/works/OWNED",
      title: "Test",
      authors: ["Author"],
      subjects: ["test"],
    };

    expect(scoreBook(owned, profile)).toBe(-Infinity);
  });
});
