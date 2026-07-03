import { prisma } from "../db/client.js";
import { config } from "../config.js";

export async function cacheGet<T>(key: string): Promise<T | null> {
  const row = await prisma.aICache.findUnique({ where: { key } });
  if (!row) return null;
  if (row.expiresAt < new Date()) {
    await prisma.aICache.delete({ where: { key } }).catch(() => {});
    return null;
  }
  return row.value as T;
}

export async function cacheSet<T>(
  key: string,
  value: T,
  ttlHours: number = config.cacheTtlHours,
): Promise<void> {
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);
  await prisma.aICache.upsert({
    where: { key },
    update: { value: value as object, expiresAt },
    create: { key, value: value as object, expiresAt },
  });
}
