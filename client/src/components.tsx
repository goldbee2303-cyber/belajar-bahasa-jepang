import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Eraser, Eye, EyeOff, Gauge, Loader2, PenLine, Play, Square, Turtle, Undo2, Volume2, X } from "lucide-react";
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

  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        aria-label={label}
        data-audio-state={state}
        onClick={(e) => {
          e.stopPropagation();
          setState("loading");
          cancelRef.current = playJapanese(text, {
            onPlaying: () => setState("playing"),
            onEnd: () => setState("idle"),
            onError: () => setState("error"),
          });
        }}
        className={`inline-flex shrink-0 items-center justify-center rounded-full transition-transform active:scale-90 ${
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
    `inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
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
}: {
  kana: Kana;
  /** Indeks goresan yang sedang dikerjakan; sama dengan jumlah goresan bila semua selesai. */
  current: number;
  demoStep?: number | null;
  guideStroke?: string;
  guideOpacity?: number;
  /** Tampilkan panah di semua goresan (detail huruf), bukan hanya yang aktif. */
  showAllArrows?: boolean;
}) {
  const strokes = guideStrokes(kana);
  if (strokes.length === 0) return null;
  const active = demoStep ?? current;
  const pct = (v: number) => ((v - GUIDE_MIN) / GUIDE_SPAN) * 100;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <svg viewBox={GUIDE_VIEWBOX} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
        {/* Huruf panduannya: jalur goresan yang sama, ditebalkan. */}
        {strokes.map((stroke, i) => (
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
        ))}
        {/* Jalur arah tiap goresan, tepat di garis tengah hurufnya. */}
        {strokes.map((stroke, i) => {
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
        const state = i < active ? "done" : i === active ? "active" : "todo";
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
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[var(--accent)] disabled:opacity-30"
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
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[var(--accent)] disabled:opacity-30"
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

export type WriteCanvasHandle = {
  check: () => WriteCheckResult;
};

/** Ambang lulus latihan menulis, dalam persen kemiripan. */
export const PASS_SCORE = 80;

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

export const WriteCanvas = forwardRef<
  WriteCanvasHandle,
  {
    kana: Kana;
    onStrokeCount?: (n: number) => void;
    /** Tombol utama di kaki kanvas, supaya selalu terjangkau jempol. */
    onCheck?: () => void;
    onFinish?: () => void;
    canFinish?: boolean;
  }
>(function WriteCanvas({ kana, onStrokeCount, onCheck, onFinish, canFinish }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [guide, setGuide] = useState(true);
  // Langkah contoh animasi yang sedang diputar; null bila tidak memutar.
  const [demoStep, setDemoStep] = useState<number | null>(null);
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

  const steps = strokeSteps(kana);
  const currentStep = Math.min(count, steps.length);
  const shownStep = demoStep ?? currentStep;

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
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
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
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => redrawAll();
    mq.addEventListener?.("change", onScheme);
    return () => {
      ro.disconnect();
      mq.removeEventListener?.("change", onScheme);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset saat ganti huruf
  useEffect(() => {
    strokesRef.current = [];
    drawingRef.current = null;
    setCount(0);
    setDemoStep(null);
    onStrokeCount?.(0);
    redrawAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kana.k, kana.script]);

  // Contoh animasi: gambar satu goresan, jeda, lanjut goresan berikutnya.
  useEffect(() => {
    if (demoStep === null) return;
    const timer = window.setTimeout(() => {
      setDemoStep((s) => (s === null || s + 1 >= steps.length ? null : s + 1));
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [demoStep, steps.length]);

  const pos = (e: { clientX: number; clientY: number }, rect: DOMRect) => ({
    x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
  });

  const commit = (next: Stroke[]) => {
    strokesRef.current = next;
    setCount(next.length);
    setDemoStep(null);
    onStrokeCount?.(next.length);
    redrawAll();
  };

  // Periksa kemiripan: huruf acuan dirender persis seperti panduan di layar,
  // goresan pengguna dirender dengan ketebalan pena yang sama seperti di
  // layar, lalu keduanya dibandingkan dengan toleransi jarak.
  useImperativeHandle(ref, () => ({
    check: (): WriteCheckResult => {
      const strokes = strokesRef.current;
      const expectedStrokes = strokeSteps(kana).length;
      if (strokes.length === 0) {
        return { score: 0, coverage: 0, precision: 0, strokeCount: 0, expectedStrokes, passed: false };
      }
      // Huruf acuan = huruf panduan yang sama persis dengan yang tampil:
      // jalur goresan KanjiVG ditebalkan, dipetakan dari kotak pandang
      // panduan ke masker penilaian.
      const reference = renderMask((ctx, size) => {
        ctx.strokeStyle = "#000";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.scale(size / GUIDE_SPAN, size / GUIDE_SPAN);
        ctx.translate(-GUIDE_MIN, -GUIDE_MIN);
        for (const stroke of guideStrokes(kana)) {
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
    },
  }));

  // Lebar penuh, sejajar dengan card pemilih huruf di atasnya.
  return (
    <div className="w-full overflow-hidden rounded-[28px] border-2 border-[var(--grid)] bg-[var(--surface)] shadow-[0_16px_30px_-16px_var(--shadow)]">
      {/* Langkah yang sedang dikerjakan, menempel langsung di atas kanvas */}
      <div className="border-b border-[var(--border)] bg-[var(--surface2)] px-4 py-3">
        <div className="flex items-center gap-1.5" aria-hidden>
          {steps.map((_, i) => (
            <span
              key={i}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                i < shownStep
                  ? "bg-[var(--matcha)] text-white"
                  : i === shownStep
                    ? "bg-[var(--shu)] text-white ring-4 ring-[var(--shu-soft)]"
                    : "bg-[var(--surface)] text-[var(--dim)]"
              }`}
            >
              {i < shownStep ? <Check size={14} /> : i + 1}
            </span>
          ))}
          <span className="ml-auto shrink-0 rounded-full bg-[var(--surface)] px-2.5 py-1 text-xs font-bold text-[var(--dim)]">
            Goresanmu {count}/{steps.length}
          </span>
        </div>
        {/* Tinggi tetap: teks langkah berganti tiap goresan, dan tanpa ini
            kanvas di bawahnya ikut naik-turun di tengah menggores. */}
        <p role="status" className="mt-2 min-h-[60px] text-sm leading-snug sm:min-h-[42px]">
          {shownStep < steps.length ? (
            <>
              <strong>
                {demoStep !== null ? "Contoh goresan" : "Goresan"} ke-{shownStep + 1} dari{" "}
                {steps.length}:
              </strong>{" "}
              {steps[shownStep]}
              {demoStep === null && (
                <span className="text-[var(--dim)]">
                  {" "}
                  Mulai dari nomor {shownStep + 1} di kanvas, ikuti panahnya.
                </span>
              )}
            </>
          ) : (
            <>
              <strong>Semua {steps.length} goresan selesai.</strong> Tekan “Periksa goresan”
              untuk melihat kemiripannya.
            </>
          )}
        </p>
      </div>

      <div ref={wrapRef} className="genkou relative aspect-square w-full overflow-hidden bg-[var(--surface)]">
        {/* Urutan layer: panduan huruf yang benar di bawah (z-10 di
            StrokeGuide), tinta tulisan pengguna paling atas (z-20).
            Kanvasnya transparan, jadi panduan tetap terlihat di bagian
            yang belum ditulisi dan tertutup tinta di bagian yang sudah. */}
        {guide && <StrokeGuide kana={kana} current={currentStep} demoStep={demoStep} />}
        <canvas
          ref={canvasRef}
          aria-label={`Area latihan menulis huruf ${kana.k}. Gambar dengan jari atau mouse mengikuti nomor urut goresan.`}
          className="absolute inset-0 z-20 h-full w-full touch-none select-none"
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (drawingRef.current) return;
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
          onPointerUp={() => {
            if (!drawingRef.current) return;
            drawingRef.current = null;
            rectRef.current = null;
            setCount(strokesRef.current.length);
            onStrokeCount?.(strokesRef.current.length);
          }}
          onPointerCancel={() => {
            if (!drawingRef.current) return;
            drawingRef.current = null;
            rectRef.current = null;
            setCount(strokesRef.current.length);
            onStrokeCount?.(strokesRef.current.length);
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-[var(--border)] p-3 sm:grid-cols-3">
        {onCheck && (
          <button type="button" onClick={onCheck} className="btn btn-primary min-h-11 px-2 py-2.5 text-[13px] whitespace-nowrap sm:px-3 sm:text-sm">
            Periksa goresan
          </button>
        )}
        {onFinish && (
          <button
            type="button"
            aria-label="Selesai, huruf berikutnya"
            onClick={onFinish}
            disabled={!canFinish}
            className="btn btn-matcha min-h-11 px-2 py-2.5 text-[13px] whitespace-nowrap disabled:opacity-40 sm:px-3 sm:text-sm"
          >
            Selesai, lanjut
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (demoStep !== null) {
              setDemoStep(null);
            } else {
              setGuide(true);
              setDemoStep(0);
            }
          }}
          aria-pressed={demoStep !== null}
          aria-label={demoStep !== null ? "Berhenti memutar contoh goresan" : "Putar contoh goresan"}
          className={`btn min-h-11 px-2 py-2.5 text-[13px] whitespace-nowrap sm:px-3 sm:text-sm ${demoStep !== null ? "btn-shu" : "btn-primary"}`}
        >
          {demoStep !== null ? <Square size={16} /> : <Play size={16} />}
          {demoStep !== null ? "Berhenti" : "Putar contoh"}
        </button>
        <button
          type="button"
          onClick={() => commit(strokesRef.current.slice(0, -1))}
          disabled={count === 0}
          className="btn btn-soft min-h-11 px-2 py-2.5 text-[13px] whitespace-nowrap disabled:opacity-40 sm:px-3 sm:text-sm"
        >
          <Undo2 size={16} /> Urungkan
        </button>
        <button
          type="button"
          onClick={() => commit([])}
          disabled={count === 0}
          className="btn btn-soft min-h-11 px-2 py-2.5 text-[13px] whitespace-nowrap disabled:opacity-40 sm:px-3 sm:text-sm"
        >
          <Eraser size={16} /> Hapus semua
        </button>
        <button
          type="button"
          onClick={() => {
            setGuide((g) => !g);
            setDemoStep(null);
          }}
          aria-pressed={guide}
          aria-label={guide ? "Sembunyikan panduan goresan" : "Tampilkan panduan goresan"}
          className="btn btn-soft min-h-11 px-2 py-2.5 text-[13px] whitespace-nowrap sm:px-3 sm:text-sm"
        >
          {guide ? <EyeOff size={16} /> : <Eye size={16} />} Panduan
        </button>
      </div>
      <p className="border-t border-[var(--border)] px-3 py-1.5 text-center text-[11px] text-[var(--dim)]">
        Jalur urutan goresan:{" "}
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
});
