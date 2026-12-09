import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const progressItem = z.object({
  itemKey: z.string(),
  kind: z.enum(["kana", "card", "tulis", "bab"]),
  status: z.enum(["hafal", "belum", "selesai"]),
  updatedAt: z.string(),
});

export const Actions = {
  getProgress: defineAction({
    description: "Mengambil seluruh progres belajar pengguna (huruf hafal, flashcard, latihan menulis, bab selesai).",
    request: z.object({}),
    response: z.object({ items: z.array(progressItem) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.progress);
      return {
        items: rows.map((r) => ({
          itemKey: r.itemKey,
          kind: r.kind,
          status: r.status,
          updatedAt: r.updatedAt.toISOString(),
        })),
      };
    },
  }),

  setProgress: defineAction({
    description: "Menyimpan status satu item belajar (hafal/belum/selesai), atau menghapusnya bila status null.",
    request: z.object({
      itemKey: z.string().trim().min(1).max(120),
      kind: z.enum(["kana", "card", "tulis", "bab"]),
      status: z.enum(["hafal", "belum", "selesai"]).nullable(),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.status === null) {
        await db.delete(schema.progress).where(eq(schema.progress.itemKey, args.itemKey));
      } else {
        await db
          .insert(schema.progress)
          .values({ itemKey: args.itemKey, kind: args.kind, status: args.status, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: schema.progress.itemKey,
            set: { kind: args.kind, status: args.status, updatedAt: new Date() },
          });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  resetProgress: defineAction({
    description: "Menghapus seluruh progres belajar pengguna agar bisa mulai dari awal.",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.progress);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
