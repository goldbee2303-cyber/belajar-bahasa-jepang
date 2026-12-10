import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api";

// Status flashcard bertingkat: belum < sulit < sedikit < hafal.
// "selesai" untuk latihan menulis dan bab modul.
export type ProgressStatus = "hafal" | "belum" | "selesai" | "sulit" | "sedikit";
export type ProgressKind = "kana" | "card" | "tulis" | "bab";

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
        ["kana", "card", "tulis", "bab"].includes((item as ProgressItem).kind) &&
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
        return { ok: true };
      }
      return api.resetProgress({});
    },
    onSuccess: () => {
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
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
