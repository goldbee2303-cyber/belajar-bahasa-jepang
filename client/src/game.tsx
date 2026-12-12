// Beranda ala game: statistik belajar (XP, level), pilihan lima huruf
// hari ini, serta quest harian dan mingguan. Peta jalannya ada di
// roadmap.tsx. Semua kemajuannya dihitung dari progres belajar yang
// sebenarnya (huruf hafal, latihan menulis selesai, flashcard, bab selesai).

import { CalendarDays, Check, Swords } from "lucide-react";
import {
  HIRAGANA, HIRAGANA_DAKUON, HIRAGANA_YOON, KATAKANA, KATAKANA_DAKUON,
  KATAKANA_YOON, kanaKey, type Kana,
} from "./data/kana";
import { BABS } from "./data/modul";
import { KOTOBA } from "./data/kotoba";
import type { Progress } from "./lib";

export type LearnStats = {
  /** Huruf dasar yang sudah dikuasai: ditandai hafal, lulus menulis, atau flashcard-nya sudah hafal. */
  hiraLearned: number;
  kataLearned: number;
  dakuYoonLearned: number;
  dakuYoonTotal: number;
  tulisHira: number;
  tulisKata: number;
  tulisDone: number;
  tulisAttempted: number;
  babDone: number;
  cardHafal: number;
  cardSedikit: number;
  cardSulit: number;
  cardBelum: number;
  kotobaHafal: number;
  kotobaTotal: number;
  /** Persen keseluruhan; tidak pernah 0 selama ada kemajuan apa pun. */
  overallPct: number;
  xp: number;
  level: number;
  /** XP terkumpul di level ini dan kebutuhan naik level berikutnya. */
  xpInLevel: number;
  xpForNext: number;
};

const DECK_FOR: Record<string, string> = {
  "hiragana:dasar": "hira",
  "katakana:dasar": "kata",
  "hiragana:dakuon": "hira2",
  "hiragana:yoon": "hira2",
  "katakana:dakuon": "kata2",
  "katakana:yoon": "kata2",
};

/** Satu huruf dianggap dikuasai bila salah satu jalurnya sudah tuntas. */
export function kanaLearned(progress: Progress, k: Kana): boolean {
  if (progress.map.get(`kana:${kanaKey(k)}`) === "hafal") return true;
  if (progress.map.get(`tulis:${kanaKey(k)}`) === "selesai") return true;
  const deck = DECK_FOR[`${k.script}:${k.kind}`];
  return deck !== undefined && progress.map.get(`card:${deck}:${k.k}`) === "hafal";
}

export function computeStats(progress: Progress): LearnStats {
  const learned = (list: Kana[]) => list.filter((k) => kanaLearned(progress, k)).length;
  const tulis = (list: Kana[]) =>
    list.filter((k) => progress.map.get(`tulis:${kanaKey(k)}`) === "selesai").length;

  const hiraLearned = learned(HIRAGANA);
  const kataLearned = learned(KATAKANA);
  const dakuYoon = [...HIRAGANA_DAKUON, ...HIRAGANA_YOON, ...KATAKANA_DAKUON, ...KATAKANA_YOON];
  const tulisHira = tulis(HIRAGANA);
  const tulisKata = tulis(KATAKANA);
  const tulisDone = tulisHira + tulisKata;
  const tulisAttempted = [...progress.map.entries()].filter(
    ([key, s]) => key.startsWith("tulis:") && s === "belum",
  ).length;
  const babDone = BABS.filter((b) => progress.map.get(`bab:${b.bab}`) === "selesai").length;

  let cardHafal = 0, cardSedikit = 0, cardSulit = 0, cardBelum = 0, kotobaHafal = 0;
  for (const [key, s] of progress.map) {
    if (!key.startsWith("card:")) continue;
    if (s === "hafal") cardHafal++;
    else if (s === "sedikit") cardSedikit++;
    else if (s === "sulit") cardSulit++;
    else if (s === "belum") cardBelum++;
    if (key.startsWith("card:kotoba:") && s === "hafal") kotobaHafal++;
  }
  const kotobaTotal = KOTOBA.reduce((n, g) => n + g.items.length, 0);

  // Keseluruhan = rata-rata tiga jalur utama. Latihan menulis masuk lewat
  // huruf yang dikuasai, jadi menulis beberapa huruf langsung menggerakkan
  // persennya — dan selama ada kemajuan, tampilannya tidak pernah 0%.
  const rawPct = ((hiraLearned / 46 + kataLearned / 46 + babDone / 25) / 3) * 100;
  const anyProgress =
    hiraLearned + kataLearned + babDone + tulisAttempted + cardHafal + cardSedikit + cardSulit + cardBelum > 0;
  const overallPct = anyProgress ? Math.max(1, Math.round(rawPct)) : 0;

  const xp =
    (hiraLearned + kataLearned) * 10 +
    tulisDone * 15 +
    cardHafal * 5 +
    cardSedikit * 2 +
    babDone * 50;
  // Level naik makin berat: level n butuh 100*n XP dari level sebelumnya.
  let level = 1;
  let rest = xp;
  while (rest >= level * 100) {
    rest -= level * 100;
    level++;
  }

  return {
    hiraLearned,
    kataLearned,
    dakuYoonLearned: learned(dakuYoon),
    dakuYoonTotal: dakuYoon.length,
    tulisHira,
    tulisKata,
    tulisDone,
    tulisAttempted,
    babDone,
    cardHafal,
    cardSedikit,
    cardSulit,
    cardBelum,
    kotobaHafal,
    kotobaTotal,
    overallPct,
    xp,
    level,
    xpInLevel: rest,
    xpForNext: level * 100,
  };
}

/* ---------------- Huruf hari ini ---------------- */

export type TodayKanaSource = "sulit" | "belum" | "sedikit" | "hafal" | "baru";
export type TodayKana = { kana: Kana; source: TodayKanaSource };

/**
 * Lima huruf untuk carousel "Huruf hari ini" di beranda.
 * Urutan sumbernya sesuai permintaan pengguna:
 * 1. huruf yang ditandai sulit di flashcard — "Belum hafal" (termasuk tanda
 *    lama sebelum ada 4 tingkat, yang di progres juga dihitung masih sulit)
 *    lalu "Sulit hafal", terbaru duluan di tiap tingkat;
 * 2. bila tidak ada yang sulit, huruf terakhir yang ditandai hafal
 *    (flashcard "Sudah hafal" atau tanda hafal di tabel huruf, terbaru duluan);
 * 3. bila belum ada tanda apa pun, lima huruf pertama hiragana.
 * Bila sumber utamanya kurang dari lima, sisanya diisi tingkat hafalan
 * berikutnya lalu huruf lanjutan, supaya carousel selalu berisi lima.
 */
export function pickTodayKana(progress: Progress): {
  items: TodayKana[];
  mode: "sulit" | "hafal" | "baru";
} {
  const itemByKey = new Map(progress.items.map((i) => [i.itemKey, i]));
  const basic = [...HIRAGANA, ...KATAKANA];
  const cardItem = (k: Kana) =>
    itemByKey.get(`card:${k.script === "hiragana" ? "hira" : "kata"}:${k.k}`);
  const markItem = (k: Kana) => itemByKey.get(`kana:${kanaKey(k)}`);
  const timeOf = (item: { updatedAt: string } | undefined) =>
    item ? Date.parse(item.updatedAt) || 0 : 0;
  const byCardRecent = (a: Kana, b: Kana) => timeOf(cardItem(b)) - timeOf(cardItem(a));

  const belum = basic.filter((k) => cardItem(k)?.status === "belum").sort(byCardRecent);
  const sulit = basic.filter((k) => cardItem(k)?.status === "sulit").sort(byCardRecent);
  // Huruf yang masih sulit: belum hafal paling dulu, lalu sulit hafal.
  const masihSulit = [...belum, ...sulit];
  const sedikit = basic.filter((k) => cardItem(k)?.status === "sedikit").sort(byCardRecent);
  const hafal = basic
    .filter(
      (k) =>
        cardItem(k)?.status !== "sulit" &&
        cardItem(k)?.status !== "belum" &&
        (cardItem(k)?.status === "hafal" || markItem(k)?.status === "hafal"),
    )
    .sort(
      (a, b) =>
        Math.max(timeOf(cardItem(b)), timeOf(markItem(b))) -
        Math.max(timeOf(cardItem(a)), timeOf(markItem(a))),
    );

  const seen = new Set<string>();
  const take = (
    list: Kana[],
    source: TodayKanaSource | ((k: Kana) => TodayKanaSource),
  ): TodayKana[] =>
    list.flatMap((kana) => {
      const key = kanaKey(kana);
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ kana, source: typeof source === "function" ? source(kana) : source }];
    });

  if (masihSulit.length > 0) {
    return {
      mode: "sulit",
      items: [
        ...take(masihSulit, (k) => (cardItem(k)?.status === "belum" ? "belum" : "sulit")),
        ...take(sedikit, "sedikit"),
        ...take(hafal, "hafal"),
        ...take(basic, "baru"),
      ].slice(0, 5),
    };
  }
  if (hafal.length > 0) {
    const last = hafal[0] as Kana;
    const start = basic.findIndex((k) => kanaKey(k) === kanaKey(last));
    const continuation = [...basic.slice(start + 1), ...basic.slice(0, start + 1)];
    return {
      mode: "hafal",
      items: [
        ...take(hafal, "hafal"),
        ...take(sedikit, "sedikit"),
        ...take(belum, "belum"),
        ...take(continuation, "baru"),
      ].slice(0, 5),
    };
  }
  return { mode: "baru", items: take(HIRAGANA, "baru").slice(0, 5) };
}

/* ---------------- Quest harian & mingguan ---------------- */

type Quest = {
  label: string;
  desc: string;
  done: number;
  total: number;
  action: () => void;
  cta: string;
};

function QuestSection({
  ariaLabel,
  title,
  subtitle,
  icon,
  quests,
  allDoneText,
  variant,
}: {
  ariaLabel: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  quests: Quest[];
  allDoneText: string;
  /** Harian emas, mingguan indigo, supaya keduanya mudah dibedakan. */
  variant: "gold" | "accent";
}) {
  const allDone = quests.every((q) => q.done >= q.total);
  const gold = variant === "gold";
  return (
    <section aria-label={ariaLabel} className="card mt-4 p-4 sm:p-5">
      <h2 className="flex flex-wrap items-center gap-2 font-bold">
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${
            gold
              ? "bg-[var(--gold-soft)] text-[var(--gold)]"
              : "bg-[var(--accent-soft)] text-[var(--accent)]"
          }`}
        >
          {icon}
        </span>
        {title}
        {subtitle && (
          <span className="text-xs font-semibold text-[var(--dim)]">{subtitle}</span>
        )}
        {allDone && (
          <span className="ml-auto rounded-full bg-[var(--matcha)] px-2.5 py-0.5 text-xs font-bold text-white">
            {allDoneText}
          </span>
        )}
      </h2>
      <ul className="mt-3 space-y-2.5">
        {quests.map((q) => {
          const done = q.done >= q.total;
          return (
            <li key={q.label} className="flex items-center gap-3 rounded-2xl bg-[var(--surface2)] px-3 py-2.5">
              <span
                aria-hidden
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                  done
                    ? "bg-[var(--matcha)] text-white"
                    : `bg-[var(--surface)] ${gold ? "text-[var(--gold)]" : "text-[var(--accent)]"}`
                }`}
              >
                {done ? <Check size={17} /> : `${q.done}/${q.total}`}
              </span>
              <span className="min-w-0 flex-1">
                <strong className={`block text-sm ${done ? "text-[var(--dim)] line-through" : ""}`}>{q.label}</strong>
                <span className="block text-xs text-[var(--dim)]">{q.desc}</span>
                <span className="mt-1 block h-2 overflow-hidden rounded-full bg-[var(--surface)]">
                  <span
                    className={`block h-full rounded-full transition-all ${
                      gold
                        ? "bg-gradient-to-r from-[var(--gold)] to-[#f0b45a]"
                        : "bg-gradient-to-r from-[var(--accent)] to-[#7d94f2]"
                    }`}
                    style={{ width: `${(q.done / q.total) * 100}%` }}
                  />
                </span>
              </span>
              {!done && (
                <button
                  type="button"
                  onClick={q.action}
                  aria-label={`${q.cta} — ${q.label}`}
                  className={`btn shrink-0 px-3.5 py-2 text-sm ${gold ? "btn-shu" : "btn-primary"}`}
                >
                  {q.cta}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function isToday(iso: string): boolean {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

/** Senin pukul 00.00 waktu lokal pada minggu berjalan. */
function startOfWeek(now = new Date()): Date {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // getDay(): 0 = Minggu; geser supaya Senin jadi awal minggu.
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

function isThisWeek(iso: string, weekStart: Date): boolean {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return false;
  const end = new Date(weekStart);
  end.setDate(end.getDate() + 7);
  return t >= weekStart.getTime() && t < end.getTime();
}

/** Rentang minggu berjalan, mis. "7–13 Des" atau "28 Des – 3 Jan". */
function weekRangeLabel(weekStart: Date): string {
  const end = new Date(weekStart);
  end.setDate(end.getDate() + 6);
  const fmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" });
  if (weekStart.getMonth() === end.getMonth()) {
    return `${weekStart.getDate()}–${fmt.format(end)}`;
  }
  return `${fmt.format(weekStart)} – ${fmt.format(end)}`;
}

type QuestHandlers = {
  progress: Progress;
  /** Jumlah jawaban sesi belajar pada periode quest (hari/minggu ini). */
  reviewsDone: number;
  onSession: () => void;
  onWrite: () => void;
  onDeck: (id: string) => void;
};

export function DailyQuests({ progress, reviewsDone, onSession, onWrite, onDeck }: QuestHandlers) {
  const today = progress.items.filter((i) => isToday(i.updatedAt));
  const quests: Quest[] = [
    {
      label: "Tulis 3 huruf",
      desc: "Latihan menulis sampai diperiksa goresannya",
      done: Math.min(3, today.filter((i) => i.kind === "tulis").length),
      total: 3,
      action: onWrite,
      cta: "Menulis",
    },
    {
      label: "Review 10 huruf di sesi belajar",
      desc: "Jawab soal sesi sampai hurufnya nempel",
      done: Math.min(10, reviewsDone),
      total: 10,
      action: onSession,
      cta: "Sesi",
    },
    {
      label: "Kumpulkan 5 tanda tuntas",
      desc: "Huruf hafal, menulis lulus, kartu hafal, atau bab selesai",
      done: Math.min(5, today.filter((i) => i.status === "hafal" || i.status === "selesai").length),
      total: 5,
      action: () => onDeck("kata"),
      cta: "Mulai",
    },
  ];
  return (
    <QuestSection
      ariaLabel="Quest harian"
      title="Quest hari ini"
      icon={<Swords size={16} />}
      quests={quests}
      allDoneText="Semua quest selesai!"
      variant="gold"
    />
  );
}

/**
 * Quest mingguan: target yang sama seperti quest harian tetapi lebih
 * besar, dihitung dari progres yang diperbarui Senin–Minggu minggu ini
 * (termasuk yang dikerjakan hari ini), dan mulai lagi tiap Senin.
 */
export function WeeklyQuests({ progress, reviewsDone, onSession, onWrite, onDeck }: QuestHandlers) {
  const weekStart = startOfWeek();
  const week = progress.items.filter((i) => isThisWeek(i.updatedAt, weekStart));
  const quests: Quest[] = [
    {
      label: "Tulis 15 huruf",
      desc: "Latihan menulis sampai diperiksa goresannya",
      done: Math.min(15, week.filter((i) => i.kind === "tulis").length),
      total: 15,
      action: onWrite,
      cta: "Menulis",
    },
    {
      label: "Review 50 huruf di sesi belajar",
      desc: "Jawab soal sesi sampai hurufnya nempel",
      done: Math.min(50, reviewsDone),
      total: 50,
      action: onSession,
      cta: "Sesi",
    },
    {
      label: "Kumpulkan 20 tanda tuntas",
      desc: "Huruf hafal, menulis lulus, kartu hafal, atau bab selesai",
      done: Math.min(20, week.filter((i) => i.status === "hafal" || i.status === "selesai").length),
      total: 20,
      action: () => onDeck("kata"),
      cta: "Mulai",
    },
  ];
  return (
    <QuestSection
      ariaLabel="Quest mingguan"
      title="Quest minggu ini"
      subtitle={`Senin–Minggu · ${weekRangeLabel(weekStart)}`}
      icon={<CalendarDays size={16} />}
      quests={quests}
      allDoneText="Quest mingguan selesai!"
      variant="accent"
    />
  );
}
