import { AUDIO_MAP, SPRITE_URLS } from "./data/audio-map";

/**
 * Bunyi bahasa Jepang diputar dari rekaman audio yang ikut aplikasi
 * (sprite per bagian + peta waktu per teks), bukan suara perangkat:
 * banyak perangkat/webview tidak punya suara Jepang sehingga
 * speechSynthesis diam saja saat tombol diklik. Suara perangkat hanya
 * jadi cadangan untuk teks yang tidak ada di peta rekaman.
 */

// Normalisasi harus sama dengan yang dipakai saat membuat rekaman:
// notasi pola seperti ～さん, きれい（な）, ゼロ / れい dibaca apa adanya.
export function normalizeSpeechText(text: string): string {
  return text
    .trim()
    .replace(/（[^）]*）?/g, "")
    .replace(/[～~]/g, "")
    .replace(/\s*[/／・]\s*/g, "、")
    .replace(/\s+/g, " ")
    .trim();
}

export type PlayCallbacks = {
  onPlaying: () => void;
  onEnd: () => void;
  onError: () => void;
};

/** Kecepatan putar pilihan pengguna: 0.75 (pelan, untuk menyimak) atau 1. */
const RATE_KEY = "belajar-jepang-audio-rate";
export function getAudioRate(): number {
  try {
    return window.localStorage.getItem(RATE_KEY) === "0.75" ? 0.75 : 1;
  } catch {
    return 1;
  }
}
export function setAudioRate(rate: number) {
  try {
    window.localStorage.setItem(RATE_KEY, String(rate));
  } catch {
    /* penyimpanan tidak tersedia; kecepatan berlaku sesi ini saja */
  }
  window.dispatchEvent(new CustomEvent("audio-rate-change", { detail: rate }));
}

let audio: HTMLAudioElement | null = null;
let currentSprite = -1;
let playToken = 0;
let currentCb: PlayCallbacks | null = null;
/** Melepas listener + timer putaran yang sedang berjalan. */
let cleanupCurrent: (() => void) | null = null;

function stopCurrent(notify = true) {
  playToken++;
  cleanupCurrent?.();
  cleanupCurrent = null;
  if (audio) {
    audio.pause();
    audio.muted = false;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  const cb = currentCb;
  currentCb = null;
  if (notify) cb?.onEnd();
}

/** Putar bunyi teks Jepang. Return fungsi untuk membatalkan putaran ini. */
export function playJapanese(text: string, rawCb: PlayCallbacks): () => void {
  stopCurrent();
  const cb: PlayCallbacks = {
    onPlaying: rawCb.onPlaying,
    onEnd: () => {
      if (currentCb === cb) currentCb = null;
      rawCb.onEnd();
    },
    onError: () => {
      if (currentCb === cb) currentCb = null;
      rawCb.onError();
    },
  };
  currentCb = cb;
  const token = playToken;
  const entry = AUDIO_MAP[normalizeSpeechText(text)];
  if (!entry) {
    speakWithDevice(text, token, cb);
    return () => {
      if (token === playToken) stopCurrent(false);
    };
  }

  const [spriteIdx, start, end] = entry;
  const url = SPRITE_URLS[spriteIdx];
  if (!url) {
    cb.onError();
    return () => {};
  }
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
  }
  const el = audio;
  const rate = getAudioRate();
  el.defaultPlaybackRate = rate;
  el.playbackRate = rate;
  // Mode Pelan memperlambat tempo tanpa menurunkan nada suara.
  el.preservesPitch = true;
  if (currentSprite !== spriteIdx) {
    currentSprite = spriteIdx;
    el.src = url;
    el.load();
  }

  // Satu potongan sprite harus berhenti tepat di akhir potongannya dan
  // tidak boleh lanjut ke bunyi berikutnya di sprite yang sama. Karena itu
  // berhentinya dijaga berlapis: event timeupdate dari elemen audio,
  // pemeriksaan berkala posisi, dan batas waktu keras selama potongannya.
  // Semua listener/timer putaran ini dilepas saat berhenti/diganti, supaya
  // sisa putaran lama tidak bisa menghidupkan bunyi lagi.
  let finished = false;
  let audible = false;
  let seekRetries = 0;
  const timers: number[] = [];
  const listeners: [string, EventListener][] = [];
  const later = (fn: () => void, ms: number) => {
    timers.push(window.setTimeout(fn, ms));
  };
  const on = (type: string, fn: EventListener) => {
    el.addEventListener(type, fn);
    listeners.push([type, fn]);
  };
  const cleanup = () => {
    for (const t of timers) window.clearTimeout(t);
    timers.length = 0;
    for (const [type, fn] of listeners) el.removeEventListener(type, fn);
    listeners.length = 0;
  };
  cleanupCurrent = cleanup;

  const finish = (kind: "end" | "error") => {
    if (finished || token !== playToken) return;
    finished = true;
    cleanup();
    if (cleanupCurrent === cleanup) cleanupCurrent = null;
    el.pause();
    el.muted = false;
    if (kind === "end") cb.onEnd();
    else cb.onError();
  };

  const checkEnd = () => {
    if (token !== playToken || finished) return;
    if (el.ended || el.currentTime >= end) finish("end");
  };

  const seek = () => {
    if (token !== playToken || finished) return;
    try {
      el.currentTime = start;
    } catch {
      /* seek diulang saat metadata siap */
    }
  };

  const beginAudible = () => {
    if (token !== playToken || finished || audible) return;
    // Seek bisa selesai sebelum putaran benar-benar jalan (sprite masih
    // dimuat); tunggu event playing supaya batas waktunya tidak habis
    // selagi bunyinya belum terdengar.
    if (el.paused) return;
    // Jangan bunyikan potongan lain: bila posisi sudah melewati akhir
    // potongan ini, berhenti saja; bila seek belum diterapkan (posisi masih
    // jauh sebelum awal), tetap bisu dan seek ulang.
    if (el.currentTime >= end) {
      finish("end");
      return;
    }
    if (el.currentTime < start - 0.12) {
      if (seekRetries < 3) {
        seekRetries++;
        seek();
        later(beginAudible, 350);
      } else {
        finish("error");
      }
      return;
    }
    audible = true;
    el.muted = false;
    cb.onPlaying();
    on("timeupdate", checkEnd);
    const poll = window.setInterval(checkEnd, 20);
    timers.push(poll);
    // Batas keras: berapa pun posisi yang dilaporkan elemen audio, bunyi
    // berhenti selambatnya sesaat setelah potongannya habis.
    const remainingMs = ((end - el.currentTime) / rate) * 1000;
    later(() => finish("end"), Math.max(60, remainingMs + 120));
  };

  // Bisukan dulu sampai posisi seek tercapai, supaya tidak terdengar
  // potongan bunyi lain dari sprite yang sama.
  el.muted = true;
  on("seeked", beginAudible);
  on("playing", beginAudible);
  on("loadedmetadata", seek);
  on("ended", () => finish("end"));
  on("error", () => finish("error"));
  if (el.readyState >= 1) seek();

  // Bila seeked tidak pernah datang (mis. posisi sudah sama persis, atau
  // seek diabaikan webview), periksa posisi secara berkala: bunyikan hanya
  // bila posisi memang di dalam potongan ini, dan menyerah bila terlalu
  // lama supaya sprite tidak terus berjalan diam-diam lalu berbunyi belakangan.
  const awaitSeek = (attempt: number) => {
    later(() => {
      if (token !== playToken || finished || audible) return;
      if (!el.paused && el.currentTime >= start - 0.12 && el.currentTime < end) {
        beginAudible();
        return;
      }
      if (el.currentTime >= end && el.readyState >= 1 && attempt > 0) {
        finish("end");
        return;
      }
      if (attempt >= 15) {
        finish("error");
        return;
      }
      if (el.readyState >= 1 && el.currentTime < start - 0.12) seek();
      awaitSeek(attempt + 1);
    }, 400);
  };
  awaitSeek(0);

  el.play().then(
    () => {
      if (token !== playToken || finished || audible) return;
      // Posisi sudah di dalam potongan ini (mis. seek ke posisi yang sama
      // sehingga event seeked tidak datang): langsung bunyikan. Bila posisi
      // masih di potongan lain, pastikan seek-nya diterapkan selagi bisu.
      if (el.currentTime >= start - 0.12 && el.currentTime < end) beginAudible();
      else if (el.readyState >= 1 && el.currentTime < start - 0.12) seek();
    },
    () => finish("error"),
  );

  return () => {
    if (token === playToken) stopCurrent(false);
  };
}

/** Cadangan: suara perangkat, hanya bila ada suara bahasa Jepang. */
function speakWithDevice(text: string, token: number, cb: PlayCallbacks) {
  if (!("speechSynthesis" in window)) {
    cb.onError();
    return;
  }
  const synth = window.speechSynthesis;
  const clean = normalizeSpeechText(text);
  if (!clean) {
    cb.onError();
    return;
  }

  const attempt = (waited: boolean) => {
    if (token !== playToken) return;
    const voices = synth.getVoices();
    if (voices.length === 0 && !waited) {
      // Daftar suara sering baru terisi setelah event voiceschanged.
      let fired = false;
      const retry = () => {
        if (fired) return;
        fired = true;
        attempt(true);
      };
      synth.addEventListener("voiceschanged", retry, { once: true });
      window.setTimeout(retry, 900);
      return;
    }
    const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ja"));
    if (!jaVoice) {
      // Tanpa suara Jepang, perangkat biasanya diam atau salah baca.
      cb.onError();
      return;
    }
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "ja-JP";
    utter.voice = jaVoice;
    utter.rate = 0.85 * getAudioRate();
    utter.onstart = () => {
      if (token === playToken) cb.onPlaying();
    };
    utter.onend = () => {
      if (token === playToken) cb.onEnd();
    };
    utter.onerror = () => {
      if (token === playToken) cb.onError();
    };
    synth.resume();
    // cancel() + speak() dalam tick yang sama bisa menelan ucapan di Chrome.
    if (synth.speaking || synth.pending) {
      synth.cancel();
      window.setTimeout(() => {
        if (token === playToken) synth.speak(utter);
      }, 90);
    } else {
      synth.speak(utter);
    }
  };
  attempt(false);
}
