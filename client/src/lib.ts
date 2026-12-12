import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api";
import type { ReviewLogEntry, SrsCard } from "./srs";

// Status flashcard bertingkat: belum < sulit < sedikit < hafal.
// "selesai" untuk latihan menulis, bab modul, dan tes kuis baris.
export type ProgressStatus = "hafal" | "belum" | "selesai" | "sulit" | "sedikit";
export type ProgressKind = "kana" | "card" | "tulis" | "bab" | "tes";

type ProgressItem = {
  itemKey: string;
  kind: ProgressKind;
  status: ProgressStatus;
  updatedAt: string;
};

// Versi live statis (GitHub Pages) tidak punya server Muse, jadi progres
// disimpan di localStorage browser. Di dalam Muse progres tetap disimpan
// lewat server seperti sebelumnya.
const LOCAL_KEY = "belajar-bahasa-jepang:progress:v1";

function isStaticHost(): boolean {
  if (typeof window === "undefined") return false;
  return window.location.hostname.endsWith(".github.io") || window.location.protocol === "file:";
}

function readLocalProgress(): ProgressItem[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ProgressItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as ProgressItem).itemKey === "string" &&
        ["kana", "card", "tulis", "bab", "tes"].includes((item as ProgressItem).kind) &&
        ["hafal", "belum", "selesai", "sulit", "sedikit"].includes((item as ProgressItem).status),
    );
  } catch {
    return [];
  }
}

function writeLocalProgress(items: ProgressItem[]): void {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
  } catch {
    // Penyimpanan browser penuh/diblokir: materi tetap bisa dipakai.
  }
}

export function useProgress() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["progress"],
    queryFn: async () => {
      if (isStaticHost()) return { items: readLocalProgress() };
      return api.getProgress({});
    },
  });
  const map = new Map<string, ProgressStatus>();
  for (const item of query.data?.items ?? []) map.set(item.itemKey, item.status);

  const setMut = useMutation({
    mutationFn: async (args: { itemKey: string; kind: ProgressKind; status: ProgressStatus | null }) => {
      if (isStaticHost()) {
        const items = readLocalProgress().filter((item) => item.itemKey !== args.itemKey);
        if (args.status !== null) {
          items.push({
            itemKey: args.itemKey,
            kind: args.kind,
            status: args.status,
            updatedAt: new Date().toISOString(),
          });
        }
        writeLocalProgress(items);
        return { ok: true };
      }
      return api.setProgress(args);
    },
    onSuccess: () => {
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
    },
    onError: () => setError("Progres gagal disimpan. Coba lagi ya."),
  });
  const resetMut = useMutation({
    mutationFn: async () => {
      if (isStaticHost()) {
        writeLocalProgress([]);
        try {
          window.localStorage.removeItem("belajar-bahasa-jepang:srs:v1");
        } catch {
          /* abaikan */
        }
        return { ok: true };
      }
      return api.resetProgress({});
    },
    onSuccess: () => {
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
      void queryClient.invalidateQueries({ queryKey: ["srs"] });
    },
    onError: () => setError("Progres gagal direset. Coba lagi ya."),
  });

  return {
    map,
    items: query.data?.items ?? [],
    loading: query.isPending,
    loadError: query.isError,
    error,
    set: (itemKey: string, kind: ProgressKind, status: ProgressStatus | null) =>
      setMut.mutate({ itemKey, kind, status }),
    reset: () => resetMut.mutate(),
  };
}

export type Progress = ReturnType<typeof useProgress>;

/* ---------------- SRS ---------------- */

// Jadwal review per huruf + riwayat jawaban. Di Muse disimpan server,
// di versi statis GitHub Pages disimpan localStorage (kunci terpisah dari
// progres biasa). Aturan level/jadwalnya ada di srs.ts.
const SRS_KEY = "belajar-bahasa-jepang:srs:v1";

type SrsData = { cards: SrsCard[]; log: ReviewLogEntry[] };

function readLocalSrs(): SrsData {
  try {
    const raw = window.localStorage.getItem(SRS_KEY);
    if (!raw) return { cards: [], log: [] };
    const parsed = JSON.parse(raw) as Partial<SrsData>;
    return {
      cards: Array.isArray(parsed.cards) ? parsed.cards : [],
      log: Array.isArray(parsed.log) ? parsed.log.slice(-400) : [],
    };
  } catch {
    return { cards: [], log: [] };
  }
}

function writeLocalSrs(data: SrsData): void {
  try {
    window.localStorage.setItem(
      SRS_KEY,
      JSON.stringify({ cards: data.cards, log: data.log.slice(-400) }),
    );
  } catch {
    // Penyimpanan browser penuh/diblokir: sesi tetap bisa dimainkan.
  }
}

export function useSrs() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["srs"],
    queryFn: async (): Promise<SrsData> => {
      if (isStaticHost()) return readLocalSrs();
      return api.getSrs({});
    },
  });

  const recordMut = useMutation({
    mutationFn: async (args: { card: SrsCard; correct: boolean }) => {
      if (isStaticHost()) {
        const data = readLocalSrs();
        const cards = data.cards.filter((c) => c.itemKey !== args.card.itemKey);
        cards.push(args.card);
        data.log.push({
          itemKey: args.card.itemKey,
          correct: args.correct,
          createdAt: new Date().toISOString(),
        });
        writeLocalSrs({ cards, log: data.log });
        return { ok: true };
      }
      const { updatedAt: _updatedAt, ...card } = args.card;
      return api.recordSrsAnswer({ card, correct: args.correct });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["srs"] });
    },
  });

  const seedMut = useMutation({
    mutationFn: async (cards: SrsCard[]) => {
      if (isStaticHost()) {
        const data = readLocalSrs();
        if (data.cards.length > 0 || cards.length === 0) return { ok: true, seeded: false };
        writeLocalSrs({ cards, log: data.log });
        return { ok: true, seeded: true };
      }
      return api.seedSrs({
        cards: cards.map(({ updatedAt: _u, ...c }) => c),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["srs"] });
    },
  });

  const cards = query.data?.cards ?? [];
  return {
    cards,
    byKey: new Map(cards.map((c) => [c.itemKey, c])),
    log: query.data?.log ?? [],
    loading: query.isPending,
    record: (card: SrsCard, correct: boolean) => recordMut.mutate({ card, correct }),
    seed: (seedCards: SrsCard[]) => seedMut.mutate(seedCards),
  };
}

export type Srs = ReturnType<typeof useSrs>;

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i] as T;
    a[i] = a[j] as T;
    a[j] = tmp;
  }
  return a;
}
