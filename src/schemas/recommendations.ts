import { z } from "zod";

export const RecommendationsBodySchema = z.object({
  library: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        author: z.string(),
        status: z.enum(["TO_READ", "READING", "READ", "DNF"]),
        subjects: z.array(z.string()).optional(),
        workKey: z.string().optional(),
      }),
    )
    .min(1),
  limit: z.number().int().min(1).max(50).default(10),
});

export const LookupBodySchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
});
