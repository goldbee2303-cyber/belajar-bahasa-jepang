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
let stopTimer: number | undefined;
let currentCb: PlayCallbacks | null = null;

function stopCurrent(notify = true) {
  playToken++;
  if (stopTimer !== undefined) window.clearInterval(stopTimer);
  stopTimer = undefined;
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
  el.defaultPlaybackRate = getAudioRate();
  el.playbackRate = getAudioRate();
  if (currentSprite !== spriteIdx) {
    currentSprite = spriteIdx;
    el.src = url;
    el.load();
  }

  let audible = false;
  const beginAudible = () => {
    if (token !== playToken || audible) return;
    audible = true;
    el.muted = false;
    cb.onPlaying();
    stopTimer = window.setInterval(() => {
      if (token !== playToken) return;
      if (el.ended || el.currentTime >= end) {
        stopCurrent(false);
        cb.onEnd();
      }
    }, 25);
  };

  // Bisukan dulu sampai posisi seek tercapai, supaya tidak terdengar
  // potongan bunyi lain dari sprite yang sama.
  el.muted = true;
  const seek = () => {
    if (token !== playToken) return;
    try {
      el.currentTime = start;
    } catch {
      /* seek diulang saat metadata siap */
    }
  };
  if (el.readyState >= 1) seek();
  else el.addEventListener("loadedmetadata", seek, { once: true });
  el.addEventListener("seeked", beginAudible, { once: true });
  el.addEventListener(
    "error",
    () => {
      if (token === playToken) cb.onError();
    },
    { once: true },
  );

  el.play().then(
    () => {
      // Jaga-jaga bila event seeked tidak datang (posisi sudah sama).
      window.setTimeout(() => {
        if (token === playToken && !el.paused && Math.abs(el.currentTime - start) < 1.5) {
          beginAudible();
        }
      }, 700);
    },
    () => {
      if (token === playToken) cb.onError();
    },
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
