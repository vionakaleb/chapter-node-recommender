import Fastify from "fastify";
import cors from "@fastify/cors";
import { config } from "./config.js";
import { recommendationRoutes } from "./routes/recommendations.js";
import { lookupRoutes } from "./routes/lookup.js";
import { healthRoutes } from "./routes/health.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
await app.register(healthRoutes);
await app.register(recommendationRoutes);
await app.register(lookupRoutes);

try {
  await app.listen({ port: config.port, host: "0.0.0.0" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
