import type { FastifyInstance } from "fastify";
import { LookupBodySchema } from "../schemas/recommendations.js";
import { lookupBook } from "../lib/openLibrary.js";

export async function lookupRoutes(app: FastifyInstance) {
  app.post("/api/books/lookup", async (request, reply) => {
    const parsed = LookupBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: "INVALID_BODY", details: parsed.error.issues });
    }

    try {
      const book = await lookupBook(parsed.data.title, parsed.data.author);
      if (!book) return reply.code(404).send({ error: "NOT_FOUND" });
      return reply.send({ book });
    } catch (err) {
      const message = err instanceof Error ? err.message : "UNKNOWN";
      if (message === "RATE_LIMITED") {
        return reply.code(503).send({ error: "UPSTREAM_RATE_LIMITED" });
      }
      return reply.code(502).send({ error: "UPSTREAM_FAILED", message });
    }
  });
}
