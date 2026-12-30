import { db, allowed } from "../../../lib/db";
import { stages } from "../../../lib/fields";
import { paths } from "../../../lib/data";
import { legalPaths, legalLive } from "../../../lib/legal";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
const deny = (status = 403) =>
  Response.json({ error: "Access denied or invalid request" }, { status });
export async function POST(req: Request) {
  try {
    const token = Buffer.from(
      req.headers.get("authorization")?.replace(/^Bearer /, "") || "",
    );
    if (!process.env.DATABASE_URL) return deny(503);
    const role = ["ADMIN", "SALES", "EDITOR"].find((r) => {
      const secret = Buffer.from(process.env[r + "_TOKEN"] || "");
      return (
        secret.length >= 32 &&
        secret.length === token.length &&
        timingSafeEqual(secret, token)
      );
    });
    if (!role) return deny((await allowed(req, "admin", 12)) ? 401 : 429);
    if (Number(req.headers.get("content-length")) > 2500000) return deny(413);
    const { action, data } = await req.json();
    const sales = role !== "EDITOR",
      editor = role !== "SALES";
    if (action === "update" && sales) {
      const { id, ...patch } = z
        .object({
          id: z.string(),
          stage: z.enum(stages),
          notes: z.string().max(12000),
          followUp: z.union([z.iso.date(), z.literal("")]),
        })
        .parse(data);
      await db.lead.update({ where: { id }, data: patch });
    } else if (action === "file" && sales) {
      const lead = await db.lead.findUnique({
        where: { id: z.string().parse(data) },
      });
      if (!lead?.document) return deny(404);
      return new Response(new Uint8Array(lead.document), {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": 'attachment; filename="document.pdf"',
          "Cache-Control": "no-store",
        },
      });
    } else if (action === "save" && editor) {
      const entry = z
        .object({
          path: z
            .string()
            .max(140)
            .refine(
              (p) =>
                !!p &&
                (legalLive || !legalPaths.includes(p)) &&
                (Object.hasOwn(paths, p) ||
                  /^(academy|careers|insights|work)\/[a-z0-9-]+$/.test(p)),
            ),
          title: z.string().trim().min(1).max(150),
          body: z.string().trim().min(1).max(20000),
          media: z
            .string()
            .max(500)
            .regex(/^(\/([a-zA-Z0-9_-]+\/)*[\w-]+\.(webp|jpg|png))?$/),
        })
        .parse(data);
      if (entry.media) {
        const fs = await import("node:fs/promises");
        await fs.access("public" + entry.media);
      }
      await db.entry.upsert({
        where: { path: entry.path },
        create: entry,
        update: entry,
      });
    } else if (action === "remove" && editor) {
      await db.entry.delete({ where: { path: z.string().parse(data) } });
    } else if (action !== "list") return deny();
    return Response.json(
      {
        role,
        entries: editor ? await db.entry.findMany() : [],
        leads: sales
          ? await db.lead.findMany({
              orderBy: { created: "desc" },
              omit: { document: true, fingerprint: true },
            })
          : [],
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return deny(e instanceof z.ZodError ? 400 : 503);
  }
}
