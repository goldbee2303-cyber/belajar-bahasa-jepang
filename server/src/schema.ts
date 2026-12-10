import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Progres belajar pengguna: satu baris per item (huruf kana, kartu flashcard,
// latihan menulis, bab modul). item_key contoh: "kana:hiragana:あ",
// "card:bab3:ホテル", "tulis:katakana:カ", "bab:1".
export const progress = sqliteTable("progress", {
  itemKey: text("item_key").primaryKey(),
  kind: text("kind", { enum: ["kana", "card", "tulis", "bab"] }).notNull(),
  status: text("status", { enum: ["hafal", "belum", "selesai", "sulit", "sedikit"] }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
