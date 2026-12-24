import { PrismaClient } from "@prisma/client";
export type { Entry } from "@prisma/client";
const g = globalThis as typeof globalThis & { db?: PrismaClient };
export const db = (g.db ??= new PrismaClient());
export async function content() {
  if (!process.env.DATABASE_URL) return [];
  try {
    return await db.entry.findMany({ orderBy: { path: "asc" } });
  } catch {
    console.error("CMS unavailable");
    return [];
  }
}
export async function allowed(req: Request, group: string, limit: number) {
  const ip = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for") ||
      req.headers.get("x-forwarded-for")
    : "local";
  const now = Date.now();
  await db.attempt.deleteMany({ where: { expires: { lt: new Date() } } });
  const key = group + ip + Math.floor(now / 600000);
  return (
    (
      await db.attempt.upsert({
        where: { key },
        create: { key, expires: new Date(now + 1200000) },
        update: { count: { increment: 1 } },
      })
    ).count <= limit
  );
}
