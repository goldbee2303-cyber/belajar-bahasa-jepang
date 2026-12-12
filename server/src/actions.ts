import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const progressItem = z.object({
  itemKey: z.string(),
  kind: z.enum(["kana", "card", "tulis", "bab", "tes"]),
  status: z.enum(["hafal", "belum", "selesai", "sulit", "sedikit"]),
  updatedAt: z.string(),
});

// Satu kartu SRS huruf kana. Level & jadwal dihitung client (srs.ts) agar
// versi statis GitHub Pages memakai aturan yang sama; server hanya menyimpan.
const srsCard = z.object({
  itemKey: z.string().trim().min(1).max(60),
  level: z.number().int().min(0).max(7),
  dueAt: z.string().datetime(),
  reps: z.number().int().min(0).max(100000),
  lapses: z.number().int().min(0).max(100000),
});

export const Actions = {
  getProgress: defineAction({
    description: "Mengambil seluruh progres belajar pengguna (huruf hafal, flashcard, latihan menulis, bab dan tes baris selesai).",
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
    description: "Menyimpan status satu item belajar (belum/sulit/sedikit/hafal untuk flashcard, selesai untuk menulis, bab, dan tes baris), atau menghapusnya bila status null.",
    request: z.object({
      itemKey: z.string().trim().min(1).max(120),
      kind: z.enum(["kana", "card", "tulis", "bab", "tes"]),
      status: z.enum(["hafal", "belum", "selesai", "sulit", "sedikit"]).nullable(),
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
      await db.delete(schema.srsCards);
      await db.delete(schema.reviewLog);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  getSrs: defineAction({
    description: "Mengambil jadwal SRS semua huruf (level hafalan, waktu review berikutnya) dan riwayat jawaban terakhir untuk streak.",
    request: z.object({}),
    response: z.object({
      cards: z.array(
        srsCard.extend({ updatedAt: z.string() }),
      ),
      log: z.array(
        z.object({
          itemKey: z.string(),
          correct: z.boolean(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const cards = await db.select().from(schema.srsCards);
      // 400 jawaban terakhir cukup untuk streak & quest mingguan.
      const log = await db
        .select()
        .from(schema.reviewLog)
        .orderBy(desc(schema.reviewLog.id))
        .limit(400);
      return {
        cards: cards.map((c) => ({
          itemKey: c.itemKey,
          level: c.level,
          dueAt: c.dueAt.toISOString(),
          reps: c.reps,
          lapses: c.lapses,
          updatedAt: c.updatedAt.toISOString(),
        })),
        log: log.reverse().map((r) => ({
          itemKey: r.itemKey,
          correct: r.correct === 1,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  recordSrsAnswer: defineAction({
    description: "Menyimpan hasil satu jawaban sesi belajar: level & jadwal review huruf diperbarui dan jawabannya dicatat untuk streak.",
    request: z.object({ card: srsCard, correct: z.boolean() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      await db
        .insert(schema.srsCards)
        .values({
          itemKey: args.card.itemKey,
          level: args.card.level,
          dueAt: new Date(args.card.dueAt),
          reps: args.card.reps,
          lapses: args.card.lapses,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: schema.srsCards.itemKey,
          set: {
            level: args.card.level,
            dueAt: new Date(args.card.dueAt),
            reps: args.card.reps,
            lapses: args.card.lapses,
            updatedAt: now,
          },
        });
      await db.insert(schema.reviewLog).values({
        itemKey: args.card.itemKey,
        correct: args.correct ? 1 : 0,
        createdAt: now,
      });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  seedSrs: defineAction({
    description: "Mengisi jadwal SRS awal dari progres lama (tanda hafal/flashcard/menulis) hanya bila tabel SRS masih kosong.",
    request: z.object({ cards: z.array(srsCard).max(300) }),
    response: z.object({ ok: z.boolean(), seeded: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.srsCards).limit(1);
      if (existing.length > 0 || args.cards.length === 0) {
        return { ok: true, seeded: false };
      }
      const now = new Date();
      await db.insert(schema.srsCards).values(
        args.cards.map((c) => ({
          itemKey: c.itemKey,
          level: c.level,
          dueAt: new Date(c.dueAt),
          reps: c.reps,
          lapses: c.lapses,
          updatedAt: now,
        })),
      );
      ctx.invalidateQueries();
      return { ok: true, seeded: true };
    },
  }),
} satisfies ActionsModule;
