import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Progres belajar pengguna: satu baris per item (huruf kana, kartu flashcard,
// latihan menulis, bab modul, tes kuis baris). item_key contoh:
// "kana:hiragana:あ", "card:bab3:ホテル", "tulis:katakana:カ", "bab:1",
// "tes:hiragana-dasar-sa".
export const progress = sqliteTable("progress", {
  itemKey: text("item_key").primaryKey(),
  kind: text("kind", { enum: ["kana", "card", "tulis", "bab", "tes"] }).notNull(),
  status: text("status", { enum: ["hafal", "belum", "selesai", "sulit", "sedikit"] }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Jadwal SRS (pengulangan berjarak) per huruf kana: level hafalan dan waktu
// review berikutnya. item_key contoh: "hiragana:あ". Level 0 = belum pernah
// dipelajari (barisnya belum ada), 1 = review 10 menit lagi, naik sampai 7
// (review 60 hari lagi). Perhitungan level/jadwal ada di client/src/srs.ts
// supaya versi statis GitHub Pages memakai aturan yang sama persis.
export const srsCards = sqliteTable("srs_cards", {
  itemKey: text("item_key").primaryKey(),
  level: integer("level").notNull().default(0),
  dueAt: integer("due_at", { mode: "timestamp_ms" }).notNull(),
  reps: integer("reps").notNull().default(0),
  lapses: integer("lapses").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Catatan tiap jawaban sesi belajar/flashcard, untuk streak harian dan quest
// review. Satu baris per jawaban (benar/salah).
export const reviewLog = sqliteTable("review_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  itemKey: text("item_key").notNull(),
  correct: integer("correct").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
