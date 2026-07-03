import type { FastifyInstance } from "fastify";
import { RecommendationsBodySchema } from "../schemas/recommendations.js";
import { buildProfile } from "../services/profile.js";
import { fetchCandidates } from "../services/candidates.js";
import { scoreBook } from "../services/scorer.js";
import { buildReason } from "../services/reason.js";

export async function recommendationRoutes(app: FastifyInstance) {
  app.post("/api/recommendations", async (request, reply) => {
    const parsed = RecommendationsBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: "INVALID_BODY", details: parsed.error.issues });
    }

    const { library, limit } = parsed.data;
    const profile = buildProfile(library);

    if (profile.subjects.size === 0) {
      return reply.send({
        recommendations: [],
        message: "Library has no usable subject data. Enrich books first.",
      });
    }

    let candidates;
    try {
      candidates = await fetchCandidates(profile);
    } catch (err) {
      const message = err instanceof Error ? err.message : "UNKNOWN";
      if (message === "RATE_LIMITED") {
        return reply.code(503).send({ error: "UPSTREAM_RATE_LIMITED" });
      }
      return reply.code(502).send({ error: "UPSTREAM_FAILED", message });
    }

    const ranked = candidates
      .map((book) => ({ book, score: scoreBook(book, profile) }))
      .filter(({ score }) => Number.isFinite(score) && score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ book, score }) => ({
        ...book,
        score,
        reason: buildReason(book, profile),
      }));

    return reply.send({ recommendations: ranked });
  });
}
