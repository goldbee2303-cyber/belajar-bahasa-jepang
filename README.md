# Belajar Bahasa Jepang

Web aplikasi belajar bahasa Jepang untuk pemula (setara JLPT N5), dibuat dari
modul *Rangkuman Belajar Bahasa Jepang* (Hiragana, Katakana, Kotoba Dasar,
Bab 1–25).

**Live:** https://goldbee2303-cyber.github.io/belajar-bahasa-jepang/

## Fitur

- Tabel hiragana & katakana lengkap: dasar, dakuon/handakuon, yōon, dan
  kombinasi khusus, masing-masing dengan contoh penggunaan.
- Detail tiap huruf: cara membaca, audio pengucapan, dan urutan goresan
  bernomor dengan panah arah.
- Latihan menulis langsung di layar: panduan goresan di kanvas, animasi
  contoh, dan penilaian kemiripan dalam persen (lulus mulai 80%).
- Flashcard hiragana, katakana, kotoba dasar, dan kosakata per bab.
- Kotoba dasar: salam, ungkapan kelas, angka, hari/bulan/tanggal, keterangan
  waktu, keluarga, dan kata tanya.
- Materi Bab 1–25: kosakata, pola kalimat dengan contoh, percakapan, dan
  latihan.
- Audio pengucapan terpasang di aplikasi dengan pilihan kecepatan
  Pelan/Normal.
- Progres belajar tersimpan otomatis. Di versi live GitHub Pages progres
  disimpan di browser perangkat masing-masing (localStorage).

## Struktur

- `client/` — antarmuka React + TypeScript (data kana, kotoba, dan modul
  Bab 1–25 ada di `client/src/data/`, rekaman audio di `client/src/assets/`).
- `server/` — aksi server untuk menyimpan progres saat aplikasi berjalan di
  Muse.
- `docs/` — hasil build statis yang disajikan GitHub Pages.

## Kredit

- Materi belajar berasal dari modul pengguna
  (*Rangkuman Belajar Bahasa Jepang* by JEO FUCX).
- Data urutan goresan huruf memakai
  [KanjiVG](http://kanjivg.tagaini.net) (lisensi CC BY-SA 3.0).
