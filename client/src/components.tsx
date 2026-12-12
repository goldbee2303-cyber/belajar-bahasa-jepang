import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Eraser, Eye, EyeOff, Gauge, Lightbulb, Loader2, LogOut, PenLine, Play, Square, Turtle, Undo2, Volume2, X } from "lucide-react";
import type { Kana } from "./data/kana";
import { kanaKey, strokeSteps } from "./data/kana";
import {
  guideStrokes,
  GUIDE_MIN,
  GUIDE_SPAN,
  GUIDE_STROKE_WIDTH,
  GUIDE_VIEWBOX,
  type GuideStroke,
} from "./data/stroke-paths";
import { scoreMasks } from "./writing-score";
import { getAudioRate, playJapanese, setAudioRate } from "./audio";
import type { Progress } from "./lib";

export function SpeakButton({ text, label, small }: { text: string; label: string; small?: boolean }) {
  const [state, setState] = useState<"idle" | "loading" | "playing" | "error">("idle");
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      cancelRef.current?.();
    },
    [],
  );

  // Teksnya berganti (mis. kartu berikutnya): bunyi kartu sebelumnya harus
  // berhenti, jangan lanjut terdengar di kartu yang baru.
  const prevTextRef = useRef(text);
  useEffect(() => {
    if (prevTextRef.current === text) return;
    prevTextRef.current = text;
    cancelRef.current?.();
    cancelRef.current = null;
    setState("idle");
  }, [text]);

  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        aria-label={state === "playing" || state === "loading" ? `Berhenti memutar bunyi ${text}` : label}
        aria-pressed={state === "playing" || state === "loading"}
        data-audio-state={state}
        onClick={(e) => {
          e.stopPropagation();
          // Ketuk lagi saat berbunyi = berhenti.
          if (state === "playing" || state === "loading") {
            cancelRef.current?.();
            cancelRef.current = null;
            setState("idle");
            return;
          }
          setState("loading");
          cancelRef.current = playJapanese(text, {
            onPlaying: () => setState("playing"),
            onEnd: () => setState("idle"),
            onError: () => setState("error"),
          });
        }}
        className={`speak-btn inline-flex shrink-0 items-center justify-center rounded-full active:scale-90 ${
          state === "playing"
            ? "bg-[var(--shu)] text-white shadow-[0_3px_0_var(--shu-deep)]"
            : "bg-[var(--accent-soft)] text-[var(--accent)] shadow-[0_3px_0_var(--border)]"
        } ${small ? "h-10 w-10" : "h-11 w-11"}`}
      >
        {state === "loading" ? (
          <Loader2 size={small ? 17 : 20} className="animate-spin" />
        ) : state === "playing" ? (
          <span className="eq" aria-hidden><span /><span /><span /></span>
        ) : (
          <Volume2 size={small ? 17 : 20} />
        )}
      </button>
      {state === "error" && <span className="text-xs text-[var(--shu)]">Bunyi gagal diputar, coba lagi ya</span>}
    </span>
  );
}

/** Pilihan kecepatan audio: pelan (0,75x) untuk menyimak, atau normal. */
export function AudioSpeedToggle({ onDark }: { onDark?: boolean }) {
  const [rate, setRate] = useState<number>(() => getAudioRate());
  useEffect(() => {
    const onChange = (e: Event) => setRate((e as CustomEvent<number>).detail);
    window.addEventListener("audio-rate-change", onChange);
    return () => window.removeEventListener("audio-rate-change", onChange);
  }, []);
  const choose = (r: number) => {
    setRate(r);
    setAudioRate(r);
  };
  const btn = (active: boolean) =>
    `speed-btn inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
      active
        ? onDark
          ? "bg-white text-[var(--accent-deep)]"
          : "bg-[var(--accent)] text-white"
        : onDark
          ? "text-white/75"
          : "text-[var(--dim)]"
    }`;
  return (
    <div
      role="group"
      aria-label="Kecepatan audio"
      className={`inline-flex items-center gap-0.5 rounded-full p-0.5 ${
        onDark ? "bg-white/15" : "border border-[var(--border)] bg-[var(--surface2)]"
      }`}
    >
      <button type="button" aria-pressed={rate === 0.75} onClick={() => choose(0.75)} className={btn(rate === 0.75)}>
        <Turtle size={14} /> Pelan
      </button>
      <button type="button" aria-pressed={rate === 1} onClick={() => choose(1)} className={btn(rate === 1)}>
        <Gauge size={14} /> Normal
      </button>
    </div>
  );
}

/**
 * Pop-up konfirmasi sebelum keluar dari latihan yang belum selesai,
 * supaya ketukan tidak sengaja pada tombol × atau jalan keluar lain
 * tidak langsung menghentikan latihan. Pilihan aman ("Tetap lanjut")
 * yang pertama terfokus; ketuk di luar pop-up atau tekan Escape juga
 * berarti tetap lanjut. Fokus kembali ke tombol yang membukanya.
 */
export function ConfirmExitDialog({
  title,
  message,
  confirmLabel = "Ya, keluar",
  cancelLabel = "Tetap lanjut",
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const titleId = useId();
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  // Callback terbaru disimpan di ref supaya pendengar keyboard di bawah
  // tidak perlu dipasang ulang tiap render.
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    cancelRef.current?.focus();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancelRef.current();
      } else if (e.key === "Tab") {
        // Fokus tetap berputar di antara dua tombol pop-up.
        const first = cancelRef.current;
        const last = confirmRef.current;
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 px-3 pt-3 pb-safe sm:items-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="session-pop mb-3 w-full max-w-sm rounded-[24px] bg-[var(--surface)] p-5 text-center shadow-2xl sm:mb-0 sm:p-6"
      >
        <span
          aria-hidden
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--shu-soft)] text-[var(--shu)]"
        >
          <LogOut size={26} />
        </span>
        <h2 id={titleId} className="mt-3 text-xl font-extrabold">
          {title}
        </h2>
        <p id={messageId} className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
          {message}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="btn btn-primary min-h-12 px-4 py-3"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className="btn btn-shu min-h-12 px-4 py-3"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const KIND_LABEL: Record<Kana["kind"], string> = {
  dasar: "Huruf dasar",
  dakuon: "Dakuon / handakuon",
  yoon: "Yōon (gabungan)",
};

/** Kepala panah di ujung goresan, menunjuk arah akhir goresan. */
function arrowPoints(stroke: GuideStroke): string {
  const [ex, ey] = stroke.end;
  const angle = (stroke.angle * Math.PI) / 180;
  const size = 6.5;
  const spread = 0.46;
  const p1 = `${(ex - size * Math.cos(angle - spread)).toFixed(1)},${(ey - size * Math.sin(angle - spread)).toFixed(1)}`;
  const p2 = `${(ex - size * Math.cos(angle + spread)).toFixed(1)},${(ey - size * Math.sin(angle + spread)).toFixed(1)}`;
  return `${ex.toFixed(1)},${ey.toFixed(1)} ${p1} ${p2}`;
}

/**
 * Huruf panduan + langkah goresan langsung di atasnya: hurufnya sendiri
 * digambar dari jalur goresan KanjiVG yang ditebalkan, lalu tiap goresan
 * diberi jalur arah, nomor urut di titik awalnya, dan panah di ujungnya.
 * Karena huruf dan arahnya berasal dari jalur yang sama, keduanya selalu
 * menempel persis — tidak tergantung font perangkat.
 * Goresan yang sudah dikerjakan hijau, yang sedang dikerjakan oranye
 * mengalir searah goresan, yang belum gilirannya samar. Saat contoh
 * animasi diputar (demoStep terisi), goresan aktif menggambar dirinya.
 * Wadah induknya harus relative dan persegi; tidak menangkap sentuhan.
 */
export function StrokeGuide({
  kana,
  current,
  demoStep,
  guideStroke = "var(--grid)",
  guideOpacity = 1,
  showAllArrows = false,
  prefillCount = 0,
  guideFrom = 0,
  guideUntil,
}: {
  kana: Kana;
  /** Indeks goresan yang sedang dikerjakan; sama dengan jumlah goresan bila semua selesai. */
  current: number;
  demoStep?: number | null;
  guideStroke?: string;
  guideOpacity?: number;
  /** Tampilkan panah di semua goresan (detail huruf), bukan hanya yang aktif. */
  showAllArrows?: boolean;
  /**
   * Goresan awal yang sudah jadi (latihan bertahap): digambar pekat
   * berwarna indigo seperti sudah tertulis, pengguna tinggal melanjutkan
   * goresan berikutnya.
   */
  prefillCount?: number;
  /** Panduan hanya untuk goresan [guideFrom, guideUntil); sisanya disembunyikan. */
  guideFrom?: number;
  guideUntil?: number;
}) {
  const strokes = guideStrokes(kana);
  if (strokes.length === 0) return null;
  const active = demoStep ?? current;
  const until = Math.min(guideUntil ?? strokes.length, strokes.length);
  const inGuide = (i: number) => i >= guideFrom && i < until;
  const pct = (v: number) => ((v - GUIDE_MIN) / GUIDE_SPAN) * 100;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <svg viewBox={GUIDE_VIEWBOX} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
        {/* Goresan yang sudah jadi: pekat indigo, tanpa jalur arah. */}
        {strokes.slice(0, prefillCount).map((stroke, i) => (
          <path
            key={`jadi-${i}`}
            d={stroke.d}
            transform={`translate(${stroke.dx} ${stroke.dy}) scale(${stroke.scale})`}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={(GUIDE_STROKE_WIDTH * 0.82) / stroke.scale}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.88}
          />
        ))}
        {/* Huruf panduannya: jalur goresan yang sama, ditebalkan. Hanya
            goresan dalam rentang panduan yang digambar, supaya clue
            langkah demi langkah tidak membocorkan langkah berikutnya. */}
        {strokes.map((stroke, i) =>
          inGuide(i) ? (
            <path
              key={`huruf-${i}`}
              d={stroke.d}
              transform={`translate(${stroke.dx} ${stroke.dy}) scale(${stroke.scale})`}
              fill="none"
              stroke={guideStroke}
              strokeWidth={GUIDE_STROKE_WIDTH / stroke.scale}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={guideOpacity}
            />
          ) : null,
        )}
        {/* Jalur arah tiap goresan panduan, tepat di garis tengah hurufnya. */}
        {strokes.map((stroke, i) => {
          if (!inGuide(i)) return null;
          const state = i < active ? "done" : i === active ? "active" : "todo";
          const isDemo = demoStep != null && i === demoStep;
          return (
            <g key={`arah-${i}`}>
              <path
                d={stroke.d}
                transform={`translate(${stroke.dx} ${stroke.dy}) scale(${stroke.scale})`}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                className={isDemo ? "stroke-draw" : state === "active" ? "stroke-active" : undefined}
                stroke={
                  state === "done"
                    ? "var(--matcha)"
                    : state === "active"
                      ? "var(--shu)"
                      : "var(--accent)"
                }
                strokeWidth={(state === "active" ? 2.6 : 2) / stroke.scale}
                strokeDasharray={state === "todo" ? "0.1 4.2" : undefined}
                opacity={state === "todo" ? 0.55 : state === "done" ? 0.65 : 0.95}
              />
              {(state === "active" || showAllArrows) && (
                <polygon
                  points={arrowPoints(stroke)}
                  fill={state === "active" ? "var(--shu)" : "var(--accent)"}
                  opacity={state === "active" ? 0.95 : 0.75}
                />
              )}
            </g>
          );
        })}
      </svg>
      {strokes.map((stroke, i) => {
        const prefilled = i < prefillCount;
        if (!prefilled && !inGuide(i)) return null;
        const state = prefilled || i < active ? "done" : i === active ? "active" : "todo";
        const [sx, sy] = stroke.start;
        return (
          <span
            key={i}
            className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-extrabold shadow-sm ${
              state === "active"
                ? "h-6 w-6 bg-[var(--shu)] text-[12px] text-white ring-4 ring-[var(--shu-soft)]"
                : state === "done"
                  ? "h-5 w-5 bg-[var(--matcha)] text-[10px] text-white"
                  : "h-5 w-5 border border-[var(--border)] bg-[var(--surface)] text-[10px] text-[var(--dim)]"
            }`}
            style={{ left: `${pct(sx)}%`, top: `${pct(sy)}%` }}
          >
            {state === "active" && (
              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--shu)] opacity-30" />
            )}
            <span className="relative">{i + 1}</span>
          </span>
        );
      })}
    </div>
  );
}

export function KanaDetail({
  kana,
  list,
  progress,
  onClose,
  onNavigate,
  onWrite,
}: {
  kana: Kana;
  list: Kana[];
  progress: Progress;
  onClose: () => void;
  onNavigate: (k: Kana) => void;
  onWrite: (k: Kana) => void;
}) {
  const idx = list.findIndex((k) => kanaKey(k) === kanaKey(kana));
  const prev = idx > 0 ? list[idx - 1] : undefined;
  const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : undefined;
  const key = `kana:${kanaKey(kana)}`;
  const hafal = progress.map.get(key) === "hafal";
  const steps = strokeSteps(kana);

  // Contoh menulis diputar otomatis begitu detail dibuka (termasuk saat
  // berpindah ke huruf sebelumnya/berikutnya): satu goresan digambar,
  // jeda sebentar, lanjut goresan berikutnya, sampai hurufnya utuh.
  // Pengguna yang memilih gerak dikurangi tidak diputar otomatis;
  // tombol "Putar contoh" tetap bisa dipakai manual.
  const [demoStep, setDemoStep] = useState<number | null>(null);
  const [demoDone, setDemoDone] = useState(false);
  useEffect(() => {
    setDemoDone(false);
    setDemoStep(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Jeda singkat supaya panel detailnya selesai muncul dulu.
    const timer = window.setTimeout(() => setDemoStep(0), 400);
    return () => window.clearTimeout(timer);
  }, [kana.k, kana.script]);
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

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 sm:items-center" role="dialog" aria-label={`Detail huruf ${kana.k}`}>
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-[var(--surface)] p-4 pb-safe shadow-2xl sm:rounded-[28px] sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
            {kana.script === "hiragana" ? "Hiragana" : "Katakana"} · {KIND_LABEL[kana.kind]}
          </span>
          <button type="button" aria-label="Tutup detail huruf" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface2)]">
            <X size={19} />
          </button>
        </div>

        <div className="flex items-stretch gap-3 sm:gap-4">
          <div className="flex w-32 shrink-0 flex-col gap-2 sm:w-44">
            <div className="genkou relative aspect-square w-full overflow-hidden rounded-2xl border-2 border-[var(--grid)] bg-[var(--surface)]">
              {/* Hurufnya digambar dari jalur goresannya sendiri, jadi nomor
                  dan panahnya selalu tepat di atas bentuk hurufnya. Saat
                  contoh diputar, goresan aktif menggambar dirinya sendiri. */}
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
                if (demoStep !== null) {
                  setDemoStep(null);
                } else {
                  setDemoDone(false);
                  setDemoStep(0);
                }
              }}
              aria-pressed={demoStep !== null}
              aria-label={
                demoStep !== null
                  ? `Berhenti memutar contoh menulis huruf ${kana.k}`
                  : `Putar contoh menulis huruf ${kana.k}`
              }
              className={`btn w-full px-2 py-2 text-[13px] whitespace-nowrap sm:text-sm ${
                demoStep !== null ? "btn-shu" : "btn-primary"
              }`}
            >
              {demoStep !== null ? <Square size={15} /> : <Play size={15} />}
              {demoStep !== null ? "Berhenti" : demoDone ? "Putar lagi" : "Putar contoh"}
            </button>
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-[var(--accent)]">{kana.r}</span>
              <SpeakButton text={kana.k} label={`Dengarkan bunyi huruf ${kana.k}`} />
            </div>
            <p className="text-sm text-[var(--dim)]">
              Cara membaca: <strong className="text-[var(--text)]">“{kana.r}”</strong>
              {kana.strokes > 0 && <> · {kana.strokes} goresan</>}
            </p>
            {kana.note && <p className="text-sm text-[var(--shu)]">{kana.note}</p>}
            <button
              type="button"
              onClick={() => progress.set(key, "kana", hafal ? null : "hafal")}
              className={`btn mt-2 px-4 py-2 text-sm ${hafal ? "btn-matcha" : "btn-soft"}`}
            >
              <Check size={16} /> {hafal ? "Sudah hafal" : "Tandai hafal"}
            </button>
          </div>
        </div>

        <h3 className="mt-5 mb-2 text-base font-bold">
          Cara menulis — {steps.length} goresan berurutan
        </h3>
        <p className="mb-2 text-sm text-[var(--dim)]">
          Contohnya diputar otomatis di huruf di atas. Nomor menunjukkan titik awal
          tiap goresan; ikuti panahnya sampai ujung goresan.
        </p>
        <ol className="space-y-1.5">
          {steps.map((s, i) => {
            const state =
              demoStep !== null
                ? i < demoStep
                  ? "done"
                  : i === demoStep
                    ? "active"
                    : "todo"
                : demoDone
                  ? "done"
                  : "todo";
            return (
              <li
                key={i}
                aria-current={state === "active" ? "step" : undefined}
                className={`flex items-start gap-2.5 rounded-xl px-2 py-1 text-sm ${
                  state === "active" ? "bg-[var(--shu-soft)] font-semibold" : ""
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    state === "done"
                      ? "bg-[var(--matcha)] text-white"
                      : state === "active"
                        ? "bg-[var(--shu)] text-white"
                        : "bg-[var(--surface2)] text-[var(--dim)]"
                  }`}
                >
                  {state === "done" ? <Check size={12} /> : i + 1}
                </span>
                <span>{s}</span>
              </li>
            );
          })}
        </ol>

        <h3 className="mt-5 mb-2 text-base font-bold">Contoh penggunaan</h3>
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--accent-soft)] p-4">
          <div className="min-w-0 flex-1">
            <p className="jp text-2xl font-semibold">{kana.ex[0]}</p>
            <p className="text-sm text-[var(--dim)]">
              {kana.ex[1]} · {kana.ex[2]}
            </p>
          </div>
          <SpeakButton text={kana.ex[0]} label={`Dengarkan contoh kata ${kana.ex[0]}`} />
        </div>

        <button
          type="button"
          onClick={() => onWrite(kana)}
          className="btn btn-primary mt-5 w-full px-5 py-3.5"
        >
          <PenLine size={18} /> Latihan menulis huruf ini
        </button>

        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            disabled={!prev}
            onClick={() => prev && onNavigate(prev)}
            className="hover-link inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[var(--accent)] disabled:opacity-30"
          >
            <ChevronLeft size={17} /> {prev ? <span className="jp">{prev.k}</span> : "Sebelumnya"}
          </button>
          <span className="text-xs text-[var(--dim)]">
            {idx + 1} / {list.length}
          </span>
          <button
            type="button"
            disabled={!next}
            onClick={() => next && onNavigate(next)}
            className="hover-link inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[var(--accent)] disabled:opacity-30"
          >
            {next ? <span className="jp">{next.k}</span> : "Berikutnya"} <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

type Stroke = { x: number; y: number }[];

/** Hasil pemeriksaan latihan menulis: kemiripan goresan dengan huruf acuan. */
export type WriteCheckResult = {
  /** Kemiripan 0–100%. */
  score: number;
  /** Persen bagian huruf yang tertutup goresan. */
  coverage: number;
  /** Persen goresan yang berada di jalur huruf. */
  precision: number;
  strokeCount: number;
  expectedStrokes: number;
  /** Lulus bila kemiripan minimal 80%. */
  passed: boolean;
};

/** Satu percobaan menulis yang sudah dinilai otomatis. */
export type WriteAttempt = {
  result: WriteCheckResult;
  /**
   * Berapa kali percobaan sebelumnya gagal di tahap ini (0 = lulus sekali
   * coba). Di mode drill, `onPass` hanya untuk tahap kanvas polos, jadi
   * ini kegagalan di tahap polos itu.
   */
  failures: number;
  /** Clue langkah panduan sedang ditampilkan (setelah 3 kali gagal). */
  clueShown: boolean;
};

/** Ambang lulus latihan menulis, dalam persen kemiripan. */
export const PASS_SCORE = 80;

/**
 * Setiap kelipatan percobaan gagal ini, satu langkah panduan berikutnya
 * dimunculkan sebagai clue (3× salah = langkah 1, 3× salah lagi =
 * langkah 2, dan seterusnya) — tidak langsung semua langkah sekaligus.
 */
export const CLUE_AFTER_FAILURES = 3;

const MASK_SIZE = 128;

function renderMask(draw: (ctx: CanvasRenderingContext2D, size: number) => void): Uint8Array {
  const canvas = document.createElement("canvas");
  canvas.width = MASK_SIZE;
  canvas.height = MASK_SIZE;
  const ctx = canvas.getContext("2d");
  const mask = new Uint8Array(MASK_SIZE * MASK_SIZE);
  if (!ctx) return mask;
  draw(ctx, MASK_SIZE);
  const pixels = ctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data;
  for (let i = 0; i < mask.length; i++) {
    mask[i] = (pixels[i * 4 + 3] ?? 0) > 40 ? 1 : 0;
  }
  return mask;
}

/**
 * Kanvas menulis dengan penilaian otomatis: begitu jumlah goresan
 * mencapai jumlah goresan yang perlu ditulis, kemiripannya langsung
 * dinilai. Selama goresannya masih kurang, berhenti/jeda menulis TIDAK
 * pernah memicu penilaian — pengguna bebas berpikir di antara goresan
 * tanpa tulisannya keburu dinilai dan diulang. Tulisan bergoresan kurang
 * (mis. dua goresan digabung jadi satu, atau ada goresan yang terlewat)
 * hanya dinilai bila pengguna sendiri menekan tombol "Periksa", supaya
 * tetap ada vonis dan kegagalannya terhitung menuju clue tanpa terjebak.
 * Di bawah 80% kanvas dikosongkan dan pengguna wajib mengulang tahap
 * yang sama.
 *
 * Mode drill (latihan satu huruf): menulisnya bertahap supaya tidak mudah
 * lupa. Tahap pertama menjiplak panduan huruf utuh; tahap berikutnya
 * langkah 1 sudah jadi dan pengguna melanjutkan langkah 2 sampai selesai
 * dari ingatan, lalu langkah 1–2 sudah jadi dan pengguna melanjutkan
 * sisanya, begitu seterusnya sampai semua langkah pernah dilanjutkan.
 * Terakhir kanvas polos: menulis ulang seluruh huruf tanpa panduan.
 * Di tahap tanpa panduan penuh, setiap 3 kali salah satu langkah panduan
 * berikutnya dimunculkan sebagai clue (langkah pertama yang belum
 * ditulisi dulu, lalu langkah sesudahnya), tidak langsung semuanya.
 * `onPass` hanya dipanggil setelah tahap kanvas polos lulus.
 *
 * Mode tes menulis (sesi/tes baris): langsung kanvas polos dari ingatan,
 * dengan clue langkah demi langkah yang sama setiap 3 kali salah.
 *
 * Tampilannya sengaja ringkas — judul kecil, titik goresan, kanvas, satu
 * baris status, dan tombol ikon kecil — supaya fokusnya ke menulis.
 */
export function WriteCanvas({
  kana,
  testMode,
  drill,
  onFail,
  onPass,
}: {
  kana: Kana;
  /**
   * Mode tes menulis: panduan goresan disembunyikan supaya bentuk hurufnya
   * tidak bocor — pengguna menulis dari ingatan bacaannya. Panduan baru
   * muncul sebagai clue langkah demi langkah setiap 3 kali gagal.
   */
  testMode?: boolean;
  /** Mode latihan bertahap satu huruf (lihat keterangan di atas). */
  drill?: boolean;
  onFail?: (attempt: WriteAttempt) => void;
  onPass?: (attempt: WriteAttempt) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [guide, setGuide] = useState(!testMode);
  // Langkah contoh animasi yang sedang diputar; null bila tidak memutar.
  const [demoStep, setDemoStep] = useState<number | null>(null);
  const [failures, setFailures] = useState(0);
  // Tahap drill saat ini: 0 = jiplak panduan utuh, 1..N-1 = langkah awal
  // sudah jadi lalu lanjutkan sisanya, N = kanvas polos.
  const [round, setRound] = useState(0);
  const [verdict, setVerdict] = useState<{
    type: "pass" | "fail";
    result: WriteCheckResult;
  } | null>(null);
  const [passed, setPassed] = useState(false);
  const [checking, setChecking] = useState(false);
  // Goresan disimpan di ref dan digambar langsung ke kanvas per segmen.
  // Jangan jadikan state + jangan atur ulang canvas.width/height tiap
  // gerakan jari: mengalokasikan ulang bitmap kanvas puluhan kali per detik
  // membuat webview perangkat lemah kedip/ngeblank hitam saat menulis.
  const strokesRef = useRef<Stroke[]>([]);
  const drawingRef = useRef<Stroke | null>(null);
  // Posisi kanvas dikunci selama satu goresan: bila halaman bergeser
  // sedikit di tengah menggores, tinta tidak melompat mengikuti geseran.
  const rectRef = useRef<DOMRect | null>(null);
  const sizeRef = useRef(0);
  const failuresRef = useRef(0);
  const passedRef = useRef(false);
  const verdictTimerRef = useRef<number | null>(null);
  const clearTimerRef = useRef<number | null>(null);
  const onFailRef = useRef(onFail);
  const onPassRef = useRef(onPass);

  useEffect(() => {
    onFailRef.current = onFail;
    onPassRef.current = onPass;
  });

  const steps = strokeSteps(kana);
  const totalStrokes = steps.length;
  const totalRounds = drill ? totalStrokes + 1 : 1;
  const isFinalRound = !drill || round >= totalStrokes;
  const isBlankRound = drill && round >= totalStrokes;
  // Langkah awal yang sudah jadi di tahap ini (0 di tahap jiplak & polos).
  const prefill = drill && round > 0 && round < totalStrokes ? round : 0;
  // Goresan yang perlu ditulis pengguna di tahap ini.
  const expectedStrokes = totalStrokes - prefill;
  const currentStep = Math.min(prefill + count, totalStrokes);
  // Clue langkah demi langkah: tiap 3 kali salah, satu langkah berikutnya
  // dimunculkan. Di tahap jiplak panduannya memang sudah utuh.
  const clueSteps = Math.floor(failures / CLUE_AFTER_FAILURES);
  const guideFrom = prefill;
  const guideUntil =
    drill && round === 0
      ? totalStrokes
      : testMode || drill
        ? Math.min(totalStrokes, prefill + clueSteps)
        : guide
          ? totalStrokes
          : 0;
  const clueShown = clueSteps > 0 && !(drill && round === 0);
  const guideVisible = prefill > 0 || guideUntil > guideFrom;
  // Selama hasil tahap ini tampil (gagal maupun lulus tahap antara) dan
  // setelah lulus final, kanvas dikunci: pengguna melihat dulu hasilnya,
  // lalu kanvas dikosongkan untuk ulangan/tahap berikutnya.
  const locked = passed || verdict !== null;

  const context = () => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return null;
    const size = wrap.clientWidth;
    if (size <= 0) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Ukuran bitmap hanya diubah bila kotak benar-benar berubah ukuran
    // (pertama tampil / rotasi / resize), bukan tiap goresan.
    if (size !== sizeRef.current || canvas.width !== Math.round(size * dpr)) {
      sizeRef.current = size;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dark = document.documentElement.dataset.theme === "dark";
    ctx.strokeStyle = dark ? "#eef0fa" : "#1a1d29";
    ctx.lineWidth = Math.max(6, size / 42);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    return { ctx, size };
  };

  const drawSegment = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const c = context();
    if (!c) return;
    c.ctx.beginPath();
    c.ctx.moveTo(from.x * c.size, from.y * c.size);
    // Segmen nol digambar sebagai titik (ketukan tanpa geser).
    c.ctx.lineTo(to.x * c.size + (from === to ? 0.1 : 0), to.y * c.size + (from === to ? 0.1 : 0));
    c.ctx.stroke();
  };

  // Gambar ulang seluruh goresan: hanya untuk urungkan/hapus/ganti
  // huruf/ubah ukuran/ganti tema, bukan selama jari bergerak.
  const redrawAll = () => {
    const c = context();
    if (!c) return;
    c.ctx.clearRect(0, 0, c.size, c.size);
    for (const stroke of strokesRef.current) {
      const first = stroke[0];
      if (!first) continue;
      c.ctx.beginPath();
      c.ctx.moveTo(first.x * c.size, first.y * c.size);
      if (stroke.length === 1) c.ctx.lineTo(first.x * c.size + 0.1, first.y * c.size + 0.1);
      for (const p of stroke.slice(1)) c.ctx.lineTo(p.x * c.size, p.y * c.size);
      c.ctx.stroke();
    }
  };

  const clearTimers = () => {
    if (verdictTimerRef.current !== null) window.clearTimeout(verdictTimerRef.current);
    if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    verdictTimerRef.current = null;
    clearTimerRef.current = null;
  };

  // Siapkan kanvas saat tampil dan bila kotaknya berubah ukuran.
  useEffect(() => {
    redrawAll();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (wrap.clientWidth > 0 && wrap.clientWidth !== sizeRef.current) {
        redrawAll();
      }
    });
    ro.observe(wrap);
    // Gambar ulang goresan bila mode tampilan diganti di Pengaturan
    // (data-theme di <html> berubah) supaya warna tintanya mengikuti.
    const themeObserver = new MutationObserver(() => redrawAll());
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => {
      ro.disconnect();
      themeObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset saat ganti huruf: percobaan dan clue mulai dari awal lagi.
  useEffect(() => {
    clearTimers();
    strokesRef.current = [];
    drawingRef.current = null;
    failuresRef.current = 0;
    passedRef.current = false;
    setCount(0);
    setDemoStep(null);
    setFailures(0);
    setRound(0);
    setVerdict(null);
    setPassed(false);
    setChecking(false);
    setGuide(!testMode);
    redrawAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kana.k, kana.script, testMode, drill]);

  useEffect(() => clearTimers, []);

  // Contoh animasi: gambar satu goresan, jeda, lanjut goresan berikutnya.
  // Hanya langkah yang panduannya sedang tampil yang diputar, supaya
  // contohnya tidak membocorkan langkah yang belum jadi clue.
  useEffect(() => {
    if (demoStep === null) return;
    const timer = window.setTimeout(() => {
      setDemoStep((s) => (s === null || s + 1 >= guideUntil ? null : s + 1));
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [demoStep, guideUntil]);

  const pos = (e: { clientX: number; clientY: number }, rect: DOMRect) => ({
    x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
  });

  // Kemiripan goresan dengan huruf acuan: huruf acuan dirender persis
  // seperti panduan di layar (jalur KanjiVG ditebalkan), goresan pengguna
  // dengan ketebalan pena yang sama, lalu dibandingkan dengan toleransi jarak.
  // Di tahap melanjutkan, acuannya hanya goresan yang belum jadi dan yang
  // dinilai hanya tulisan pengguna — langkah yang sudah jadi tidak ikut
  // mengangkat skor, jadi goresan terakhir tetap harus benar-benar ditulis.
  const computeResult = (strokes: Stroke[]): WriteCheckResult => {
    if (strokes.length === 0) {
      return {
        score: 0, coverage: 0, precision: 0,
        strokeCount: 0, expectedStrokes, passed: false,
      };
    }
    const reference = renderMask((ctx, size) => {
      ctx.strokeStyle = "#000";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.scale(size / GUIDE_SPAN, size / GUIDE_SPAN);
      ctx.translate(-GUIDE_MIN, -GUIDE_MIN);
      for (const stroke of guideStrokes(kana).slice(prefill)) {
        ctx.save();
        ctx.translate(stroke.dx, stroke.dy);
        ctx.scale(stroke.scale, stroke.scale);
        ctx.lineWidth = GUIDE_STROKE_WIDTH / stroke.scale;
        ctx.stroke(new Path2D(stroke.d));
        ctx.restore();
      }
    });
    const user = renderMask((ctx, size) => {
      ctx.strokeStyle = "#000";
      ctx.lineWidth = size / 42;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const stroke of strokes) {
        const first = stroke[0];
        if (!first) continue;
        ctx.beginPath();
        ctx.moveTo(first.x * size, first.y * size);
        if (stroke.length === 1) ctx.lineTo(first.x * size + 0.1, first.y * size + 0.1);
        for (const p of stroke.slice(1)) ctx.lineTo(p.x * size, p.y * size);
        ctx.stroke();
      }
    });
    const { score, coverage, precision } = scoreMasks(reference, user, MASK_SIZE);
    return {
      score,
      coverage,
      precision,
      strokeCount: strokes.length,
      expectedStrokes,
      passed: score >= PASS_SCORE,
    };
  };

  const failAttempt = (result: WriteCheckResult) => {
    const nextFailures = failuresRef.current + 1;
    failuresRef.current = nextFailures;
    setFailures(nextFailures);
    setChecking(false);
    setVerdict({ type: "fail", result });
    // Clue baru muncul tiap kelipatan 3 kali salah: satu langkah berikutnya
    // saja (langkah pertama yang belum ditulisi, lalu sesudahnya).
    const revealed = Math.floor(nextFailures / CLUE_AFTER_FAILURES);
    const newClueStep =
      nextFailures % CLUE_AFTER_FAILURES === 0 &&
      !(drill && round === 0) &&
      prefill + revealed <= totalStrokes
        ? prefill + revealed - 1
        : null;
    onFailRef.current?.({
      result,
      failures: nextFailures,
      clueShown: revealed > 0 && !(drill && round === 0),
    });
    // Tampilkan dulu tulisan yang salah beserta skornya sebentar, lalu
    // kosongkan kanvasnya: percobaan berikutnya mulai dari bersih di tahap
    // yang sama dan tidak ada jalan untuk lanjut sebelum tulisannya benar.
    clearTimerRef.current = window.setTimeout(() => {
      clearTimerRef.current = null;
      strokesRef.current = [];
      drawingRef.current = null;
      setCount(0);
      setVerdict(null);
      redrawAll();
      // Clue langkah baru muncul: putar contoh langkah itu sekali supaya
      // cara menulisnya langsung terlihat.
      if (
        newClueStep !== null &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setDemoStep(newClueStep);
      }
    }, 1200);
  };

  const passAttempt = (result: WriteCheckResult) => {
    setChecking(false);
    setVerdict({ type: "pass", result });
    if (!isFinalRound) {
      // Lulus tahap antara: tampilkan hasilnya sebentar, lalu kosongkan
      // kanvas dan naik ke tahap berikutnya (langkah awal yang sudah jadi
      // bertambah satu, atau terakhir kanvas polos). Kegagalan dihitung
      // ulang per tahap, jadi clue tahap berikutnya mulai dari awal lagi.
      clearTimerRef.current = window.setTimeout(() => {
        clearTimerRef.current = null;
        strokesRef.current = [];
        drawingRef.current = null;
        failuresRef.current = 0;
        setCount(0);
        setFailures(0);
        setDemoStep(null);
        setVerdict(null);
        setRound((r) => r + 1);
        redrawAll();
      }, 1000);
      return;
    }
    passedRef.current = true;
    setPassed(true);
    onPassRef.current?.({
      result,
      failures: failuresRef.current,
      clueShown:
        Math.floor(failuresRef.current / CLUE_AFTER_FAILURES) > 0 &&
        !(drill && round === 0),
    });
  };

  /**
   * Penilaian otomatis setelah satu goresan selesai — HANYA bila jumlah
   * goresan sudah mencapai jumlah goresan yang perlu ditulis di tahap
   * ini. Hasilnya keluar setelah jeda singkat (pengguna yang masih mau
   * menambah goresan koreksi cukup langsung menulis lagi dan
   * penilaiannya dibatalkan).
   *
   * Bila goresannya masih kurang, tidak ada penilaian otomatis sama
   * sekali, berapa lama pun pengguna berhenti: jeda berpikir di antara
   * goresan bukan tanda selesai menulis, dan menilai di tengah jalan
   * membuat tulisan yang belum lengkap keburu gagal lalu diulang.
   * Tulisan bergoresan kurang hanya dinilai lewat tombol "Periksa"
   * (`checkNow`), yang ditekan pengguna sendiri bila merasa sudah
   * selesai — vonis dan hitungan kegagalan menuju clue tetap jalan
   * tanpa pengguna terjebak.
   */
  const scheduleCheck = () => {
    if (passedRef.current) return;
    if (verdictTimerRef.current !== null) window.clearTimeout(verdictTimerRef.current);
    verdictTimerRef.current = null;
    if (strokesRef.current.length < expectedStrokes) {
      setChecking(false);
      return;
    }
    setChecking(true);
    verdictTimerRef.current = window.setTimeout(() => {
      verdictTimerRef.current = null;
      if (passedRef.current || strokesRef.current.length < expectedStrokes) return;
      const result = computeResult(strokesRef.current);
      if (result.passed) passAttempt(result);
      else failAttempt(result);
    }, 700);
  };

  // Penilaian manual dari tombol "Periksa": satu-satunya jalan menilai
  // tulisan yang goresannya masih kurang dari jumlah baku.
  const checkNow = () => {
    if (passedRef.current || locked || strokesRef.current.length === 0) return;
    if (verdictTimerRef.current !== null) window.clearTimeout(verdictTimerRef.current);
    verdictTimerRef.current = null;
    setDemoStep(null);
    const result = computeResult(strokesRef.current);
    if (result.passed) passAttempt(result);
    else failAttempt(result);
  };

  const cancelCheck = () => {
    if (verdictTimerRef.current !== null) window.clearTimeout(verdictTimerRef.current);
    verdictTimerRef.current = null;
    setChecking(false);
  };

  const commit = (next: Stroke[]) => {
    strokesRef.current = next;
    setCount(next.length);
    setDemoStep(null);
    redrawAll();
    scheduleCheck();
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = null;
    rectRef.current = null;
    setCount(strokesRef.current.length);
    // Selesai satu goresan: penilaian otomatis hanya jalan bila jumlah
    // goresannya sudah lengkap (lihat scheduleCheck). Goresan yang masih
    // kurang tidak dinilai walau pengguna jeda lama.
    scheduleCheck();
  };

  const clueRange =
    guideUntil - guideFrom > 1
      ? `langkah ${guideFrom + 1}–${guideUntil}`
      : `langkah ${guideFrom + 1}`;
  const nextClueIn = CLUE_AFTER_FAILURES - (failures % CLUE_AFTER_FAILURES);
  const clueCountdown =
    (drill || testMode) && guideUntil < totalStrokes
      ? ` · clue langkah ${guideUntil + 1} muncul setelah ${nextClueIn}× salah lagi`
      : "";
  const status = verdict
    ? verdict.type === "pass"
      ? {
          icon: <Check size={16} />,
          text: isFinalRound
            ? `${verdict.result.score}% — Benar!`
            : `${verdict.result.score}% — Benar! Lanjut tahap berikutnya…`,
          cls: "text-[var(--matcha-deep)]",
        }
      : {
          icon: <X size={16} />,
          text:
            verdict.result.strokeCount < verdict.result.expectedStrokes
              ? `${verdict.result.score}% — Belum benar, baru ${verdict.result.strokeCount} dari ${verdict.result.expectedStrokes} goresan yang perlu ditulis. Ulangi tulisannya`
              : `${verdict.result.score}% — Belum benar, ulangi tulisannya`,
          cls: "text-[var(--shu)]",
        }
    : checking
      ? { icon: null, text: "Memeriksa tulisanmu…", cls: "text-[var(--dim)]" }
      : count > 0
        ? {
            icon: null,
            // Goresan masih kurang: ajak melanjutkan; penilaian hanya
            // jalan otomatis setelah goresannya lengkap, atau manual
            // lewat tombol Periksa bila pengguna merasa sudah selesai.
            text:
              count < expectedStrokes
                ? `Goresan ${count} dari ${expectedStrokes} — lanjutkan menulisnya`
                : `Goresan ${count} dari ${expectedStrokes}`,
            cls: "text-[var(--dim)]",
          }
        : clueShown
          ? {
              icon: <Lightbulb size={16} />,
              text: `Clue ${clueRange} muncul — ikuti bentuknya, lalu tulis lagi${clueCountdown}`,
              cls: "text-[var(--gold)]",
            }
          : failures > 0
            ? {
                icon: null,
                text: `Percobaan ke-${failures + 1} — tulis lagi sampai benar${clueCountdown}`,
                cls: "text-[var(--dim)]",
              }
            : {
                icon: null,
                text:
                  drill && round === 0
                    ? "Ikuti panduan dan nomor urut goresannya — dinilai otomatis setelah goresannya lengkap"
                    : prefill > 0
                      ? `Langkah ${prefill === 1 ? "1" : `1–${prefill}`} sudah jadi — lanjutkan langkah ${prefill + 1} sampai selesai dari ingatan`
                      : isBlankRound
                        ? `Kanvas polos — tulis ulang huruf “${kana.r}” tanpa panduan`
                        : testMode
                          ? "Tulis hurufnya dari ingatan — dinilai otomatis setelah goresannya lengkap"
                          : "Dinilai otomatis setelah goresannya lengkap",
                cls: "text-[var(--dim)]",
              };

  const iconBtn =
    "icon-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-[var(--dim)] disabled:opacity-35";

  return (
    <div
      className={`mx-auto w-full max-w-[560px] overflow-hidden rounded-[28px] border-2 bg-[var(--surface)] shadow-[0_16px_30px_-16px_var(--shadow)] ${
        verdict?.type === "pass"
          ? "border-[var(--matcha)]"
          : verdict?.type === "fail"
            ? "session-shake border-[var(--shu)]"
            : clueShown
              ? "border-[var(--gold)]"
              : "border-[var(--grid)]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-2.5 pb-1">
        <p className="flex min-w-0 items-center gap-1.5 text-sm font-bold">
          {clueShown && !passed ? (
            <>
              <Lightbulb size={16} className="shrink-0 text-[var(--gold)]" />
              Clue {clueRange}
            </>
          ) : drill && round === 0 ? (
            <>
              Jiplak <span className="jp text-base">{kana.k}</span>
              <span className="font-semibold text-[var(--dim)]">({kana.r})</span>
            </>
          ) : prefill > 0 ? (
            <>Lanjutkan dari langkah {prefill + 1}</>
          ) : isBlankRound ? (
            <>
              Kanvas polos
              <span className="font-semibold text-[var(--dim)]">tulis “{kana.r}”</span>
            </>
          ) : testMode ? (
            "Tulis dari ingatanmu"
          ) : (
            <>
              Tulis <span className="jp text-base">{kana.k}</span>
              <span className="font-semibold text-[var(--dim)]">({kana.r})</span>
            </>
          )}
          {failures > 0 && !passed && (
            <span className="shrink-0 rounded-full bg-[var(--shu-soft)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--shu)]">
              Salah {failures}×
            </span>
          )}
        </p>
        <span
          className="flex shrink-0 items-center gap-1"
          role="img"
          aria-label={`Goresan ${Math.min(prefill + count, totalStrokes)} dari ${totalStrokes}`}
        >
          {steps.map((_, i) => (
            <span
              key={i}
              aria-hidden
              className={`h-2 w-2 rounded-full ${
                passed || i < prefill + count
                  ? i < prefill
                    ? "bg-[var(--accent)]"
                    : "bg-[var(--matcha)]"
                  : "bg-[var(--border)]"
              }`}
            />
          ))}
        </span>
      </div>
      {drill && (
        <div className="px-4 pb-2.5">
          <div
            className="flex gap-1"
            role="progressbar"
            aria-valuenow={round + 1}
            aria-valuemin={1}
            aria-valuemax={totalRounds}
            aria-label={`Tahap menulis ${round + 1} dari ${totalRounds}`}
          >
            {Array.from({ length: totalRounds }, (_, i) => (
              <span
                key={i}
                aria-hidden
                className={`h-1.5 flex-1 rounded-full ${
                  passed || i < round
                    ? "bg-[var(--matcha)]"
                    : i === round
                      ? "bg-[var(--shu)]"
                      : "bg-[var(--border)]"
                }`}
              />
            ))}
          </div>
          <p className="mt-1.5 text-xs font-semibold text-[var(--dim)]">
            Tahap {round + 1} dari {totalRounds} ·{" "}
            {round === 0
              ? "menjiplak panduan hurufnya"
              : isBlankRound
                ? "tes menulis ulang tanpa panduan"
                : `langkah ${prefill === 1 ? "1" : `1–${prefill}`} sudah jadi, lanjutkan sisanya`}
          </p>
        </div>
      )}

      <div ref={wrapRef} className="genkou relative aspect-square w-full overflow-hidden bg-[var(--surface)]">
        {/* Urutan layer: panduan huruf yang benar di bawah (z-10 di
            StrokeGuide), tinta tulisan pengguna paling atas (z-20).
            Kanvasnya transparan, jadi panduan tetap terlihat di bagian
            yang belum ditulisi dan tertutup tinta di bagian yang sudah. */}
        {guideVisible && (
          <StrokeGuide
            kana={kana}
            current={currentStep}
            demoStep={demoStep}
            prefillCount={prefill}
            guideFrom={guideFrom}
            guideUntil={guideUntil}
          />
        )}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            isBlankRound || testMode
              ? `Area ${isBlankRound ? "kanvas polos" : "tes menulis"}. Gambar huruf yang dibaca ${kana.r} dengan jari atau mouse${clueShown ? `, mengikuti clue ${clueRange}` : " dari ingatanmu"}. Hasilnya dinilai otomatis setelah jumlah goresannya lengkap.`
              : prefill > 0
                ? `Area latihan menulis tahap ${round + 1} dari ${totalRounds}. Langkah ${prefill === 1 ? "1" : `1 sampai ${prefill}`} sudah jadi; lanjutkan langkah ${prefill + 1} sampai selesai dengan jari atau mouse. Hasilnya dinilai otomatis setelah jumlah goresannya lengkap.`
                : `Area latihan menulis huruf ${kana.k}. Gambar dengan jari atau mouse mengikuti nomor urut goresan. Hasilnya dinilai otomatis setelah jumlah goresannya lengkap.`
          }
          className="absolute inset-0 z-20 h-full w-full touch-none select-none"
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (drawingRef.current || locked) return;
            cancelCheck();
            setDemoStep(null);
            try {
              (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
            } catch {
              // Pointer sudah lepas; menggambar tetap jalan tanpa capture.
            }
            const rect = (e.currentTarget as HTMLCanvasElement).getBoundingClientRect();
            rectRef.current = rect;
            const p = pos(e, rect);
            drawingRef.current = [p];
            strokesRef.current = [...strokesRef.current, drawingRef.current];
            // Jumlah goresan & nomor langkah baru berpindah saat jari
            // diangkat (goresan selesai), bukan saat baru menyentuh:
            // berpindah di tengah goresan membuat panduan dan teks
            // langkah berubah di bawah jari yang sedang menggambar.
            drawSegment(p, p);
          }}
          onPointerMove={(e) => {
            const stroke = drawingRef.current;
            const rect = rectRef.current;
            if (!stroke || !rect) return;
            const events =
              typeof e.nativeEvent.getCoalescedEvents === "function"
                ? e.nativeEvent.getCoalescedEvents()
                : [e.nativeEvent];
            for (const ev of events.length > 0 ? events : [e.nativeEvent]) {
              const p = pos(ev, rect);
              const last = stroke[stroke.length - 1] as { x: number; y: number };
              // Lewati titik yang terlalu rapat agar goresan tetap ringan.
              if (Math.hypot(p.x - last.x, p.y - last.y) < 0.0035) continue;
              stroke.push(p);
              drawSegment(last, p);
            }
          }}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
      </div>

      <div className="flex items-center gap-1.5 px-3 py-2">
        <p
          role="status"
          className={`flex min-w-0 flex-1 items-center gap-1.5 text-sm font-semibold ${status.cls}`}
        >
          {status.icon}
          <span className="min-w-0">{status.text}</span>
        </p>
        {count > 0 && count < expectedStrokes && !locked && (
          // Jalan keluar manual untuk tulisan bergoresan kurang: hanya
          // pengguna yang menekan ini yang memicu penilaian sebelum
          // goresannya lengkap — jeda menulis tidak pernah memicunya.
          <button
            type="button"
            onClick={checkNow}
            aria-label={`Periksa tulisan sekarang, baru ${count} dari ${expectedStrokes} goresan`}
            title="Sudah selesai? Periksa sekarang"
            className="btn btn-soft shrink-0 px-3 py-2 text-sm"
          >
            <Check size={16} /> Periksa
          </button>
        )}
        {guideUntil > guideFrom && (
          <button
            type="button"
            disabled={locked}
            onClick={() => {
              // Memutar contoh berarti belum selesai menulis: batalkan
              // penilaian otomatis yang sedang menunggu. Contohnya hanya
              // memutar langkah yang panduannya sedang tampil.
              cancelCheck();
              setDemoStep(demoStep !== null ? null : guideFrom);
            }}
            aria-pressed={demoStep !== null}
            aria-label={demoStep !== null ? "Berhenti memutar contoh goresan" : "Putar contoh goresan"}
            title={demoStep !== null ? "Berhenti" : "Putar contoh"}
            className={iconBtn}
          >
            {demoStep !== null ? <Square size={16} /> : <Play size={16} />}
          </button>
        )}
        {!testMode && !drill && !clueShown && (
          <button
            type="button"
            disabled={locked}
            onClick={() => {
              cancelCheck();
              setGuide((g) => !g);
              setDemoStep(null);
            }}
            aria-pressed={guide}
            aria-label={guide ? "Sembunyikan panduan goresan" : "Tampilkan panduan goresan"}
            title="Panduan"
            className={iconBtn}
          >
            {guide ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
        <button
          type="button"
          disabled={locked || count === 0}
          onClick={() => commit(strokesRef.current.slice(0, -1))}
          aria-label="Urungkan goresan terakhir"
          title="Urungkan"
          className={iconBtn}
        >
          <Undo2 size={17} />
        </button>
        <button
          type="button"
          disabled={locked || count === 0}
          onClick={() => commit([])}
          aria-label="Hapus semua goresan"
          title="Hapus semua"
          className={iconBtn}
        >
          <Eraser size={17} />
        </button>
      </div>
      <p className="px-4 pb-2 text-right text-[10px] text-[var(--dim)]">
        Jalur goresan:{" "}
        <a
          href="http://kanjivg.tagaini.net"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-[var(--accent)] underline"
        >
          KanjiVG
        </a>{" "}
        (CC BY-SA 3.0)
      </p>
    </div>
  );
}
