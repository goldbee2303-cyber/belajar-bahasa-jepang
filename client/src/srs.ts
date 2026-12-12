// SRS (spaced repetition / pengulangan berjarak) per huruf kana.
//
// Idenya: tiap huruf punya level hafalan dan jadwal review. Huruf yang
// dijawab salah/sulit muncul lagi 10 menit kemudian, yang sedikit hafal
// besok, yang sudah hafal 3 hari lagi, dan makin kuat hafalannya makin
// panjang jaraknya (7 → 14 → 30 → 60 hari). Jadi pengguna diingatkan
// berpikir lagi tepat sebelum lupa — bukan menghafal semuanya sekaligus.
//
// Aturan ini murni di client supaya versi Muse (server) dan versi statis
// GitHub Pages (localStorage) memakai jadwal yang sama persis.

import {
  HIRAGANA, HIRAGANA_DAKUON, HIRAGANA_YOON, KATAKANA, KATAKANA_DAKUON,
  KATAKANA_YOON, kanaKey, type Kana,
} from "./data/kana";
import { shuffle, type Progress } from "./lib";

export type SrsCard = {
  itemKey: string; // "hiragana:あ"
  level: number; // 1..7 (0 = belum pernah dipelajari, barisnya tidak ada)
  dueAt: string; // ISO
  reps: number;
  lapses: number;
  updatedAt: string; // ISO
};

export type ReviewLogEntry = {
  itemKey: string;
  correct: boolean;
  createdAt: string; // ISO
};

/** Nilai jawaban: salah, sulit, bisa, lancar. */
export type Grade = "again" | "hard" | "good" | "easy";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** Jarak review berikutnya per level (indeks = level). */
export const LEVEL_INTERVAL_MS: Record<number, number> = {
  1: 10 * MIN, // baru/sulit: 10 menit lagi
  2: 1 * DAY, // sedikit hafal: besok
  3: 3 * DAY, // sudah hafal: 3 hari lagi
  4: 7 * DAY,
  5: 14 * DAY,
  6: 30 * DAY,
  7: 60 * DAY,
};

export const LEVEL_LABEL: Record<number, string> = {
  1: "Baru belajar",
  2: "Mulai ingat",
  3: "Hafal",
  4: "Kuat",
  5: "Kuat",
  6: "Sangat kuat",
  7: "Sangat kuat",
};

/** Urutan huruf baru dikenalkan: hiragana dasar, katakana dasar, lalu variasi. */
export const SRS_ORDER: Kana[] = [
  ...HIRAGANA,
  ...KATAKANA,
  ...HIRAGANA_DAKUON,
  ...HIRAGANA_YOON,
  ...KATAKANA_DAKUON,
  ...KATAKANA_YOON,
];

export const kanaByKey = new Map(SRS_ORDER.map((k) => [kanaKey(k), k]));

/**
 * Terapkan satu jawaban ke kartu (atau buat kartu baru bila belum ada).
 * Mengembalikan kartu hasil; penyimpanannya urusan pemanggil.
 */
export function applyGrade(
  prev: SrsCard | undefined,
  kana: Kana,
  grade: Grade,
  now = new Date(),
): SrsCard {
  const level = prev?.level ?? 0;
  let nextLevel: number;
  let interval: number;
  switch (grade) {
    case "again":
      // Salah: turun ke level awal, muncul lagi 10 menit lagi (dan di sesi
      // yang sama, diatur session.tsx).
      nextLevel = 1;
      interval = LEVEL_INTERVAL_MS[1] as number;
      break;
    case "hard":
      // Sulit: level tidak naik; yang masih lemah kembali 10 menit lagi,
      // yang sudah kuat kembali lebih cepat dari jadwal normalnya.
      nextLevel = Math.max(1, level);
      interval =
        nextLevel <= 1
          ? (LEVEL_INTERVAL_MS[1] as number)
          : Math.max(4 * HOUR, Math.round((LEVEL_INTERVAL_MS[nextLevel] as number) / 3));
      break;
    case "good":
      nextLevel = Math.min(7, Math.max(2, level + 1));
      interval = LEVEL_INTERVAL_MS[nextLevel] as number;
      break;
    case "easy":
      nextLevel = Math.min(7, Math.max(3, level + 2));
      interval = LEVEL_INTERVAL_MS[nextLevel] as number;
      break;
  }
  return {
    itemKey: kanaKey(kana),
    level: nextLevel,
    dueAt: new Date(now.getTime() + interval).toISOString(),
    reps: (prev?.reps ?? 0) + 1,
    lapses: (prev?.lapses ?? 0) + (grade === "again" ? 1 : 0),
    updatedAt: now.toISOString(),
  };
}

export type SrsSummary = {
  /** Huruf yang sudah waktunya di-review sekarang. */
  due: { kana: Kana; card: SrsCard }[];
  /** Huruf yang belum pernah dipelajari, urut materi. */
  fresh: Kana[];
  /** Huruf yang sudah dipelajari tapi belum jatuh tempo, terdekat duluan. */
  upcoming: { kana: Kana; card: SrsCard }[];
  learnedCount: number;
  strongCount: number; // level >= 4
  /** Waktu review berikutnya (ISO) bila tidak ada yang jatuh tempo. */
  nextDueAt: string | null;
};

export function summarizeSrs(cards: SrsCard[], now = new Date()): SrsSummary {
  const byKey = new Map(cards.map((c) => [c.itemKey, c]));
  const due: SrsSummary["due"] = [];
  const upcoming: SrsSummary["upcoming"] = [];
  const fresh: Kana[] = [];
  for (const kana of SRS_ORDER) {
    const card = byKey.get(kanaKey(kana));
    if (!card) {
      fresh.push(kana);
    } else if (Date.parse(card.dueAt) <= now.getTime()) {
      due.push({ kana, card });
    } else {
      upcoming.push({ kana, card });
    }
  }
  due.sort((a, b) => Date.parse(a.card.dueAt) - Date.parse(b.card.dueAt));
  upcoming.sort((a, b) => Date.parse(a.card.dueAt) - Date.parse(b.card.dueAt));
  return {
    due,
    fresh,
    upcoming,
    learnedCount: cards.length,
    strongCount: cards.filter((c) => c.level >= 4).length,
    nextDueAt: upcoming[0]?.card.dueAt ?? null,
  };
}

/** "10 menit lagi", "besok pukul 07.30", "3 hari lagi", dst. */
export function dueLabel(iso: string, now = new Date()): string {
  const t = Date.parse(iso);
  const diff = t - now.getTime();
  if (diff <= 0) return "sekarang";
  if (diff < HOUR) return `${Math.max(1, Math.round(diff / MIN))} menit lagi`;
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(t));
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((startOfDay(new Date(t)) - startOfDay(now)) / DAY);
  if (dayDiff === 0) return `hari ini pukul ${time}`;
  if (dayDiff === 1) return `besok pukul ${time}`;
  return `${dayDiff} hari lagi`;
}

/** Streak hari belajar berturut-turut dari riwayat jawaban (hari lokal). */
export function computeStreak(log: ReviewLogEntry[], now = new Date()): number {
  const days = new Set(
    log.map((e) => {
      const d = new Date(e.createdAt);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    }),
  );
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Belum belajar hari ini tidak memutus streak kemarin.
  if (!days.has(key(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(key(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function reviewsOn(log: ReviewLogEntry[], dayOffset: number, now = new Date()): number {
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
  return log.filter((e) => {
    const d = new Date(e.createdAt);
    return (
      d.getFullYear() === target.getFullYear() &&
      d.getMonth() === target.getMonth() &&
      d.getDate() === target.getDate()
    );
  }).length;
}

export function reviewsThisWeek(log: ReviewLogEntry[], now = new Date()): number {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return log.filter((e) => {
    const t = Date.parse(e.createdAt);
    return t >= start.getTime() && t < end.getTime();
  }).length;
}

/**
 * Jadwal awal dari progres lama, supaya huruf yang sudah pernah ditandai
 * hafal / dinilai di flashcard / lulus menulis tidak mulai dari nol lagi.
 * Hanya dipakai sekali saat tabel SRS masih kosong.
 */
export function seedFromProgress(progress: Progress, now = new Date()): SrsCard[] {
  const deckFor = (k: Kana) =>
    k.script === "hiragana"
      ? k.kind === "dasar"
        ? "hira"
        : "hira2"
      : k.kind === "dasar"
        ? "kata"
        : "kata2";
  const cards: SrsCard[] = [];
  let spread = 0;
  for (const kana of SRS_ORDER) {
    const cardStatus = progress.map.get(`card:${deckFor(kana)}:${kana.k}`);
    const marked = progress.map.get(`kana:${kanaKey(kana)}`) === "hafal";
    const wrote = progress.map.get(`tulis:${kanaKey(kana)}`) === "selesai";
    const attempted = progress.map.get(`tulis:${kanaKey(kana)}`) === "belum";
    let level: number | null = null;
    if (cardStatus === "hafal" || marked) level = 3;
    else if (cardStatus === "sedikit" || wrote) level = 2;
    else if (cardStatus === "sulit" || cardStatus === "belum" || attempted) level = 1;
    if (level === null) continue;
    // Yang lemah jatuh tempo sekarang; yang hafal disebar beberapa jam
    // ke depan supaya tidak menumpuk semua di sesi pertama.
    const dueIn =
      level === 1 ? -spread * MIN : level === 2 ? 2 * HOUR + spread * 15 * MIN : 6 * HOUR + spread * 30 * MIN;
    spread++;
    cards.push({
      itemKey: kanaKey(kana),
      level,
      dueAt: new Date(now.getTime() + dueIn).toISOString(),
      reps: 1,
      lapses: 0,
      updatedAt: now.toISOString(),
    });
  }
  return cards;
}

/* ---------------- Pembangun sesi ---------------- */

export type QuestionKind =
  | "intro" // huruf baru: kenalan dulu (bacaan, mnemonik, contoh, bunyi)
  | "recall" // lihat huruf, ingat bacaannya, nilai sendiri
  | "read" // lihat huruf, pilih bacaan
  | "listen" // dengar bunyi, pilih hurufnya (pilihan jawaban huruf kana)
  | "write" // lihat/dengar bacaan, tulis hurufnya di kanvas (tes menulis)
  | "romaji" // lihat romaji, pilih huruf
  | "similar" // bedakan huruf yang mirip
  | "word" // baca kata contoh, pilih artinya (hanya sesi beranda)
  | "combo-read" // lihat gabungan beberapa huruf, pilih bacaan gabungannya
  | "combo-romaji" // lihat bacaan gabungan, pilih gabungan hurufnya
  | "combo-listen"; // dengar bunyi gabungan huruf, pilih gabungan hurufnya

export type SessionItem = {
  /** Huruf utama soal; untuk soal gabungan ini huruf pertamanya. */
  kana: Kana;
  kind: QuestionKind;
  isNew: boolean;
  /** Gabungan huruf untuk soal combo-* (selalu dari baris yang dites). */
  sequence?: Kana[];
  /** Kemunculan ulang karena jawaban sebelumnya salah. */
  repeat?: boolean;
};

export const sequenceGlyph = (sequence: Kana[]) => sequence.map((k) => k.k).join("");
export const sequenceRomaji = (sequence: Kana[]) => sequence.map((k) => k.r).join("");

/** Kelompok huruf yang sering tertukar. */
const CONFUSABLES: string[][] = [
  ["ね", "れ", "わ"],
  ["シ", "ツ"],
  ["ソ", "ン"],
  ["は", "ほ"],
  ["る", "ろ"],
  ["ぬ", "め"],
  ["さ", "き"],
  ["ち", "さ"],
  ["ク", "ケ"],
  ["ウ", "ワ"],
  ["コ", "ユ"],
  ["あ", "お"],
  ["い", "り"],
  ["た", "な"],
  ["ま", "も"],
  ["フ", "ワ"],
  ["ス", "ヌ"],
  ["レ", "ル"],
];

export function confusablesFor(kana: Kana): Kana[] {
  const group = CONFUSABLES.find((g) => g.includes(kana.k));
  if (!group) return [];
  const pool = SRS_ORDER.filter((k) => k.script === kana.script && k.kind === "dasar");
  return group
    .filter((ch) => ch !== kana.k)
    .flatMap((ch) => pool.filter((k) => k.k === ch));
}

const REVIEW_KINDS: QuestionKind[] = ["read", "listen", "recall", "romaji", "word"];

/**
 * Susun satu sesi ±15 soal: review yang jatuh tempo didahulukan, huruf baru
 * dikenalkan (intro) lalu diuji lagi di akhir sesi, sisanya campuran.
 * Jenis soalnya berganti-ganti supaya tidak membosankan dan ingatannya
 * benar-benar dipaksa bekerja, bukan sekadar melihat ulang.
 */
export function buildSession(summary: SrsSummary): SessionItem[] {
  // ±15 soal: sampai 8 review jatuh tempo + 5 huruf baru (dikenalkan lalu
  // diuji di akhir sesi) + soal campuran pengisi. Layar kenalan huruf baru
  // tidak dihitung soal.
  const TOTAL_QUESTIONS = 15;
  const dueCount = summary.due.length;
  // Tumpukan review besar: sesi difokuskan membersihkannya dulu.
  const reviewTake = Math.min(dueCount, dueCount >= 20 ? TOTAL_QUESTIONS : 8);
  const newTake =
    dueCount >= 20 ? 0 : Math.min(summary.fresh.length, 5);
  const reviews = summary.due.slice(0, reviewTake).map((d) => d.kana);
  const fresh = summary.fresh.slice(0, newTake);
  // Sisa slot soal: review berikutnya, lalu huruf terdekat jatuh temponya
  // (latihan bebas). Huruf yang belum dikenalkan tidak pernah diuji.
  const fillerPool = [
    ...summary.due.slice(reviewTake).map((d) => d.kana),
    ...summary.upcoming.map((u) => u.kana),
  ];
  const used = new Set([...reviews, ...fresh].map(kanaKey));
  const filler: Kana[] = [];
  for (const k of fillerPool) {
    if (reviews.length + filler.length + fresh.length >= TOTAL_QUESTIONS) break;
    if (used.has(kanaKey(k))) continue;
    used.add(kanaKey(k));
    filler.push(k);
  }

  const items: SessionItem[] = [];
  // Huruf baru dikenalkan di awal sesi, satu per satu diselingi review.
  const reviewItems: SessionItem[] = [...reviews, ...filler].map((kana, i) => ({
    kana,
    kind: kindFor(kana, i),
    isNew: false,
  }));
  const introItems: SessionItem[] = fresh.map((kana) => ({
    kana,
    kind: "intro" as const,
    isNew: true,
  }));
  // Selang-seling: intro, 2 review, intro, 2 review, ... sisanya review.
  let ri = 0;
  for (const intro of introItems) {
    items.push(intro);
    for (let n = 0; n < 2 && ri < reviewItems.length; n++) {
      items.push(reviewItems[ri++] as SessionItem);
    }
  }
  while (ri < reviewItems.length) items.push(reviewItems[ri++] as SessionItem);
  // Huruf baru diuji lagi menjelang akhir sesi (pengulangan dalam sesi).
  fresh.forEach((kana, i) => {
    items.push({ kana, kind: i % 2 === 0 ? "read" : "listen", isNew: true });
  });
  return items;
}

/**
 * Susunan jenis soal tes baris (12 soal): membaca, mendengar, mencocokkan
 * suara dengan huruf, dan menulis — bukan pencocokan saja. Soal gabungan
 * tetap ada supaya membaca beberapa huruf berurutan ikut terlatih.
 */
const SCOPED_KIND_PLAN: QuestionKind[] = [
  "read", // huruf ini dibaca apa?
  "listen", // dengar bunyi, pilih hurufnya
  "write", // tulis huruf dari bacaannya
  "combo-read", // gabungan huruf sebaris dibaca apa?
  "romaji", // bacaan ini hurufnya yang mana?
  "listen", // dengar bunyi, pilih hurufnya
  "write",
  "combo-romaji",
  "read",
  "listen",
  "romaji", // bacaan ini hurufnya yang mana?
  "combo-read",
];

/**
 * Rencana soal yang sama untuk baris kecil yang huruf boleh-pakainya
 * (baris ini + baris sebelumnya yang sudah dibuka) belum cukup untuk
 * empat pilihan jawaban huruf tunggal — mis. baris N yang cuma ん bila
 * baris WA belum dikuasai, baris WA/YA, atau baris yōon pertama.
 * Soal pilihan tunggalnya diganti soal gabungan huruf sebaris, yang
 * pengecohnya gabungan lain dari huruf yang sama (diganti satu huruf,
 * dibalik urutannya, atau beda jumlah huruf), jadi pilihannya tetap
 * empat dan tetap tidak ada huruf yang belum dipelajari atau dari baris
 * selanjutnya yang ikut muncul. Campurannya dipertahankan: membaca,
 * mendengar, mencocokkan suara dengan huruf, dan menulis.
 */
const SCOPED_SMALL_POOL_PLAN: QuestionKind[] = [
  "combo-read", // gabungan huruf ini dibaca apa?
  "combo-listen", // dengar bunyinya, gabungan huruf mana?
  "write",
  "combo-romaji", // bacaan gabungan ini hurufnya yang mana?
  "combo-read",
  "combo-listen",
  "write",
  "combo-romaji",
  "combo-read",
  "combo-listen",
  "combo-romaji",
  "combo-read",
];

/**
 * Tes khusus satu baris gojūon yang semua hurufnya sudah selesai.
 *
 * Isinya 12 soal campuran seperti sesi beranda — membaca, mendengar,
 * mencocokkan suara dengan huruf, menulis di kanvas, dan gabungan 2–3
 * huruf sebaris — bukan arti kata. Huruf yang diuji HANYA huruf baris
 * ini; pengecohnya hanya boleh huruf baris ini atau huruf baris
 * sebelumnya yang sudah selesai dibuka (diatur lewat `unlocked` di
 * choicesFor). Huruf yang belum dipelajari / dari baris selanjutnya
 * tidak pernah muncul. Kata contoh tidak dipakai sama sekali di tes
 * ini, karena kata contoh hampir selalu memuat huruf dari baris lain.
 *
 * Bila huruf yang boleh dipakai (baris ini + `unlocked`) bacaannya
 * belum sampai empat macam, soal pilihan huruf tunggalnya diganti soal
 * gabungan sebaris (SCOPED_SMALL_POOL_PLAN) supaya tidak ada soal yang
 * pilihannya cuma satu-dua dan jawabannya ketebak begitu saja.
 */
export function buildScopedSession(scope: Kana[], unlocked: Kana[] = []): SessionItem[] {
  if (scope.length === 0) return [];

  const script = (scope[0] as Kana).script;
  const usableRomaji = new Set(
    [...scope, ...unlocked.filter((k) => k.script === script)].map((k) => k.r),
  );
  const plan = usableRomaji.size >= 4 ? SCOPED_KIND_PLAN : SCOPED_SMALL_POOL_PLAN;

  // Huruf diacak sekali lalu dipakai bergiliran mengikuti rencana jenis
  // soal, digeser tiap putaran supaya huruf yang sama tidak selalu kena
  // jenis soal yang sama (baris kecil hurufnya berulang lebih sering).
  const shuffled = shuffle(scope);
  const comboBase = shuffle(scope);
  const comboLengths = scope.length === 2 ? [2, 3, 3] : [2, 3, 2];
  let comboIndex = 0;

  return plan.map((kind, i) => {
    if (kind === "combo-read" || kind === "combo-romaji" || kind === "combo-listen") {
      // Jendela huruf berurutan dari baris yang diacak, titik mulainya
      // bergeser tiap soal gabungan. Baris WA (2 huruf) gabungan 3
      // hurufnya memakai huruf berulang (わをわ); baris N hanya ん.
      const length = comboLengths[comboIndex % comboLengths.length] as number;
      const sequence = Array.from(
        { length },
        (_, j) => comboBase[(comboIndex + j) % comboBase.length] as Kana,
      );
      comboIndex++;
      return { kana: sequence[0] as Kana, kind, isNew: false, sequence };
    }
    const cycle = Math.floor(i / shuffled.length);
    return {
      kana: shuffled[(i + cycle) % shuffled.length] as Kana,
      kind,
      isNew: false,
    };
  });
}

function kindFor(kana: Kana, index: number): QuestionKind {
  // Huruf yang punya kembaran mirip sesekali diuji membedakannya.
  if (confusablesFor(kana).length > 0 && index % 4 === 3) return "similar";
  return REVIEW_KINDS[index % REVIEW_KINDS.length] as QuestionKind;
}

/**
 * Pilihan jawaban huruf tunggal (termasuk yang benar), sudah diacak.
 *
 * Bila `scope` diisi (tes per baris), pengecohnya HANYA boleh berasal dari
 * baris itu, atau dari `unlocked` — huruf baris SEBELUMNYA (seaksara &
 * sekelompok) yang sudah selesai dibuka pengguna, dipakai melengkapi
 * baris kecil seperti yōon 3 huruf atau baris WA/N. Huruf yang belum
 * dipelajari dan huruf baris selanjutnya tidak pernah muncul; bila huruf
 * yang boleh dipakai belum cukup untuk empat pilihan, buildScopedSession
 * mengganti soal tunggalnya jadi soal gabungan sebaris. Tanpa `scope`
 * (sesi beranda) pengecohnya huruf sejenis seperti sebelumnya.
 */
export function optionsFor(
  item: SessionItem,
  scope: Kana[] = [],
  unlocked: Kana[] = [],
): Kana[] {
  const { kana, kind } = item;
  const scoped = scope.length > 0;
  const scopeKeys = new Set(scope.map(kanaKey));
  const inScope = scope.filter((k) => kanaKey(k) !== kanaKey(kana));
  const openedOutside = unlocked.filter(
    (k) =>
      k.script === kana.script &&
      kanaKey(k) !== kanaKey(kana) &&
      !scopeKeys.has(kanaKey(k)),
  );
  // Huruf yang sudah dibuka dan sejenis didahulukan sebagai pengecoh.
  const openedPool = [
    ...shuffle(openedOutside.filter((k) => k.kind === kana.kind)),
    ...shuffle(openedOutside.filter((k) => k.kind !== kana.kind)),
  ];
  const rest = scoped
    ? []
    : SRS_ORDER.filter(
        (k) =>
          k.script === kana.script &&
          k.kind === kana.kind &&
          kanaKey(k) !== kanaKey(kana) &&
          !inScope.some((s) => kanaKey(s) === kanaKey(k)),
      );
  let distractors: Kana[] = [];
  if (kind === "similar") {
    const allowed = new Set([...scope, ...openedOutside].map(kanaKey));
    distractors = confusablesFor(kana).filter(
      (k) => !scoped || allowed.has(kanaKey(k)),
    );
  }
  // Pengecoh dipilih yang bacaannya beda supaya tidak ada dua jawaban benar
  // (mis. じ dan ぢ sama-sama "ji").
  const seenRomaji = new Set([kana.r]);
  const candidates = scoped
    ? [...shuffle(inScope), ...openedPool]
    : [...shuffle(inScope), ...shuffle(rest)];
  for (const k of candidates) {
    if (distractors.length >= 3) break;
    if (seenRomaji.has(k.r)) continue;
    if (distractors.some((d) => kanaKey(d) === kanaKey(k))) continue;
    seenRomaji.add(k.r);
    distractors.push(k);
  }
  return shuffle([kana, ...distractors.slice(0, 3)]);
}

export type SessionChoice = {
  id: string;
  label: string;
  correct: boolean;
};

/**
 * Pengecoh soal gabungan: gabungan lain yang hurufnya tetap dari baris
 * yang sama — satu hurufnya diganti huruf sebaris lain, urutannya dibalik,
 * atau (baris N yang cuma satu huruf) jumlah hurufnya diubah.
 */
function comboDistractors(sequence: Kana[], scope: Kana[]): Kana[][] {
  const variants: Kana[][] = [];
  const seen = new Set([sequenceGlyph(sequence), sequenceRomaji(sequence)]);
  const add = (variant: Kana[]) => {
    const glyph = sequenceGlyph(variant);
    const romaji = sequenceRomaji(variant);
    if (seen.has(glyph) || seen.has(romaji)) return;
    seen.add(glyph);
    seen.add(romaji);
    variants.push(variant);
  };
  sequence.forEach((current, pos) => {
    for (const replacement of scope) {
      if (kanaKey(replacement) === kanaKey(current)) continue;
      add(sequence.map((k, i) => (i === pos ? replacement : k)));
    }
  });
  add([...sequence].reverse());
  // Baris satu huruf (N) tidak punya huruf pengganti: pengecohnya gabungan
  // yang jumlah hurufnya beda (んん → ん / んんん / んんんん).
  if (variants.length < 3) {
    const first = sequence[0] as Kana;
    if (sequence.length > 1) add(sequence.slice(0, -1));
    add([...sequence, first]);
    add([...sequence, first, first]);
  }
  return shuffle(variants).slice(0, 3);
}

/** Pilihan jawaban satu soal (tunggal maupun gabungan), sudah diacak. */
export function choicesFor(
  item: SessionItem,
  scope: Kana[] = [],
  unlocked: Kana[] = [],
): SessionChoice[] {
  if (
    (item.kind === "combo-read" ||
      item.kind === "combo-romaji" ||
      item.kind === "combo-listen") &&
    item.sequence &&
    item.sequence.length > 0
  ) {
    // Soal dengar gabungan pilihan jawabannya gabungan huruf kana,
    // sama seperti soal romaji gabungan; yang membedakan hanya
    // prompt-nya (bunyi, bukan tulisan romaji).
    const labelOf =
      item.kind === "combo-read" ? sequenceRomaji : sequenceGlyph;
    const correctLabel = labelOf(item.sequence);
    return shuffle([
      { id: correctLabel, label: correctLabel, correct: true },
      ...comboDistractors(item.sequence, scope).map((variant) => {
        const label = labelOf(variant);
        return { id: label, label, correct: false };
      }),
    ]);
  }
  return optionsFor(item, scope, unlocked).map((opt) => ({
    id: kanaKey(opt),
    // Soal dengar pilihan jawabannya huruf kana, bukan romaji: yang
    // dilatih mencocokkan suara dengan hurufnya.
    label:
      item.kind === "read" ? opt.r : item.kind === "word" ? opt.ex[2] : opt.k,
    correct: kanaKey(opt) === kanaKey(item.kana),
  }));
}
