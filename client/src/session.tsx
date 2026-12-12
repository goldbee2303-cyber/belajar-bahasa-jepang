// Sesi belajar campuran ±3 menit: review SRS yang jatuh tempo + huruf baru,
// dengan jenis soal berganti-ganti (pilih bacaan, dengar bunyi, romaji →
// huruf, bedakan huruf mirip, baca kata, ingat sendiri). Tes per baris
// (scope terisi) memakai campuran yang sama — membaca, mendengar,
// mencocokkan suara dengan huruf, menulis di kanvas, gabungan sebaris —
// tetapi hanya menguji huruf baris itu (pengecohnya huruf sebaris atau
// baris sebelumnya yang sudah dibuka), tanpa soal arti kata dan tanpa
// huruf yang belum dipelajari. Baris kecil yang huruf boleh-pakainya
// belum cukup untuk empat pilihan (mis. baris N/WA/YA atau yōon pertama)
// soal pilihannya berupa gabungan huruf sebaris, termasuk soal dengar
// gabungan, supaya pilihannya tetap empat. Hasil tes baris ringkas: akurasi, combo
// terbaik, dan waktu pengerjaan. Jawaban salah muncul lagi di sesi yang
// sama dan dijadwalkan ulang 10 menit kemudian. Soal menulis dinilai
// otomatis setelah goresan terakhir: di bawah 80% wajib diulang di soal
// yang sama (tidak bisa lanjut), dan setiap 3 kali gagal satu langkah
// panduan berikutnya dimunculkan sebagai clue di kanvas.

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Clock, Flame, Sparkles, Trophy, Volume2, X } from "lucide-react";
import { kanaKey, type Kana } from "./data/kana";
import { mnemonicFor } from "./data/mnemonic";
import { MnemonicCaption } from "./mnemonic-art";
import { ConfirmExitDialog, SpeakButton, WriteCanvas, type WriteAttempt } from "./components";
import { playJapanese } from "./audio";
import type { Progress, Srs } from "./lib";
import {
  applyGrade, buildScopedSession, buildSession, choicesFor, dueLabel,
  sequenceGlyph, sequenceRomaji, summarizeSrs,
  type Grade, type SessionChoice, type SessionItem, type SrsCard,
} from "./srs";

/** Maskot mochi kecil yang bereaksi terhadap jawaban. */
export function Mascot({
  mood,
  size = 72,
}: {
  mood: "happy" | "sad" | "think" | "wow";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={
        mood === "happy" || mood === "wow"
          ? "Maskot mochi tersenyum"
          : mood === "sad"
            ? "Maskot mochi menyemangati"
            : "Maskot mochi berpikir"
      }
      className="mascot-bob shrink-0"
    >
      {/* daun kecil di kepala */}
      <path d="M50 14 C 44 4, 34 2, 28 6 C 34 13, 43 15, 50 14 Z" fill="#2f8f5b" />
      <path d="M50 14 C 54 5, 63 3, 69 7 C 64 14, 56 15, 50 14 Z" fill="#57c184" />
      {/* badan mochi */}
      <path
        d="M50 16 C 76 16, 90 36, 90 58 C 90 80, 74 90, 50 90 C 26 90, 10 80, 10 58 C 10 36, 24 16, 50 16 Z"
        fill="#fff7ec"
        stroke="#e8d5bd"
        strokeWidth="2.5"
      />
      {/* pipi */}
      <ellipse cx="27" cy="62" rx="7" ry="4.5" fill="#ffb59d" opacity="0.85" />
      <ellipse cx="73" cy="62" rx="7" ry="4.5" fill="#ffb59d" opacity="0.85" />
      {mood === "happy" || mood === "wow" ? (
        <>
          <path d="M30 50 Q 36 43, 42 50" fill="none" stroke="#171b2e" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M58 50 Q 64 43, 70 50" fill="none" stroke="#171b2e" strokeWidth="3.4" strokeLinecap="round" />
          {mood === "wow" ? (
            <ellipse cx="50" cy="64" rx="6" ry="7.5" fill="#171b2e" />
          ) : (
            <path d="M41 61 Q 50 70, 59 61" fill="none" stroke="#171b2e" strokeWidth="3.4" strokeLinecap="round" />
          )}
        </>
      ) : mood === "sad" ? (
        <>
          <circle cx="36" cy="50" r="3.4" fill="#171b2e" />
          <circle cx="64" cy="50" r="3.4" fill="#171b2e" />
          <path d="M42 68 Q 50 62, 58 68" fill="none" stroke="#171b2e" strokeWidth="3.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="36" cy="50" r="3.4" fill="#171b2e" />
          <circle cx="64" cy="50" r="3.4" fill="#171b2e" />
          <ellipse cx="50" cy="65" rx="4" ry="3" fill="none" stroke="#171b2e" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

const DECK_FOR = (k: Kana) =>
  k.script === "hiragana"
    ? k.kind === "dasar"
      ? "hira"
      : "hira2"
    : k.kind === "dasar"
      ? "kata"
      : "kata2";

const GRADE_TO_CARD_STATUS = {
  again: "belum",
  hard: "sulit",
  good: "sedikit",
  easy: "hafal",
} as const;

type Feedback = {
  correct: boolean;
  grade: Grade;
  /** Kartu SRS semua huruf soal ini (soal gabungan: beberapa huruf). */
  cards: SrsCard[];
  /** Kemiripan goresan untuk soal menulis (0–100%). */
  writeScore?: number;
  /** Berapa kali tulisan gagal sebelum akhirnya benar (soal menulis). */
  writeFailures?: number;
};

/** "0:45", "1:23", "12:05" — waktu pengerjaan tes. */
function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function StudySession({
  srs,
  progress,
  onClose,
  scope,
  unlocked,
  heading,
  closeLabel = "Kembali ke beranda",
  againLabel = "Satu sesi lagi",
  onComplete,
}: {
  srs: Srs;
  progress: Progress;
  onClose: () => void;
  /** Bila diisi, tes hanya menguji huruf-huruf ini (mis. satu baris gojūon). */
  scope?: Kana[];
  /**
   * Huruf baris sebelumnya yang sudah selesai dibuka pengguna. Hanya
   * huruf ini yang boleh ikut jadi pengecoh tes per baris; huruf yang
   * belum dipelajari dan huruf baris selanjutnya tidak pernah muncul.
   */
  unlocked?: Kana[];
  /** Judul tes khusus, mis. "Tes Baris KA". */
  heading?: string;
  closeLabel?: string;
  againLabel?: string;
  /** Dipanggil sekali saat tes/sesi mencapai layar hasil. */
  onComplete?: () => void;
}) {
  const [round, setRound] = useState(0);
  return (
    <SessionRound
      key={round}
      srs={srs}
      progress={progress}
      onClose={onClose}
      onAgain={() => setRound((r) => r + 1)}
      scope={scope}
      unlocked={unlocked}
      heading={heading}
      closeLabel={closeLabel}
      againLabel={againLabel}
      onComplete={onComplete}
    />
  );
}

function SessionRound({
  srs,
  progress,
  onClose,
  onAgain,
  scope,
  unlocked,
  heading,
  closeLabel,
  againLabel,
  onComplete,
}: {
  srs: Srs;
  progress: Progress;
  onClose: () => void;
  onAgain: () => void;
  scope?: Kana[];
  unlocked?: Kana[];
  heading?: string;
  closeLabel: string;
  againLabel: string;
  onComplete?: () => void;
}) {
  // Baris yang dites dan huruf yang sudah dibuka dibekukan saat tes
  // dimulai, supaya progres yang tersimpan di tengah tes tidak mengacak
  // pilihan jawaban soal yang sedang berjalan.
  const [allowedScope] = useState<Kana[]>(() => scope ?? []);
  const [allowedUnlocked] = useState<Kana[]>(() => unlocked ?? []);
  const isScoped = allowedScope.length > 0;
  // Antrean soal dibekukan saat sesi dimulai; jawaban yang tersimpan di
  // tengah sesi tidak mengacak soal yang sedang berjalan.
  const [queue, setQueue] = useState<SessionItem[]>(() =>
    isScoped
      ? buildScopedSession(allowedScope, allowedUnlocked)
      : buildSession(summarizeSrs(srs.cards)),
  );
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"question" | "feedback" | "done">("question");
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [xp, setXp] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [weak, setWeak] = useState<Kana[]>([]);
  // Waktu pengerjaan: dihitung sejak tes/sesi dimulai sampai soal terakhir
  // selesai; ditampilkan berjalan di kepala tes baris dan di hasil akhir.
  const startedAtRef = useRef(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  // Pop-up konfirmasi keluar: selama terbuka, waktu pengerjaan berhenti
  // supaya lama membaca pop-up tidak ikut terhitung sebagai waktu tes.
  const [confirmExit, setConfirmExit] = useState(false);
  const pausedTotalRef = useRef(0);
  const pauseStartedRef = useRef<number | null>(null);
  const elapsedNow = () => {
    const paused =
      pausedTotalRef.current +
      (pauseStartedRef.current !== null ? Date.now() - pauseStartedRef.current : 0);
    return Math.floor((Date.now() - startedAtRef.current - paused) / 1000);
  };
  const requestExit = () => {
    pauseStartedRef.current = Date.now();
    setConfirmExit(true);
  };
  const cancelExit = () => {
    if (pauseStartedRef.current !== null) {
      pausedTotalRef.current += Date.now() - pauseStartedRef.current;
      pauseStartedRef.current = null;
    }
    setConfirmExit(false);
  };
  // Kartu SRS lokal sesi ini, supaya jawaban berulang memakai level terbaru
  // tanpa menunggu query server selesai.
  const localCards = useRef(new Map(srs.byKey));
  const repeatCounts = useRef(new Map<string, number>());
  // Pembatal putaran bunyi soal dengar yang sedang berjalan, supaya
  // memutar ulang tidak menabrak sisa putaran sebelumnya.
  const listenCancelRef = useRef<(() => void) | null>(null);

  const item = queue[idx];
  const options = useMemo(
    () =>
      item && item.kind !== "intro" && item.kind !== "recall" && item.kind !== "write"
        ? choicesFor(item, allowedScope, allowedUnlocked)
        : [],
    [item, allowedScope, allowedUnlocked],
  );

  useEffect(() => {
    if (phase === "done") return;
    const timer = window.setInterval(() => {
      setElapsedSec(elapsedNow());
    }, 500);
    return () => window.clearInterval(timer);
  }, [phase]);
  // Tes yang mencapai layar hasil ditandai selesai (warna tombol tes
  // baris di halaman Belajar membedakan yang sudah dan belum dikerjakan).
  const completedRef = useRef(false);
  useEffect(() => {
    if (phase !== "done" || completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  }, [phase, onComplete]);

  const total = queue.length;
  const progressPct = total ? Math.round(((idx + (phase === "done" ? 1 : 0)) / total) * 100) : 100;

  // Soal dengar: bunyinya langsung diputar saat soal muncul. Soal dengar
  // gabungan (baris kecil) bunyinya diputar huruf demi huruf berurutan
  // dari rekaman huruf tunggal yang sudah ada, dengan jeda pendek
  // di antaranya supaya jumlah dan urutan hurufnya terdengar jelas.
  const playListen = (target: SessionItem) => {
    listenCancelRef.current?.();
    const sequence =
      target.kind === "combo-listen" && target.sequence?.length
        ? target.sequence
        : [target.kana];
    let cancelled = false;
    let cancelCurrent: (() => void) | null = null;
    let gapTimer: number | null = null;
    const playAt = (index: number) => {
      if (cancelled) return;
      const kana = sequence[index];
      if (!kana) return;
      cancelCurrent = playJapanese(kana.k, {
        onPlaying: () => {},
        onEnd: () => {
          if (cancelled || index + 1 >= sequence.length) return;
          gapTimer = window.setTimeout(() => playAt(index + 1), 150);
        },
        onError: () => {},
      });
    };
    playAt(0);
    const cancel = () => {
      cancelled = true;
      if (gapTimer !== null) window.clearTimeout(gapTimer);
      cancelCurrent?.();
    };
    listenCancelRef.current = cancel;
    return cancel;
  };

  useEffect(() => {
    if (
      !item ||
      (item.kind !== "listen" && item.kind !== "combo-listen") ||
      phase !== "question"
    ) {
      return;
    }
    return playListen(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item, phase]);

  const recordAnswer = (kana: Kana, grade: Grade, correct: boolean) => {
    const card = applyGrade(localCards.current.get(kanaKey(kana)), kana, grade);
    localCards.current.set(kanaKey(kana), card);
    srs.record(card, correct);
    // Samakan tingkat flashcard lama supaya statistik & dek tetap konsisten,
    // tanpa menurunkan status huruf yang sudah hafal hanya karena jawaban
    // benar biasa. Jawaban salah menurunkannya ke sulit/belum.
    const key = `card:${DECK_FOR(kana)}:${kana.k}`;
    const rank = { belum: 0, sulit: 1, sedikit: 2, hafal: 3 } as const;
    const existing = progress.map.get(key);
    const existingRank =
      existing && existing in rank ? rank[existing as keyof typeof rank] : -1;
    const gradeStatus = GRADE_TO_CARD_STATUS[grade];
    const nextStatus = correct
      ? rank[gradeStatus] >= existingRank
        ? gradeStatus
        : (existing as keyof typeof rank)
      : existingRank >= 3
        ? "sulit"
        : gradeStatus;
    progress.set(key, "card", nextStatus);
    return card;
  };

  // Soal gabungan menguji beberapa huruf sekaligus: hasilnya dicatat untuk
  // tiap huruf unik di gabungan itu.
  const recordAnswers = (kanas: Kana[], grade: Grade, correct: boolean) => {
    const unique = [...new Map(kanas.map((k) => [kanaKey(k), k])).values()];
    return unique.map((kana) => recordAnswer(kana, grade, correct));
  };

  const answerChoice = (choice: SessionChoice) => {
    if (!item || phase !== "question") return;
    setSelected(choice.id);
    finishAnswer(choice.correct, choice.correct ? (item.repeat ? "hard" : "good") : "again");
  };

  const answerRecall = (grade: Grade) => {
    if (!item || phase !== "question") return;
    finishAnswer(grade === "good" || grade === "easy", grade);
  };

  // Tes menulis dinilai otomatis oleh kanvas setelah goresan terakhir.
  // Di bawah 80% pengguna tetap di soal ini dan wajib mengulang tulisannya
  // (clue langkah demi langkah muncul tiap 3 kali gagal); soal hanya selesai
  // begitu tulisannya benar. Lulus setelah mengulang tetap dicatat belum
  // benar untuk akurasi/combo dan hurufnya dijadwalkan muncul lagi.
  const passWrite = (attempt: WriteAttempt) => {
    if (!item || item.kind !== "write" || phase !== "question") return;
    progress.set(`tulis:${kanaKey(item.kana)}`, "tulis", "selesai");
    const firstTry = attempt.failures === 0;
    finishAnswer(
      firstTry,
      firstTry
        ? item.repeat
          ? "hard"
          : "good"
        : attempt.failures >= 3
          ? "again"
          : "hard",
      attempt.result.score,
      attempt.failures,
    );
  };

  const finishAnswer = (correct: boolean, grade: Grade, writeScore?: number, writeFailures?: number) => {
    if (!item) return;
    const tested = item.sequence ?? [item.kana];
    const cards = recordAnswers(tested, grade, correct);
    setElapsedSec(elapsedNow());
    setFeedback({ correct, grade, cards, writeScore, writeFailures });
    setPhase("feedback");
    setAnswered((n) => n + 1);
    if (correct) {
      setCorrectCount((n) => n + 1);
      setXp((n) => n + (item.repeat ? 5 : 10));
      setCombo((c) => {
        const next = c + 1;
        setBestCombo((b) => Math.max(b, next));
        return next;
      });
    } else {
      setCombo(0);
      setWeak((w) => {
        const known = new Set(w.map(kanaKey));
        const fresh = [...new Map(tested.map((k) => [kanaKey(k), k])).values()]
          .filter((k) => !known.has(kanaKey(k)));
        return [...w, ...fresh];
      });
      // Salah: soalnya muncul lagi beberapa soal kemudian di sesi ini
      // (maksimal 2 kali pengulangan agar sesi tetap selesai). Tes baris
      // mengulang jenis soal yang sama (menulis tetap menulis, mendengar
      // tetap mendengar); sesi beranda mengulang soal tunggal sebagai
      // soal baca hurufnya. Soal gabungan selalu gabungan yang sama.
      const isCombo =
        item.kind === "combo-read" ||
        item.kind === "combo-romaji" ||
        item.kind === "combo-listen";
      const key = isCombo
        ? `${item.kind}:${sequenceGlyph(tested)}`
        : `${item.kind}:${kanaKey(item.kana)}`;
      const repeats = repeatCounts.current.get(key) ?? 0;
      if (repeats < 2) {
        repeatCounts.current.set(key, repeats + 1);
        setQueue((q) => {
          const next = [...q];
          const insertAt = Math.min(next.length, idx + 4);
          next.splice(insertAt, 0, {
            kana: item.kana,
            kind: isCombo || isScoped ? item.kind : "read",
            isNew: item.isNew,
            sequence: item.sequence,
            repeat: true,
          });
          return next;
        });
      }
    }
  };

  const next = () => {
    setSelected(null);
    setRevealed(false);
    setFeedback(null);
    if (idx + 1 >= queue.length) {
      // Bekukan waktu pengerjaan tepat saat tes selesai.
      setElapsedSec(elapsedNow());
      setPhase("done");
    } else {
      setIdx(idx + 1);
      setPhase("question");
    }
  };

  // Pintasan keyboard: 1–4 memilih, Enter lanjut.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Selama pop-up konfirmasi keluar terbuka, pintasan soal tidak jalan.
      if (confirmExit) return;
      if (phase === "feedback" && e.key === "Enter") next();
      if (phase === "question" && options.length) {
        const n = Number(e.key);
        if (n >= 1 && n <= options.length) answerChoice(options[n - 1] as SessionChoice);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (total === 0) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col items-center justify-center px-4 pb-safe text-center">
        <Mascot mood="wow" size={96} />
        <h1 className="mt-4 text-2xl font-extrabold">Semua huruf sudah dikuasai!</h1>
        <p className="mt-2 text-sm text-[var(--dim)]">
          Tidak ada review yang jatuh tempo dan tidak ada huruf baru. Kembali lagi
          nanti saat jadwal review berikutnya tiba.
        </p>
        <button type="button" onClick={onClose} className="btn btn-primary mt-6 px-6 py-3">
          {closeLabel}
        </button>
      </div>
    );
  }

  if (phase === "done" || !item) {
    const accuracy = answered ? Math.round((correctCount / answered) * 100) : 100;
    const newCount = new Set(
      queue.filter((q) => q.isNew).map((q) => kanaKey(q.kana)),
    ).size;
    const upcoming = [...localCards.current.values()]
      .filter((c) => Date.parse(c.dueAt) > Date.now())
      .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))[0];
    return (
      <div className="mx-auto w-full max-w-3xl px-3 pt-safe pb-10 sm:px-4">
        <section aria-label="Hasil sesi belajar" className="card mt-6 p-5 text-center sm:p-7">
          <div className="flex justify-center">
            <Mascot mood={accuracy >= 80 ? "wow" : "happy"} size={104} />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            {heading
              ? accuracy >= 80
                ? `${heading} tuntas!`
                : `${heading} selesai, tetap semangat!`
              : accuracy >= 80
                ? "Hebat, sesi selesai!"
                : "Sesi selesai, tetap semangat!"}
          </h1>
          {/* Hasil tes baris cukup tiga hal: akurasi, combo, waktu
              pengerjaan. Sesi beranda tetap menampilkan rincian SRS. */}
          {!isScoped && (
            <p className="mt-1 text-sm text-[var(--dim)]">
              {upcoming
                ? `Review berikutnya ${dueLabel(upcoming.dueAt)}. Huruf yang tadi salah akan muncul lagi 10 menit lagi.`
                : "Semua review sudah bersih untuk sekarang."}
            </p>
          )}
          <dl className={`mt-5 grid gap-2.5 ${isScoped ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}`}>
            {(isScoped
              ? [
                  { label: "Akurasi", value: `${accuracy}%` },
                  { label: "Combo terbaik", value: `${bestCombo}×` },
                  { label: "Waktu pengerjaan", value: formatDuration(elapsedSec) },
                ]
              : [
                  { label: "Akurasi", value: `${accuracy}%` },
                  { label: "XP didapat", value: `+${xp}` },
                  { label: "Combo terbaik", value: `${bestCombo}×` },
                  { label: "Huruf baru", value: `${newCount}` },
                ]
            ).map((s) => (
              <div key={s.label} className="rounded-2xl bg-[var(--surface2)] px-2 py-3">
                <dd className="text-xl font-extrabold">{s.value}</dd>
                <dt className="text-xs font-semibold text-[var(--dim)]">{s.label}</dt>
              </div>
            ))}
          </dl>
          {!isScoped && weak.length > 0 && (
            <div className="mt-5 text-left">
              <h2 className="text-sm font-bold">Masih perlu dilatih lagi</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {weak.map((k) => (
                  <span
                    key={kanaKey(k)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--shu-soft)] px-3 py-1.5 text-sm font-bold text-[var(--shu)]"
                  >
                    <span className="jp text-base">{k.k}</span> {k.r}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={onAgain} className="btn btn-shu min-h-12 px-5 py-3">
              <Sparkles size={17} /> {againLabel}
            </button>
            <button type="button" onClick={onClose} className="btn btn-primary min-h-12 px-5 py-3">
              <Trophy size={17} /> {isScoped ? closeLabel : "Selesai"}
            </button>
          </div>
        </section>
      </div>
    );
  }

  const kana = item.kana;
  const sequence = item.sequence ?? [kana];
  const isCombo =
    item.kind === "combo-read" ||
    item.kind === "combo-romaji" ||
    item.kind === "combo-listen";
  const promptGlyph = sequenceGlyph(sequence);
  const promptRomaji = sequenceRomaji(sequence);
  // Tes per baris tidak menampilkan mnemonik: teksnya sesekali menyebut
  // huruf lain (mis. ツ dibandingkan dengan シ) yang mungkin belum dibuka.
  const mnemonic = isScoped ? null : mnemonicFor(kana.k);
  const mood =
    phase === "feedback" ? (feedback?.correct ? "happy" : "sad") : "think";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-3 pt-safe pb-safe sm:px-4">
      {/* Kepala sesi: keluar, kemajuan, combo, XP */}
      <div className="flex items-center gap-2.5 pt-3">
        <button
          type="button"
          aria-label={heading ? `Keluar dari ${heading}` : "Keluar dari sesi belajar"}
          onClick={requestExit}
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
          aria-label={`Kemajuan sesi ${progressPct} persen`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--matcha)] to-[#57c184] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm font-extrabold ${
            combo >= 2 ? "bg-[var(--shu-soft)] text-[var(--shu)]" : "bg-[var(--surface2)] text-[var(--dim)]"
          }`}
          aria-label={`Combo ${combo} jawaban benar beruntun`}
        >
          <Flame size={15} /> {combo}
        </span>
        {isScoped ? (
          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-sm font-extrabold text-[var(--accent)] tabular-nums"
            aria-label={`Waktu pengerjaan ${formatDuration(elapsedSec)}`}
          >
            <Clock size={15} /> {formatDuration(elapsedSec)}
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-sm font-extrabold text-[var(--gold)]">
            {xp} XP
          </span>
        )}
      </div>
      <p className="mt-2 text-center text-xs font-semibold text-[var(--dim)]">
        {heading ? `${heading} · ` : ""}
        {Math.min(idx + 1, total)} dari {total}
        {item.isNew && item.kind === "intro" && " · huruf baru"}
        {item.repeat && " · pengulangan"}
      </p>

      <div key={`${idx}-${promptGlyph}-${item.kind}`} className="session-pop flex flex-1 flex-col">
        {item.kind === "intro" ? (
          <section aria-label={`Huruf baru ${kana.k} dibaca ${kana.r}`} className="card mt-3 p-5 text-center sm:p-6">
            <p className="text-xs font-extrabold tracking-wider text-[var(--shu)] uppercase">
              Huruf baru · {kana.script === "hiragana" ? "Hiragana" : "Katakana"}
            </p>
            <div className="genkou mx-auto mt-3 flex aspect-square w-44 items-center justify-center rounded-3xl border-2 border-[var(--grid)] bg-[var(--surface)] sm:w-52">
              <span className="jp text-[104px] leading-none font-medium sm:text-[124px]">{kana.k}</span>
            </div>
            <p className="mt-3 flex items-center justify-center gap-2 text-3xl font-extrabold">
              {kana.r}
              <SpeakButton text={kana.k} label={`Dengarkan bunyi huruf ${kana.k}`} />
            </p>
            {!isScoped && (
              <p className="jp mt-1 text-lg font-semibold">
                {kana.ex[0]}{" "}
                <span className="text-sm font-normal text-[var(--dim)]">
                  ({kana.ex[1]}) · {kana.ex[2]}
                </span>
              </p>
            )}
            {mnemonic && (
              <div className="mt-3 flex justify-center">
                <MnemonicCaption mnemonic={mnemonic} />
              </div>
            )}
            {kana.note && <p className="mt-2 text-sm text-[var(--shu)]">{kana.note}</p>}
            <p className="mt-3 text-sm text-[var(--dim)]">
              Ingat-ingat ya — huruf ini akan diuji lagi di akhir sesi.
            </p>
          </section>
        ) : item.kind === "recall" ? (
          <section aria-label="Ingat bacaan huruf ini" className="card mt-3 p-5 text-center sm:p-6">
            <h2 className="font-bold">Huruf ini dibaca apa?</h2>
            <div className="genkou mx-auto mt-3 flex aspect-square w-44 items-center justify-center rounded-3xl border-2 border-[var(--grid)] bg-[var(--surface)] sm:w-52">
              <span className="jp text-[104px] leading-none font-medium sm:text-[124px]">{kana.k}</span>
            </div>
            {revealed || phase === "feedback" ? (
              <>
                <p className="mt-3 flex items-center justify-center gap-2 text-3xl font-extrabold">
                  {kana.r}
                  <SpeakButton text={kana.k} label={`Dengarkan bunyi huruf ${kana.k}`} />
                </p>
                {!isScoped && (
                  <p className="jp mt-1 text-base font-semibold">
                    {kana.ex[0]}{" "}
                    <span className="text-sm font-normal text-[var(--dim)]">
                      ({kana.ex[1]}) · {kana.ex[2]}
                    </span>
                  </p>
                )}
                {mnemonic && (
                  <div className="mt-3 flex justify-center">
                    <MnemonicCaption mnemonic={mnemonic} />
                  </div>
                )}
              </>
            ) : (
              <p className="mt-3 text-sm text-[var(--dim)]">
                Ucapkan bacaannya dalam hati dulu, baru lihat jawabannya.
              </p>
            )}
          </section>
        ) : item.kind === "write" ? (
          <section aria-label={`Tes menulis huruf yang dibaca ${kana.r}`} className="mt-3">
            <div className="card flex items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <h2 className="font-bold">Tulis huruf yang dibaca</h2>
                <p className="text-sm text-[var(--dim)]">
                  {kana.script === "hiragana" ? "Hiragana" : "Katakana"} · dari ingatanmu
                </p>
              </div>
              <p className="flex shrink-0 items-center gap-2 text-5xl font-extrabold tracking-tight">
                {kana.r}
                <SpeakButton text={kana.k} label="Dengarkan bunyi huruf yang harus ditulis" />
              </p>
            </div>
            <div className="mt-3">
              <WriteCanvas
                key={`${idx}-${kanaKey(kana)}`}
                kana={kana}
                testMode
                onPass={passWrite}
              />
            </div>
          </section>
        ) : (
          <section aria-label="Soal pilihan ganda" className="card mt-3 p-5 text-center sm:p-6">
            <h2 className="font-bold">
              {item.kind === "read" && "Huruf ini dibaca apa?"}
              {item.kind === "listen" && "Dengar bunyinya, huruf mana yang kamu dengar?"}
              {item.kind === "romaji" && "Huruf mana yang dibaca seperti ini?"}
              {item.kind === "similar" && `Mana huruf yang dibaca “${kana.r}”?`}
              {item.kind === "word" && "Kata ini artinya apa?"}
              {item.kind === "combo-read" && "Gabungan huruf ini dibaca apa?"}
              {item.kind === "combo-romaji" &&
                "Gabungan huruf mana yang dibaca seperti ini?"}
              {item.kind === "combo-listen" &&
                "Dengar bunyinya, gabungan huruf mana yang kamu dengar?"}
            </h2>
            {item.kind === "listen" || item.kind === "combo-listen" ? (
              <button
                type="button"
                aria-label={
                  item.kind === "combo-listen"
                    ? "Putar lagi bunyi gabungan hurufnya"
                    : "Putar lagi bunyi hurufnya"
                }
                onClick={() => playListen(item)}
                className="listen-btn mx-auto mt-4 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-b from-[#3549b8] to-[var(--accent)] text-white shadow-[0_6px_0_var(--accent-deep)] active:translate-y-1"
              >
                <Volume2 size={42} />
              </button>
            ) : item.kind === "romaji" || item.kind === "similar" ? (
              <p className="mt-2 text-6xl font-extrabold tracking-tight">{kana.r}</p>
            ) : item.kind === "combo-romaji" ? (
              <p className="mt-3 text-5xl font-extrabold tracking-tight break-all sm:text-6xl">
                {promptRomaji}
              </p>
            ) : item.kind === "combo-read" ? (
              <p className="jp mt-3 text-6xl leading-tight font-semibold tracking-wide break-all sm:text-7xl">
                {promptGlyph}
              </p>
            ) : item.kind === "word" ? (
              <p className="jp mt-2 text-5xl leading-snug font-semibold sm:text-6xl">{kana.ex[0]}</p>
            ) : (
              <div className="genkou mx-auto mt-3 flex aspect-square w-40 items-center justify-center rounded-3xl border-2 border-[var(--grid)] bg-[var(--surface)] sm:w-48">
                <span className="jp text-[96px] leading-none font-medium sm:text-[112px]">{kana.k}</span>
              </div>
            )}

            <div
              className={`mt-5 grid gap-2.5 ${
                options.length === 1
                  ? "mx-auto max-w-xs grid-cols-1"
                  : options.length === 3
                    ? "grid-cols-3"
                    : "grid-cols-2"
              }`}
              role="group"
              aria-label="Pilihan jawaban"
            >
              {options.map((opt) => {
                const isSelected = selected === opt.id;
                const showState = phase === "feedback";
                const labelClass =
                  item.kind === "combo-read"
                    ? "text-lg break-all"
                    : item.kind === "combo-romaji" || item.kind === "combo-listen"
                      ? "jp text-3xl break-all sm:text-4xl"
                      : item.kind === "read" || item.kind === "word"
                        ? "text-lg"
                        : "jp text-4xl";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={phase === "feedback"}
                    aria-label={`Pilih jawaban ${opt.label}`}
                    onClick={() => answerChoice(opt)}
                    className={`quiz-option min-h-16 rounded-2xl border-2 px-3 py-3 font-extrabold active:scale-[0.98] ${labelClass} ${
                      showState && opt.correct
                        ? "border-[var(--matcha)] bg-[var(--matcha-soft)] text-[var(--matcha-deep)]"
                        : showState && isSelected
                          ? "session-shake border-[var(--shu)] bg-[var(--shu-soft)] text-[var(--shu)]"
                          : "border-[var(--border)] bg-[var(--surface)] shadow-[0_4px_0_var(--border)]"
                    }`}
                  >
                    {opt.label}
                    {showState && opt.correct && (
                      <Check size={18} className="ml-1.5 inline align-[-3px]" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Area aksi / umpan balik */}
        <div className="mt-4 pb-4">
          {phase === "feedback" && feedback ? (
            <section
              aria-label={feedback.correct ? "Jawaban benar" : "Jawaban belum benar"}
              role="status"
              className={`rounded-3xl border-2 p-4 ${
                feedback.correct
                  ? "border-[var(--matcha)] bg-[var(--matcha-soft)]"
                  : "border-[var(--shu)] bg-[var(--shu-soft)]"
              }`}
            >
              <div className="flex items-start gap-3">
                <Mascot mood={mood} size={56} />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-extrabold">
                    {feedback.writeFailures
                      ? `Benar setelah diulang ${feedback.writeFailures}×`
                      : feedback.correct
                        ? combo >= 3
                          ? `Benar! Combo ${combo}×`
                          : "Benar!"
                        : `Belum tepat — ${promptGlyph} dibaca “${promptRomaji}”`}
                  </p>
                  {isScoped ? (
                    // Tes per baris: rincian huruf→bacaan saja. Kata contoh
                    // tidak ditampilkan karena biasanya memuat huruf dari
                    // baris lain yang mungkin belum dibuka.
                    <p className={`jp mt-0.5 font-semibold ${item.kind === "write" ? "text-4xl" : "text-sm"}`}>
                      {sequence.map((k) => `${k.k} = ${k.r}`).join(" · ")}
                    </p>
                  ) : (
                    <p className="jp mt-0.5 text-sm font-semibold">
                      {kana.ex[0]}{" "}
                      <span className="font-normal opacity-80">
                        ({kana.ex[1]}) · {kana.ex[2]}
                      </span>
                    </p>
                  )}
                  {feedback.writeScore !== undefined && (
                    <p className="mt-1 text-sm font-semibold">
                      Kemiripan goresanmu {feedback.writeScore}% — bentuknya sudah benar.
                    </p>
                  )}
                  {mnemonic && <p className="mt-1 text-sm opacity-90">{mnemonic.text}</p>}
                  <p className="mt-1 text-xs font-semibold opacity-75">
                    {isCombo ? "Huruf-huruf ini" : "Huruf ini"} muncul lagi{" "}
                    {dueLabel(
                      [...feedback.cards].sort(
                        (a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt),
                      )[0]?.dueAt ?? new Date().toISOString(),
                    )}
                    .
                  </p>
                </div>
                {!isCombo && (
                  <SpeakButton text={kana.k} label={`Dengarkan bunyi huruf ${kana.k}`} />
                )}
              </div>
              <button
                type="button"
                onClick={next}
                className={`btn mt-3 min-h-12 w-full px-5 py-3 ${feedback.correct ? "btn-matcha" : "btn-shu"}`}
              >
                Lanjut
              </button>
            </section>
          ) : item.kind === "intro" ? (
            <button type="button" onClick={next} className="btn btn-primary min-h-12 w-full px-5 py-3">
              Sudah kuingat, lanjut
            </button>
          ) : item.kind === "recall" && !revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="btn btn-primary min-h-12 w-full px-5 py-3"
            >
              Lihat jawaban
            </button>
          ) : item.kind === "recall" ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="group" aria-label="Nilai ingatanmu">
              {(
                [
                  { grade: "again", label: "Belum ingat", hint: "10 menit lagi", cls: "btn btn-shu" },
                  { grade: "hard", label: "Sulit", hint: "sering muncul", cls: "btn text-white", style: { background: "linear-gradient(180deg,#f08a3d,#dd701f)", boxShadow: "0 4px 0 #a34e0e" } },
                  { grade: "good", label: "Ingat", hint: "besok lagi", cls: "btn text-white", style: { background: "linear-gradient(180deg,#e3a93c,#d98a1f)", boxShadow: "0 4px 0 #9a5f10" } },
                  { grade: "easy", label: "Lancar", hint: "3 hari lagi", cls: "btn btn-matcha" },
                ] as { grade: Grade; label: string; hint: string; cls: string; style?: React.CSSProperties }[]
              ).map((g) => (
                <button
                  key={g.grade}
                  type="button"
                  onClick={() => answerRecall(g.grade)}
                  aria-label={`${g.label} — muncul lagi ${g.hint}`}
                  className={`${g.cls} min-h-14 flex-col px-2 py-2.5`}
                  style={g.style}
                >
                  <span className="text-[15px] leading-tight font-extrabold">{g.label}</span>
                  <span className="text-[11px] leading-tight font-semibold opacity-85">{g.hint}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {confirmExit && (
        <ConfirmExitDialog
          title={heading ? `Keluar dari ${heading}?` : "Keluar dari sesi belajar?"}
          message={
            isScoped
              ? "Tes baris ini belum selesai, jadi belum ditandai tuntas. Jawaban yang sudah kamu berikan tetap tersimpan."
              : "Sesi ini belum selesai. Jawaban yang sudah kamu berikan tetap tersimpan dan hurufnya dijadwalkan seperti biasa."
          }
          onCancel={cancelExit}
          onConfirm={onClose}
        />
      )}
    </div>
  );
}
