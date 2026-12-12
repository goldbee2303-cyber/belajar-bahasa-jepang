# Belajar Bahasa Jepang

Web aplikasi belajar bahasa Jepang untuk pemula (setara JLPT N5), dibuat dari
modul *Rangkuman Belajar Bahasa Jepang* (Hiragana, Katakana, Kotoba Dasar,
Bab 1–25).

**Live:** https://goldbee2303-cyber.github.io/belajar-bahasa-jepang/

## Fitur

- Lima menu: **Beranda, Belajar, Flashcard, Modul, Profil**.
- Beranda dengan sesi belajar 3 menit berbasis SRS (pengulangan terjadwal):
  review yang jatuh tempo, huruf baru, soal campuran membaca/mendengar/
  menulis, quest harian dan mingguan, XP dan level.
- Menu Belajar mengelompokkan huruf per baris (A, KA, SA, … termasuk
  dakuon dan yōon); menyelesaikan satu baris membuka tes baris campuran
  (membaca, mendengar, mencocokkan suara, menulis) yang hanya memakai
  huruf baris itu dan baris sebelumnya.
- Belajar satu huruf fokus: baca → contoh → menulis bertahap → kuis
  singkat → hasil. Menulisnya bertahap: menjiplak panduan, melanjutkan
  goresan yang sebagian sudah jadi, terakhir kanvas polos; clue panduan
  muncul satu langkah setiap 3 kali salah. Penilaian kemiripan lulus
  mulai 80% dan tidak ada auto-cek sebelum jumlah goresan lengkap.
- Flashcard hiragana/katakana (dasar dan dakuon & yōon) dipilih di awal
  sesi; bacaan hanya muncul setelah kartu dibalik; penilaian
  Sulit dihafal/Netral/Sudah hafal; daftar huruf berstatus hafalan
  tersembunyi sampai dibuka.
- Tabel hiragana & katakana lengkap dengan contoh penggunaan, audio
  pengucapan, dan urutan goresan bernomor dengan panah arah.
- Kotoba dasar dan materi Bab 1–25: kosakata, pola kalimat dengan
  contoh, percakapan, dan latihan.
- Audio pengucapan satu suara perempuan Jepang yang konsisten, terpasang
  di aplikasi dengan pilihan kecepatan Pelan/Normal.
- Pop-up konfirmasi saat keluar dari latihan yang belum selesai.
- Mode tampilan Terang (bawaan) / Gelap di Profil → Pengaturan.
- Progres belajar tersimpan otomatis. Di versi live GitHub Pages progres
  disimpan di browser perangkat masing-masing (localStorage), terpisah
  dari progres di Muse.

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
