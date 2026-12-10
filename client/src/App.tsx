import { useEffect, useMemo, useRef, useState } from "react";
import {
BookOpen, Check, ChevronLeft, ChevronRight, GraduationCap, Home, Layers,
PenLine, Play, RotateCcw, Search, Shuffle, Type, X,
} from "lucide-react";
import {
ATURAN_BACA, HIRAGANA, HIRAGANA_DAKUON, HIRAGANA_YOON, KATAKANA, KATAKANA_DAKUON,
KATAKANA_KHUSUS, KATAKANA_YOON, LATIHAN_BACA_H, LATIHAN_BACA_K, kanaKey, strokeSteps, type Kana,
} from "./data/kana";
import { BABS, type Bab, type Vocab } from "./data/modul";
import { KOTOBA, VERB_FORMS } from "./data/kotoba";
import {
AudioSpeedToggle, KanaDetail, PASS_SCORE, SpeakButton, WriteCanvas,
type WriteCanvasHandle, type WriteCheckResult,
} from "./components";
import { shuffle, useProgress, type Progress, type ProgressStatus } from "./lib";
import { mnemonicFor } from "./data/mnemonic";
import { MnemonicBackdrop, MnemonicCaption } from "./mnemonic-art";
import { computeStats, DailyQuests, kanaLearned, pickTodayKana, WeeklyQuests, type TodayKanaSource } from "./game";
import { Roadmap } from "./roadmap";

type Tab = "beranda" | "huruf" | "flashcard" | "tulis" | "modul";
type Script = "hiragana" | "katakana";

const BASIC: Record<Script, Kana[]> = { hiragana: HIRAGANA, katakana: KATAKANA };
const DAKUON: Record<Script, Kana[]> = { hiragana: HIRAGANA_DAKUON, katakana: KATAKANA_DAKUON };
const YOON: Record<Script, Kana[]> = { hiragana: HIRAGANA_YOON, katakana: KATAKANA_YOON };

export function App() {
  const progress = useProgress();
  const [tab, setTab] = useState<Tab>("beranda");
  const [detail, setDetail] = useState<{ kana: Kana; list: Kana[] } | null>(null);
  const [writeKana, setWriteKana] = useState<Kana>(HIRAGANA[0] as Kana);
  const [deckId, setDeckId] = useState("hira");
  const [modulBab, setModulBab] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.getElementById("app-main")?.scrollIntoView({ block: "start" });
  }, [tab, modulBab]);

  const goWrite = (k: Kana) => {
    setWriteKana(k);
    setDetail(null);
    setTab("tulis");
  };
  const goDeck = (id: string) => {
    setDeckId(id);
    setTab("flashcard");
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "beranda", label: "Beranda", icon: <Home size={21} /> },
    { id: "huruf", label: "Huruf", icon: <Type size={21} /> },
    { id: "flashcard", label: "Flashcard", icon: <Layers size={21} /> },
    { id: "tulis", label: "Menulis", icon: <PenLine size={21} /> },
    { id: "modul", label: "Modul", icon: <BookOpen size={21} /> },
  ];

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <main id="app-main" className="mx-auto w-full max-w-3xl px-3 pt-safe pb-24 sm:px-4 sm:pb-28">
        {(progress.loadError || progress.error) && (
          <p className="mt-3 rounded-2xl bg-[var(--surface)] px-4 py-3 text-sm text-[var(--shu)]">
            {progress.error ?? "Progres belajar gagal dimuat. Materi tetap bisa dibuka; coba muat ulang untuk melihat progresmu."}
          </p>
        )}
        {tab === "beranda" && (
          <Beranda
            progress={progress}
            onDetail={(kana, list) => setDetail({ kana, list })}
            onWrite={goWrite}
            onDeck={goDeck}
            onBab={(n) => { setModulBab(n); setTab("modul"); }}
            onTab={setTab}
          />
        )}
        {tab === "huruf" && <Huruf progress={progress} onDetail={(kana, list) => setDetail({ kana, list })} />}
        {tab === "flashcard" && <Flashcard key={deckId} deckId={deckId} setDeckId={setDeckId} progress={progress} />}
        {tab === "tulis" && <Tulis kana={writeKana} setKana={setWriteKana} progress={progress} />}
        {tab === "modul" && (
          <Modul progress={progress} bab={modulBab} setBab={setModulBab} onDeck={goDeck} />
        )}
      </main>

      {/* Tanpa backdrop-blur: blur di atas kanvas yang terus digambar ulang
          membebani GPU perangkat lemah dan ikut memicu kedip hitam. */}
      <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--surface)] pb-safe shadow-[0_-6px_20px_-12px_var(--shadow)]">
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-label={t.label}
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => setTab(t.id)}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] sm:text-[11px] ${
                tab === t.id ? "font-bold text-[var(--accent)]" : "font-semibold text-[var(--dim)]"
              }`}
            >
              <span className={`flex items-center justify-center rounded-full px-3 py-1 sm:px-4 ${tab === t.id ? "bg-[var(--accent-soft)]" : ""}`}>
                {t.icon}
              </span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {detail && (
        <KanaDetail
          kana={detail.kana}
          list={detail.list}
          progress={progress}
          onClose={() => setDetail(null)}
          onNavigate={(k) => setDetail({ kana: k, list: detail.list })}
          onWrite={goWrite}
        />
      )}
    </div>
  );
}

/* ---------------- Beranda ---------------- */

function ProgressBar({ label, done, total, jp }: { label: string; done: number; total: number; jp: string }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="font-semibold"><span className="jp text-[var(--shu)]">{jp}</span> {label}</span>
        <span className="text-[var(--dim)]">{done}/{total} · {pct}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[var(--surface2)]">
        <div className="h-full rounded-full bg-gradient-to-r from-[var(--matcha)] to-[#57c184] transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const TODAY_SOURCE_LABEL: Record<TodayKanaSource, string> = {
  sulit: "Sulit hafal",
  belum: "Belum hafal",
  sedikit: "Sedikit hafal",
  hafal: "Sudah hafal",
  baru: "Huruf berikutnya",
};

function Beranda({
  progress, onDetail, onWrite, onDeck, onBab, onTab,
}: {
  progress: Progress;
  onDetail: (k: Kana, list: Kana[]) => void;
  onWrite: (k: Kana) => void;
  onDeck: (id: string) => void;
  onBab: (n: number) => void;
  onTab: (t: Tab) => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [slide, setSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const roadmapRef = useRef<HTMLDivElement>(null);
  const touchXRef = useRef<number | null>(null);
  // Lima huruf hari ini: dari yang ditandai sulit, atau bila tidak ada,
  // dari huruf terakhir yang ditandai hafal (lihat pickTodayKana).
  const today = pickTodayKana(progress);
  const activeIndex = today.items.length ? slide % today.items.length : 0;
  const activeToday = today.items[activeIndex] ?? today.items[0];
  const hero = (activeToday?.kana ?? HIRAGANA[0]) as Kana;

  // Carousel bergeser otomatis tiap 3,6 detik; berhenti saat disentuh,
  // diarahkan kursor, difokuskan, atau pengguna memilih gerak dikurangi.
  useEffect(() => {
    if (carouselPaused || today.items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setSlide((s) => (s + 1) % today.items.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [carouselPaused, slide, today.items.length]);

  const goSlide = (next: number) => {
    const len = today.items.length;
    if (len) setSlide(((next % len) + len) % len);
  };
  const openRoadmap = () => {
    setShowRoadmap(true);
    requestAnimationFrame(() => {
      roadmapRef.current?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    });
  };
  // Huruf dihitung dikuasai bila ditandai hafal, lulus latihan menulis,
  // atau flashcard-nya sudah hafal — jadi menulis beberapa huruf langsung
  // terlihat di progres, tidak tertahan di 0%.
  const stats = computeStats(progress);
  const { babDone, cardHafal, tulisDone, overallPct } = stats;
  const nextKana = HIRAGANA.find((k) => !kanaLearned(progress, k))
    ?? KATAKANA.find((k) => !kanaLearned(progress, k));
  const nextBab = BABS.find((b) => progress.map.get(`bab:${b.bab}`) !== "selesai");
  const ringC = 2 * Math.PI * 26;

  return (
    <div className="pt-3 sm:pt-4">
      {/* Hero + huruf hari ini */}
      <section aria-label="Huruf hari ini" className="hero relative overflow-hidden p-4 sm:p-5">
        <div className="seigaiha pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="jp text-lg font-bold text-[#ffb59d]">がんばってください！</p>
              <h1 className="mt-0.5 text-[22px] leading-tight font-extrabold sm:text-2xl">Semangat belajar bahasa Jepang</h1>
              <p className="mt-1 text-sm text-white/80">
                Hiragana, katakana, kotoba dasar, dan tata bahasa Bab 1–25 (setara JLPT N5).
              </p>
            </div>
            <div className="relative h-16 w-16 shrink-0" role="img" aria-label={`Progres keseluruhan ${overallPct} persen`}>
              <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="7" />
                <circle
                  cx="32" cy="32" r="26" fill="none" stroke="#ffb59d" strokeWidth="7" strokeLinecap="round"
                  strokeDasharray={ringC} strokeDashoffset={ringC - (ringC * overallPct) / 100}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">{overallPct}%</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <h2 className="text-sm font-extrabold tracking-wide uppercase">Huruf hari ini</h2>
            <p className="text-xs font-semibold text-white/75">
              {today.mode === "sulit"
                ? "Dari huruf yang kamu tandai sulit"
                : today.mode === "hafal"
                  ? "Dari huruf terakhir yang sudah hafal"
                  : "Mulai dari lima huruf pertama"}
            </p>
          </div>

          {/* Carousel lima huruf, bergeser otomatis; bisa digeser dengan
              sentuhan, tombol panah, atau titik penanda. */}
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Huruf hari ini, lima huruf"
            className="mt-2 overflow-hidden rounded-3xl bg-white/10"
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
            onFocus={() => setCarouselPaused(true)}
            onBlur={() => setCarouselPaused(false)}
            onTouchStart={(e) => {
              setCarouselPaused(true);
              touchXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchXRef.current;
              const endX = e.changedTouches[0]?.clientX;
              touchXRef.current = null;
              setCarouselPaused(false);
              if (startX !== null && endX !== undefined && Math.abs(endX - startX) > 42) {
                goSlide(activeIndex + (endX < startX ? 1 : -1));
              }
            }}
          >
            <div
              className="carousel-track flex"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {today.items.map((item, i) => {
                const k = item.kana;
                const mnemonic = mnemonicFor(k.k);
                return (
                  <div
                    key={`${k.script}:${k.k}`}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${i + 1} dari ${today.items.length}: huruf ${k.k} dibaca ${k.r}, ${TODAY_SOURCE_LABEL[item.source]}`}
                    aria-hidden={i !== activeIndex}
                    className="flex min-w-full items-center gap-3 p-3 sm:gap-4 sm:p-4"
                  >
                    <button
                      type="button"
                      tabIndex={i === activeIndex ? 0 : -1}
                      aria-label={`Lihat detail huruf ${k.k}`}
                      onClick={() => onDetail(k, BASIC[k.script])}
                      className="genkou flex aspect-square w-24 shrink-0 items-center justify-center rounded-2xl bg-white shadow-lg sm:w-32"
                    >
                      <span className="jp text-[62px] leading-none font-medium text-[#171b2e] sm:text-[84px]">{k.k}</span>
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold tracking-wider text-white/70 uppercase">
                        {k.script === "hiragana" ? "Hiragana" : "Katakana"}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] tracking-normal normal-case ${
                            item.source === "sulit" || item.source === "belum"
                              ? "bg-[var(--shu)] text-white"
                              : item.source === "hafal"
                                ? "bg-[var(--matcha)] text-white"
                                : "bg-white/20 text-white"
                          }`}
                        >
                          {TODAY_SOURCE_LABEL[item.source]}
                        </span>
                      </p>
                      <p className="mt-0.5 text-3xl leading-tight font-extrabold">{k.r}</p>
                      <p className="jp text-lg leading-snug font-semibold sm:text-xl">
                        {k.ex[0]}{" "}
                        <span className="text-sm font-normal text-white/80">
                          ({k.ex[1]}) · {k.ex[2]}
                        </span>
                      </p>
                      {mnemonic && (
                        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-white/75">
                          {mnemonic.text}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Huruf hari ini sebelumnya"
              onClick={() => goSlide(activeIndex - 1)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-transform active:scale-90"
            >
              <ChevronLeft size={19} />
            </button>
            <div className="flex items-center gap-1.5" role="group" aria-label="Pilih huruf hari ini">
              {today.items.map((item, i) => (
                <button
                  key={`${item.kana.script}:${item.kana.k}`}
                  type="button"
                  aria-label={`Tampilkan huruf ${item.kana.k} (${item.kana.r})`}
                  aria-current={i === activeIndex ? "true" : undefined}
                  onClick={() => goSlide(i)}
                  className={`h-2.5 min-h-0 rounded-full transition-all ${
                    i === activeIndex ? "w-7 bg-[#ffb59d]" : "w-2.5 bg-white/35"
                  }`}
                />
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <SpeakButton text={hero.k} label={`Dengarkan bunyi huruf ${hero.k}`} />
              <button
                type="button"
                aria-label="Huruf hari ini berikutnya"
                onClick={() => goSlide(activeIndex + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-transform active:scale-90"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onWrite(hero)} className="btn btn-shu min-h-12 px-2 py-3 text-sm sm:px-4 sm:text-base">
              <PenLine size={17} /> Latihan menulis
            </button>
            <button
              type="button"
              onClick={() => onDetail(hero, BASIC[hero.script])}
              className="btn min-h-12 bg-white px-2 py-3 text-sm text-[var(--accent-deep)] shadow-[0_4px_0_rgba(0,0,0,0.25)] sm:px-4 sm:text-base"
            >
              Cara baca &amp; tulis
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white/75">Kecepatan audio</span>
            <AudioSpeedToggle onDark />
          </div>
        </div>
      </section>

      {/* Roadmap tidak langsung tampil di beranda: hanya tombol
          "Mulai belajar", peta petualangannya muncul setelah diketuk. */}
      {showRoadmap ? (
        <div ref={roadmapRef} className="mt-4 scroll-mt-3">
          <Roadmap
            progress={progress}
            stats={stats}
            onDeck={onDeck}
            onWrite={() => onWrite(nextKana ?? hero)}
            onBab={onBab}
            onHuruf={() => onTab("huruf")}
          />
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => setShowRoadmap(false)}
              className="btn btn-soft px-5 py-2.5 text-sm"
            >
              Sembunyikan roadmap
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openRoadmap}
          aria-label="Mulai belajar — buka peta petualangan"
          className="group relative mt-4 flex w-full items-center gap-3 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#f06a3d] to-[var(--shu-deep)] p-4 text-left text-white shadow-[0_14px_28px_-12px_var(--shadow)] transition-transform active:scale-[0.99] sm:p-5"
        >
          <span className="jp pointer-events-none absolute -right-3 -bottom-7 text-[104px] leading-none font-bold text-white/15" aria-hidden>
            道
          </span>
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-[var(--shu-deep)] shadow-[0_4px_0_rgba(0,0,0,0.22)] transition-transform group-active:translate-y-0.5">
            <Play size={26} className="ml-1 fill-current" />
          </span>
          <span className="relative min-w-0 flex-1">
            <span className="block text-xl leading-tight font-extrabold">Mulai belajar</span>
            <span className="mt-0.5 block text-sm text-white/85">
              Buka peta petualangan dan lanjutkan levelmu
            </span>
          </span>
          <ChevronRight size={24} className="relative shrink-0" aria-hidden />
        </button>
      )}

      {/* Quest harian & mingguan */}
      <DailyQuests
        progress={progress}
        onWrite={() => onWrite(nextKana ?? hero)}
        onDeck={onDeck}
      />
      <WeeklyQuests
        progress={progress}
        onWrite={() => onWrite(nextKana ?? hero)}
        onDeck={onDeck}
      />

      {/* Progres */}
      <section aria-label="Progres belajar" className="card mt-4 space-y-4 p-4 sm:p-5">
        <h2 className="flex items-center gap-2 font-bold"><span className="jp flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--matcha-soft)] text-sm text-[var(--matcha)]">進</span>Progresmu</h2>
        <ProgressBar label="Hiragana dasar" jp="あ" done={stats.hiraLearned} total={46} />
        <ProgressBar label="Katakana dasar" jp="ア" done={stats.kataLearned} total={46} />
        <ProgressBar label="Latihan menulis huruf dasar" jp="書" done={tulisDone} total={92} />
        <ProgressBar label="Modul Bab 1–25" jp="本" done={babDone} total={25} />
        <p className="text-sm text-[var(--dim)]">
          Huruf dihitung dikuasai bila ditandai hafal, lulus latihan menulis, atau
          flashcard-nya sudah hafal. Flashcard: <strong className="text-[var(--text)]">{cardHafal}</strong> sudah
          hafal · <strong className="text-[var(--text)]">{stats.cardSedikit}</strong> sedikit hafal ·{" "}
          <strong className="text-[var(--text)]">{stats.cardSulit + stats.cardBelum}</strong> masih sulit
          {stats.tulisAttempted > 0 && (
            <> · <strong className="text-[var(--text)]">{stats.tulisAttempted}</strong> huruf sedang dilatih menulis</>
          )}
          .
        </p>
        {nextKana && (
          <button type="button" onClick={() => onDetail(nextKana, BASIC[nextKana.script])} className="flex w-full items-center gap-3 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-left">
            <span className="jp text-3xl font-semibold">{nextKana.k}</span>
            <span className="flex-1 text-sm">
              <strong>Lanjut huruf berikutnya:</strong> {nextKana.k} ({nextKana.r}) — {nextKana.ex[0]} {nextKana.ex[2]}
            </span>
            <ChevronRight size={18} className="text-[var(--dim)]" />
          </button>
        )}
        {nextBab && (
          <button type="button" onClick={() => onBab(nextBab.bab)} className="flex w-full items-center gap-3 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#3549b8] to-[var(--accent)] font-bold text-white">{nextBab.bab}</span>
            <span className="flex-1 text-sm">
              <strong>Bab {nextBab.bab} · {nextBab.title}</strong>
              <br />
              <span className="text-[var(--dim)]">{nextBab.subtitle}</span>
            </span>
            <ChevronRight size={18} className="text-[var(--dim)]" />
          </button>
        )}
      </section>

      {/* Akses cepat */}
      <section aria-label="Akses cepat belajar" className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
        <button type="button" onClick={() => onDeck("hira")} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3549b8] to-[var(--accent-deep)] p-3.5 sm:p-4 text-left text-white shadow-[0_10px_20px_-10px_var(--shadow)] transition-transform active:scale-[0.98]">
          <span className="jp pointer-events-none absolute -right-2 -bottom-5 text-[92px] leading-none font-bold text-white/15" aria-hidden>あ</span>
          <Layers size={22} />
          <p className="relative mt-2 font-bold">Flashcard hiragana</p>
          <p className="relative text-sm text-white/80">46 huruf dasar, bolak-balik kartu</p>
        </button>
        <button type="button" onClick={() => onDeck("kata")} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#f06a3d] to-[var(--shu-deep)] p-3.5 sm:p-4 text-left text-white shadow-[0_10px_20px_-10px_var(--shadow)] transition-transform active:scale-[0.98]">
          <span className="jp pointer-events-none absolute -right-2 -bottom-5 text-[92px] leading-none font-bold text-white/15" aria-hidden>ア</span>
          <Layers size={22} />
          <p className="relative mt-2 font-bold">Flashcard katakana</p>
          <p className="relative text-sm text-white/85">46 huruf untuk kata serapan</p>
        </button>
        <button type="button" onClick={() => onTab("huruf")} className="card relative overflow-hidden p-3.5 text-left sm:p-4 transition-transform active:scale-[0.98]">
          <span className="jp pointer-events-none absolute -right-2 -bottom-5 text-[92px] leading-none font-bold text-[var(--accent-soft)]" aria-hidden>か</span>
          <Type size={22} className="relative text-[var(--accent)]" />
          <p className="relative mt-2 font-bold">Tabel huruf</p>
          <p className="relative text-sm text-[var(--dim)]">Dasar, dakuon, yōon + contoh kata</p>
        </button>
        <button type="button" onClick={() => onTab("modul")} className="card relative overflow-hidden p-3.5 text-left sm:p-4 transition-transform active:scale-[0.98]">
          <span className="jp pointer-events-none absolute -right-2 -bottom-5 text-[92px] leading-none font-bold text-[var(--matcha-soft)]" aria-hidden>本</span>
          <GraduationCap size={22} className="relative text-[var(--matcha)]" />
          <p className="relative mt-2 font-bold">Modul Bab 1–25</p>
          <p className="relative text-sm text-[var(--dim)]">Kosakata, pola kalimat, percakapan, latihan</p>
        </button>
      </section>

      {/* Jadwal modul */}
      <section aria-label="Saran jadwal belajar dari modul" className="card mt-4 p-4 sm:p-5">
        <h2 className="flex items-center gap-2 font-bold"><span className="jp flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--gold-soft)] text-sm text-[var(--gold)]">週</span>Saran jadwal dari modul</h2>
        <ul className="mt-2 space-y-1.5 text-sm">
          <li><strong>Minggu 1</strong> — Hiragana: bisa membaca &amp; menulis 46 huruf dasar + variasinya</li>
          <li><strong>Minggu 2</strong> — Katakana + kotoba dasar: kata serapan, salam, angka, hari</li>
          <li><strong>Minggu 3–6</strong> — Bab 1–12, sekitar 3 bab per minggu</li>
          <li><strong>Minggu 7–11</strong> — Bab 13–25, banyak latihan bentuk kata kerja</li>
          <li><strong>Minggu 12</strong> — Ulangan: kerjakan lagi latihan tiap bab</li>
        </ul>
      </section>

      <div className="mt-6 text-center">
        {confirmReset ? (
          <span className="inline-flex flex-wrap items-center justify-center gap-2 text-sm">
            Hapus semua progres?
            <button type="button" onClick={() => { progress.reset(); setConfirmReset(false); }} className="btn btn-shu px-4 py-2 text-sm">
              Ya, hapus
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className="btn btn-soft px-4 py-2 text-sm">
              Batal
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className="text-sm font-semibold text-[var(--dim)] underline">
            Reset semua progres
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------- Huruf ---------------- */

const GOJUON_LAYOUT: (number | null)[][] = [
  [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24], [25, 26, 27, 28, 29], [30, 31, 32, 33, 34],
  [35, null, 36, null, 37], [38, 39, 40, 41, 42], [43, null, null, null, 44], [45, null, null, null, null],
];

function KanaCell({ kana, hafal, onClick }: { kana: Kana; hafal: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Huruf ${kana.k} dibaca ${kana.r}${hafal ? ", sudah hafal" : ""}`}
      onClick={onClick}
      className={`kana-cell ${hafal ? "hafal" : ""}`}
    >
      <span className="jp text-[28px] leading-tight font-medium sm:text-4xl">{kana.k}</span>
      <span className="text-xs font-semibold text-[var(--dim)]">{kana.r}</span>
      {hafal && (
        <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--matcha)] text-white">
          <Check size={12} />
        </span>
      )}
    </button>
  );
}

function Huruf({ progress, onDetail }: { progress: Progress; onDetail: (k: Kana, list: Kana[]) => void }) {
  const [script, setScript] = useState<Script>("hiragana");
  const [kind, setKind] = useState<"dasar" | "dakuon" | "yoon" | "khusus">("dasar");
  const [query, setQuery] = useState("");
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const list = kind === "dasar" ? BASIC[script] : kind === "dakuon" ? DAKUON[script] : YOON[script];
  const allScript = [...BASIC[script], ...DAKUON[script], ...YOON[script]];
  const q = query.trim().toLowerCase();
  const searchResults = q
    ? allScript.filter((k) => k.k.includes(q) || k.r.includes(q) || k.ex[2].toLowerCase().includes(q))
    : null;
  const latihan = script === "hiragana" ? LATIHAN_BACA_H : LATIHAN_BACA_K;

  const segBtn = (_active: boolean) => "seg-btn";

  return (
    <div className="pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold sm:text-2xl">Tabel huruf</h1>
        <AudioSpeedToggle />
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Ketuk huruf untuk cara membaca, cara menulis, dan contoh penggunaannya.
      </p>

      <div className="seg-track mt-4" role="tablist" aria-label="Pilih jenis huruf">
        <button type="button" role="tab" aria-selected={script === "hiragana"} className={segBtn(script === "hiragana")} onClick={() => setScript("hiragana")}>
          <span className="jp">ひらがな</span> Hiragana
        </button>
        <button type="button" role="tab" aria-selected={script === "katakana"} className={segBtn(script === "katakana")} onClick={() => setScript("katakana")}>
          <span className="jp">カタカナ</span> Katakana
        </button>
      </div>

      <div className="seg-track mt-2" role="tablist" aria-label="Pilih kelompok huruf">
        {(["dasar", "dakuon", "yoon"] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={kind === k} className={segBtn(kind === k)} onClick={() => setKind(k)}>
            {k === "dasar" ? "Dasar (46)" : k === "dakuon" ? "Dakuon" : "Yōon"}
          </button>
        ))}
        {script === "katakana" && (
          <button type="button" role="tab" aria-selected={kind === "khusus"} className={segBtn(kind === "khusus")} onClick={() => setKind("khusus")}>
            Khusus
          </button>
        )}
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
        {script === "hiragana"
          ? "Hiragana dipakai untuk kata asli Jepang, partikel, dan akhiran kata kerja."
          : "Katakana dipakai untuk kata serapan asing dan nama asing. Bunyinya sama dengan hiragana, bentuknya lebih bersudut."}
        {kind === "dakuon" && " Tanda ゛ membuat bunyi lebih berat (か→が), tanda ゜ hanya untuk baris は (は→ぱ)."}
        {kind === "yoon" && " Huruf berakhiran -i + ゃ/ゅ/ょ kecil dibaca satu suku kata (き + ゃ = きゃ kya)."}
        {kind === "khusus" && " Kombinasi dengan vokal kecil untuk bunyi asing; bunyi panjang ditulis ー."}
      </p>

      {searchResults ? (
        searchResults.length ? (
          <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
            {searchResults.map((k) => (
              <KanaCell key={kanaKey(k)} kana={k} hafal={progress.map.get(`kana:${kanaKey(k)}`) === "hafal"} onClick={() => onDetail(k, allScript)} />
            ))}
          </div>
        ) : (
          <p className="mt-6 text-center text-sm text-[var(--dim)]">Tidak ada huruf yang cocok dengan “{query}”.</p>
        )
      ) : kind === "khusus" ? (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {KATAKANA_KHUSUS.map((k) => (
            <div key={k.k} className="flex aspect-[4/5] flex-col items-center justify-center rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] px-1 text-center shadow-[0_3px_0_var(--border)]">
              <span className="jp text-2xl font-medium">{k.k}</span>
              <span className="text-xs font-semibold text-[var(--dim)]">{k.r}</span>
              <span className="jp mt-1 text-xs">{k.ex[0]}</span>
              <span className="text-[11px] text-[var(--dim)]">{k.ex[2]}</span>
            </div>
          ))}
        </div>
      ) : kind === "dasar" ? (
        <div className="mt-3 space-y-2">
          {GOJUON_LAYOUT.map((row, ri) => (
            <div key={ri} className="grid grid-cols-5 gap-2">
              {row.map((idx, ci) =>
                idx === null ? (
                  <span key={ci} aria-hidden />
                ) : (
                  <KanaCell
                    key={ci}
                    kana={list[idx] as Kana}
                    hafal={progress.map.get(`kana:${kanaKey(list[idx] as Kana)}`) === "hafal"}
                    onClick={() => onDetail(list[idx] as Kana, list)}
                  />
                ),
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
          {list.map((k) => (
            <KanaCell key={kanaKey(k)} kana={k} hafal={progress.map.get(`kana:${kanaKey(k)}`) === "hafal"} onClick={() => onDetail(k, list)} />
          ))}
        </div>
      )}

      <section aria-label="Aturan khusus membaca" className="card mt-6 p-4 sm:p-5">
        <h2 className="flex items-center gap-2 font-bold"><span className="jp flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--shu-soft)] text-sm text-[var(--shu)]">読</span>Aturan khusus membaca</h2>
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
      </section>

      <section aria-label="Latihan membaca" className="card mt-4 p-4 sm:p-5">
        <h2 className="flex items-center gap-2 font-bold"><span className="jp flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-sm text-[var(--accent)]">声</span>Latihan membaca {script}</h2>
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
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-3 text-left transition-transform active:scale-[0.98]"
              >
                <span className="jp block text-xl font-semibold">{jp}</span>
                <span className="block text-sm text-[var(--dim)]">{open ? `${romaji} · ${arti}` : "ketuk untuk cek"}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Flashcard ---------------- */

type Card = { jp: string; romaji: string; arti: string; contoh?: string };

function deckCards(deckId: string): { label: string; cards: Card[] } {
  const kanaCards = (list: Kana[]): Card[] =>
    list.map((k) => ({
      jp: k.k,
      romaji: k.r,
      arti: `contoh: ${k.ex[0]} (${k.ex[1]}) — ${k.ex[2]}`,
      contoh: k.ex[0],
    }));
  if (deckId === "hira") return { label: "Hiragana dasar", cards: kanaCards(HIRAGANA) };
  if (deckId === "kata") return { label: "Katakana dasar", cards: kanaCards(KATAKANA) };
  if (deckId === "hira2") return { label: "Hiragana dakuon & yōon", cards: kanaCards([...HIRAGANA_DAKUON, ...HIRAGANA_YOON]) };
  if (deckId === "kata2") return { label: "Katakana dakuon & yōon", cards: kanaCards([...KATAKANA_DAKUON, ...KATAKANA_YOON]) };
  if (deckId === "kotoba")
    return {
      label: "Kotoba dasar",
      cards: KOTOBA.flatMap((g) => g.items.map((i) => ({ jp: i.jp, romaji: i.romaji, arti: i.arti }))),
    };
  const babNum = Number(deckId.replace("bab", ""));
  const bab = BABS.find((b) => b.bab === babNum);
  if (bab)
    return {
      label: `Kosakata Bab ${bab.bab} · ${bab.title}`,
      cards: bab.vocab.map((i) => ({ jp: i.jp, romaji: i.romaji, arti: i.arti })),
    };
  return { label: "Hiragana dasar", cards: kanaCards(HIRAGANA) };
}

type CardLevel = "belum" | "sulit" | "sedikit" | "hafal";

/**
 * Empat tingkat hafalan. Makin sulit, makin sering kartunya muncul lagi:
 * belum/sulit kembali setelah beberapa kartu, sedikit hafal kembali jauh
 * di belakang, sudah hafal tidak diulang dalam sesi ini.
 */
const LEVEL_META: {
  id: CardLevel;
  label: string;
  hint: string;
  /** Jarak kemunculan berikutnya dalam antrean sesi; null = tidak diulang. */
  requeueAfter: number | null;
  className: string;
  style?: React.CSSProperties;
}[] = [
  { id: "belum", label: "Belum hafal", hint: "muncul lagi sebentar", requeueAfter: 3, className: "btn btn-shu" },
  {
    id: "sulit", label: "Sulit hafal", hint: "sering muncul lagi", requeueAfter: 6,
    className: "btn text-white",
    style: { background: "linear-gradient(180deg,#f08a3d,#dd701f)", boxShadow: "0 4px 0 #a34e0e" },
  },
  {
    id: "sedikit", label: "Sedikit hafal", hint: "jarang muncul lagi", requeueAfter: 14,
    className: "btn text-white",
    style: { background: "linear-gradient(180deg,#e3a93c,#d98a1f)", boxShadow: "0 4px 0 #9a5f10" },
  },
  { id: "hafal", label: "Sudah hafal", hint: "tidak diulang sesi ini", requeueAfter: null, className: "btn btn-matcha" },
];

const LEVEL_LABEL: Record<string, string> = {
  belum: "Belum hafal",
  sulit: "Sulit hafal",
  sedikit: "Sedikit hafal",
  hafal: "Sudah hafal",
};

/** Urutan awal sesi: yang sulit/belum duluan, yang sudah hafal paling belakang. */
function weightedOrder(cards: Card[], deckId: string, progress: Progress): Card[] {
  const priority = (c: Card): number => {
    const s: ProgressStatus | undefined = progress.map.get(`card:${deckId}:${c.jp}`);
    if (s === "belum" || s === "sulit") return 0;
    if (s === undefined) return 1;
    if (s === "sedikit") return 2;
    return 3;
  };
  return [0, 1, 2, 3].flatMap((p) => shuffle(cards.filter((c) => priority(c) === p)));
}

function Flashcard({
  deckId, setDeckId, progress,
}: {
  deckId: string;
  setDeckId: (id: string) => void;
  progress: Progress;
}) {
  const deck = useMemo(() => deckCards(deckId), [deckId]);
  const [order, setOrder] = useState<Card[]>(() => weightedOrder(deck.cards, deckId, progress));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [session, setSession] = useState<Record<CardLevel, number>>({
    belum: 0, sulit: 0, sedikit: 0, hafal: 0,
  });
  const [onlyBelum, setOnlyBelum] = useState(false);
  // Berapa kali tiap kartu sudah dinilai sesi ini, supaya kartu yang terus
  // sulit tidak berputar tanpa akhir (maksimal 3 kali muncul per sesi).
  const appearancesRef = useRef<Map<string, number>>(new Map());

  const card = order[pos];
  const done = pos >= order.length;
  const levelOf = (c: Card) => progress.map.get(`card:${deckId}:${c.jp}`);
  const hafalCount = deck.cards.filter((c) => levelOf(c) === "hafal").length;
  const sedikitCount = deck.cards.filter((c) => levelOf(c) === "sedikit").length;
  const sulitCount = deck.cards.filter((c) => levelOf(c) === "sulit" || levelOf(c) === "belum").length;
  const isKanaDeck = ["hira", "kata", "hira2", "kata2"].includes(deckId);
  const mnemonic = card ? mnemonicFor(card.jp) : null;

  const restart = (cards: Card[]) => {
    appearancesRef.current = new Map();
    setOrder(cards);
    setPos(0);
    setFlipped(false);
    setSession({ belum: 0, sulit: 0, sedikit: 0, hafal: 0 });
  };

  const answer = (level: CardLevel) => {
    if (!card) return;
    progress.set(`card:${deckId}:${card.jp}`, "card", level);
    setSession((s) => ({ ...s, [level]: s[level] + 1 }));
    const seen = (appearancesRef.current.get(card.jp) ?? 0) + 1;
    appearancesRef.current.set(card.jp, seen);
    const meta = LEVEL_META.find((m) => m.id === level);
    if (meta && meta.requeueAfter !== null && seen < 3) {
      // Sisipkan lagi ke antrean: makin sulit, makin dekat kemunculannya.
      const insertAt = Math.min(order.length, pos + 1 + meta.requeueAfter);
      const next = [...order];
      next.splice(insertAt, 0, card);
      setOrder(next);
    }
    setFlipped(false);
    setPos((p) => p + 1);
  };

  const belumCards = deck.cards.filter((c) => levelOf(c) !== "hafal");

  return (
    <div className="pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold sm:text-2xl">Flashcard</h1>
        <AudioSpeedToggle />
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Ketuk kartu untuk membaliknya, lalu nilai tingkat hafalmu. Kartu yang sulit
        hafal akan sering muncul lagi; yang sudah hafal jarang muncul.
      </p>

      <label className="mt-4 block text-sm font-semibold" htmlFor="deck-select">Pilih dek kartu</label>
      <select
        id="deck-select"
        value={deckId}
        onChange={(e) => setDeckId(e.target.value)}
        className="mt-1 min-h-12 w-full rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold shadow-[0_4px_14px_-8px_var(--shadow)]"
      >
        <option value="hira">Hiragana dasar (46)</option>
        <option value="kata">Katakana dasar (46)</option>
        <option value="hira2">Hiragana dakuon &amp; yōon ({HIRAGANA_DAKUON.length + HIRAGANA_YOON.length})</option>
        <option value="kata2">Katakana dakuon &amp; yōon ({KATAKANA_DAKUON.length + KATAKANA_YOON.length})</option>
        <option value="kotoba">Kotoba dasar ({KOTOBA.reduce((n, g) => n + g.items.length, 0)})</option>
        {BABS.map((b) => (
          <option key={b.bab} value={`bab${b.bab}`}>
            Kosakata Bab {b.bab} · {b.title} ({b.vocab.length})
          </option>
        ))}
      </select>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:flex sm:flex-wrap sm:items-center">
        <button type="button" onClick={() => restart(weightedOrder(deck.cards, deckId, progress))} className="btn btn-soft px-4 py-2 text-sm">
          <Shuffle size={15} /> Acak &amp; mulai lagi
        </button>
        <button
          type="button"
          aria-pressed={reverse}
          onClick={() => { setReverse((r) => !r); setFlipped(false); }}
          className={`btn px-4 py-2 text-sm ${reverse ? "btn-primary" : "btn-soft"}`}
        >
          {reverse ? "Arti → Jepang" : "Jepang → Arti"}
        </button>
        <button
          type="button"
          aria-pressed={onlyBelum}
          onClick={() => {
            const next = !onlyBelum;
            setOnlyBelum(next);
            restart(weightedOrder(next ? belumCards : deck.cards, deckId, progress));
          }}
          className={`btn col-span-2 px-4 py-2 text-sm sm:col-span-1 ${onlyBelum ? "btn-shu" : "btn-soft"}`}
        >
          Hanya yang belum lancar ({belumCards.length})
        </button>
      </div>

      <p className="mt-3 text-sm text-[var(--dim)]">
        {deck.label}: <strong className="text-[var(--text)]">{hafalCount}/{deck.cards.length}</strong> sudah hafal
        {" · "}{sedikitCount} sedikit hafal{" · "}{sulitCount} sulit/belum
        {!done && <> · kartu {pos + 1} dari {order.length} antrean sesi</>}
      </p>
      <div className="mt-1 h-3 overflow-hidden rounded-full bg-[var(--surface2)]">
        <div className="h-full bg-[var(--matcha)] transition-all" style={{ width: `${deck.cards.length ? (hafalCount / deck.cards.length) * 100 : 0}%` }} />
      </div>

      {done || !card ? (
        <section aria-label="Sesi flashcard selesai" className="card mt-5 p-6 text-center">
          <p className="jp text-4xl">おつかれさま！</p>
          <h2 className="mt-2 text-xl font-bold">Sesi selesai</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Sesi ini: {session.hafal} sudah hafal, {session.sedikit} sedikit hafal,{" "}
            {session.sulit} sulit hafal, {session.belum} belum hafal.
            {order.length === 0 && " Semua kartu di dek ini sudah hafal."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => restart(weightedOrder(deck.cards, deckId, progress))} className="btn btn-primary px-5 py-3">
              <RotateCcw size={16} /> Ulangi dek ini
            </button>
            {belumCards.length > 0 && (
              <button type="button" onClick={() => { setOnlyBelum(true); restart(weightedOrder(belumCards, deckId, progress)); }} className="btn btn-shu px-5 py-3">
                Latih yang belum lancar ({belumCards.length})
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          <div className="flip-wrap mt-5">
            <button
              type="button"
              aria-label={flipped ? `Kartu ${card.jp}, ${card.romaji}, ${card.arti}. Ketuk untuk membalik.` : `Kartu ${reverse ? card.arti : card.jp}. Ketuk untuk melihat jawaban.`}
              onClick={() => setFlipped((f) => !f)}
              className="block w-full text-left"
            >
              <div className={`flip-inner h-[280px] sm:h-80 ${flipped ? "flipped" : ""}`}>
                <div className="flip-face flex flex-col items-center justify-center overflow-hidden rounded-[28px] border-2 border-[var(--grid)] bg-[var(--surface)] p-5 text-center shadow-[0_16px_30px_-14px_var(--shadow)] sm:p-6">
                  {/* Ilustrasi jembatan ingatan: objek yang bentuknya mirip
                      hurufnya, digambar samar di latar pastel kartu. */}
                  {mnemonic && isKanaDeck && !reverse && <MnemonicBackdrop mnemonic={mnemonic} />}
                  <span aria-hidden className="genkou pointer-events-none absolute inset-0 opacity-50" />
                  {levelOf(card) && (
                    <span className="absolute top-3 left-3 z-10 rounded-full border border-[var(--border)] bg-white/85 px-2.5 py-1 text-[11px] font-bold text-[#5a6280]">
                      {LEVEL_LABEL[levelOf(card) as string]}
                    </span>
                  )}
                  {reverse ? (
                    <span className="relative text-3xl font-bold">{card.arti}</span>
                  ) : (
                    <span
                      className={`jp relative font-medium ${card.jp.length <= 2 ? "text-[92px] leading-none sm:text-[108px]" : "text-4xl leading-snug sm:text-5xl"}`}
                      style={
                        mnemonic && isKanaDeck
                          ? { color: "#171b2e", textShadow: "0 2px 0 rgba(255,255,255,0.85), 0 10px 24px rgba(23,27,46,0.14)" }
                          : undefined
                      }
                    >
                      {card.jp}
                    </span>
                  )}
                  {mnemonic && isKanaDeck && !reverse && (
                    <span className="relative mt-3 flex w-full justify-center">
                      <MnemonicCaption mnemonic={mnemonic} />
                    </span>
                  )}
                  <span
                    className="relative mt-3 text-sm font-semibold"
                    style={{ color: mnemonic && isKanaDeck && !reverse ? "#5a6280" : "var(--dim)" }}
                  >
                    ketuk untuk membalik
                  </span>
                </div>
                <div className="flip-face flip-back flex flex-col items-center justify-center overflow-hidden rounded-[28px] bg-gradient-to-br from-[#3549b8] to-[var(--accent-deep)] p-5 text-center text-white shadow-[0_16px_30px_-14px_var(--shadow)] sm:p-6">
                  {mnemonic && isKanaDeck && <MnemonicBackdrop mnemonic={mnemonic} dark />}
                  <span className="jp relative text-5xl font-semibold">{card.jp}</span>
                  <span className="relative mt-2 text-2xl font-bold">{card.romaji}</span>
                  <span className="relative mt-1 text-base opacity-90">{card.arti}</span>
                  {mnemonic && isKanaDeck && (
                    <span className="relative mt-3 flex w-full justify-center">
                      <MnemonicCaption mnemonic={mnemonic} dark />
                    </span>
                  )}
                </div>
              </div>
            </button>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2">
            <SpeakButton text={card.contoh ?? card.jp} label={`Dengarkan bunyi ${card.jp}`} />
            <span className="text-sm text-[var(--dim)]">dengarkan bunyinya</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3" role="group" aria-label="Nilai tingkat hafal kartu ini">
            {LEVEL_META.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => answer(m.id)}
                aria-label={`${m.label} — ${m.hint}`}
                className={`${m.className} min-h-14 flex-col px-2 py-2.5`}
                style={m.style}
              >
                <span className="text-[15px] leading-tight font-extrabold">{m.label}</span>
                <span className="text-[11px] leading-tight font-semibold opacity-85">{m.hint}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              disabled={pos === 0}
              onClick={() => { setPos((p) => Math.max(0, p - 1)); setFlipped(false); }}
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[var(--accent)] disabled:opacity-30"
            >
              <ChevronLeft size={16} /> Kartu sebelumnya
            </button>
            <button
              type="button"
              onClick={() => { setFlipped(false); setPos((p) => p + 1); }}
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[var(--accent)]"
            >
              Lewati <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- Latihan menulis ---------------- */

function Tulis({ kana, setKana, progress }: { kana: Kana; setKana: (k: Kana) => void; progress: Progress }) {
  const [strokeCount, setStrokeCount] = useState(0);
  const [result, setResult] = useState<WriteCheckResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const canvasRef = useRef<WriteCanvasHandle>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const list = [...BASIC[kana.script], ...DAKUON[kana.script]];
  const idx = list.findIndex((k) => kanaKey(k) === kanaKey(kana));
  const done = progress.map.get(`tulis:${kanaKey(kana)}`) === "selesai";
  const totalDone = [...BASIC.hiragana, ...BASIC.katakana].filter(
    (k) => progress.map.get(`tulis:${kanaKey(k)}`) === "selesai",
  ).length;
  const steps = strokeSteps(kana);
  // Langkah yang sedang dikerjakan: goresan berikutnya yang harus digambar.
  const currentStep = Math.min(strokeCount, steps.length);

  const scrollToCanvas = () => {
    // Tunggu huruf baru terpasang, lalu bawa kanvas ke layar: di HP daftar
    // huruf ada jauh di bawah kanvas, jadi tanpa ini pengguna harus
    // menggulir naik sendiri setiap ganti huruf.
    requestAnimationFrame(() => {
      canvasWrapRef.current?.scrollIntoView({ block: "start" });
    });
  };

  const pick = (k: Kana, scroll = false) => {
    setKana(k);
    setResult(null);
    setNotice(null);
    setStrokeCount(0);
    if (scroll) scrollToCanvas();
  };

  const handleStrokeCount = (n: number) => {
    setStrokeCount(n);
    // Goresan berubah setelah diperiksa: hasil lama tidak berlaku lagi.
    setResult((prev) => (prev && prev.strokeCount !== n ? null : prev));
  };

  const check = () => {
    const checked = canvasRef.current?.check();
    if (!checked) return;
    setNotice(null);
    setResult(checked);
    if (checked.passed) {
      progress.set(`tulis:${kanaKey(kana)}`, "tulis", "selesai");
    } else if (checked.strokeCount > 0 && !done) {
      // Sudah berlatih walau belum lulus: catat sebagai sedang dilatih
      // supaya usaha menulisnya tetap terlihat di progres & quest harian.
      progress.set(`tulis:${kanaKey(kana)}`, "tulis", "belum");
    }
  };

  // Hasil pemeriksaan muncul di bawah kanvas; bawa ke layar supaya
  // skornya langsung terbaca tanpa menggulir.
  useEffect(() => {
    if (result) {
      resultRef.current?.scrollIntoView({
        block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    }
  }, [result]);

  const canFinish = done || (result?.passed ?? false);
  const finish = () => {
    if (!canFinish) return;
    progress.set(`tulis:${kanaKey(kana)}`, "tulis", "selesai");
    const next = list[idx + 1];
    if (next) pick(next, true);
    else setNotice("Semua huruf di daftar ini sudah kamu latih. Kerja bagus!");
  };

  const segBtn = (_active: boolean) => "seg-btn";

  return (
    <div className="pt-3 sm:pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold sm:text-2xl">Latihan menulis</h1>
        <AudioSpeedToggle />
      </div>
      <p className="mt-1 hidden text-sm text-[var(--dim)] sm:block">
        Ikuti nomor goresan langsung di kanvas, lalu periksa kemiripannya — minimal{" "}
        {PASS_SCORE}% untuk lulus. Sudah selesai {totalDone}/92 huruf dasar.
      </p>

      <div className="seg-track mt-3" role="tablist" aria-label="Pilih jenis huruf untuk latihan menulis">
        <button type="button" role="tab" aria-selected={kana.script === "hiragana"} className={segBtn(kana.script === "hiragana")} onClick={() => pick(HIRAGANA[0] as Kana)}>
          <span className="jp">ひらがな</span> Hiragana
        </button>
        <button type="button" role="tab" aria-selected={kana.script === "katakana"} className={segBtn(kana.script === "katakana")} onClick={() => pick(KATAKANA[0] as Kana)}>
          <span className="jp">カタカナ</span> Katakana
        </button>
      </div>

      <div className="card mt-3 flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
        <button
          type="button"
          aria-label="Huruf sebelumnya"
          disabled={idx <= 0}
          onClick={() => idx > 0 && pick(list[idx - 1] as Kana, true)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] disabled:opacity-30"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="min-w-0 text-center">
          <span className="jp text-3xl font-semibold sm:text-4xl">{kana.k}</span>
          <span className="ml-2 text-lg font-bold text-[var(--accent)] sm:text-xl">{kana.r}</span>
          {done && <span className="ml-2 rounded-full bg-[var(--matcha)] px-2 py-0.5 align-middle text-xs font-bold text-white">sudah dilatih</span>}
          <p className="truncate text-sm text-[var(--dim)]">
            contoh: <span className="jp font-semibold text-[var(--text)]">{kana.ex[0]}</span> ({kana.ex[1]}) — {kana.ex[2]}
          </p>
        </div>
        <button
          type="button"
          aria-label="Huruf berikutnya"
          disabled={idx >= list.length - 1}
          onClick={() => idx < list.length - 1 && pick(list[idx + 1] as Kana, true)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] disabled:opacity-30"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div ref={canvasWrapRef} className="mt-3 scroll-mt-3">
        <WriteCanvas
          ref={canvasRef}
          kana={kana}
          onStrokeCount={handleStrokeCount}
          onCheck={check}
          onFinish={finish}
          canFinish={canFinish}
        />
      </div>

      {notice && (
        <p role="status" className="mt-3 rounded-2xl bg-[var(--surface)] px-4 py-3 text-sm font-semibold">
          {notice}
        </p>
      )}

      {result && (
        <section
          ref={resultRef}
          aria-label="Hasil pemeriksaan goresan"
          role="status"
          className={`mt-3 scroll-mt-3 rounded-3xl border-2 p-4 ${
            result.passed
              ? "border-[var(--matcha)] bg-[var(--matcha-soft)]"
              : "border-[var(--shu)] bg-[var(--shu-soft)]"
          }`}
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white sm:h-14 sm:w-14 ${
                result.passed ? "bg-[var(--matcha)]" : "bg-[var(--shu)]"
              }`}
              aria-hidden
            >
              {result.passed ? <Check size={26} /> : <X size={26} />}
            </span>
            <div className="min-w-0">
              <p className="text-2xl leading-none font-extrabold sm:text-3xl">
                {result.score}%{" "}
                <span className="text-base font-bold">
                  {result.passed ? "— Benar, lulus!" : "— Belum benar"}
                </span>
              </p>
              <p className="mt-1 text-sm">
                {result.passed
                  ? `Kemiripan goresanmu mencapai ${PASS_SCORE}% atau lebih. Huruf ${kana.k} ditandai selesai.`
                  : result.strokeCount === 0
                    ? `Kotaknya masih kosong. Gambar dulu huruf ${kana.k} mengikuti nomor urut goresannya di kanvas.`
                    : `Kemiripan masih di bawah ${PASS_SCORE}%, jadi belum lulus. Perbaiki lalu periksa lagi ya.`}
              </p>
            </div>
          </div>

          <div
            className="relative mt-4 h-3.5 overflow-visible rounded-full bg-[var(--surface)]"
            role="img"
            aria-label={`Kemiripan ${result.score} persen, ambang lulus ${PASS_SCORE} persen`}
          >
            <div
              className={`h-full rounded-full transition-all ${
                result.passed ? "bg-[var(--matcha)]" : "bg-[var(--shu)]"
              }`}
              style={{ width: `${result.score}%` }}
            />
            <span
              aria-hidden
              className="absolute -top-1 h-5.5 w-0.5 rounded bg-[var(--text)]"
              style={{ left: `${PASS_SCORE}%` }}
            />
            <span
              aria-hidden
              className="absolute top-4 -translate-x-1/2 text-[11px] font-bold whitespace-nowrap"
              style={{ left: `${PASS_SCORE}%` }}
            >
              lulus {PASS_SCORE}%
            </span>
          </div>

          <dl className="mt-7 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-[var(--surface)] px-1.5 py-2 sm:px-2">
              <dt className="text-[10px] leading-tight font-semibold text-[var(--dim)] sm:text-[11px]">Bagian huruf tertutup</dt>
              <dd className="text-base font-extrabold sm:text-lg">{result.coverage}%</dd>
            </div>
            <div className="rounded-2xl bg-[var(--surface)] px-1.5 py-2 sm:px-2">
              <dt className="text-[10px] leading-tight font-semibold text-[var(--dim)] sm:text-[11px]">Goresan di jalur huruf</dt>
              <dd className="text-base font-extrabold sm:text-lg">{result.precision}%</dd>
            </div>
            <div className="rounded-2xl bg-[var(--surface)] px-1.5 py-2 sm:px-2">
              <dt className="text-[10px] leading-tight font-semibold text-[var(--dim)] sm:text-[11px]">Jumlah goresan</dt>
              <dd className="text-base font-extrabold sm:text-lg">
                {result.strokeCount}/{result.expectedStrokes}
              </dd>
            </div>
          </dl>

          {!result.passed && result.strokeCount > 0 && (
            <p className="mt-3 text-sm">
              {result.coverage < result.precision
                ? "Ada bagian huruf yang belum tertutup goresan — mungkin ada goresan yang kurang, atau hurufmu terlalu kecil. Ikuti lagi nomor goresan di kanvas satu per satu, atau putar contoh goresannya."
                : "Banyak goresanmu keluar dari jalur huruf — mungkin ada coretan tambahan atau bentuknya melenceng. Hapus lalu telusuri nomor dan panah di kanvas pelan-pelan."}
              {result.strokeCount !== result.expectedStrokes &&
                ` Jumlah goresanmu ${result.strokeCount}, seharusnya ${result.expectedStrokes}.`}
            </p>
          )}
          {result.passed && result.strokeCount !== result.expectedStrokes && (
            <p className="mt-3 text-sm">
              Bentuknya sudah mirip, tetapi jumlah goresanmu {result.strokeCount} dari{" "}
              {result.expectedStrokes} goresan baku — biasakan mengikuti nomor urutnya ya.
            </p>
          )}
        </section>
      )}

      {!canFinish && (
        <p className="mt-2 text-center text-xs text-[var(--dim)]">
          Capai kemiripan minimal {PASS_SCORE}% untuk menandai huruf ini selesai.
        </p>
      )}

      <details className="card mt-4 p-4 sm:p-5">
        <summary className="cursor-pointer font-bold">
          Langkah menulis <span className="jp">{kana.k}</span> — {steps.length} goresan berurutan
        </summary>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Nomor yang sama juga tampil langsung di kanvas: mulai dari nomor 1, ikuti panah
          tiap goresan sampai nomor {steps.length}. Nomor yang sedang kamu kerjakan tersorot.
        </p>
        <ol className="mt-3 space-y-1.5">
          {steps.map((s, i) => {
            const state = i < currentStep ? "done" : i === currentStep ? "current" : "todo";
            return (
              <li
                key={i}
                aria-current={state === "current" ? "step" : undefined}
                className={`flex items-start gap-2.5 rounded-2xl px-3 py-2.5 text-sm ${
                  state === "current"
                    ? "bg-[var(--accent-soft)] font-semibold"
                    : state === "done"
                      ? "text-[var(--dim)]"
                      : ""
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    state === "done"
                      ? "bg-[var(--matcha)] text-white"
                      : state === "current"
                        ? "bg-[var(--shu)] text-white"
                        : "bg-[var(--surface2)] text-[var(--dim)]"
                  }`}
                >
                  {state === "done" ? <Check size={13} /> : i + 1}
                </span>
                <span>
                  <strong>Goresan {i + 1}:</strong> {s}
                </span>
              </li>
            );
          })}
        </ol>
        {kana.note && <p className="mt-2 text-sm text-[var(--shu)]">{kana.note}</p>}
      </details>

      <section aria-label="Pilih huruf untuk dilatih" className="mt-4">
        <h2 className="mb-2 font-bold">Pilih huruf</h2>
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-10">
          {list.map((k) => {
            const active = kanaKey(k) === kanaKey(kana);
            const isDone = progress.map.get(`tulis:${kanaKey(k)}`) === "selesai";
            return (
              <button
                key={kanaKey(k)}
                type="button"
                aria-label={`Latihan menulis huruf ${k.k} (${k.r})${isDone ? ", sudah dilatih" : ""}`}
                aria-pressed={active}
                onClick={() => pick(k, true)}
                className={`jp relative flex aspect-square min-h-11 items-center justify-center rounded-xl text-[22px] ${
                  active ? "bg-gradient-to-b from-[#3549b8] to-[var(--accent)] font-bold text-white shadow-[0_3px_0_var(--accent-deep)]" : "border border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {k.k}
                {isDone && !active && <span className="absolute right-1 bottom-1 h-2 w-2 rounded-full bg-[var(--matcha)]" />}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Modul ---------------- */

function VocabRow({ item }: { item: Vocab }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <span className="jp font-semibold">{item.jp}</span>{" "}
        <span className="text-sm text-[var(--dim)]">{item.romaji}</span>
        <span className="block text-sm text-[var(--dim)]">{item.arti}</span>
      </div>
      <SpeakButton small text={item.jp} label={`Dengarkan ${item.jp}`} />
    </li>
  );
}

function Modul({
  progress, bab, setBab, onDeck,
}: {
  progress: Progress;
  bab: number | null;
  setBab: (n: number | null) => void;
  onDeck: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const selected = bab !== null ? BABS.find((b) => b.bab === bab) : undefined;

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
    return <BabDetail bab={selected} progress={progress} onBack={() => setBab(null)} onDeck={onDeck} />;
  }

  return (
    <div className="pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold sm:text-2xl">Modul Bab 1–25</h1>
        <AudioSpeedToggle />
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Kosakata, pola kalimat, percakapan, dan latihan dari modulmu. Jangan lompat bab: pastikan bisa mengerjakan latihan sebelum lanjut.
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
          <section aria-label="Kotoba dasar" className="card mt-4 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-bold"><span className="jp flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--gold-soft)] text-sm text-[var(--gold)]">言</span>Kotoba dasar</h2>
              <button type="button" onClick={() => onDeck("kotoba")} className="btn btn-soft px-3 py-1.5 text-sm text-[var(--accent)]">
                Flashcard kotoba
              </button>
            </div>
            <p className="mt-1 text-sm text-[var(--dim)]">Kata dan ungkapan sehari-hari. Hafalkan sebelum masuk Bab 1.</p>
            <div className="mt-2 divide-y divide-[var(--border)]">
              {KOTOBA.map((g) => {
                const open = openGroup === g.judul;
                return (
                  <div key={g.judul}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenGroup(open ? null : g.judul)}
                      className="flex w-full items-center justify-between py-3 text-left font-semibold"
                    >
                      {g.judul}
                      <span className="text-sm font-normal text-[var(--dim)]">{g.items.length} kata {open ? "▲" : "▼"}</span>
                    </button>
                    {open && (
                      <div className="pb-3">
                        {g.catatan && <p className="mb-1 text-sm text-[var(--shu)]">{g.catatan}</p>}
                        <ul className="divide-y divide-[var(--border)]">
                          {g.items.map((item, i) => (
                            <VocabRow key={i} item={item} />
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section aria-label="Daftar bab" className="mt-4 space-y-2">
            {BABS.map((b) => {
              const done = progress.map.get(`bab:${b.bab}`) === "selesai";
              return (
                <button
                  key={b.bab}
                  type="button"
                  onClick={() => setBab(b.bab)}
                  className="card flex min-h-16 w-full items-center gap-3 px-3.5 py-3 text-left transition-transform active:scale-[0.99] sm:px-4 sm:py-3.5"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-extrabold ${done ? "bg-gradient-to-b from-[#3aa56a] to-[var(--matcha)] text-white" : "bg-[var(--accent-soft)] text-[var(--accent)]"}`}>
                    {done ? <Check size={19} /> : b.bab}
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block">Bab {b.bab} · {b.title}</strong>
                    <span className="block truncate text-sm text-[var(--dim)]">{b.subtitle}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" />
                </button>
              );
            })}
          </section>

          <section aria-label="Lampiran bentuk kata kerja" className="card mt-4 p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-bold"><span className="jp flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--matcha-soft)] text-sm text-[var(--matcha)]">動</span>Lampiran · Rangkuman bentuk kata kerja</h2>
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
          </section>
        </>
      )}
    </div>
  );
}

function BabDetail({
  bab, progress, onBack, onDeck,
}: {
  bab: Bab;
  progress: Progress;
  onBack: () => void;
  onDeck: (id: string) => void;
}) {
  const [showRomaji, setShowRomaji] = useState(true);
  const [openAnswers, setOpenAnswers] = useState<Set<number>>(new Set());
  const done = progress.map.get(`bab:${bab.bab}`) === "selesai";

  return (
    <div className="pt-4">
      <button type="button" onClick={onBack} className="btn btn-soft px-3 py-2 text-sm text-[var(--accent)]">
        <ChevronLeft size={16} /> Semua bab
      </button>
      <h1 className="mt-3 text-2xl font-bold">Bab {bab.bab} · {bab.title}</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">{bab.subtitle}</p>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
        <button
          type="button"
          onClick={() => progress.set(`bab:${bab.bab}`, "bab", done ? null : "selesai")}
          className={`btn px-4 py-2.5 text-sm ${done ? "btn-matcha" : "btn-soft"}`}
        >
          <Check size={16} /> {done ? "Bab selesai" : "Tandai bab selesai"}
        </button>
        <button type="button" onClick={() => onDeck(`bab${bab.bab}`)} className="btn btn-primary px-4 py-2.5 text-sm">
          <Layers size={16} /> Flashcard kosakata bab ini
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
            <VocabRow key={i} item={showRomaji ? item : { ...item, romaji: "" }} />
          ))}
        </ul>
      </section>

      <section aria-label={`Pola kalimat Bab ${bab.bab}`} className="mt-4 space-y-3">
        <h2 className="px-1 font-bold">Pola kalimat</h2>
        {bab.pola.map((p, i) => (
          <article key={i} className="card p-4 sm:p-5">
            <h3 className="jp text-lg font-bold text-[var(--accent)]">
              {i + 1}. {p.pattern}
            </h3>
            {p.note && <p className="mt-1 text-sm">{p.note}</p>}
            {p.examples.length > 0 && (
              <ul className="mt-3 space-y-2.5">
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
