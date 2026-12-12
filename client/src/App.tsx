import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Flame, GraduationCap, Home, Layers,
  Lock, Moon, PenLine, Play, RotateCcw, Search, Shuffle, Sun, Trophy, User, Volume2, X,
} from "lucide-react";
import {
  ATURAN_BACA, HIRAGANA, HIRAGANA_DAKUON, HIRAGANA_YOON, KATAKANA, KATAKANA_DAKUON,
  KATAKANA_KHUSUS, KATAKANA_YOON, LATIHAN_BACA_H, LATIHAN_BACA_K, kanaKey, kanaRows,
  rowForKana, strokeSteps, type Kana, type KanaRow,
} from "./data/kana";
import { BABS, type Bab, type Vocab } from "./data/modul";
import { KOTOBA, VERB_FORMS } from "./data/kotoba";
import {
  AudioSpeedToggle, ConfirmExitDialog, SpeakButton, StrokeGuide, WriteCanvas,
  type WriteAttempt, type WriteCheckResult,
} from "./components";
import { shuffle, useProgress, useSrs, type Progress, type ProgressStatus, type Srs } from "./lib";
import {
  applyGrade, computeStreak, confusablesFor, dueLabel, reviewsOn,
  seedFromProgress, summarizeSrs,
} from "./srs";
import { playJapanese } from "./audio";
import { Mascot, StudySession } from "./session";
import { mnemonicFor } from "./data/mnemonic";
import { MnemonicBackdrop, MnemonicCaption } from "./mnemonic-art";
import { computeStats, kanaLearned } from "./game";

type Tab = "beranda" | "huruf" | "flashcard" | "modul" | "profil";
type Script = "hiragana" | "katakana";

const BASIC: Record<Script, Kana[]> = { hiragana: HIRAGANA, katakana: KATAKANA };
const DAKUON: Record<Script, Kana[]> = { hiragana: HIRAGANA_DAKUON, katakana: KATAKANA_DAKUON };
const YOON: Record<Script, Kana[]> = { hiragana: HIRAGANA_YOON, katakana: KATAKANA_YOON };

/* Pengaturan lokal (tanpa login): nama panggilan, romaji bawaan modul,
   dan mode tampilan. Kecepatan audio punya penyimpanannya sendiri di
   audio.ts. Mode tampilan bawaannya terang dan tidak mengikuti sistem;
   pengguna bisa menggantinya ke gelap di menu Profil. */
type ThemeMode = "terang" | "gelap";
type Settings = { name: string; showRomaji: boolean; theme: ThemeMode };
const SETTINGS_KEY = "belajar-bahasa-jepang:settings:v1";

function readSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { name: "", showRomaji: true, theme: "terang" };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      showRomaji: parsed.showRomaji !== false,
      theme: parsed.theme === "gelap" ? "gelap" : "terang",
    };
  } catch {
    return { name: "", showRomaji: true, theme: "terang" };
  }
}

/* Terapkan mode tampilan ke <html data-theme>: theme.css membaca
   atribut ini untuk seluruh variabel warna. */
function applyTheme(theme: ThemeMode) {
  document.documentElement.dataset.theme = theme === "gelap" ? "dark" : "light";
}

function writeSettings(settings: Settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Penyimpanan diblokir: pengaturan hanya berlaku sesi ini.
  }
}

export function App() {
  const progress = useProgress();
  const srs = useSrs();
  const [tab, setTab] = useState<Tab>("beranda");
  const [inSession, setInSession] = useState(false);
  const [focus, setFocus] = useState<{ kana: Kana; list: Kana[] } | null>(null);
  const [rowTest, setRowTest] = useState<KanaRow | null>(null);
  const [modulBab, setModulBab] = useState<number | null>(null);
  // Sesi flashcard yang sedang berjalan: pindah menu bawah berarti keluar
  // dari latihan, jadi ditahan dulu dengan pop-up konfirmasi.
  const [flashcardActive, setFlashcardActive] = useState(false);
  const [pendingTab, setPendingTab] = useState<Tab | null>(null);
  const [settings, setSettings] = useState<Settings>(() => {
    const initial = readSettings();
    // Terapkan sebelum cat pertama supaya tidak berkedip ganti tema.
    applyTheme(initial.theme);
    return initial;
  });

  const updateSettings = (next: Settings) => {
    setSettings(next);
    writeSettings(next);
    applyTheme(next.theme);
  };

  // Sekali jalan: jadwal SRS awal diisi dari progres lama (tanda hafal,
  // nilai flashcard, lulus menulis) supaya tidak mulai dari nol lagi.
  const seededRef = useRef(false);
  useEffect(() => {
    if (seededRef.current || srs.loading || progress.loading) return;
    if (srs.cards.length > 0 || progress.items.length === 0) return;
    seededRef.current = true;
    const seed = seedFromProgress(progress);
    if (seed.length > 0) srs.seed(seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [srs.loading, progress.loading, srs.cards.length, progress.items.length]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab, modulBab, focus?.kana.k, focus?.kana.script]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "beranda", label: "Beranda", icon: <Home size={21} /> },
    { id: "huruf", label: "Belajar", icon: <GraduationCap size={22} /> },
    { id: "flashcard", label: "Flashcard", icon: <Layers size={21} /> },
    { id: "modul", label: "Modul", icon: <BookOpen size={21} /> },
    { id: "profil", label: "Profil", icon: <User size={21} /> },
  ];

  // Sesi belajar layar penuh: fokus satu soal, tanpa navigasi bawah.
  if (inSession) {
    return (
      <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
        <StudySession srs={srs} progress={progress} onClose={() => setInSession(false)} />
      </div>
    );
  }

  // Tes kuis satu baris layar penuh: soal campuran (membaca, mendengar,
  // mencocokkan suara dengan huruf, menulis, gabungan sebaris) yang hanya
  // menguji huruf baris itu. Pengecoh di luar baris hanya boleh huruf dari
  // baris SEBELUMNYA (seaksara & sekelompok) yang sudah selesai dibuka;
  // huruf yang belum dipelajari dan huruf baris selanjutnya tidak muncul.
  if (rowTest) {
    const first = rowTest.kana[0];
    const rowScript = first?.script ?? "hiragana";
    const rowKind = first?.kind ?? "dasar";
    const siblingRows = kanaRows(rowScript, rowKind);
    const rowIndex = siblingRows.findIndex((r) => r.id === rowTest.id);
    const unlocked = siblingRows
      .slice(0, Math.max(0, rowIndex))
      .flatMap((r) => r.kana)
      .filter((k) => kanaLearned(progress, k));
    return (
      <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
        <StudySession
          srs={srs}
          progress={progress}
          scope={rowTest.kana}
          unlocked={unlocked}
          heading={`Tes Baris ${rowTest.name}`}
          closeLabel="Kembali ke Belajar"
          againLabel="Ulangi tes baris ini"
          onComplete={() => progress.set(`tes:${rowTest.id}`, "tes", "selesai")}
          onClose={() => { setRowTest(null); setTab("huruf"); }}
        />
      </div>
    );
  }

  // Latihan satu huruf layar penuh: mulai → contoh → menulis → kuis → hasil.
  if (focus) {
    return (
      <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
        <FocusKana
          kana={focus.kana}
          progress={progress}
          srs={srs}
          onExit={() => { setFocus(null); setTab("huruf"); }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <main className="mx-auto w-full max-w-3xl px-3 pt-safe pb-24 sm:px-4 sm:pb-28">
        {(progress.loadError || progress.error) && (
          <p className="mt-3 rounded-2xl bg-[var(--surface)] px-4 py-3 text-sm text-[var(--shu)]">
            {progress.error ?? "Progres belajar gagal dimuat. Materi tetap bisa dibuka; coba muat ulang untuk melihat progresmu."}
          </p>
        )}
        {tab === "beranda" && (
          <Beranda
            progress={progress}
            srs={srs}
            settings={settings}
            onSession={() => setInSession(true)}
            onFocus={(kana, list) => setFocus({ kana, list })}
            onBab={(n) => { setModulBab(n); setTab("modul"); }}
          />
        )}
        {tab === "huruf" && (
          <Huruf
            progress={progress}
            onFocus={(kana, list) => setFocus({ kana, list })}
            onRowTest={(row) => setRowTest(row)}
          />
        )}
        {tab === "flashcard" && (
          <Flashcard progress={progress} srs={srs} onActiveChange={setFlashcardActive} />
        )}
        {tab === "modul" && (
          <Modul progress={progress} bab={modulBab} setBab={setModulBab} settings={settings} />
        )}
        {tab === "profil" && (
          <Profil
            progress={progress}
            srs={srs}
            settings={settings}
            onSettings={updateSettings}
          />
        )}
      </main>

      <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--surface)] pb-safe shadow-[0_-6px_20px_-12px_var(--shadow)]">
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-label={t.label}
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => {
                if (t.id !== tab && tab === "flashcard" && flashcardActive) {
                  setPendingTab(t.id);
                } else {
                  setTab(t.id);
                }
              }}
              className={`nav-btn flex min-h-14 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] sm:text-[11px] ${
                tab === t.id ? "font-bold text-[var(--accent)]" : "font-semibold text-[var(--dim)]"
              }`}
            >
              <span className={`nav-btn-pill flex items-center justify-center rounded-full px-3 py-1 sm:px-4 ${tab === t.id ? "bg-[var(--accent-soft)]" : ""}`}>
                {t.icon}
              </span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {pendingTab !== null && (
        <ConfirmExitDialog
          title="Keluar dari flashcard?"
          message="Sesi flashcard ini belum selesai. Nilai kartu yang sudah kamu berikan tetap tersimpan."
          onCancel={() => setPendingTab(null)}
          onConfirm={() => {
            setTab(pendingTab);
            setPendingTab(null);
          }}
        />
      )}
    </div>
  );
}

/* ---------------- Beranda ---------------- */

function ProgressBar({ label, done, total }: { label: string; done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-[var(--dim)]">{done}/{total} · {pct}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface2)]">
        <div className="h-full rounded-full bg-gradient-to-r from-[var(--matcha)] to-[#57c184] transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Beranda({
  progress, srs, settings, onSession, onFocus, onBab,
}: {
  progress: Progress;
  srs: Srs;
  settings: Settings;
  onSession: () => void;
  onFocus: (k: Kana, list: Kana[]) => void;
  onBab: (n: number) => void;
}) {
  const stats = computeStats(progress);
  const summary = summarizeSrs(srs.cards);
  const streak = computeStreak(srs.log);
  const dueCount = summary.due.length;
  const newCount = Math.min(5, summary.fresh.length);
  const nextKana = HIRAGANA.find((k) => !kanaLearned(progress, k))
    ?? KATAKANA.find((k) => !kanaLearned(progress, k));
  const nextBab = BABS.find((b) => progress.map.get(`bab:${b.bab}`) !== "selesai");
  const ringC = 2 * Math.PI * 26;

  return (
    <div className="pt-4">
      <p className="text-sm font-semibold text-[var(--dim)]">
        {settings.name ? `Halo, ${settings.name}` : "Halo!"} <span className="jp">がんばってください！</span>
      </p>

      {/* Satu keputusan: mulai sesi belajar. Aplikasi yang menentukan huruf
          mana yang harus di-review sebelum lupa (SRS). */}
      <section aria-label="Sesi belajar hari ini" className="hero relative mt-2 overflow-hidden p-4 sm:p-5">
        <div className="seigaiha pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative">
          <div className="flex items-start gap-3">
            <Mascot mood={dueCount > 0 ? "think" : "happy"} size={72} />
            <div className="min-w-0 flex-1">
              <h1 className="text-[22px] leading-tight font-extrabold sm:text-2xl">
                {dueCount > 0
                  ? `${dueCount} huruf siap di-review`
                  : newCount > 0
                    ? "Siap belajar huruf baru?"
                    : "Semua review sudah bersih"}
              </h1>
              <p className="mt-1 text-sm text-white/85">
                {dueCount > 0
                  ? "Review tepat sebelum lupa — itu yang membuat hurufnya nempel."
                  : summary.nextDueAt
                    ? `Review berikutnya ${dueLabel(summary.nextDueAt)}.`
                    : "Sesi campuran untuk menjaga ingatanmu tetap tajam."}
              </p>
            </div>
            <div className="relative h-16 w-16 shrink-0" role="img" aria-label={`Progres keseluruhan ${stats.overallPct} persen`}>
              <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="7" />
                <circle
                  cx="32" cy="32" r="26" fill="none" stroke="#ffb59d" strokeWidth="7" strokeLinecap="round"
                  strokeDasharray={ringC} strokeDashoffset={ringC - (ringC * stats.overallPct) / 100}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">{stats.overallPct}%</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
              <Flame size={15} className="text-[#ffb59d]" />
              {streak > 0 ? `${streak} hari beruntun` : "Mulai streak hari ini"}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1.5">Level {stats.level}</span>
            <span className="rounded-full bg-white/15 px-3 py-1.5">
              {summary.learnedCount} huruf dipelajari
            </span>
          </div>

          <button
            type="button"
            onClick={onSession}
            aria-label={dueCount > 0 ? `Mulai sesi belajar, ${dueCount} huruf menunggu review` : "Mulai sesi belajar"}
            className="btn btn-shu mt-4 min-h-14 w-full px-5 py-3.5 text-lg"
          >
            <Play size={21} className="fill-current" />
            Mulai sesi 3 menit
          </button>
          <p className="mt-2 text-center text-xs font-semibold text-white/75">
            {dueCount > 0 && newCount > 0
              ? `${Math.min(dueCount, 10)} review + ${newCount} huruf baru + soal campuran`
              : dueCount > 0
                ? `${Math.min(dueCount, 15)} review huruf yang jatuh tempo`
                : newCount > 0
                  ? `${newCount} huruf baru + soal campuran`
                  : "Soal campuran dari huruf yang sudah kamu pelajari"}
          </p>
        </div>
      </section>

      {/* Ringkasan progres singkat */}
      <section aria-label="Ringkasan progres" className="card mt-4 space-y-3.5 p-4 sm:p-5">
        <h2 className="font-bold">Progresmu</h2>
        <ProgressBar label="Hiragana dasar" done={stats.hiraLearned} total={46} />
        <ProgressBar label="Katakana dasar" done={stats.kataLearned} total={46} />
        <ProgressBar label="Modul Bab 1–25" done={stats.babDone} total={25} />
      </section>

      {/* Lanjutkan dari tempat terakhir */}
      {(nextKana || nextBab) && (
        <section aria-label="Lanjutkan belajar" className="card mt-4 flex flex-col gap-1 p-2 sm:p-2.5">
          {nextKana && (
            <button
              type="button"
              onClick={() => onFocus(nextKana, BASIC[nextKana.script])}
              className="hover-row flex w-full items-center gap-3 px-3 py-3 text-left"
            >
              <span className="jp flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-2xl font-semibold text-[var(--accent)]">
                {nextKana.k}
              </span>
              <span className="min-w-0 flex-1 text-sm">
                <strong className="block">Latihan huruf berikutnya</strong>
                <span className="text-[var(--dim)]">
                  {nextKana.k} ({nextKana.r}) — {nextKana.ex[0]} {nextKana.ex[2]}
                </span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" />
            </button>
          )}
          {nextBab && (
            <button
              type="button"
              onClick={() => onBab(nextBab.bab)}
              className="hover-row flex w-full items-center gap-3 px-3 py-3 text-left"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--matcha-soft)] font-extrabold text-[var(--matcha)]">
                {nextBab.bab}
              </span>
              <span className="min-w-0 flex-1 text-sm">
                <strong className="block">Bab {nextBab.bab} · {nextBab.title}</strong>
                <span className="block truncate text-[var(--dim)]">{nextBab.subtitle}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" />
            </button>
          )}
        </section>
      )}
    </div>
  );
}

/* ---------------- Huruf ----------------
   Huruf dikelompokkan per baris (row) gojūon supaya dihafal sedikit-sedikit:
   baris A, KA, SA, … (dakuon GA/ZA/…, yōon KYA/SHA/…). Begitu semua huruf
   dalam satu baris selesai, tes kuis khusus baris itu terbuka. */

function KanaCell({
  kana, learned, wide, isNext, onClick,
}: {
  kana: Kana;
  learned: boolean;
  wide?: boolean;
  /** Huruf berikutnya yang belum dikuasai: diberi penanda berdenyut. */
  isNext?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Latihan huruf ${kana.k} dibaca ${kana.r}${learned ? ", sudah dikuasai" : isNext ? ", huruf berikutnya untukmu" : ""}`}
      onClick={onClick}
      className={`kana-cell ${learned ? "hafal" : ""} ${wide ? "kana-cell-wide" : ""} ${
        isNext ? "border-[var(--shu)] shadow-[0_3px_0_var(--shu)] ring-4 ring-[var(--shu-soft)]" : ""
      }`}
    >
      <span className={`jp leading-tight font-medium ${kana.k.length > 1 ? "text-[22px] sm:text-3xl" : "text-[28px] sm:text-4xl"}`}>{kana.k}</span>
      <span className={`mt-0.5 rounded-full px-2 py-px text-xs font-bold ${learned ? "bg-[var(--surface)]/70 text-[var(--matcha-deep)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
        {kana.r}
      </span>
      {learned && (
        <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--matcha)] text-white">
          <Check size={12} />
        </span>
      )}
      {isNext && (
        <span className="absolute top-1 left-1 flex h-2.5 w-2.5" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--shu)] opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--shu)]" />
        </span>
      )}
    </button>
  );
}

/** Warna aksen baris huruf, bergilir supaya tiap baris terasa beda. */
const ROW_PALETTE = [
  { soft: "var(--accent-soft)", ink: "var(--accent)", bar: "linear-gradient(90deg, #3549b8, #6f86e8)" },
  { soft: "var(--shu-soft)", ink: "var(--shu)", bar: "linear-gradient(90deg, #e4572e, #f08a5c)" },
  { soft: "var(--matcha-soft)", ink: "var(--matcha-deep)", bar: "linear-gradient(90deg, #2f8f5b, #57c184)" },
  { soft: "var(--gold-soft)", ink: "var(--gold)", bar: "linear-gradient(90deg, #d98a1f, #f0b45a)" },
] as const;

function Huruf({
  progress, onFocus, onRowTest,
}: {
  progress: Progress;
  onFocus: (k: Kana, list: Kana[]) => void;
  onRowTest: (row: KanaRow) => void;
}) {
  const [script, setScript] = useState<Script>("hiragana");
  const [kind, setKind] = useState<"dasar" | "dakuon" | "yoon">("dasar");
  const [query, setQuery] = useState("");
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const list = kind === "dasar" ? BASIC[script] : kind === "dakuon" ? DAKUON[script] : YOON[script];
  const allScript = [...BASIC[script], ...DAKUON[script], ...YOON[script]];
  const q = query.trim().toLowerCase();
  const searchResults = q
    ? allScript.filter((k) => k.k.includes(q) || k.r.includes(q) || k.ex[2].toLowerCase().includes(q))
    : null;
  const latihan = script === "hiragana" ? LATIHAN_BACA_H : LATIHAN_BACA_K;
  const learnedCount = list.filter((k) => kanaLearned(progress, k)).length;
  const rows = kanaRows(script, kind);
  const rowsDone = rows.filter((r) => r.kana.every((k) => kanaLearned(progress, k))).length;
  const currentRow = rows.find((r) => r.kana.some((k) => !kanaLearned(progress, k)));
  const nextKana = list.find((k) => !kanaLearned(progress, k));
  const pct = list.length ? Math.round((learnedCount / list.length) * 100) : 0;
  const kindLabel = kind === "dasar" ? "dasar" : kind === "dakuon" ? "dakuon" : "yōon";
  const ghost = script === "hiragana" ? "あかさ" : "アカサ";

  return (
    <div className="pt-4">
      {/* Hero peta huruf: progres kelompok yang dipilih + jalan pintas ke
          huruf berikutnya, supaya halaman ini terasa seperti perjalanan. */}
      <section aria-label={`Progres huruf ${script} ${kindLabel}`} className="hero relative overflow-hidden p-4 sm:p-5">
        <div className="seigaiha pointer-events-none absolute inset-0" aria-hidden />
        <span aria-hidden className="jp pointer-events-none absolute -right-2 -bottom-7 text-[104px] leading-none font-bold text-white/10 select-none">
          {ghost}
        </span>
        <div className="relative flex items-start gap-3">
          <Mascot mood={pct >= 100 ? "wow" : learnedCount > 0 ? "happy" : "think"} size={64} />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl leading-tight font-extrabold sm:text-2xl">
              Huruf {script === "hiragana" ? "Hiragana" : "Katakana"}
              <span className="jp ml-2 text-base font-semibold text-white/80">
                {script === "hiragana" ? "ひらがな" : "カタカナ"}
              </span>
            </h1>
            <p className="mt-1 text-sm text-white/85">
              Kuasai baris demi baris — baris yang tuntas membuka tes kuis campurannya.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl bg-white/15 px-3 py-2 text-center">
            <p className="text-xl leading-none font-extrabold">{pct}%</p>
            <p className="mt-1 text-[11px] font-bold text-white/80">dikuasai</p>
          </div>
        </div>
        <div
          className="relative mt-3 h-3 overflow-hidden rounded-full bg-white/20"
          role="progressbar"
          aria-valuenow={learnedCount}
          aria-valuemin={0}
          aria-valuemax={list.length}
          aria-label={`${learnedCount} dari ${list.length} huruf ${script} ${kindLabel} dikuasai`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#57c184] to-[#ffb59d] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="relative mt-3 flex flex-wrap items-center gap-2 text-[13px] font-bold">
          <span className="rounded-full bg-white/15 px-3 py-1.5">
            {learnedCount}/{list.length} huruf {kindLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
            <Trophy size={14} className="text-[#f0b45a]" /> {rowsDone}/{rows.length} baris tuntas
          </span>
          {currentRow && (
            <span className="rounded-full bg-white/15 px-3 py-1.5">
              Sekarang: Baris {currentRow.name}
            </span>
          )}
        </div>
        {nextKana ? (
          <button
            type="button"
            onClick={() => onFocus(nextKana, currentRow?.kana ?? list)}
            aria-label={`Lanjut huruf berikutnya: ${nextKana.k} dibaca ${nextKana.r}`}
            className="btn btn-shu relative mt-3 min-h-12 w-full px-5 py-3"
          >
            <Play size={18} className="fill-current" />
            Lanjut huruf berikutnya: <span className="jp text-lg">{nextKana.k}</span> ({nextKana.r})
          </button>
        ) : (
          <p className="relative mt-3 rounded-full bg-white/15 px-4 py-3 text-center text-sm font-bold">
            Semua huruf {kindLabel} sudah dikuasai — tes barisnya siap diulang kapan saja.
          </p>
        )}
      </section>

      <div className="seg-track mt-4" role="tablist" aria-label="Pilih jenis huruf">
        <button type="button" role="tab" aria-selected={script === "hiragana"} className="seg-btn" onClick={() => setScript("hiragana")}>
          <span className="jp">ひらがな</span> Hiragana
        </button>
        <button type="button" role="tab" aria-selected={script === "katakana"} className="seg-btn" onClick={() => setScript("katakana")}>
          <span className="jp">カタカナ</span> Katakana
        </button>
      </div>

      <div className="seg-track mt-2" role="tablist" aria-label="Pilih kelompok huruf">
        {(["dasar", "dakuon", "yoon"] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={kind === k} className="seg-btn" onClick={() => setKind(k)}>
            {k === "dasar" ? "Dasar (46)" : k === "dakuon" ? `Dakuon (${DAKUON[script].length})` : `Yōon (${YOON[script].length})`}
          </button>
        ))}
      </div>

      <label className="searchbar mt-3">
        <Search size={17} className="shrink-0 text-[var(--dim)]" />
        <input
          aria-label="Cari huruf berdasarkan romaji atau arti contoh"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari huruf… mis. shi, tsu, kucing"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-base outline-none"
        />
      </label>

      <p className="mt-3 text-sm text-[var(--dim)]">
        {kind === "dasar" && (script === "hiragana"
          ? "Untuk kata asli Jepang, partikel, dan akhiran kata kerja."
          : "Untuk kata serapan asing dan nama asing. Bunyinya sama dengan hiragana.")}
        {kind === "dakuon" && "Tanda ゛ membuat bunyi lebih berat (か→が), tanda ゜ hanya untuk baris は (は→ぱ)."}
        {kind === "yoon" && "Huruf berakhiran -i + ゃ/ゅ/ょ kecil dibaca satu suku kata (き + ゃ = きゃ kya)."}
      </p>

      {searchResults ? (
        searchResults.length ? (
          <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
            {searchResults.map((k) => (
              <KanaCell key={kanaKey(k)} kana={k} learned={kanaLearned(progress, k)} onClick={() => onFocus(k, allScript)} />
            ))}
          </div>
        ) : (
          <p className="mt-6 text-center text-sm text-[var(--dim)]">Tidak ada huruf yang cocok dengan “{query}”.</p>
        )
      ) : (
        <>
          <div className="mt-5 mb-3 flex items-baseline justify-between gap-2">
            <h2 className="font-extrabold">Baris demi baris</h2>
            <p className="text-xs font-semibold text-[var(--dim)]">
              <span className="mr-1 inline-block h-2 w-2 rounded-full bg-[var(--shu)] align-middle" aria-hidden />
              tes belum dikerjakan
              <span className="mx-1 ml-3 inline-block h-2 w-2 rounded-full bg-[var(--matcha)] align-middle" aria-hidden />
              tes selesai
            </p>
          </div>
          <div className="space-y-3">
          {rows.map((row, rowIdx) => {
            const doneCount = row.kana.filter((k) => kanaLearned(progress, k)).length;
            const complete = doneCount === row.kana.length;
            // Tes baris yang sudah pernah diselesaikan sampai layar hasil.
            const testDone = progress.map.get(`tes:${row.id}`) === "selesai";
            const remaining = row.kana.length - doneCount;
            const isCurrent = currentRow?.id === row.id;
            const palette = ROW_PALETTE[rowIdx % ROW_PALETTE.length] as (typeof ROW_PALETTE)[number];
            return (
              <section
                key={row.id}
                aria-label={`Baris ${row.name}: ${row.kana.map((k) => k.r).join(", ")}. ${doneCount} dari ${row.kana.length} huruf selesai${complete ? testDone ? ", tes kuis baris ini sudah selesai" : ", tes kuis baris ini terbuka dan belum dikerjakan" : isCurrent ? ", baris yang sedang kamu kerjakan" : ""}`}
                className={`card relative overflow-hidden p-3.5 sm:p-4 ${complete ? "border-[var(--matcha)]" : ""} ${isCurrent ? "ring-2 ring-[var(--shu-soft)]" : ""}`}
                style={complete ? { background: "color-mix(in srgb, var(--matcha-soft) 45%, var(--surface))" } : undefined}
              >
                <span
                  aria-hidden
                  className="jp pointer-events-none absolute -top-4 right-1 text-[72px] leading-none font-bold select-none"
                  style={{ color: palette.soft }}
                >
                  {row.kana[0]?.k}
                </span>
                <div className="relative flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className="jp flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[22px] font-semibold shadow-[0_3px_0_var(--border)]"
                    style={{ background: palette.soft, color: palette.ink }}
                  >
                    {row.kana[0]?.k}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-extrabold">
                      Baris {row.name}
                      {isCurrent && (
                        <span className="rounded-full bg-[var(--shu)] px-2 py-0.5 text-[11px] font-extrabold text-white">
                          Baris saat ini
                        </span>
                      )}
                      {complete && testDone && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--matcha)] px-2 py-0.5 text-[11px] font-extrabold text-white">
                          <Trophy size={11} /> Tuntas
                        </span>
                      )}
                      {complete && !testDone && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--shu)] px-2 py-0.5 text-[11px] font-extrabold text-white">
                          <Trophy size={11} /> Siap tes
                        </span>
                      )}
                    </h3>
                    <p className="truncate text-xs font-semibold text-[var(--dim)]">
                      <span className="jp">{row.kana.map((k) => k.k).join(" ")}</span>
                      {" · "}
                      {row.kana.map((k) => k.r).join(" · ")}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${
                      complete
                        ? "bg-[var(--matcha-soft)] text-[var(--matcha-deep)]"
                        : "bg-[var(--surface2)] text-[var(--dim)]"
                    }`}
                  >
                    {complete && <Check size={13} />}
                    {doneCount}/{row.kana.length}
                  </span>
                </div>

                <div className="relative mt-3 flex items-center gap-2">
                  <div
                    className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--surface2)]"
                    role="progressbar"
                    aria-valuenow={doneCount}
                    aria-valuemin={0}
                    aria-valuemax={row.kana.length}
                    aria-label={`Kemajuan baris ${row.name}: ${doneCount} dari ${row.kana.length} huruf selesai`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(doneCount / row.kana.length) * 100}%`,
                        background: complete
                          ? "linear-gradient(90deg, var(--matcha), #57c184)"
                          : palette.bar,
                      }}
                    />
                  </div>
                  <span className="flex shrink-0 gap-1" aria-hidden>
                    {row.kana.map((k) => (
                      <span
                        key={kanaKey(k)}
                        className={`h-2 w-2 rounded-full ${
                          kanaLearned(progress, k)
                            ? "bg-[var(--matcha)]"
                            : nextKana && kanaKey(k) === kanaKey(nextKana)
                              ? "bg-[var(--shu)]"
                              : "bg-[var(--border)]"
                        }`}
                      />
                    ))}
                  </span>
                </div>

                <div className={`relative mt-3 grid gap-1.5 sm:gap-2 ${kind === "yoon" ? "grid-cols-3 sm:max-w-[500px]" : "grid-cols-5"}`}>
                  {row.slots.map((k, ci) =>
                    k === null ? (
                      <span key={ci} aria-hidden />
                    ) : (
                      <KanaCell
                        key={kanaKey(k)}
                        kana={k}
                        learned={kanaLearned(progress, k)}
                        wide={kind === "yoon"}
                        isNext={!!nextKana && kanaKey(k) === kanaKey(nextKana)}
                        onClick={() => onFocus(k, row.kana)}
                      />
                    ),
                  )}
                </div>

                {complete ? (
                  <button
                    type="button"
                    onClick={() => onRowTest(row)}
                    aria-label={`Tes kuis baris ${row.name}${testDone ? " sudah selesai, ketuk untuk mengulang" : " belum dikerjakan"}: 12 soal campuran membaca, mendengar, mencocokkan suara dengan huruf, dan menulis huruf ${row.kana.map((k) => k.k).join(", ")}`}
                    className={`btn relative mt-3 min-h-12 w-full px-4 py-3 whitespace-nowrap ${testDone ? "btn-matcha" : "btn-shu"}`}
                  >
                    {testDone ? <Check size={18} /> : <Trophy size={18} />}
                    {testDone ? `Tes Baris ${row.name} selesai` : `Tes kuis Baris ${row.name}`}
                    <span className="rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-extrabold">
                      {testDone ? "Sudah selesai" : "Belum dikerjakan"}
                    </span>
                  </button>
                ) : (
                  <p className="relative mt-3 flex items-center justify-center gap-1.5 rounded-full bg-[var(--surface2)] px-3 py-2.5 text-center text-[13px] font-semibold text-[var(--dim)]">
                    <Lock size={14} className="shrink-0" />
                    {remaining} huruf lagi untuk membuka tes Baris {row.name}
                  </p>
                )}
              </section>
            );
          })}
          </div>
        </>
      )}

      {/* Referensi tambahan, terlipat supaya halaman huruf tetap bersih. */}
      <details className="card mt-6 p-4 sm:p-5">
        <summary className="cursor-pointer font-bold">Aturan khusus membaca</summary>
        <ul className="mt-3 space-y-3">
          {ATURAN_BACA.map((a) => (
            <li key={a.judul} className="flex items-start gap-3">
              <span className="jp w-20 shrink-0 text-sm font-semibold text-[var(--accent)] sm:w-24 sm:text-base">{a.judul}</span>
              <span className="flex-1 text-sm">
                {a.jelas}
                <br />
                <span className="jp font-semibold">{a.contoh[0]}</span>{" "}
                <span className="text-[var(--dim)]">({a.contoh[1]})</span>
              </span>
              <SpeakButton small text={a.contoh[0]} label={`Dengarkan contoh ${a.contoh[0]}`} />
            </li>
          ))}
        </ul>
      </details>

      <details className="card mt-3 p-4 sm:p-5">
        <summary className="cursor-pointer font-bold">Latihan membaca {script}</summary>
        <p className="mt-1 text-sm text-[var(--dim)]">Baca dulu dalam hati, lalu ketuk kata untuk melihat romaji dan artinya.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {latihan.map(([jp, romaji, arti]) => {
            const open = revealed.has(jp);
            return (
              <button
                key={jp}
                type="button"
                aria-label={open ? `${jp}, ${romaji}, ${arti}` : `Tampilkan bacaan ${jp}`}
                onClick={() =>
                  setRevealed((prev) => {
                    const next = new Set(prev);
                    if (next.has(jp)) next.delete(jp);
                    else next.add(jp);
                    return next;
                  })
                }
                className="hover-card rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-3 text-left active:scale-[0.98]"
              >
                <span className="jp block text-xl font-semibold">{jp}</span>
                <span className="block text-sm text-[var(--dim)]">{open ? `${romaji} · ${arti}` : "ketuk untuk cek"}</span>
              </button>
            );
          })}
        </div>
      </details>

      {script === "katakana" && (
        <details className="card mt-3 p-4 sm:p-5">
          <summary className="cursor-pointer font-bold">Kombinasi khusus katakana</summary>
          <p className="mt-1 text-sm text-[var(--dim)]">Kombinasi dengan vokal kecil untuk bunyi asing; bunyi panjang ditulis ー.</p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {KATAKANA_KHUSUS.map((k) => (
              <div key={k.k} className="flex aspect-[4/5] flex-col items-center justify-center rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] px-1 text-center">
                <span className="jp text-2xl font-medium">{k.k}</span>
                <span className="text-xs font-semibold text-[var(--dim)]">{k.r}</span>
                <span className="jp mt-1 text-xs">{k.ex[0]}</span>
                <span className="text-[11px] text-[var(--dim)]">{k.ex[2]}</span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

/* ------------- Latihan fokus satu huruf -------------
   Tampilannya sama seperti kuis sesi di beranda (kepala kemajuan, kartu
   soal di tengah, umpan balik maskot), tetapi khusus huruf yang dipilih.
   Alur tetap: Mulai → Contoh → Menulis → Kuis → Hasil. Di akhir pengguna
   memilih mengulang huruf ini atau selesai dan kembali ke halaman Belajar. */

const FOCUS_STEPS = ["Mulai", "Contoh", "Menulis", "Kuis", "Hasil"] as const;

type QuizQuestion = {
  kind: "baca" | "dengar" | "contoh";
  options: string[];
  correct: string;
};

function buildQuiz(kana: Kana): QuizQuestion[] {
  // Pengecoh diambil dari baris huruf ini dulu (supaya kuisnya membedakan
  // huruf-huruf sebaris), baru dilengkapi huruf sejenis bila barisnya kecil.
  const rowKana = rowForKana(kana)?.kana ?? [];
  const sameKind =
    kana.kind === "dasar" ? BASIC[kana.script]
    : kana.kind === "dakuon" ? DAKUON[kana.script]
    : YOON[kana.script];
  const pickDistractors = (
    rowValues: string[],
    otherValues: string[],
    correct: string,
    count: number,
  ): string[] => {
    const seen = new Set([correct]);
    const out: string[] = [];
    for (const v of [...shuffle(rowValues), ...shuffle(otherValues)]) {
      if (seen.has(v)) continue;
      seen.add(v);
      out.push(v);
      if (out.length >= count) break;
    }
    return out;
  };
  const romajiOptions = shuffle([
    kana.r,
    ...pickDistractors(rowKana.map((k) => k.r), sameKind.map((k) => k.r), kana.r, 3),
  ]);
  const glyphDistractors = pickDistractors(
    rowKana.map((k) => k.k),
    [...confusablesFor(kana).map((k) => k.k), ...sameKind.map((k) => k.k)],
    kana.k,
    3,
  );
  const artiOptions = shuffle([
    kana.ex[2],
    ...pickDistractors(rowKana.map((k) => k.ex[2]), sameKind.map((k) => k.ex[2]), kana.ex[2], 3),
  ]);
  return [
    { kind: "baca", options: romajiOptions, correct: kana.r },
    { kind: "dengar", options: shuffle([kana.k, ...glyphDistractors]), correct: kana.k },
    { kind: "contoh", options: artiOptions, correct: kana.ex[2] },
  ];
}

function deckIdFor(kana: Kana): string {
  if (kana.script === "hiragana") return kana.kind === "dasar" ? "hira" : "hira2";
  return kana.kind === "dasar" ? "kata" : "kata2";
}

function FocusKana({
  kana, progress, srs, onExit,
}: {
  kana: Kana;
  progress: Progress;
  srs: Srs;
  onExit: () => void;
}) {
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [writeResult, setWriteResult] = useState<WriteCheckResult | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  // Tombol × tidak langsung keluar: pop-up konfirmasi dulu, kecuali
  // latihannya sudah selesai (langkah hasil).
  const [confirmExit, setConfirmExit] = useState(false);
  // Jadwal SRS hanya digerakkan sekali per kunjungan, walau alurnya diulang.
  const srsRecordedRef = useRef(false);
  const steps = strokeSteps(kana);
  const mnemonic = mnemonicFor(kana.k);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const quiz = useMemo(() => buildQuiz(kana), [kana.k, kana.script, run]);
  const question = quiz[qIndex];

  // Contoh menulis diputar otomatis di langkah Baca.
  const [demoStep, setDemoStep] = useState<number | null>(null);
  const [demoDone, setDemoDone] = useState(false);
  useEffect(() => {
    if (step !== 0) return;
    setDemoDone(false);
    setDemoStep(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setDemoStep(0), 400);
    return () => window.clearTimeout(timer);
  }, [step, run, kana.k, kana.script]);
  useEffect(() => {
    if (demoStep === null) return;
    const timer = window.setTimeout(() => {
      if (demoStep + 1 >= steps.length) {
        setDemoStep(null);
        setDemoDone(true);
      } else {
        setDemoStep(demoStep + 1);
      }
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [demoStep, steps.length]);

  // Soal dengar: bunyinya langsung diputar saat soal muncul.
  useEffect(() => {
    if (step !== 3 || question?.kind !== "dengar") return;
    const cancel = playJapanese(kana.k, { onPlaying: () => {}, onEnd: () => {}, onError: () => {} });
    return cancel;
  }, [step, qIndex, question?.kind, kana.k]);

  const restart = () => {
    setRun((r) => r + 1);
    setStep(0);
    setWriteResult(null);
    setQIndex(0);
    setPicked(null);
    setScore(0);
    window.scrollTo({ top: 0 });
  };

  // Menulisnya bertahap (mode drill di kanvas): jiplak panduan, lanjutkan
  // goresan yang langkah awalnya sudah jadi satu demi satu, terakhir
  // kanvas polos. Di bawah 80% wajib diulang di tahap yang sama (clue
  // langkah demi langkah muncul tiap 3 kali salah) dan tombol lanjut baru
  // aktif begitu tahap kanvas polos lulus — tidak ada jalan melewatinya.
  const failWriting = () => {
    if (progress.map.get(`tulis:${kanaKey(kana)}`) !== "selesai") {
      progress.set(`tulis:${kanaKey(kana)}`, "tulis", "belum");
    }
  };

  const passWriting = (attempt: WriteAttempt) => {
    setWriteResult(attempt.result);
    progress.set(`tulis:${kanaKey(kana)}`, "tulis", "selesai");
    if (!srsRecordedRef.current) {
      srsRecordedRef.current = true;
      const grade = attempt.failures === 0 ? "good" : attempt.failures >= 3 ? "again" : "hard";
      srs.record(
        applyGrade(srs.byKey.get(kanaKey(kana)), kana, grade),
        attempt.failures < 3,
      );
    }
  };

  const finishQuiz = (finalScore: number) => {
    // Hasil kuis menyamakan tingkat flashcard huruf ini.
    const level: ProgressStatus = finalScore === 3 ? "hafal" : finalScore === 2 ? "sedikit" : "sulit";
    progress.set(`card:${deckIdFor(kana)}:${kana.k}`, "card", level);
    if (finalScore === 3) progress.set(`kana:${kanaKey(kana)}`, "kana", "hafal");
    if (!srsRecordedRef.current) {
      srsRecordedRef.current = true;
      const grade = finalScore === 3 ? "good" : finalScore === 2 ? "hard" : "again";
      srs.record(applyGrade(srs.byKey.get(kanaKey(kana)), kana, grade), finalScore === 3);
    }
    setStep(4);
    window.scrollTo({ top: 0 });
  };

  const answerQuiz = (option: string) => {
    if (picked !== null || !question) return;
    setPicked(option);
    if (option === question.correct) setScore((s) => s + 1);
  };

  const nextQuestion = () => {
    if (!question) return;
    const finalScore = score;
    if (qIndex + 1 >= quiz.length) {
      finishQuiz(finalScore);
    } else {
      setQIndex(qIndex + 1);
      setPicked(null);
    }
  };

  const goStep = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  // Sorot huruf yang sedang dilatih di dalam kata contohnya.
  const exParts = kana.ex[0].split(kana.k);
  const row = rowForKana(kana);
  const progressPct = Math.round(((step + 1) / FOCUS_STEPS.length) * 100);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-3 pt-safe pb-safe sm:px-4">
      {/* Kepala yang sama seperti kuis sesi di beranda: keluar + bar kemajuan. */}
      <div className="flex items-center gap-2.5 pt-3">
        <button
          type="button"
          aria-label="Keluar latihan huruf, kembali ke halaman Belajar"
          onClick={() => (step === 4 ? onExit() : setConfirmExit(true))}
          className="icon-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] shadow-[0_3px_0_var(--border)]"
        >
          <X size={19} />
        </button>
        <div
          className="h-3.5 flex-1 overflow-hidden rounded-full bg-[var(--surface2)]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Kemajuan latihan huruf ${progressPct} persen`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--matcha)] to-[#57c184] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
      {/* Tidak ada keterangan huruf/bacaan di kepala latihan: teks seperti
          itu membocorkan jawaban saat tahap menulis dan kuis. */}

      {step === 0 && (
        <>
        <section aria-label={`Huruf pilihanmu ${kana.k} dibaca ${kana.r}`} className="card session-pop mt-3 p-5 text-center sm:p-6">
          <p className="text-xs font-extrabold tracking-wider text-[var(--shu)] uppercase">
            Huruf pilihanmu · {kana.script === "hiragana" ? "Hiragana" : "Katakana"}
            {row ? ` · Baris ${row.name}` : ""}
          </p>
          <div className="genkou relative mx-auto mt-3 aspect-square w-44 overflow-hidden rounded-3xl border-2 border-[var(--grid)] bg-[var(--surface)] sm:w-52">
            <StrokeGuide
              kana={kana}
              current={demoDone ? steps.length : 0}
              demoStep={demoStep}
              guideStroke="var(--dim)"
              guideOpacity={0.4}
              showAllArrows={demoStep === null}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (demoStep !== null) setDemoStep(null);
              else { setDemoDone(false); setDemoStep(0); }
            }}
            aria-pressed={demoStep !== null}
            aria-label={demoStep !== null ? `Berhenti memutar contoh menulis huruf ${kana.k}` : `Putar contoh menulis huruf ${kana.k}`}
            className={`btn mt-3 px-4 py-2 text-sm ${demoStep !== null ? "btn-shu" : "btn-soft"}`}
          >
            {demoStep !== null ? "Berhenti" : demoDone ? "Putar lagi contoh menulisnya" : "Putar contoh menulisnya"}
          </button>
          <p className="mt-3 flex items-center justify-center gap-2 text-3xl font-extrabold">
            {kana.r}
            <SpeakButton text={kana.k} label={`Dengarkan bunyi huruf ${kana.k}`} />
          </p>
          <p className="jp mt-1 text-lg font-semibold">
            {kana.ex[0]}{" "}
            <span className="text-sm font-normal text-[var(--dim)]">
              ({kana.ex[1]}) · {kana.ex[2]}
            </span>
          </p>
          {mnemonic && (
            <div className="mt-3 flex justify-center">
              <MnemonicCaption mnemonic={mnemonic} />
            </div>
          )}
          {kana.note && <p className="mt-2 text-sm text-[var(--shu)]">{kana.note}</p>}

          <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-3 text-left">
            <h2 className="text-sm font-bold">Urutan goresan · {steps.length} goresan</h2>
            <ol className="mt-2 space-y-1.5">
            {steps.map((s, i) => {
              const state = demoStep !== null
                ? i < demoStep ? "done" : i === demoStep ? "active" : "todo"
                : demoDone ? "done" : "todo";
              return (
                <li
                  key={i}
                  aria-current={state === "active" ? "step" : undefined}
                  className={`flex items-start gap-2.5 rounded-xl px-2 py-1 text-sm ${state === "active" ? "bg-[var(--shu-soft)] font-semibold" : ""}`}
                >
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    state === "done" ? "bg-[var(--matcha)] text-white"
                    : state === "active" ? "bg-[var(--shu)] text-white"
                    : "bg-[var(--surface)] text-[var(--dim)]"
                  }`}>
                    {state === "done" ? <Check size={12} /> : i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              );
            })}
            </ol>
          </div>
        </section>
        <div className="mt-4 pb-4">
          <button type="button" onClick={() => goStep(1)} className="btn btn-primary min-h-12 w-full px-5 py-3">
            <Play size={18} className="fill-current" /> Mulai belajar huruf ini
          </button>
        </div>
        </>
      )}

      {step === 1 && (
        <>
        <section aria-label={`Contoh penggunaan huruf ${kana.k}`} className="card session-pop mt-3 p-5 text-center sm:p-6">
          <p className="text-xs font-extrabold tracking-wider text-[var(--shu)] uppercase">
            Contoh penggunaan
          </p>
          <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
            Huruf <span className="jp font-bold text-[var(--text)]">{kana.k}</span> dipakai di kata ini:
          </p>
          <p className="jp mt-3 text-5xl font-semibold sm:text-6xl">
            {exParts.map((part, i) => (
              <span key={i}>
                {part}
                {i < exParts.length - 1 && <span className="text-[var(--shu)]">{kana.k}</span>}
              </span>
            ))}
          </p>
          <p className="mt-2 text-lg font-bold">{kana.ex[1]}</p>
          <p className="text-[var(--dim)]">{kana.ex[2]}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <SpeakButton text={kana.ex[0]} label={`Dengarkan contoh kata ${kana.ex[0]}`} />
            <span className="text-sm text-[var(--dim)]">dengarkan contohnya</span>
          </div>
        </section>
        <div className="mt-4 pb-4">
          <button type="button" onClick={() => goStep(2)} className="btn btn-primary min-h-12 w-full px-5 py-3">
            <PenLine size={18} /> Lanjut: latihan menulis
          </button>
          <div className="mt-1 text-center">
            <button type="button" onClick={() => goStep(0)} className="hover-link inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[var(--accent)]">
              <ChevronLeft size={16} /> Kembali ke hurufnya
            </button>
          </div>
        </div>
        </>
      )}

      {step === 2 && (
        <section aria-label={`Latihan menulis huruf ${kana.k}`} className="session-pop mt-3 pb-4">
          <WriteCanvas key={run} kana={kana} drill onFail={failWriting} onPass={passWriting} />
          <div className="mx-auto max-w-[560px]">
          <button
            type="button"
            onClick={() => goStep(3)}
            disabled={!writeResult?.passed}
            aria-label={
              writeResult?.passed
                ? "Lanjut ke kuis singkat"
                : "Lanjut ke kuis singkat — selesaikan dulu semua tahap menulis sampai kanvas polosnya benar"
            }
            className="btn btn-primary mt-4 min-h-12 w-full px-5 py-3 disabled:opacity-40"
          >
            {writeResult?.passed ? "Lanjut: kuis singkat" : "Selesaikan semua tahap menulis dulu"}
            <ChevronRight size={18} />
          </button>
          </div>
        </section>
      )}

      {step === 3 && question && (
        <>
        <section aria-label="Kuis singkat" className="card session-pop mt-3 p-5 text-center sm:p-6">
          <p className="text-xs font-semibold text-[var(--dim)]">
            Kuis singkat · soal {qIndex + 1} dari {quiz.length}
          </p>
          {question.kind === "baca" && (
            <>
              <h2 className="mt-2 font-bold">Huruf ini dibaca apa?</h2>
              <div className="genkou mx-auto mt-3 flex aspect-square w-40 items-center justify-center rounded-3xl border-2 border-[var(--grid)] bg-[var(--surface)] sm:w-48">
                <span className="jp text-[96px] leading-none font-medium sm:text-[112px]">{kana.k}</span>
              </div>
            </>
          )}
          {question.kind === "dengar" && (
            <>
              <h2 className="mt-2 font-bold">Dengar bunyinya, huruf mana yang kamu dengar?</h2>
              <button
                type="button"
                aria-label="Putar lagi bunyi hurufnya"
                onClick={() =>
                  playJapanese(kana.k, { onPlaying: () => {}, onEnd: () => {}, onError: () => {} })
                }
                className="listen-btn mx-auto mt-4 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-b from-[#3549b8] to-[var(--accent)] text-white shadow-[0_6px_0_var(--accent-deep)] active:translate-y-1"
              >
                <Volume2 size={42} />
              </button>
            </>
          )}
          {question.kind === "contoh" && (
            <>
              <h2 className="mt-2 font-bold">Kata contoh tadi artinya apa?</h2>
              <p className="jp mt-2 text-5xl leading-snug font-semibold sm:text-6xl">{kana.ex[0]}</p>
            </>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2.5" role="group" aria-label="Pilihan jawaban">
            {question.options.map((option) => {
              const isCorrect = option === question.correct;
              const isPicked = option === picked;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => answerQuiz(option)}
                  aria-label={`Pilih jawaban ${option}`}
                  className={`quiz-option min-h-16 rounded-2xl border-2 px-3 py-3 font-extrabold active:scale-[0.98] ${
                    question.kind === "dengar" ? "jp text-4xl" : "text-lg"
                  } ${
                    picked === null
                      ? "border-[var(--border)] bg-[var(--surface)] shadow-[0_4px_0_var(--border)]"
                      : isCorrect
                        ? "border-[var(--matcha)] bg-[var(--matcha-soft)] text-[var(--matcha-deep)]"
                        : isPicked
                          ? "session-shake border-[var(--shu)] bg-[var(--shu-soft)] text-[var(--shu)]"
                          : "border-[var(--border)] bg-[var(--surface)] opacity-50"
                  }`}
                >
                  {option}
                  {picked !== null && isCorrect && (
                    <Check size={18} className="ml-1.5 inline align-[-3px]" aria-hidden />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {picked !== null && (
          <section
            aria-label={picked === question.correct ? "Jawaban benar" : "Jawaban belum benar"}
            role="status"
            className={`mt-4 rounded-3xl border-2 p-4 ${
              picked === question.correct
                ? "border-[var(--matcha)] bg-[var(--matcha-soft)]"
                : "border-[var(--shu)] bg-[var(--shu-soft)]"
            }`}
          >
            <div className="flex items-start gap-3">
              <Mascot mood={picked === question.correct ? "happy" : "sad"} size={56} />
              <div className="min-w-0 flex-1">
                <p className="text-lg font-extrabold">
                  {picked === question.correct
                    ? "Benar!"
                    : `Belum tepat — jawabannya “${question.correct}”`}
                </p>
                <p className="jp mt-0.5 text-sm font-semibold">
                  {kana.k} dibaca “{kana.r}” · {kana.ex[0]}{" "}
                  <span className="font-normal opacity-80">
                    ({kana.ex[1]}) · {kana.ex[2]}
                  </span>
                </p>
                {mnemonic && <p className="mt-1 text-sm opacity-90">{mnemonic.text}</p>}
              </div>
              <SpeakButton text={kana.k} label={`Dengarkan bunyi huruf ${kana.k}`} />
            </div>
            <button
              type="button"
              onClick={nextQuestion}
              className={`btn mt-3 min-h-12 w-full px-5 py-3 ${
                picked === question.correct ? "btn-matcha" : "btn-shu"
              }`}
            >
              {qIndex + 1 >= quiz.length ? "Lihat hasil" : "Lanjut"}
            </button>
          </section>
        )}
        <div className="pb-4" />
        </>
      )}

      {step === 4 && (
        <section aria-label={`Hasil latihan huruf ${kana.k}`} className="card session-pop mt-3 mb-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <Mascot mood={score === 3 ? "happy" : "think"} size={64} />
            <div>
              <h2 className="text-xl font-extrabold">
                {score === 3 && writeResult?.passed
                  ? "Mantap, huruf ini tuntas!"
                  : score === 3
                    ? "Kuisnya tuntas!"
                    : "Latihan selesai"}
              </h2>
              <p className="text-sm text-[var(--dim)]">
                <span className="jp font-bold text-[var(--text)]">{kana.k}</span> dibaca “{kana.r}” —{" "}
                {kana.ex[0]} ({kana.ex[2]})
              </p>
            </div>
          </div>

          <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="font-semibold">Menulis</dt>
              <dd className="font-bold">
                {writeResult ? `${writeResult.score}% · lulus` : "belum"}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="font-semibold">Kuis singkat</dt>
              <dd className="font-bold">{score}/{quiz.length} benar</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="font-semibold">Tingkat hafal</dt>
              <dd className="font-bold">
                {score === 3 ? "Sudah hafal" : score === 2 ? "Netral" : "Sulit dihafal"}
              </dd>
            </div>
          </dl>

          <p className="mt-2 text-sm text-[var(--dim)]">
            {score === 3
              ? "Huruf ini ditandai sudah hafal dan akan di-review lagi beberapa hari lagi."
              : "Huruf ini akan muncul lebih sering di flashcard dan sesi review sampai nempel."}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={restart} className="btn btn-soft min-h-12 px-5 py-3">
              <RotateCcw size={17} /> Ulangi huruf ini
            </button>
            <button type="button" onClick={onExit} className="btn btn-primary min-h-12 px-5 py-3">
              <Check size={17} /> Selesai, kembali ke Belajar
            </button>
          </div>
        </section>
      )}

      {confirmExit && (
        <ConfirmExitDialog
          title="Keluar dari latihan huruf?"
          message="Latihan huruf ini belum selesai. Progres yang sudah tersimpan tetap aman, tapi alurnya perlu diulang dari awal kalau kamu masuk lagi."
          onCancel={() => setConfirmExit(false)}
          onConfirm={onExit}
        />
      )}
    </main>
  );
}

/* ---------------- Flashcard ----------------
   Pilihan dek (hiragana/katakana, dasar atau dakuon & yōon) dibuat
   di awal sebelum sesi dimulai, supaya tampilan kartunya bersih.
   Di bawah kartu ada daftar huruf dek itu beserta status hafalnya.
   Penilaiannya tiga pilihan: Sulit dihafal / Netral / Sudah hafal.
   ("Netral" disimpan sebagai status lama "sedikit" agar progres
   yang sudah ada tidak hilang.) */

type CardLevel = "sulit" | "sedikit" | "hafal";

const LEVEL_META: {
  id: CardLevel;
  label: string;
  hint: string;
  requeueAfter: number | null;
  className: string;
  style?: React.CSSProperties;
}[] = [
  { id: "sulit", label: "Sulit dihafal", hint: "sering muncul lagi", requeueAfter: 4, className: "btn btn-shu" },
  {
    id: "sedikit", label: "Netral", hint: "jarang muncul lagi", requeueAfter: 12,
    className: "btn text-white",
    style: { background: "linear-gradient(180deg,#e3a93c,#d98a1f)", boxShadow: "0 4px 0 #9a5f10" },
  },
  { id: "hafal", label: "Sudah hafal", hint: "tidak diulang sesi ini", requeueAfter: null, className: "btn btn-matcha" },
];

function levelLabel(status: ProgressStatus | undefined): string | null {
  if (status === "sulit" || status === "belum") return "Sulit dihafal";
  if (status === "sedikit") return "Netral";
  if (status === "hafal") return "Sudah hafal";
  return null;
}

/** Warna sel daftar huruf di bawah kartu menurut status hafalnya.
    Bacaannya sengaja tidak ditampilkan supaya jawaban kartu yang
    sedang dibuka tidak bocor dari daftar. */
function cardStatusMeta(status: ProgressStatus | undefined): {
  label: string;
  cell: string;
  dot: string;
} {
  if (status === "hafal") {
    return { label: "Sudah hafal", cell: "border-[var(--matcha)] bg-[var(--matcha-soft)]", dot: "var(--matcha)" };
  }
  if (status === "sedikit") {
    return { label: "Netral", cell: "border-[var(--gold)] bg-[var(--gold-soft)]", dot: "var(--gold)" };
  }
  if (status === "sulit" || status === "belum") {
    return { label: "Sulit dihafal", cell: "border-[var(--shu)] bg-[var(--shu-soft)]", dot: "var(--shu)" };
  }
  return { label: "Belum dinilai", cell: "border-[var(--border)] bg-[var(--surface)]", dot: "var(--border)" };
}

/** Urutan awal sesi: yang sulit duluan, yang sudah hafal paling belakang. */
function weightedOrder(cards: Kana[], deckId: string, progress: Progress): Kana[] {
  const priority = (k: Kana): number => {
    const s = progress.map.get(`card:${deckId}:${k.k}`);
    if (s === "sulit" || s === "belum") return 0;
    if (s === undefined) return 1;
    if (s === "sedikit") return 2;
    return 3;
  };
  return [0, 1, 2, 3].flatMap((p) => shuffle(cards.filter((k) => priority(k) === p)));
}

function Flashcard({
  progress, srs, onActiveChange,
}: {
  progress: Progress;
  srs: Srs;
  /** Memberi tahu App bahwa sesi flashcard sedang berjalan, supaya
      pindah menu bawah ditahan pop-up konfirmasi keluar. */
  onActiveChange: (active: boolean) => void;
}) {
  const [script, setScript] = useState<Script>("hiragana");
  const [group, setGroup] = useState<"dasar" | "lanjutan">("dasar");
  // Sesi baru dimulai setelah dek dipilih di layar awal.
  const [started, setStarted] = useState(false);
  const deckId = script === "hiragana"
    ? group === "dasar" ? "hira" : "hira2"
    : group === "dasar" ? "kata" : "kata2";
  const cards = useMemo(
    () => (group === "dasar" ? BASIC[script] : [...DAKUON[script], ...YOON[script]]),
    [script, group],
  );

  const [order, setOrder] = useState<Kana[]>(() => weightedOrder(cards, deckId, progress));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  // Isi sisi belakang (bacaan + contoh) baru dipasang setelah kartu
  // dibalik, supaya jawabannya tidak bocor sebelum dibalik.
  const [showBack, setShowBack] = useState(false);
  // Kartu yang isinya ditampilkan di sisi belakang, dibekukan saat kartu
  // dibalik. Begitu dinilai/diganti, kartu di antrean langsung berganti
  // sementara animasi flip-back masih berjalan; tanpa bekukan ini sisi
  // belakang yang masih terlihat sesaat sudah berisi jawaban kartu
  // berikutnya. Sisi belakang baru berganti saat kartu berikutnya
  // benar-benar dibalik pengguna.
  const [backCard, setBackCard] = useState<Kana | null>(null);
  useEffect(() => {
    if (flipped) {
      setShowBack(true);
      return;
    }
    const t = window.setTimeout(() => setShowBack(false), 480);
    return () => window.clearTimeout(t);
  }, [flipped]);
  const [session, setSession] = useState<Record<CardLevel, number>>({ sulit: 0, sedikit: 0, hafal: 0 });
  // Daftar huruf di bawah kartu disembunyikan dulu supaya tampilan
  // flashcard bersih; baru muncul saat pengguna membukanya.
  const [listOpen, setListOpen] = useState(false);
  const appearancesRef = useRef<Map<string, number>>(new Map());

  const restart = (nextCards: Kana[]) => {
    appearancesRef.current = new Map();
    setOrder(weightedOrder(nextCards, deckId, progress));
    setPos(0);
    setFlipped(false);
    setSession({ sulit: 0, sedikit: 0, hafal: 0 });
  };

  const startSession = () => {
    restart(cards);
    setListOpen(false);
    setStarted(true);
    window.scrollTo({ top: 0 });
  };

  const card = order[pos];
  const done = pos >= order.length;
  // Tombol kembali (ganti dek) tidak langsung keluar selama sesi berjalan.
  const [confirmExit, setConfirmExit] = useState(false);
  useEffect(() => {
    onActiveChange(started && !done);
  }, [started, done, onActiveChange]);
  useEffect(() => () => onActiveChange(false), [onActiveChange]);
  const levelOf = (k: Kana) => progress.map.get(`card:${deckId}:${k.k}`);
  const hafalCount = cards.filter((k) => levelOf(k) === "hafal").length;
  const mnemonic = card ? mnemonicFor(card.k) : null;
  const backMnemonic = backCard ? mnemonicFor(backCard.k) : null;

  const toggleFlip = () => {
    if (!card) return;
    // Membalik ke sisi belakang: bekukan kartu ini sebagai isi belakangnya.
    if (!flipped) setBackCard(card);
    setFlipped((f) => !f);
  };

  const answer = (level: CardLevel) => {
    if (!card) return;
    progress.set(`card:${deckId}:${card.k}`, "card", level);
    const grade = level === "sulit" ? "hard" : level === "sedikit" ? "good" : "easy";
    srs.record(applyGrade(srs.byKey.get(kanaKey(card)), card, grade), level !== "sulit");
    setSession((s) => ({ ...s, [level]: s[level] + 1 }));
    const seen = (appearancesRef.current.get(card.k) ?? 0) + 1;
    appearancesRef.current.set(card.k, seen);
    const meta = LEVEL_META.find((m) => m.id === level);
    if (meta && meta.requeueAfter !== null && seen < 3) {
      const insertAt = Math.min(order.length, pos + 1 + meta.requeueAfter);
      const next = [...order];
      next.splice(insertAt, 0, card);
      setOrder(next);
    }
    setFlipped(false);
    setPos((p) => p + 1);
  };

  const belumLancar = cards.filter((k) => levelOf(k) !== "hafal");

  // Ketuk huruf di daftar bawah kartu: huruf itu dibawa ke posisi
  // kartu saat ini, kartu lain tetap antre setelahnya.
  const jumpTo = (target: Kana) => {
    if (!done && card?.k === target.k) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const next = [...order];
    const idx = next.findIndex((k, i) => i >= pos && k.k === target.k);
    if (idx >= 0) next.splice(idx, 1);
    next.splice(pos, 0, target);
    setOrder(next);
    setFlipped(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const statusCounts = { hafal: 0, sedikit: 0, sulit: 0, belum: 0 };
  for (const k of cards) {
    const s = levelOf(k);
    if (s === "hafal") statusCounts.hafal += 1;
    else if (s === "sedikit") statusCounts.sedikit += 1;
    else if (s === "sulit" || s === "belum") statusCounts.sulit += 1;
    else statusCounts.belum += 1;
  }
  const legend = [
    { label: "Sudah hafal", count: statusCounts.hafal, dot: "var(--matcha)" },
    { label: "Netral", count: statusCounts.sedikit, dot: "var(--gold)" },
    { label: "Sulit dihafal", count: statusCounts.sulit, dot: "var(--shu)" },
    { label: "Belum dinilai", count: statusCounts.belum, dot: "color-mix(in srgb, var(--dim) 45%, transparent)" },
  ];
  const listGroups: { label: string | null; items: Kana[]; cols: 3 | 5 }[] =
    group === "dasar"
      ? [{ label: null, items: cards, cols: 5 }]
      : [
          { label: "Dakuon", items: DAKUON[script], cols: 5 },
          { label: "Yōon", items: YOON[script], cols: 3 },
        ];

  const hafalIn = (s: Script, g: "dasar" | "lanjutan") =>
    (g === "dasar" ? BASIC[s] : [...DAKUON[s], ...YOON[s]]).filter(
      (k) => progress.map.get(`card:${deckIdFor(k)}:${k.k}`) === "hafal",
    ).length;
  const scriptOptions: { id: Script; label: string; jp: string; sample: string }[] = [
    { id: "hiragana", label: "Hiragana", jp: "ひらがな", sample: "あいうえお" },
    { id: "katakana", label: "Katakana", jp: "カタカナ", sample: "アイウエオ" },
  ];

  // Layar awal: pilih hiragana/katakana dan kelompoknya dulu,
  // baru sesi flashcard dimulai.
  if (!started) {
    return (
      <div className="pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-extrabold sm:text-2xl">Flashcard</h1>
          <AudioSpeedToggle />
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Pilih dulu huruf yang mau dilatih, lalu mulai.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3" role="group" aria-label="Pilih hiragana atau katakana">
          {scriptOptions.map((o) => {
            const selected = script === o.id;
            const total = BASIC[o.id].length + DAKUON[o.id].length + YOON[o.id].length;
            const hafal = hafalIn(o.id, "dasar") + hafalIn(o.id, "lanjutan");
            return (
              <button
                key={o.id}
                type="button"
                aria-pressed={selected}
                aria-label={`Pilih ${o.label}`}
                onClick={() => setScript(o.id)}
                className={`hover-card relative rounded-[24px] border-2 p-4 text-left sm:p-5 ${
                  selected
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {selected && (
                  <span aria-hidden className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
                <span className="jp block text-2xl font-semibold tracking-wide">{o.sample}</span>
                <span className="mt-3 block text-lg leading-tight font-extrabold">{o.label}</span>
                <span className="jp block text-sm text-[var(--dim)]">{o.jp}</span>
                <span className="mt-2 block text-xs font-semibold text-[var(--dim)]">
                  {hafal}/{total} sudah hafal
                </span>
              </button>
            );
          })}
        </div>

        <div className="seg-track mt-3" role="tablist" aria-label="Pilih kelompok huruf flashcard">
          <button type="button" role="tab" aria-selected={group === "dasar"} className="seg-btn" onClick={() => setGroup("dasar")}>
            Dasar ({BASIC[script].length})
          </button>
          <button type="button" role="tab" aria-selected={group === "lanjutan"} className="seg-btn" onClick={() => setGroup("lanjutan")}>
            Dakuon &amp; yōon ({DAKUON[script].length + YOON[script].length})
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 text-sm">
          <p className="text-[var(--dim)]">
            Dek ini: <strong className="text-[var(--text)]">{hafalCount}/{cards.length}</strong> sudah hafal
          </p>
          <p className="shrink-0 text-[var(--dim)]">{cards.length} kartu</p>
        </div>
        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--surface2)]">
          <div
            className="h-full rounded-full bg-[var(--matcha)] transition-all"
            style={{ width: `${cards.length ? (hafalCount / cards.length) * 100 : 0}%` }}
          />
        </div>

        <button type="button" onClick={startSession} className="btn btn-primary mt-5 w-full px-5 py-4 text-base">
          <Play size={18} /> Mulai flashcard
        </button>
        <p className="mt-3 text-center text-sm text-[var(--dim)]">
          Ingat bacaannya, ketuk kartu untuk membalik, lalu nilai hafalmu.
        </p>
      </div>
    );
  }

  return (
    <div className="pt-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Ganti dek flashcard"
          onClick={() => (done ? setStarted(false) : setConfirmExit(true))}
          className="icon-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base leading-tight font-extrabold sm:text-lg">
            {script === "hiragana" ? "Hiragana" : "Katakana"}
          </h1>
          <p className="truncate text-xs text-[var(--dim)]">
            {group === "dasar" ? "Huruf dasar" : "Dakuon & yōon"}
          </p>
        </div>
        <AudioSpeedToggle />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 text-sm">
        <p className="min-w-0 flex-1 text-[var(--dim)]">
          {done ? "Sesi selesai" : <>Kartu <strong className="text-[var(--text)]">{pos + 1}/{order.length}</strong></>}
        </p>
        <button
          type="button"
          onClick={() => restart(cards)}
          className="hover-link inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 font-semibold whitespace-nowrap text-[var(--accent)]"
        >
          <Shuffle size={15} /> Acak &amp; mulai lagi
        </button>
      </div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--surface2)]">
        <div
          className="h-full rounded-full bg-[var(--matcha)] transition-all"
          style={{ width: `${cards.length ? (hafalCount / cards.length) * 100 : 0}%` }}
        />
      </div>

      {done || !card ? (
        <section aria-label="Sesi flashcard selesai" className="card mt-5 p-6 text-center">
          <p className="jp text-4xl">おつかれさま！</p>
          <h2 className="mt-2 text-xl font-bold">Sesi selesai</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {session.hafal} sudah hafal · {session.sedikit} netral · {session.sulit} sulit dihafal
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => restart(cards)} className="btn btn-primary px-5 py-3">
              <RotateCcw size={16} /> Ulangi dek ini
            </button>
            {belumLancar.length > 0 && (
              <button type="button" onClick={() => restart(belumLancar)} className="btn btn-shu px-5 py-3">
                Latih yang belum hafal ({belumLancar.length})
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          <div className="flip-wrap mt-4">
            <button
              type="button"
              aria-label={flipped ? `Kartu ${card.k}, dibaca ${card.r}. Ketuk untuk membalik.` : `Kartu huruf ${card.k}. Ketuk untuk melihat bacaannya.`}
              onClick={toggleFlip}
              className="flip-button block w-full text-left"
            >
              <div className={`flip-inner h-[280px] sm:h-80 ${flipped ? "flipped" : ""}`}>
                <div className="flip-face flex flex-col items-center justify-center overflow-hidden rounded-[28px] border-2 border-[var(--grid)] bg-[var(--surface)] p-5 text-center shadow-[0_16px_30px_-14px_var(--shadow)] sm:p-6">
                  {mnemonic && <MnemonicBackdrop mnemonic={mnemonic} />}
                  <span aria-hidden className="genkou pointer-events-none absolute inset-0 opacity-50" />
                  {levelLabel(levelOf(card)) && (
                    <span className="absolute top-3 left-3 z-10 rounded-full border border-[var(--border)] bg-white/85 px-2.5 py-1 text-[11px] font-bold text-[#5a6280]">
                      {levelLabel(levelOf(card))}
                    </span>
                  )}
                  <span
                    className={`jp relative font-medium ${card.k.length <= 1 ? "text-[92px] leading-none sm:text-[108px]" : "text-7xl leading-none sm:text-8xl"}`}
                    style={mnemonic ? { color: "#171b2e", textShadow: "0 2px 0 rgba(255,255,255,0.85), 0 10px 24px rgba(23,27,46,0.14)" } : undefined}
                  >
                    {card.k}
                  </span>
                  {mnemonic && (
                    <span className="relative mt-3 flex w-full justify-center">
                      <MnemonicCaption mnemonic={mnemonic} hideReading />
                    </span>
                  )}
                  <span
                    className="relative mt-3 text-sm font-semibold"
                    style={{ color: mnemonic ? "#5a6280" : "var(--dim)" }}
                  >
                    ketuk untuk membalik
                  </span>
                </div>
                <div
                  aria-hidden={!flipped}
                  className="flip-face flip-back flex flex-col items-center justify-center overflow-hidden rounded-[28px] bg-gradient-to-br from-[#3549b8] to-[var(--accent-deep)] p-5 text-center text-white shadow-[0_16px_30px_-14px_var(--shadow)] sm:p-6"
                >
                  {showBack && backCard && (
                    <>
                      {backMnemonic && <MnemonicBackdrop mnemonic={backMnemonic} dark />}
                      <span className="jp relative text-5xl font-semibold">{backCard.k}</span>
                      <span className="relative mt-2 text-2xl font-bold">{backCard.r}</span>
                      <span className="relative mt-1 text-base opacity-90">
                        contoh: <span className="jp">{backCard.ex[0]}</span> ({backCard.ex[1]}) — {backCard.ex[2]}
                      </span>
                      {backMnemonic && (
                        <span className="relative mt-3 flex w-full justify-center">
                          <MnemonicCaption mnemonic={backMnemonic} dark />
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            </button>
          </div>

          {flipped ? (
            <>
              <div className="mt-3 flex items-center justify-center gap-2">
                <SpeakButton text={card.k} label={`Dengarkan bunyi huruf ${card.k}`} />
                <span className="text-sm text-[var(--dim)]">dengarkan bunyi hurufnya</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Nilai tingkat hafal kartu ini">
                {LEVEL_META.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => answer(m.id)}
                    aria-label={`${m.label} — ${m.hint}`}
                    className={`${m.className} min-h-14 flex-col px-1.5 py-2.5 sm:px-2`}
                    style={m.style}
                  >
                    <span className="text-sm leading-tight font-extrabold sm:text-[15px]">{m.label}</span>
                    <span className="text-[11px] leading-tight font-semibold opacity-85">{m.hint}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 text-center text-sm text-[var(--dim)]">
              Balik kartu dulu, baru nilai hafalmu.
            </p>
          )}
        </>
      )}

      <section aria-label="Daftar huruf flashcard" className="mt-8">
        <button
          type="button"
          aria-expanded={listOpen}
          aria-controls="daftar-huruf-flashcard"
          aria-label={listOpen ? "Sembunyikan daftar huruf" : "Buka daftar huruf"}
          onClick={() => setListOpen((open) => !open)}
          className="hover-card flex w-full items-center justify-between gap-3 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-left shadow-[0_6px_18px_-8px_var(--shadow)]"
        >
          <span className="min-w-0">
            <span className="block text-base font-extrabold">Daftar huruf</span>
            <span className="mt-0.5 block text-xs text-[var(--dim)]">
              {listOpen
                ? "Ketuk huruf untuk membuka kartunya."
                : "Ketuk untuk melihat huruf & status hafalmu."}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-2.5">
            <span className="text-sm whitespace-nowrap text-[var(--dim)]">
              <strong className="text-[var(--text)]">{hafalCount}/{cards.length}</strong> hafal
            </span>
            <span
              aria-hidden
              className={`flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] transition-transform duration-200 motion-reduce:transition-none ${listOpen ? "rotate-180" : ""}`}
            >
              <ChevronDown size={18} strokeWidth={2.5} />
            </span>
          </span>
        </button>

        {listOpen && (
          <div id="daftar-huruf-flashcard">
        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 text-xs font-semibold text-[var(--dim)]">
          {legend.map((l) => (
            <span key={l.label} className="inline-flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: l.dot }} />
              {l.label} ({l.count})
            </span>
          ))}
        </div>

        {listGroups.map((g) => (
          <div key={g.label ?? "dasar"}>
            {g.label && <h3 className="mt-4 text-sm font-bold">{g.label}</h3>}
            <div className={`mx-auto mt-2 grid max-w-xl gap-2 ${g.cols === 5 ? "grid-cols-5" : "grid-cols-3"}`}>
              {g.items.map((k) => {
                const status = levelOf(k);
                const meta = cardStatusMeta(status);
                const isCurrent = !done && card?.k === k.k;
                return (
                  <button
                    key={k.k}
                    type="button"
                    onClick={() => jumpTo(k)}
                    aria-label={`Huruf ${k.k}, ${meta.label.toLowerCase()}${isCurrent ? ", kartu saat ini" : ""}. Ketuk untuk membuka kartu ini.`}
                    aria-current={isCurrent ? "true" : undefined}
                    className={`hover-card relative flex h-14 items-center justify-center rounded-2xl border-2 sm:h-16 ${meta.cell} ${isCurrent ? "letter-current" : ""}`}
                  >
                    <span className={`jp font-semibold ${k.k.length <= 1 ? "text-2xl" : "text-xl"}`}>{k.k}</span>
                    {status === "hafal" ? (
                      <span aria-hidden className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--matcha)] text-white">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    ) : status !== undefined ? (
                      <span aria-hidden className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full" style={{ background: meta.dot }} />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
          </div>
        )}
      </section>

      {confirmExit && (
        <ConfirmExitDialog
          title="Keluar dari flashcard?"
          message="Sesi flashcard ini belum selesai. Nilai kartu yang sudah kamu berikan tetap tersimpan."
          onCancel={() => setConfirmExit(false)}
          onConfirm={() => {
            setConfirmExit(false);
            setStarted(false);
          }}
        />
      )}
    </div>
  );
}

/* ---------------- Modul ---------------- */

function VocabRow({ item, showRomaji }: { item: Vocab; showRomaji: boolean }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <span className="jp font-semibold">{item.jp}</span>
        {showRomaji && <span className="text-sm text-[var(--dim)]"> {item.romaji}</span>}
        <span className="block text-sm text-[var(--dim)]">{item.arti}</span>
      </div>
      <SpeakButton small text={item.jp} label={`Dengarkan ${item.jp}`} />
    </li>
  );
}

function Modul({
  progress, bab, setBab, settings,
}: {
  progress: Progress;
  bab: number | null;
  setBab: (n: number | null) => void;
  settings: Settings;
}) {
  const [query, setQuery] = useState("");
  const selected = bab !== null ? BABS.find((b) => b.bab === bab) : undefined;
  const babDone = BABS.filter((b) => progress.map.get(`bab:${b.bab}`) === "selesai").length;
  const nextBab = BABS.find((b) => progress.map.get(`bab:${b.bab}`) !== "selesai");

  const q = query.trim().toLowerCase();
  const results = q
    ? [
        ...BABS.flatMap((b) =>
          b.vocab
            .filter((i) => i.jp.includes(q) || i.romaji.toLowerCase().includes(q) || i.arti.toLowerCase().includes(q))
            .map((i) => ({ ...i, sumber: `Bab ${b.bab}` })),
        ),
        ...KOTOBA.flatMap((g) =>
          g.items
            .filter((i) => i.jp.includes(q) || i.romaji.toLowerCase().includes(q) || i.arti.toLowerCase().includes(q))
            .map((i) => ({ ...i, sumber: g.judul })),
        ),
      ].slice(0, 40)
    : null;

  if (selected) {
    return <BabDetail bab={selected} progress={progress} settings={settings} onBack={() => setBab(null)} />;
  }

  return (
    <div className="pt-4">
      <h1 className="text-xl font-extrabold sm:text-2xl">Modul</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Bab 1–25 dari modulmu · {babDone}/25 bab selesai. Kerjakan berurutan, jangan lompat bab.
      </p>

      <label className="searchbar mt-4">
        <Search size={17} className="shrink-0 text-[var(--dim)]" />
        <input
          aria-label="Cari kosakata di seluruh modul"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kosakata… mis. sensei, guru, ホテル"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-base outline-none"
        />
      </label>

      {results ? (
        <section aria-label="Hasil pencarian kosakata" className="card mt-4 p-4 sm:p-5">
          <h2 className="font-bold">{results.length} hasil untuk “{query}”</h2>
          {results.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--dim)]">Tidak ditemukan. Coba kata lain, romaji, atau huruf Jepangnya.</p>
          ) : (
            <ul className="mt-1 divide-y divide-[var(--border)]">
              {results.map((r, i) => (
                <li key={i} className="flex items-center gap-3 py-2">
                  <div className="min-w-0 flex-1">
                    <span className="jp font-semibold">{r.jp}</span>{" "}
                    <span className="text-sm text-[var(--dim)]">{r.romaji}</span>
                    <span className="block text-sm text-[var(--dim)]">{r.arti} · {r.sumber}</span>
                  </div>
                  <SpeakButton small text={r.jp} label={`Dengarkan ${r.jp}`} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <>
          {nextBab && (
            <button
              type="button"
              onClick={() => setBab(nextBab.bab)}
              className="btn btn-primary mt-4 min-h-12 w-full px-5 py-3"
            >
              Lanjut Bab {nextBab.bab} · {nextBab.title} <ChevronRight size={18} />
            </button>
          )}

          <section aria-label="Daftar bab" className="card mt-4 flex flex-col gap-0.5 p-2 sm:p-2.5">
            {BABS.map((b) => {
              const done = progress.map.get(`bab:${b.bab}`) === "selesai";
              return (
                <button
                  key={b.bab}
                  type="button"
                  onClick={() => setBab(b.bab)}
                  aria-label={`Buka Bab ${b.bab}, ${b.title}${done ? ", sudah selesai" : ""}`}
                  className="hover-row flex w-full items-center gap-3 px-3 py-2.5 text-left"
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-extrabold ${
                    done
                      ? "bg-gradient-to-b from-[#3aa56a] to-[var(--matcha)] text-white"
                      : "bg-[var(--accent-soft)] text-[var(--accent)]"
                  }`}>
                    {done ? <Check size={18} /> : b.bab}
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block text-[15px]">Bab {b.bab} · {b.title}</strong>
                    <span className="block truncate text-sm text-[var(--dim)]">{b.subtitle}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" />
                </button>
              );
            })}
          </section>

          <details className="card mt-4 p-4 sm:p-5">
            <summary className="cursor-pointer font-bold">Kotoba dasar</summary>
            <p className="mt-1 text-sm text-[var(--dim)]">Kata dan ungkapan sehari-hari. Hafalkan sebelum masuk Bab 1.</p>
            <div className="mt-2 divide-y divide-[var(--border)]">
              {KOTOBA.map((g) => (
                <details key={g.judul}>
                  <summary className="flex cursor-pointer items-center justify-between py-3 font-semibold">
                    {g.judul}
                    <span className="text-sm font-normal text-[var(--dim)]">{g.items.length} kata</span>
                  </summary>
                  <div className="pb-3">
                    {g.catatan && <p className="mb-1 text-sm text-[var(--shu)]">{g.catatan}</p>}
                    <ul className="divide-y divide-[var(--border)]">
                      {g.items.map((item, i) => (
                        <VocabRow key={i} item={item} showRomaji={settings.showRomaji} />
                      ))}
                    </ul>
                  </div>
                </details>
              ))}
            </div>
          </details>

          <details className="card mt-3 p-4 sm:p-5">
            <summary className="cursor-pointer font-bold">Lampiran · Bentuk kata kerja</summary>
            <p className="mt-1 text-sm text-[var(--dim)]">Semua bentuk yang dipelajari di Bab 14–19. Hafalkan polanya, bukan setiap katanya.</p>
            <ul className="mt-3 space-y-3">
              {VERB_FORMS.map((f) => (
                <li key={f.masu} className="rounded-2xl bg-[var(--surface2)] p-3">
                  <p className="flex items-baseline gap-2">
                    <span className="jp text-lg font-bold">{f.masu}</span>
                    <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">Grup {f.grup}</span>
                    <span className="text-sm text-[var(--dim)]">{f.arti}</span>
                  </p>
                  <p className="jp mt-1 text-sm">
                    て: {f.te} · ない: {f.nai} · kamus: {f.kamus} · た: {f.ta}
                  </p>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </div>
  );
}

function BabDetail({
  bab, progress, settings, onBack,
}: {
  bab: Bab;
  progress: Progress;
  settings: Settings;
  onBack: () => void;
}) {
  const [showRomaji, setShowRomaji] = useState(settings.showRomaji);
  const [openAnswers, setOpenAnswers] = useState<Set<number>>(new Set());
  const done = progress.map.get(`bab:${bab.bab}`) === "selesai";

  return (
    <div className="pt-4">
      <button type="button" onClick={onBack} className="btn btn-soft px-3 py-2 text-sm text-[var(--accent)]">
        <ChevronLeft size={16} /> Semua bab
      </button>
      <h1 className="mt-3 text-2xl font-extrabold">Bab {bab.bab} · {bab.title}</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">{bab.subtitle}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => progress.set(`bab:${bab.bab}`, "bab", done ? null : "selesai")}
          className={`btn px-4 py-2.5 text-sm ${done ? "btn-matcha" : "btn-soft"}`}
        >
          <Check size={16} /> {done ? "Bab selesai" : "Tandai bab selesai"}
        </button>
        <button
          type="button"
          aria-pressed={showRomaji}
          onClick={() => setShowRomaji((s) => !s)}
          className="btn btn-soft px-4 py-2.5 text-sm"
        >
          {showRomaji ? "Sembunyikan romaji" : "Tampilkan romaji"}
        </button>
      </div>

      <section aria-label={`Kosakata Bab ${bab.bab}`} className="card mt-4 p-4 sm:p-5">
        <h2 className="font-bold">Kosakata ({bab.vocab.length})</h2>
        <ul className="mt-1 grid gap-x-6 sm:grid-cols-2">
          {bab.vocab.map((item, i) => (
            <VocabRow key={i} item={item} showRomaji={showRomaji} />
          ))}
        </ul>
      </section>

      <section aria-label={`Pola kalimat Bab ${bab.bab}`} className="card mt-4 p-4 sm:p-5">
        <h2 className="font-bold">Pola kalimat</h2>
        <div className="mt-2 divide-y divide-[var(--border)]">
          {bab.pola.map((p, i) => (
            <article key={i} className="py-3 first:pt-1 last:pb-0">
              <h3 className="jp text-lg font-bold text-[var(--accent)]">
                {i + 1}. {p.pattern}
              </h3>
              {p.note && <p className="mt-1 text-sm">{p.note}</p>}
              {p.examples.length > 0 && (
                <ul className="mt-2.5 space-y-2">
                  {p.examples.map((e, j) => (
                    <li key={j} className="flex items-start gap-2 rounded-2xl bg-[var(--accent-soft)] p-3">
                      <div className="min-w-0 flex-1">
                        <p className="jp font-semibold">{e.jp}</p>
                        {showRomaji && <p className="text-sm text-[var(--dim)]">{e.romaji}</p>}
                        <p className="text-sm">{e.arti}</p>
                      </div>
                      <SpeakButton small text={e.jp} label={`Dengarkan contoh ${e.jp}`} />
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>

      {bab.percakapan.length > 0 && (
        <section aria-label={`Percakapan Bab ${bab.bab}`} className="card mt-4 p-4 sm:p-5">
          <h2 className="font-bold">Percakapan</h2>
          <div className="mt-3 space-y-3">
            {bab.percakapan.map((c, i) => (
              <div key={i} className={`flex ${c.speaker === "B" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[88%] rounded-3xl p-3.5 ${c.speaker === "B" ? "bg-gradient-to-br from-[#3549b8] to-[var(--accent)] text-white" : "bg-[var(--surface2)]"}`}>
                  <p className="text-xs font-bold opacity-70">{c.speaker}</p>
                  <p className="jp font-semibold">{c.jp}</p>
                  {showRomaji && <p className="text-sm opacity-80">{c.romaji}</p>}
                  <p className="text-sm">{c.arti}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {bab.latihan.length > 0 && (
        <section aria-label={`Latihan Bab ${bab.bab}`} className="card mt-4 p-4 sm:p-5">
          <h2 className="font-bold">Latihan</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">Kerjakan dulu, baru lihat kunci jawabannya.</p>
          <ol className="mt-3 space-y-3">
            {bab.latihan.map((soal, i) => {
              const open = openAnswers.has(i);
              return (
                <li key={i} className="rounded-2xl bg-[var(--surface2)] p-3.5">
                  <p className="text-sm">
                    <strong>{i + 1}.</strong> <span className="jp">{soal}</span>
                  </p>
                  {bab.jawaban[i] && (
                    <>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() =>
                          setOpenAnswers((prev) => {
                            const next = new Set(prev);
                            if (next.has(i)) next.delete(i);
                            else next.add(i);
                            return next;
                          })
                        }
                        className="btn btn-soft mt-2 px-3 py-1.5 text-sm text-[var(--accent)]"
                      >
                        {open ? "Sembunyikan jawaban" : "Lihat jawaban"}
                      </button>
                      {open && <p className="jp mt-2 text-sm font-semibold text-[var(--matcha)]">{bab.jawaban[i]}</p>}
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}

/* ---------------- Profil & pengaturan ---------------- */

function Profil({
  progress, srs, settings, onSettings,
}: {
  progress: Progress;
  srs: Srs;
  settings: Settings;
  onSettings: (s: Settings) => void;
}) {
  const stats = computeStats(progress);
  const streak = computeStreak(srs.log);
  const [nameDraft, setNameDraft] = useState(settings.name);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const initial = (settings.name.trim()[0] ?? "あ").toUpperCase();

  const saveName = () => {
    onSettings({ ...settings, name: nameDraft.trim() });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="pt-4">
      <h1 className="text-xl font-extrabold sm:text-2xl">Profil</h1>

      <section aria-label="Profil pengguna" className="card mt-4 flex items-center gap-4 p-4 sm:p-5">
        <span className="jp flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3549b8] to-[var(--accent-deep)] text-2xl font-extrabold text-white">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold">
            {settings.name || "Pelajar Bahasa Jepang"}
          </p>
          <p className="text-sm text-[var(--dim)]">
            Level {stats.level} · {stats.overallPct}% progres
            {streak > 0 && <> · {streak} hari beruntun</>}
          </p>
        </div>
      </section>

      <section aria-label="Statistik belajar" className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="card p-3.5 text-center sm:p-4">
          <p className="text-2xl font-extrabold">{stats.hiraLearned + stats.kataLearned}<span className="text-sm text-[var(--dim)]">/92</span></p>
          <p className="mt-0.5 text-xs font-semibold text-[var(--dim)]">Huruf dikuasai</p>
        </div>
        <div className="card p-3.5 text-center sm:p-4">
          <p className="text-2xl font-extrabold">{stats.babDone}<span className="text-sm text-[var(--dim)]">/25</span></p>
          <p className="mt-0.5 text-xs font-semibold text-[var(--dim)]">Bab selesai</p>
        </div>
        <div className="card p-3.5 text-center sm:p-4">
          <p className="text-2xl font-extrabold">{reviewsOn(srs.log, 0)}</p>
          <p className="mt-0.5 text-xs font-semibold text-[var(--dim)]">Review hari ini</p>
        </div>
      </section>

      <section aria-label="Pengaturan" className="card mt-4 p-4 sm:p-5">
        <h2 className="font-bold">Pengaturan</h2>

        <label className="mt-4 block text-sm font-semibold" htmlFor="profile-name">
          Nama panggilan
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="profile-name"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder="mis. Aldi"
            maxLength={30}
            className="min-w-0 flex-1 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-base outline-none focus:border-[var(--accent)]"
          />
          <button type="button" onClick={saveName} className="btn btn-primary shrink-0 px-5 py-2.5">
            {saved ? "Tersimpan" : "Simpan"}
          </button>
        </div>
        <p className="mt-1 text-xs text-[var(--dim)]">Tersimpan di perangkat ini, tanpa perlu login.</p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Mode tampilan</p>
            <p className="text-xs text-[var(--dim)]">Bawaannya terang, tidak mengikuti mode sistem.</p>
          </div>
          <div className="seg-track shrink-0" role="group" aria-label="Mode tampilan">
            <button
              type="button"
              aria-pressed={settings.theme === "terang"}
              className="seg-btn flex items-center justify-center gap-1.5 px-4"
              onClick={() => onSettings({ ...settings, theme: "terang" })}
            >
              <Sun size={15} aria-hidden /> Terang
            </button>
            <button
              type="button"
              aria-pressed={settings.theme === "gelap"}
              className="seg-btn flex items-center justify-center gap-1.5 px-4"
              onClick={() => onSettings({ ...settings, theme: "gelap" })}
            >
              <Moon size={15} aria-hidden /> Gelap
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Kecepatan audio</p>
            <p className="text-xs text-[var(--dim)]">Pelan untuk menyimak bunyi huruf.</p>
          </div>
          <AudioSpeedToggle />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Romaji di modul</p>
            <p className="text-xs text-[var(--dim)]">Tampilkan bacaan latin di kosakata &amp; pola kalimat.</p>
          </div>
          <div className="seg-track shrink-0" role="group" aria-label="Romaji di modul">
            <button
              type="button"
              aria-pressed={settings.showRomaji}
              className="seg-btn px-4"
              onClick={() => onSettings({ ...settings, showRomaji: true })}
            >
              Tampil
            </button>
            <button
              type="button"
              aria-pressed={!settings.showRomaji}
              className="seg-btn px-4"
              onClick={() => onSettings({ ...settings, showRomaji: false })}
            >
              Sembunyi
            </button>
          </div>
        </div>
      </section>

      <section aria-label="Reset progres" className="card mt-4 p-4 sm:p-5">
        <h2 className="font-bold">Reset progres</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Hapus semua tanda hafal, jadwal review, dan bab selesai. Materi tetap ada.
        </p>
        {confirmReset ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">Yakin hapus semua progres?</span>
            <button
              type="button"
              onClick={() => { progress.reset(); setConfirmReset(false); }}
              className="btn btn-shu px-4 py-2 text-sm"
            >
              Ya, hapus
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className="btn btn-soft px-4 py-2 text-sm">
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="btn btn-soft mt-3 px-4 py-2.5 text-sm text-[var(--shu)]"
          >
            Reset semua progres
          </button>
        )}
      </section>
    </div>
  );
}
