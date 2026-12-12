// Peta petualangan (roadmap) ala game level: jalur berliku di kiri dengan
// node level/quest, kartu materi di kanan tiap node. Kemajuannya dihitung
// dari progres belajar yang sebenarnya. Di beranda peta ini tersembunyi
// di balik tombol "Mulai belajar" — baru tampil setelah tombolnya diketuk.

import type { ReactNode } from "react";
import { Check, Layers, Lock, PenLine, Star, Trophy } from "lucide-react";
import { BABS } from "./data/modul";
import type { LearnStats } from "./game";
import type { Progress } from "./lib";

type Node = {
  id: string;
  kind: "level" | "quest" | "final";
  icon: ReactNode;
  title: string;
  desc: string;
  done: number;
  total: number;
  color: string;
  deep: string;
  action: () => void;
};

function starsFor(node: Node): number {
  const pct = node.total ? node.done / node.total : 0;
  if (pct >= 1) return 3;
  if (pct >= 0.6) return 2;
  if (pct >= 0.3) return 1;
  return 0;
}

const INDIGO = { color: "#3549b8", deep: "#1a2568" };
const SHU = { color: "#e4572e", deep: "#b93f1c" };
const GOLD = { color: "#d98a1f", deep: "#9a5f10" };
const VIOLET = { color: "#7a4fb5", deep: "#53327e" };
const MATCHA = { color: "#2f8f5b", deep: "#1f6b41" };

export function Roadmap({ progress, stats, onDeck, onWrite, onBab, onHuruf }: {
  progress: Progress;
  stats: LearnStats;
  onDeck: (id: string) => void;
  onWrite: () => void;
  onBab: (n: number) => void;
  onHuruf: () => void;
}) {
  const babInRange = (from: number, to: number) =>
    BABS.filter((b) => b.bab >= from && b.bab <= to && progress.map.get(`bab:${b.bab}`) === "selesai").length;
  const nextBabInRange = (from: number, to: number) =>
    BABS.find((b) => b.bab >= from && b.bab <= to && progress.map.get(`bab:${b.bab}`) !== "selesai")?.bab ?? from;

  const kanaIcon = (k: string) => <span className="jp">{k}</span>;
  const nodes: Node[] = [
    {
      id: "hira", kind: "level", icon: kanaIcon("あ"), title: "Hiragana dasar",
      desc: "46 huruf pertama", done: stats.hiraLearned, total: 46,
      ...INDIGO, action: () => onDeck("hira"),
    },
    {
      id: "quest-tulis-hira", kind: "quest", icon: <PenLine size={26} />, title: "Quest menulis",
      desc: "Lulus menulis 10 hiragana", done: Math.min(10, stats.tulisHira), total: 10,
      ...GOLD, action: onWrite,
    },
    {
      id: "kata", kind: "level", icon: kanaIcon("ア"), title: "Katakana dasar",
      desc: "46 huruf kata serapan", done: stats.kataLearned, total: 46,
      ...SHU, action: () => onDeck("kata"),
    },
    {
      id: "quest-card-20", kind: "quest", icon: <Layers size={26} />, title: "Quest flashcard",
      desc: "20 kartu sudah hafal", done: Math.min(20, stats.cardHafal), total: 20,
      ...GOLD, action: () => onDeck("hira"),
    },
    {
      id: "daku-yoon", kind: "level", icon: kanaIcon("が"), title: "Dakuon & yōon",
      desc: "Huruf bertanda dan gabungan", done: stats.dakuYoonLearned, total: stats.dakuYoonTotal,
      ...VIOLET, action: () => onDeck("hira2"),
    },
    {
      id: "kotoba", kind: "level", icon: kanaIcon("言"), title: "Kotoba dasar",
      desc: "Salam, angka, hari, keluarga", done: stats.kotobaHafal, total: stats.kotobaTotal,
      ...MATCHA, action: () => onDeck("kotoba"),
    },
    {
      id: "bab1-5", kind: "level", icon: "1", title: "Bab 1–5",
      desc: "Perkenalan sampai kata kerja", done: babInRange(1, 5), total: 5,
      ...INDIGO, action: () => onBab(nextBabInRange(1, 5)),
    },
    {
      id: "quest-tulis-kata", kind: "quest", icon: <PenLine size={26} />, title: "Quest menulis",
      desc: "Lulus menulis 10 katakana", done: Math.min(10, stats.tulisKata), total: 10,
      ...GOLD, action: onWrite,
    },
    {
      id: "bab6-10", kind: "level", icon: "6", title: "Bab 6–10",
      desc: "Kegiatan dan sifat", done: babInRange(6, 10), total: 5,
      ...SHU, action: () => onBab(nextBabInRange(6, 10)),
    },
    {
      id: "quest-card-50", kind: "quest", icon: <Layers size={26} />, title: "Quest flashcard",
      desc: "50 kartu sudah hafal", done: Math.min(50, stats.cardHafal), total: 50,
      ...GOLD, action: () => onDeck("kotoba"),
    },
    {
      id: "bab11-15", kind: "level", icon: "11", title: "Bab 11–15",
      desc: "Keinginan dan izin", done: babInRange(11, 15), total: 5,
      ...VIOLET, action: () => onBab(nextBabInRange(11, 15)),
    },
    {
      id: "bab16-20", kind: "level", icon: "16", title: "Bab 16–20",
      desc: "Bentuk te, nai, kamus, ta", done: babInRange(16, 20), total: 5,
      ...MATCHA, action: () => onBab(nextBabInRange(16, 20)),
    },
    {
      id: "quest-tulis-46", kind: "quest", icon: <PenLine size={26} />, title: "Quest menulis besar",
      desc: "Lulus menulis 46 huruf dasar", done: Math.min(46, stats.tulisDone), total: 46,
      ...GOLD, action: onWrite,
    },
    {
      id: "bab21-25", kind: "level", icon: "21", title: "Bab 21–25",
      desc: "Pendapat, syarat, dan memberi", done: babInRange(21, 25), total: 5,
      ...INDIGO, action: () => onBab(nextBabInRange(21, 25)),
    },
    {
      id: "final", kind: "final", icon: <Trophy size={28} />, title: "Master N5",
      desc: "Semua huruf dan bab tuntas", done: stats.overallPct, total: 100,
      ...GOLD, action: onHuruf,
    },
  ];

  const currentIdx = nodes.findIndex((n) => n.done < n.total);
  const totalStars = nodes.reduce((sum, n) => sum + starsFor(n), 0);
  const maxStars = nodes.length * 3;

  // Jalur berliku di kolom kiri; kartu materi selalu di kanan node supaya
  // judul dan kemajuannya terbaca jelas di layar HP.
  const rowH = 124;
  const xs = [19, 11.5, 19, 26.5];
  const points = nodes.map((_, i) => ({ x: xs[i % 4] as number, y: i * rowH + rowH / 2 }));
  const pathD = points
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = points[i - 1] as { x: number; y: number };
      const midY = (prev.y + p.y) / 2;
      return `C ${prev.x} ${midY}, ${p.x} ${midY}, ${p.x} ${p.y}`;
    })
    .join(" ");
  const pathDone = currentIdx === -1 ? 1 : currentIdx / (nodes.length - 1);

  return (
    <section aria-label="Peta petualangan belajar" className="card overflow-hidden">
      <div className="hero relative rounded-none p-4 shadow-none sm:p-5">
        <div className="seigaiha pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/15 leading-none">
            <span className="text-[10px] font-bold tracking-wider text-white/75 uppercase">Level</span>
            <span className="text-2xl font-extrabold">{stats.level}</span>
          </span>
          <div className="min-w-40 flex-1">
            <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm font-bold">
              Peta petualangan
              <span className="text-xs font-semibold text-white/80">
                {stats.xp} XP · {stats.xpForNext - stats.xpInLevel} XP lagi naik level
              </span>
            </p>
            <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f0b45a] to-[#ffb59d] transition-all"
                style={{ width: `${Math.round((stats.xpInLevel / stats.xpForNext) * 100)}%` }}
              />
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-sm font-extrabold">
            <Star size={16} className="fill-[#f0b45a] text-[#f0b45a]" />
            {totalStars}/{maxStars}
          </span>
        </div>
        <p className="relative mt-2 text-sm text-white/80">
          Ikuti jalurnya: selesaikan level, kerjakan quest di antaranya, kumpulkan bintangnya.
        </p>
      </div>

      <div className="roadmap-map relative" style={{ height: nodes.length * rowH + 16 }}>
        {/* Jalur berliku: alas putih tebal, titik-titik emas, dan bagian
            yang sudah dilewati berwarna hijau. */}
        <svg
          aria-hidden
          viewBox={`0 0 100 ${nodes.length * rowH + 16}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d={pathD} fill="none" stroke="var(--surface)" strokeWidth="13"
            strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity="0.85"
          />
          <path
            d={pathD} fill="none" stroke="var(--gold)" strokeWidth="4"
            strokeLinecap="round" strokeDasharray="0.1 9"
            vectorEffect="non-scaling-stroke" className="road-dash" opacity="0.75"
          />
          <path
            d={pathD} fill="none" stroke="var(--matcha)" strokeWidth="5"
            strokeLinecap="round" pathLength={100}
            strokeDasharray={`${pathDone * 100} 100`}
            vectorEffect="non-scaling-stroke" opacity="0.9"
          />
        </svg>

        {nodes.map((node, i) => {
          const complete = node.done >= node.total;
          const isCurrent = i === currentIdx;
          const locked = currentIdx !== -1 && i > currentIdx;
          const stars = starsFor(node);
          const ringC = 2 * Math.PI * 34;
          const pct = node.total ? Math.min(1, node.done / node.total) : 0;
          const label = `${node.kind === "quest" ? "Quest" : "Level"} ${node.title}: ${node.desc}. Kemajuan ${node.done} dari ${node.total}${complete ? ", selesai" : isCurrent ? ", level saat ini" : ""}. Ketuk untuk membuka.`;
          return (
            <div key={node.id} className="absolute inset-x-0" style={{ top: i * rowH + 8, height: rowH }}>
              <button
                type="button"
                onClick={node.action}
                aria-label={label}
                className="road-node absolute top-1/2 block aspect-square h-[76px] w-[76px] shrink-0 -translate-x-1/2 -translate-y-1/2 transition-transform active:translate-y-[calc(-50%+3px)]"
                style={{ left: `${xs[i % 4]}%` }}
              >
                {/* Semua node lingkaran sempurna dan sepusat: cincin progres
                    (r=34) mengelilingi cakram dalam (inset 9px) dengan celah
                    merata. Denyut node saat ini hanya pada halo di belakangnya
                    agar cakram dan cincin tidak pernah bergeser/penyok. */}
                {isCurrent && (
                  <span aria-hidden className="road-pulse absolute inset-[3px] rounded-full bg-[var(--shu)] opacity-20" />
                )}
                <svg viewBox="0 0 76 76" className="absolute inset-0 block h-full w-full -rotate-90" aria-hidden>
                  <circle cx="38" cy="38" r="34" fill="var(--surface)" stroke="var(--border)" strokeWidth="5" />
                  <circle
                    cx="38" cy="38" r="34" fill="none"
                    stroke={complete ? "var(--matcha)" : "var(--gold)"}
                    strokeWidth="5" strokeLinecap="round"
                    strokeDasharray={ringC}
                    strokeDashoffset={ringC - ringC * pct}
                  />
                </svg>
                <span
                  aria-hidden
                  className={`absolute inset-[9px] flex aspect-square items-center justify-center rounded-full text-[25px] font-extrabold text-white ${
                    locked ? "opacity-45 saturate-50" : ""
                  }`}
                  style={{
                    background: complete
                      ? "linear-gradient(180deg,#3aa56a,#2f8f5b)"
                      : `linear-gradient(180deg, ${node.color}dd, ${node.color})`,
                    boxShadow:
                      "inset 0 -4px 0 rgba(0,0,0,0.18), inset 0 2px 0 rgba(255,255,255,0.18), 0 4px 10px -4px rgba(0,0,0,0.35)",
                  }}
                >
                  {complete ? <Check size={29} strokeWidth={3} /> : node.icon}
                </span>
                {locked && !complete && (
                  <span className="absolute -right-1 -bottom-1 flex aspect-square h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--dim)] text-white" aria-hidden>
                    <Lock size={12} />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={node.action}
                aria-label={label}
                className="road-card absolute top-1/2 right-3 left-[34%] -translate-y-1/2 rounded-3xl border bg-[var(--surface)] px-3.5 py-3 text-left shadow-[0_8px_18px_-10px_var(--shadow)] transition-transform active:scale-[0.99] sm:right-5 sm:px-4"
                style={{
                  borderColor: isCurrent ? node.color : complete ? "var(--matcha)" : "var(--border)",
                  borderWidth: isCurrent ? 2 : 1,
                  opacity: locked ? 0.78 : 1,
                }}
              >
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <strong className="text-[15px] leading-tight font-extrabold">{node.title}</strong>
                  {node.kind === "quest" && (
                    <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[var(--gold)] uppercase">
                      Quest
                    </span>
                  )}
                  {isCurrent && (
                    <span className="road-bob rounded-full bg-[var(--shu)] px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-white uppercase">
                      Mulai di sini
                    </span>
                  )}
                  {complete && (
                    <span className="rounded-full bg-[var(--matcha-soft)] px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[var(--matcha)] uppercase">
                      Selesai
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug text-[var(--dim)]">{node.desc}</span>
                <span className="mt-2 flex items-center gap-2">
                  <span className="h-2.5 min-w-10 flex-1 overflow-hidden rounded-full bg-[var(--surface2)]">
                    <span
                      className="block h-full rounded-full transition-all"
                      style={{
                        width: `${pct * 100}%`,
                        background: complete ? "var(--matcha)" : node.color,
                      }}
                    />
                  </span>
                  <span className="text-xs font-bold whitespace-nowrap text-[var(--dim)]">
                    {node.done}/{node.total}
                  </span>
                  <span className="flex gap-0.5" aria-hidden>
                    {[0, 1, 2].map((s) => (
                      <Star
                        key={s}
                        size={14}
                        className={s < stars ? "fill-[#f0b45a] text-[#f0b45a]" : "text-[var(--border)]"}
                      />
                    ))}
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <p className="px-4 pb-4 text-center text-xs text-[var(--dim)]">
        Node yang terkunci tetap bisa diketuk untuk mengintip materinya — bintangnya menyala
        seiring kemajuanmu.
      </p>
    </section>
  );
}
