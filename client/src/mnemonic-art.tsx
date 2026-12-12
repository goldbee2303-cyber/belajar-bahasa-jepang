// Ilustrasi jembatan ingatan flashcard: objek yang bentuknya mirip
// hurufnya digambar sebagai ilustrasi garis besar yang samar di latar
// kartu (bukan emoji raksasa), dengan lencana objek yang sama di samping
// kalimat pengingatnya. Paletnya pastel lembut supaya huruf besar di
// tengah tetap jadi fokus.

import {
  Anchor, Armchair, Axe, Balloon, Ban, Bird, BowArrow, Bridge, CakeSlice,
  Cat, ChevronLeft, CircleDot, CloudRain, Cross, DoorOpen, DraftingCompass,
  Equal, Eye, FerrisWheel, Fish, FishingHook, FishingRod, Flag, Footprints,
  Frown, Globe2, Hand, House, KeyRound, Leaf, Moon, Mountain, MountainSnow,
  PaintBucket, PersonStanding, Rabbit, Rainbow, RefreshCw, Route, Rows3,
  Sailboat, Scale, Scissors, Shirt, Slash, Smile, Snail, Snowflake, Soup,
  Sparkles, Spool, Square, Swords, Target, Tent, TentTree, Tornado, TreePine,
  TrendingUp, Triangle, Tv, Utensils, Waves, WavesLadder, Wheat, Wine, X, Zap,
  type LucideIcon,
} from "lucide-react";
import { mnemonicHintText, type Mnemonic, type MnemonicIcon, type MnemonicTone } from "./data/mnemonic";

const ICONS: Record<MnemonicIcon, LucideIcon> = {
  anchor: Anchor,
  armchair: Armchair,
  axe: Axe,
  balloon: Balloon,
  ban: Ban,
  bird: Bird,
  bow: BowArrow,
  bridge: Bridge,
  bucket: PaintBucket,
  cake: CakeSlice,
  cat: Cat,
  chevron: ChevronLeft,
  "cloud-rain": CloudRain,
  compass: DraftingCompass,
  cross: Cross,
  door: DoorOpen,
  equal: Equal,
  eye: Eye,
  ferris: FerrisWheel,
  fish: Fish,
  flag: Flag,
  footprints: Footprints,
  frown: Frown,
  globe: Globe2,
  hand: Hand,
  hook: FishingHook,
  house: House,
  key: KeyRound,
  ladder: WavesLadder,
  leaf: Leaf,
  moon: Moon,
  mountain: Mountain,
  "mountain-snow": MountainSnow,
  person: PersonStanding,
  rabbit: Rabbit,
  rainbow: Rainbow,
  refresh: RefreshCw,
  rod: FishingRod,
  route: Route,
  rows: Rows3,
  sailboat: Sailboat,
  scale: Scale,
  scissors: Scissors,
  shirt: Shirt,
  slash: Slash,
  smile: Smile,
  snail: Snail,
  snow: Snowflake,
  soup: Soup,
  spool: Spool,
  square: Square,
  swords: Swords,
  target: Target,
  tent: Tent,
  "tent-tree": TentTree,
  tornado: Tornado,
  tree: TreePine,
  trend: TrendingUp,
  triangle: Triangle,
  tv: Tv,
  utensils: Utensils,
  waves: Waves,
  wheat: Wheat,
  wine: Wine,
  x: X,
  "yo-yo": CircleDot,
  zap: Zap,
};

const TONES: Record<MnemonicTone, { bg: string; soft: string; accent: string }> = {
  coral: { bg: "#fff2ea", soft: "#ffd9c7", accent: "#d94f24" },
  sky: { bg: "#ebf2ff", soft: "#c9dcff", accent: "#3563c9" },
  teal: { bg: "#e7f6f2", soft: "#bfe9df", accent: "#147d6d" },
  leaf: { bg: "#ecf7ed", soft: "#c9ecd2", accent: "#277a4b" },
  gold: { bg: "#fff6df", soft: "#f6dfa8", accent: "#b96f0d" },
  violet: { bg: "#f2ebff", soft: "#ddccff", accent: "#6d43a8" },
};

/**
 * Latar ilustrasi mnemonik untuk satu sisi flashcard. Varian terang untuk
 * sisi depan (pastel), varian gelap untuk sisi belakang yang indigo.
 * Induknya harus relative + overflow-hidden.
 */
export function MnemonicBackdrop({ mnemonic, dark }: { mnemonic: Mnemonic; dark?: boolean }) {
  const Icon = ICONS[mnemonic.icon];
  const tone = TONES[mnemonic.tone];
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {!dark && (
        <span
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 82% 12%, ${tone.soft} 0 92px, transparent 93px), radial-gradient(circle at 8% 96%, ${tone.soft}99 0 110px, transparent 111px), linear-gradient(150deg, #ffffff 0%, ${tone.bg} 58%, ${tone.soft}66 100%)`,
          }}
        />
      )}
      {/* Titik-titik halus seperti kertas latihan. */}
      <span
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: `radial-gradient(${dark ? "rgba(255,255,255,0.20)" : `${tone.accent}2e`} 1.3px, transparent 1.4px)`,
          backgroundSize: "22px 22px",
        }}
      />
      {/* Objek mnemoniknya: ilustrasi garis besar samar di kanan tengah,
          miring sedikit supaya terasa seperti gambar, bukan watermark. */}
      <Icon
        strokeWidth={1.05}
        className="absolute top-1/2 -right-7 h-56 w-56 -translate-y-1/2 -rotate-6 sm:h-64 sm:w-64"
        style={{ color: dark ? "rgba(255,255,255,0.16)" : tone.accent, opacity: dark ? 1 : 0.17 }}
      />
      <Icon
        strokeWidth={1.4}
        className="absolute bottom-5 left-5 h-14 w-14 rotate-6"
        style={{ color: dark ? "rgba(255,255,255,0.13)" : tone.accent, opacity: dark ? 1 : 0.14 }}
      />
      <Sparkles
        className="absolute top-5 right-6 h-6 w-6"
        style={{ color: dark ? "rgba(255,255,255,0.35)" : tone.accent, opacity: dark ? 1 : 0.45 }}
      />
      {/* Bukit lembut di dasar kartu. */}
      <svg viewBox="0 0 400 90" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-14 w-full">
        <path
          d="M0,62 C70,28 130,84 205,54 C280,24 335,66 400,38 L400,90 L0,90 Z"
          fill={dark ? "rgba(255,255,255,0.08)" : `${tone.soft}8c`}
        />
        <path
          d="M0,78 C90,52 160,92 245,70 C315,52 360,78 400,64 L400,90 L0,90 Z"
          fill={dark ? "rgba(255,255,255,0.06)" : `${tone.soft}b3`}
        />
      </svg>
    </span>
  );
}

/** Lencana kecil objek mnemonik, dipakai di kalimat pengingat. */
export function MnemonicBadge({ mnemonic, dark }: { mnemonic: Mnemonic; dark?: boolean }) {
  const Icon = ICONS[mnemonic.icon];
  const tone = TONES[mnemonic.tone];
  return (
    <span
      aria-hidden
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm"
      style={
        dark
          ? { background: "rgba(255,255,255,0.18)", color: "#fff" }
          : { background: tone.soft, color: tone.accent }
      }
    >
      <Icon size={17} strokeWidth={2.1} />
    </span>
  );
}

/**
 * Kalimat pengingat dengan lencana objeknya. `hideReading` untuk sisi depan
 * flashcard yang belum dibalik: nama/bacaan hurufnya tidak ditampilkan,
 * cukup gambaran objeknya saja.
 */
export function MnemonicCaption({
  mnemonic, dark, hideReading,
}: {
  mnemonic: Mnemonic;
  dark?: boolean;
  hideReading?: boolean;
}) {
  const tone = TONES[mnemonic.tone];
  return (
    <span
      className="relative flex max-w-[94%] items-center gap-2 rounded-2xl px-2.5 py-1.5 text-left text-[12.5px] leading-snug font-semibold shadow-sm"
      style={
        dark
          ? { background: "rgba(255,255,255,0.14)", color: "#fff" }
          : {
              background: "rgba(255,255,255,0.88)",
              color: "#252b45",
              border: `1px solid ${tone.soft}`,
            }
      }
    >
      <MnemonicBadge mnemonic={mnemonic} dark={dark} />
      <span>{hideReading ? mnemonicHintText(mnemonic.text) : mnemonic.text}</span>
    </span>
  );
}
