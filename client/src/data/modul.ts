// Data Bab 1-25 diekstrak dari modul pengguna (Rangkuman Belajar Bahasa Jepang by JEO FUCX).
export type Vocab={jp:string;romaji:string;arti:string};
export type Contoh={jp:string;romaji:string;arti:string};
export type Pola={pattern:string;note:string;examples:Contoh[]};
export type Percakapan={speaker:string;jp:string;romaji:string;arti:string};
export type Bab={bab:number;title:string;subtitle:string;vocab:Vocab[];pola:Pola[];percakapan:Percakapan[];latihan:string[];jawaban:string[]};
export const BABS: Bab[] = [
 {
  "bab": 1,
  "title": "Perkenalan Diri",
  "subtitle": "Memperkenalkan diri, menyebut pekerjaan dan asal negara.",
  "vocab": [
   {
    "jp": "わたし",
    "romaji": "watashi",
    "arti": "saya"
   },
   {
    "jp": "あなた",
    "romaji": "anata",
    "arti": "Anda"
   },
   {
    "jp": "あの ひと",
    "romaji": "ano hito",
    "arti": "orang itu"
   },
   {
    "jp": "～さん",
    "romaji": "~san",
    "arti": "Sdr./Sdri. (panggilan sopan)"
   },
   {
    "jp": "～じん",
    "romaji": "~jin",
    "arti": "orang (negara) ~"
   },
   {
    "jp": "せんせい",
    "romaji": "sensei",
    "arti": "guru"
   },
   {
    "jp": "がくせい",
    "romaji": "gakusei",
    "arti": "pelajar / mahasiswa"
   },
   {
    "jp": "かいしゃいん",
    "romaji": "kaishain",
    "arti": "karyawan perusahaan"
   },
   {
    "jp": "いしゃ",
    "romaji": "isha",
    "arti": "dokter"
   },
   {
    "jp": "だいがく",
    "romaji": "daigaku",
    "arti": "universitas"
   },
   {
    "jp": "インドネシア",
    "romaji": "indoneshia",
    "arti": "Indonesia"
   },
   {
    "jp": "にほん",
    "romaji": "nihon",
    "arti": "Jepang"
   },
   {
    "jp": "～さい",
    "romaji": "~sai",
    "arti": "~ tahun (umur)"
   },
   {
    "jp": "なんさい",
    "romaji": "nansai",
    "arti": "umur berapa"
   },
   {
    "jp": "はい",
    "romaji": "hai",
    "arti": "ya"
   },
   {
    "jp": "いいえ",
    "romaji": "iie",
    "arti": "tidak"
   }
  ],
  "pola": [
   {
    "pattern": "N1 は N2 です",
    "note": "\"N1 adalah N2\". Partikel は ditulis 'ha' tetapi dibaca wa. です membuat kalimat sopan.",
    "examples": [
     {
      "jp": "わたしは がくせいです。",
      "romaji": "watashi wa gakusei desu.",
      "arti": "Saya mahasiswa."
     },
     {
      "jp": "わたしは インドネシアじんです。",
      "romaji": "watashi wa indoneshiajin desu.",
      "arti": "Saya orang Indonesia."
     }
    ]
   },
   {
    "pattern": "N1 は N2 じゃ ありません",
    "note": "Bentuk negatif: \"N1 bukan N2\". Versi lebih formal: では ありません.",
    "examples": [
     {
      "jp": "わたしは せんせい じゃ ありません。",
      "romaji": "watashi wa sensei ja arimasen.",
      "arti": "Saya bukan guru."
     },
     {
      "jp": "たなかさんは いしゃ じゃ ありません。",
      "romaji": "tanakasan wa isha ja arimasen.",
      "arti": "Tanaka-san bukan dokter."
     }
    ]
   },
   {
    "pattern": "～ですか",
    "note": "Tambahkan か di akhir kalimat untuk bertanya. Jawab dengan はい (ya) atau いいえ (tidak).",
    "examples": [
     {
      "jp": "あなたは がくせいですか。",
      "romaji": "anata wa gakusei desu ka.",
      "arti": "Apakah Anda mahasiswa?"
     },
     {
      "jp": "はい、がくせいです。",
      "romaji": "hai, gakusei desu.",
      "arti": "Ya, saya mahasiswa."
     },
     {
      "jp": "いいえ、がくせい じゃ ありません。",
      "romaji": "iie, gakusei ja arimasen.",
      "arti": "Bukan, saya bukan mahasiswa."
     }
    ]
   },
   {
    "pattern": "N も",
    "note": "も berarti \"juga\", menggantikan は.",
    "examples": [
     {
      "jp": "リナさんも がくせいです。",
      "romaji": "rinasan mo gakusei desu.",
      "arti": "Rina-san juga mahasiswa."
     }
    ]
   },
   {
    "pattern": "N1 の N2",
    "note": "の menghubungkan dua kata benda: \"N2 milik / dari N1\". Urutannya terbalik dari bahasa Indonesia.",
    "examples": [
     {
      "jp": "わたしは さくら だいがくの がくせいです。",
      "romaji": "watashi wa sakura daigaku no gakusei desu.",
      "arti": "Saya mahasiswa Universitas Sakura."
     },
     {
      "jp": "あの ひとは にほんごの せんせいです。",
      "romaji": "ano hito wa nihongo no sensei desu.",
      "arti": "Orang itu guru bahasa Jepang."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "はじめまして。リナです。インドネシアから きました。",
    "romaji": "hajimemashite. rina desu. indoneshia kara kimashita.",
    "arti": "Salam kenal. Saya Rina. Saya datang dari Indonesia."
   },
   {
    "speaker": "B",
    "jp": "はじめまして。たなかです。",
    "romaji": "hajimemashite. tanaka desu.",
    "arti": "Salam kenal. Saya Tanaka."
   },
   {
    "speaker": "A",
    "jp": "たなかさんは がくせいですか。",
    "romaji": "tanakasan wa gakusei desu ka.",
    "arti": "Apakah Tanaka-san mahasiswa?"
   },
   {
    "speaker": "B",
    "jp": "いいえ、がくせい じゃ ありません。かいしゃいんです。",
    "romaji": "iie, gakusei ja arimasen. kaishain desu.",
    "arti": "Bukan, saya bukan mahasiswa. Saya karyawan perusahaan."
   },
   {
    "speaker": "A",
    "jp": "どうぞ よろしく おねがいします。",
    "romaji": "douzo yoroshiku onegaishimasu.",
    "arti": "Senang berkenalan dengan Anda."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Saya guru.\"",
   "Terjemahkan: \"Tanaka-san bukan dokter.\"",
   "Isi partikel: リナさん（ ）がくせいです。わたし（ ）がくせいです。(\"juga\")",
   "Terjemahkan: \"Apakah Anda karyawan perusahaan?\""
  ],
  "jawaban": [
   "わたしは せんせいです。 (watashi wa sensei desu.)",
   "たなかさんは いしゃ じゃ ありません。 (tanakasan wa isha ja arimasen.)",
   "は ／ も (wa / mo)",
   "あなたは かいしゃいんですか。 (anata wa kaishain desu ka.)"
  ]
 },
 {
  "bab": 2,
  "title": "Benda di Sekitar Kita",
  "subtitle": "Menunjuk benda dan menanyakan milik siapa.",
  "vocab": [
   {
    "jp": "これ",
    "romaji": "kore",
    "arti": "ini (dekat pembicara)"
   },
   {
    "jp": "それ",
    "romaji": "sore",
    "arti": "itu (dekat lawan bicara)"
   },
   {
    "jp": "あれ",
    "romaji": "are",
    "arti": "itu (jauh dari keduanya)"
   },
   {
    "jp": "この",
    "romaji": "kono ~",
    "arti": "~ ini"
   },
   {
    "jp": "その",
    "romaji": "sono ~",
    "arti": "~ itu"
   },
   {
    "jp": "あの",
    "romaji": "ano ~",
    "arti": "~ itu (jauh)"
   },
   {
    "jp": "ほん",
    "romaji": "hon",
    "arti": "buku"
   },
   {
    "jp": "じしょ",
    "romaji": "jisho",
    "arti": "kamus"
   },
   {
    "jp": "かばん",
    "romaji": "kaban",
    "arti": "tas"
   },
   {
    "jp": "かさ",
    "romaji": "kasa",
    "arti": "payung"
   },
   {
    "jp": "とけい",
    "romaji": "tokei",
    "arti": "jam"
   },
   {
    "jp": "くるま",
    "romaji": "kuruma",
    "arti": "mobil"
   },
   {
    "jp": "かぎ",
    "romaji": "kagi",
    "arti": "kunci"
   },
   {
    "jp": "なん",
    "romaji": "nan",
    "arti": "apa"
   },
   {
    "jp": "だれ",
    "romaji": "dare",
    "arti": "siapa"
   },
   {
    "jp": "そう です",
    "romaji": "sou desu",
    "arti": "benar / begitu"
   }
  ],
  "pola": [
   {
    "pattern": "これ / それ / あれ は N です",
    "note": "これ, それ, あれ berdiri sendiri sebagai kata benda.",
    "examples": [
     {
      "jp": "これは ほんです。",
      "romaji": "kore wa hon desu.",
      "arti": "Ini buku."
     },
     {
      "jp": "それは なんですか。",
      "romaji": "sore wa nan desu ka.",
      "arti": "Itu apa?"
     },
     {
      "jp": "あれは わたしの くるまです。",
      "romaji": "are wa watashi no kuruma desu.",
      "arti": "Itu mobil saya."
     }
    ]
   },
   {
    "pattern": "この / その / あの + N",
    "note": "この, その, あの harus diikuti kata benda.",
    "examples": [
     {
      "jp": "この かさは わたしのです。",
      "romaji": "kono kasa wa watashi no desu.",
      "arti": "Payung ini milik saya."
     },
     {
      "jp": "あの ひとは だれですか。",
      "romaji": "ano hito wa dare desu ka.",
      "arti": "Orang itu siapa?"
     }
    ]
   },
   {
    "pattern": "そう です / そう じゃ ありません",
    "note": "Jawaban singkat untuk pertanyaan kata benda.",
    "examples": [
     {
      "jp": "それは じしょですか。",
      "romaji": "sore wa jisho desu ka.",
      "arti": "Apakah itu kamus?"
     },
     {
      "jp": "はい、そうです。",
      "romaji": "hai, sou desu.",
      "arti": "Ya, benar."
     },
     {
      "jp": "いいえ、そう じゃ ありません。",
      "romaji": "iie, sou ja arimasen.",
      "arti": "Bukan."
     }
    ]
   },
   {
    "pattern": "N の (milik)",
    "note": "の bisa menggantikan kata benda yang sudah jelas: わたしの = milik saya.",
    "examples": [
     {
      "jp": "この かばんは だれのですか。",
      "romaji": "kono kaban wa dare no desu ka.",
      "arti": "Tas ini milik siapa?"
     },
     {
      "jp": "たなかさんのです。",
      "romaji": "tanakasan no desu.",
      "arti": "Milik Tanaka-san."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "すみません、それは なんですか。",
    "romaji": "sumimasen, sore wa nan desu ka.",
    "arti": "Permisi, itu apa?"
   },
   {
    "speaker": "B",
    "jp": "これですか。にほんごの じしょです。",
    "romaji": "kore desu ka. nihongo no jisho desu.",
    "arti": "Ini? Ini kamus bahasa Jepang."
   },
   {
    "speaker": "A",
    "jp": "だれの じしょですか。",
    "romaji": "dare no jisho desu ka.",
    "arti": "Kamus milik siapa?"
   },
   {
    "speaker": "B",
    "jp": "わたしのです。",
    "romaji": "watashi no desu.",
    "arti": "Milik saya."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Ini jam.\"",
   "Pilih: （この／これ）かばんはわたしのです。",
   "Terjemahkan: \"Payung itu milik siapa?\""
  ],
  "jawaban": [
   "これは とけいです。 (kore wa tokei desu.)",
   "この (kono)",
   "その かさは だれのですか。 (sono kasa wa dare no desu ka.)"
  ]
 },
 {
  "bab": 3,
  "title": "Tempat dan Harga",
  "subtitle": "Menanyakan lokasi dan harga barang.",
  "vocab": [
   {
    "jp": "ここ",
    "romaji": "koko",
    "arti": "sini"
   },
   {
    "jp": "そこ",
    "romaji": "soko",
    "arti": "situ"
   },
   {
    "jp": "あそこ",
    "romaji": "asoko",
    "arti": "sana"
   },
   {
    "jp": "どこ",
    "romaji": "doko",
    "arti": "di mana"
   },
   {
    "jp": "どちら",
    "romaji": "kochira / sochira / achira / dochira",
    "arti": "versi sopan ここ / そこ / あそこ / どこ"
   },
   {
    "jp": "きょうしつ",
    "romaji": "kyoushitsu",
    "arti": "ruang kelas"
   },
   {
    "jp": "しょくどう",
    "romaji": "shokudou",
    "arti": "kantin"
   },
   {
    "jp": "トイレ",
    "romaji": "toire",
    "arti": "toilet"
   },
   {
    "jp": "うけつけ",
    "romaji": "uketsuke",
    "arti": "resepsionis"
   },
   {
    "jp": "エレベーター",
    "romaji": "erebeetaa",
    "arti": "lift"
   },
   {
    "jp": "～かい",
    "romaji": "~kai",
    "arti": "lantai ~"
   },
   {
    "jp": "うりば",
    "romaji": "uriba",
    "arti": "bagian penjualan / counter"
   },
   {
    "jp": "くつ",
    "romaji": "kutsu",
    "arti": "sepatu"
   },
   {
    "jp": "いくら",
    "romaji": "ikura",
    "arti": "berapa (harga)"
   },
   {
    "jp": "～えん",
    "romaji": "~en",
    "arti": "~ yen"
   }
  ],
  "pola": [
   {
    "pattern": "ここ / そこ / あそこ は N(tempat) です",
    "note": "Menunjuk tempat.",
    "examples": [
     {
      "jp": "ここは きょうしつです。",
      "romaji": "koko wa kyoushitsu desu.",
      "arti": "Di sini ruang kelas."
     },
     {
      "jp": "あそこは しょくどうです。",
      "romaji": "asoko wa shokudou desu.",
      "arti": "Di sana kantin."
     }
    ]
   },
   {
    "pattern": "N は どこですか",
    "note": "Menanyakan lokasi sesuatu.",
    "examples": [
     {
      "jp": "トイレは どこですか。",
      "romaji": "toire wa doko desu ka.",
      "arti": "Toilet di mana?"
     },
     {
      "jp": "あそこです。",
      "romaji": "asoko desu.",
      "arti": "Di sana."
     },
     {
      "jp": "くつ うりばは 3かいです。",
      "romaji": "kutsu uriba wa 3kai desu.",
      "arti": "Bagian sepatu ada di lantai 3."
     }
    ]
   },
   {
    "pattern": "N は いくらですか",
    "note": "Menanyakan harga. Perhatikan bunyi khusus: 300 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく, 3.000 さんぜん, 8.000 はっせん.",
    "examples": [
     {
      "jp": "この くつは いくらですか。",
      "romaji": "kono kutsu wa ikura desu ka.",
      "arti": "Sepatu ini berapa?"
     },
     {
      "jp": "3,000えんです。",
      "romaji": "3,000en desu.",
      "arti": "3.000 yen."
     }
    ]
   },
   {
    "pattern": "こちら / そちら / あちら",
    "note": "Lebih sopan, sering dipakai pegawai toko atau resepsionis.",
    "examples": [
     {
      "jp": "エレベーターは あちらです。",
      "romaji": "erebeetaa wa achira desu.",
      "arti": "Liftnya di sebelah sana."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "すみません、とけい うりばは どこですか。",
    "romaji": "sumimasen, tokei uriba wa doko desu ka.",
    "arti": "Permisi, bagian jam di mana?"
   },
   {
    "speaker": "B",
    "jp": "5かいで ございます。",
    "romaji": "5kai de gozaimasu.",
    "arti": "Di lantai 5."
   },
   {
    "speaker": "A",
    "jp": "この とけいは いくらですか。",
    "romaji": "kono tokei wa ikura desu ka.",
    "arti": "Jam ini berapa?"
   },
   {
    "speaker": "B",
    "jp": "18,000えんです。",
    "romaji": "18,000en desu.",
    "arti": "18.000 yen."
   },
   {
    "speaker": "A",
    "jp": "じゃ、これを ください。",
    "romaji": "ja, kore o kudasai.",
    "arti": "Kalau begitu, saya beli ini."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Kantin di mana?\"",
   "Baca dalam hiragana: 800えん",
   "Terjemahkan: \"Tas ini berapa?\""
  ],
  "jawaban": [
   "しょくどうは どこですか。 (shokudou wa doko desu ka.)",
   "はっぴゃくえん (happyakuen)",
   "この かばんは いくらですか。 (kono kaban wa ikura desu ka.)"
  ]
 },
 {
  "bab": 4,
  "title": "Waktu dan Kata Kerja ます",
  "subtitle": "Menyebut jam, hari, dan kegiatan sehari-hari.",
  "vocab": [
   {
    "jp": "おきます",
    "romaji": "okimasu",
    "arti": "bangun"
   },
   {
    "jp": "ねます",
    "romaji": "nemasu",
    "arti": "tidur"
   },
   {
    "jp": "はたらきます",
    "romaji": "hatarakimasu",
    "arti": "bekerja"
   },
   {
    "jp": "やすみます",
    "romaji": "yasumimasu",
    "arti": "istirahat / libur"
   },
   {
    "jp": "べんきょうします",
    "romaji": "benkyoushimasu",
    "arti": "belajar"
   },
   {
    "jp": "おわります",
    "romaji": "owarimasu",
    "arti": "selesai"
   },
   {
    "jp": "いま",
    "romaji": "ima",
    "arti": "sekarang"
   },
   {
    "jp": "～じ",
    "romaji": "~ji",
    "arti": "jam ~"
   },
   {
    "jp": "～ふん ～ぷん",
    "romaji": "~fun / ~pun",
    "arti": "~ menit"
   },
   {
    "jp": "はん",
    "romaji": "han",
    "arti": "setengah (jam)"
   },
   {
    "jp": "ごぜん",
    "romaji": "gozen",
    "arti": "pagi (AM)"
   },
   {
    "jp": "ごご",
    "romaji": "gogo",
    "arti": "sore (PM)"
   },
   {
    "jp": "あさ",
    "romaji": "asa",
    "arti": "pagi"
   },
   {
    "jp": "ひる",
    "romaji": "hiru",
    "arti": "siang"
   },
   {
    "jp": "ばん",
    "romaji": "ban",
    "arti": "malam"
   },
   {
    "jp": "ぎんこう",
    "romaji": "ginkou",
    "arti": "bank"
   }
  ],
  "pola": [
   {
    "pattern": "いま ～じ ～ふん です",
    "note": "Bacaan khusus: 4 jam = よじ, 7 jam = しちじ, 9 jam = くじ. Menit: 1 いっぷん, 3 さんぷん, 6 ろっぷん, 10 じゅっぷん.",
    "examples": [
     {
      "jp": "いま 7じ はんです。",
      "romaji": "ima 7ji han desu.",
      "arti": "Sekarang jam setengah delapan (7.30)."
     },
     {
      "jp": "いま ごご 4じ 10ぷんです。",
      "romaji": "ima gogo 4ji 10pun desu.",
      "arti": "Sekarang jam 4.10 sore."
     }
    ]
   },
   {
    "pattern": "V-ます / ません / ました / ませんでした",
    "note": "Empat bentuk sopan kata kerja: sekarang/akan, negatif, lampau, lampau negatif.",
    "examples": [
     {
      "jp": "まいにち べんきょうします。",
      "romaji": "mainichi benkyoushimasu.",
      "arti": "Setiap hari (saya) belajar."
     },
     {
      "jp": "きのう べんきょうしませんでした。",
      "romaji": "kinou benkyoushimasendeshita.",
      "arti": "Kemarin (saya) tidak belajar."
     }
    ]
   },
   {
    "pattern": "(waktu) に V",
    "note": "に dipakai untuk waktu yang menyebut angka. Tidak dipakai untuk きょう, あした, まいにち, dll.",
    "examples": [
     {
      "jp": "6じに おきます。",
      "romaji": "6ji ni okimasu.",
      "arti": "(Saya) bangun jam 6."
     },
     {
      "jp": "にちようびに やすみます。",
      "romaji": "nichiyoubi ni yasumimasu.",
      "arti": "(Saya) libur hari Minggu."
     }
    ]
   },
   {
    "pattern": "N1 から N2 まで",
    "note": "\"Dari N1 sampai N2\". Bentuk Contoh Arti V-ます おきます bangun V-ません おきません tidak bangun V-ました おきました sudah bangun V-ませんでした おきませんでした tidak bangun (lampau)",
    "examples": [
     {
      "jp": "ぎんこうは 9じから 3じまでです。",
      "romaji": "ginkou wa 9ji kara 3ji made desu.",
      "arti": "Bank buka dari jam 9 sampai jam 3."
     },
     {
      "jp": "げつようびから きんようびまで はたらきます。",
      "romaji": "getsuyoubi kara kin'youbi made hatarakimasu.",
      "arti": "Saya bekerja dari Senin sampai Jumat."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "まいあさ なんじに おきますか。",
    "romaji": "maiasa nanji ni okimasu ka.",
    "arti": "Setiap pagi bangun jam berapa?"
   },
   {
    "speaker": "B",
    "jp": "6じに おきます。",
    "romaji": "6ji ni okimasu.",
    "arti": "Jam 6."
   },
   {
    "speaker": "A",
    "jp": "なんじから なんじまで はたらきますか。",
    "romaji": "nanji kara nanji made hatarakimasu ka.",
    "arti": "Bekerja dari jam berapa sampai jam berapa?"
   },
   {
    "speaker": "B",
    "jp": "9じから 5じまで はたらきます。",
    "romaji": "9ji kara 5ji made hatarakimasu.",
    "arti": "Dari jam 9 sampai jam 5."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Saya tidur jam 11.\"",
   "Ubah ke lampau negatif: はたらきます",
   "Baca: 9:30"
  ],
  "jawaban": [
   "11じに ねます。 (11ji ni nemasu.)",
   "はたらきませんでした (hatarakimasendeshita)",
   "くじ はん (kuji han)"
  ]
 },
 {
  "bab": 5,
  "title": "Pergi, Datang, Pulang",
  "subtitle": "Menyatakan tujuan, kendaraan, dan teman pergi.",
  "vocab": [
   {
    "jp": "いきます",
    "romaji": "ikimasu",
    "arti": "pergi"
   },
   {
    "jp": "きます",
    "romaji": "kimasu",
    "arti": "datang"
   },
   {
    "jp": "かえります",
    "romaji": "kaerimasu",
    "arti": "pulang"
   },
   {
    "jp": "がっこう",
    "romaji": "gakkou",
    "arti": "sekolah"
   },
   {
    "jp": "えき",
    "romaji": "eki",
    "arti": "stasiun"
   },
   {
    "jp": "でんしゃ",
    "romaji": "densha",
    "arti": "kereta"
   },
   {
    "jp": "バス",
    "romaji": "basu",
    "arti": "bus"
   },
   {
    "jp": "ひこうき",
    "romaji": "hikouki",
    "arti": "pesawat"
   },
   {
    "jp": "あるいて",
    "romaji": "aruite",
    "arti": "dengan berjalan kaki"
   },
   {
    "jp": "ともだち",
    "romaji": "tomodachi",
    "arti": "teman"
   },
   {
    "jp": "ひとりで",
    "romaji": "hitori de",
    "arti": "sendirian"
   },
   {
    "jp": "いつ",
    "romaji": "itsu",
    "arti": "kapan"
   },
   {
    "jp": "～がつ",
    "romaji": "~gatsu",
    "arti": "bulan ~"
   },
   {
    "jp": "～にち",
    "romaji": "~nichi",
    "arti": "tanggal ~"
   },
   {
    "jp": "たんじょうび",
    "romaji": "tanjoubi",
    "arti": "ulang tahun"
   },
   {
    "jp": "きょうと",
    "romaji": "kyouto",
    "arti": "Kyoto"
   }
  ],
  "pola": [
   {
    "pattern": "N(tempat) へ いきます / きます / かえります",
    "note": "Partikel へ (arah) dibaca e.",
    "examples": [
     {
      "jp": "あした きょうとへ いきます。",
      "romaji": "ashita kyouto e ikimasu.",
      "arti": "Besok (saya) pergi ke Kyoto."
     },
     {
      "jp": "きのう うちへ かえりました。",
      "romaji": "kinou uchi e kaerimashita.",
      "arti": "Kemarin (saya) pulang ke rumah."
     }
    ]
   },
   {
    "pattern": "N(kendaraan) で いきます",
    "note": "で menunjukkan sarana. Jalan kaki: あるいて (tanpa で).",
    "examples": [
     {
      "jp": "でんしゃで がっこうへ いきます。",
      "romaji": "densha de gakkou e ikimasu.",
      "arti": "Saya pergi ke sekolah naik kereta."
     },
     {
      "jp": "あるいて えきへ いきます。",
      "romaji": "aruite eki e ikimasu.",
      "arti": "Saya pergi ke stasiun jalan kaki."
     }
    ]
   },
   {
    "pattern": "N(orang) と V",
    "note": "と = \"bersama\". Kalau sendirian: ひとりで.",
    "examples": [
     {
      "jp": "ともだちと にほんへ きました。",
      "romaji": "tomodachi to nihon e kimashita.",
      "arti": "Saya datang ke Jepang bersama teman."
     }
    ]
   },
   {
    "pattern": "いつ ～か",
    "note": "Menanyakan kapan.",
    "examples": [
     {
      "jp": "いつ にほんへ きましたか。",
      "romaji": "itsu nihon e kimashita ka.",
      "arti": "Kapan Anda datang ke Jepang?"
     },
     {
      "jp": "きょねんの 4がつに きました。",
      "romaji": "kyonen no 4gatsu ni kimashita.",
      "arti": "Bulan April tahun lalu."
     }
    ]
   },
   {
    "pattern": "どこ（へ）も いきません",
    "note": "Kata tanya + も + negatif = \"tidak ... ke mana pun\".",
    "examples": [
     {
      "jp": "にちようびは どこへも いきませんでした。",
      "romaji": "nichiyoubi wa doko e mo ikimasendeshita.",
      "arti": "Hari Minggu saya tidak pergi ke mana-mana."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "らいしゅうの どようび、どこへ いきますか。",
    "romaji": "raishuu no doyoubi, doko e ikimasu ka.",
    "arti": "Sabtu depan pergi ke mana?"
   },
   {
    "speaker": "B",
    "jp": "かぞくと きょうとへ いきます。",
    "romaji": "kazoku to kyouto e ikimasu.",
    "arti": "Ke Kyoto bersama keluarga."
   },
   {
    "speaker": "A",
    "jp": "なんで いきますか。",
    "romaji": "nan de ikimasu ka.",
    "arti": "Naik apa?"
   },
   {
    "speaker": "B",
    "jp": "でんしゃで いきます。",
    "romaji": "densha de ikimasu.",
    "arti": "Naik kereta."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Saya pulang naik bus.\"",
   "Isi partikel: ともだち（ ）えき（ ）いきました。",
   "Terjemahkan: \"Kapan ulang tahun Anda?\""
  ],
  "jawaban": [
   "バスで かえります。 (basu de kaerimasu.)",
   "と ／ へ (to / e)",
   "たんじょうびは いつですか。 (tanjoubi wa itsu desu ka.)"
  ]
 },
 {
  "bab": 6,
  "title": "Kegiatan Sehari-hari (を)",
  "subtitle": "Menyatakan kegiatan dengan objek dan mengajak.",
  "vocab": [
   {
    "jp": "たべます",
    "romaji": "tabemasu",
    "arti": "makan"
   },
   {
    "jp": "のみます",
    "romaji": "nomimasu",
    "arti": "minum"
   },
   {
    "jp": "みます",
    "romaji": "mimasu",
    "arti": "melihat / menonton"
   },
   {
    "jp": "ききます",
    "romaji": "kikimasu",
    "arti": "mendengar"
   },
   {
    "jp": "よみます",
    "romaji": "yomimasu",
    "arti": "membaca"
   },
   {
    "jp": "かきます",
    "romaji": "kakimasu",
    "arti": "menulis"
   },
   {
    "jp": "かいます",
    "romaji": "kaimasu",
    "arti": "membeli"
   },
   {
    "jp": "とります",
    "romaji": "torimasu",
    "arti": "mengambil (foto)"
   },
   {
    "jp": "します",
    "romaji": "shimasu",
    "arti": "melakukan"
   },
   {
    "jp": "あいます",
    "romaji": "aimasu",
    "arti": "bertemu (ともだち に)"
   },
   {
    "jp": "ごはん",
    "romaji": "gohan",
    "arti": "nasi / makanan"
   },
   {
    "jp": "みず",
    "romaji": "mizu",
    "arti": "air"
   },
   {
    "jp": "しゃしん",
    "romaji": "shashin",
    "arti": "foto"
   },
   {
    "jp": "えいが",
    "romaji": "eiga",
    "arti": "film"
   },
   {
    "jp": "としょかん",
    "romaji": "toshokan",
    "arti": "perpustakaan"
   },
   {
    "jp": "いっしょに",
    "romaji": "issho ni",
    "arti": "bersama-sama"
   }
  ],
  "pola": [
   {
    "pattern": "N を V",
    "note": "を menandai objek, dibaca o.",
    "examples": [
     {
      "jp": "パンを たべます。",
      "romaji": "pan o tabemasu.",
      "arti": "(Saya) makan roti."
     },
     {
      "jp": "まいばん ニュースを みます。",
      "romaji": "maiban nyuusu o mimasu.",
      "arti": "Setiap malam (saya) menonton berita."
     }
    ]
   },
   {
    "pattern": "N を します",
    "note": "します dipakai untuk banyak kegiatan: olahraga, PR, belanja, dll.",
    "examples": [
     {
      "jp": "サッカーを します。",
      "romaji": "sakkaa o shimasu.",
      "arti": "Bermain sepak bola."
     },
     {
      "jp": "しゅくだいを します。",
      "romaji": "shukudai o shimasu.",
      "arti": "Mengerjakan PR."
     }
    ]
   },
   {
    "pattern": "N(tempat) で V",
    "note": "で menunjukkan tempat kegiatan terjadi.",
    "examples": [
     {
      "jp": "としょかんで ほんを よみます。",
      "romaji": "toshokan de hon o yomimasu.",
      "arti": "Membaca buku di perpustakaan."
     },
     {
      "jp": "えきで ともだちに あいます。",
      "romaji": "eki de tomodachi ni aimasu.",
      "arti": "Bertemu teman di stasiun."
     }
    ]
   },
   {
    "pattern": "いっしょに V-ませんか",
    "note": "Mengajak dengan sopan: \"Maukah ... bersama?\"",
    "examples": [
     {
      "jp": "いっしょに えいがを みませんか。",
      "romaji": "issho ni eiga o mimasen ka.",
      "arti": "Maukah menonton film bersama?"
     },
     {
      "jp": "ええ、いいですね。",
      "romaji": "ee, ii desu ne.",
      "arti": "Ya, boleh juga."
     }
    ]
   },
   {
    "pattern": "V-ましょう",
    "note": "\"Mari kita ~\".",
    "examples": [
     {
      "jp": "ちょっと やすみましょう。",
      "romaji": "chotto yasumimashou.",
      "arti": "Mari istirahat sebentar."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "あした なにを しますか。",
    "romaji": "ashita nani o shimasu ka.",
    "arti": "Besok mau melakukan apa?"
   },
   {
    "speaker": "B",
    "jp": "とくに なにも しません。",
    "romaji": "tokuni nani mo shimasen.",
    "arti": "Tidak ada yang khusus."
   },
   {
    "speaker": "A",
    "jp": "じゃ、いっしょに えいがを みませんか。",
    "romaji": "ja, issho ni eiga o mimasen ka.",
    "arti": "Kalau begitu, mau nonton film bersama?"
   },
   {
    "speaker": "B",
    "jp": "いいですね。みましょう。",
    "romaji": "ii desu ne. mimashou.",
    "arti": "Boleh. Ayo kita nonton."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Saya minum kopi.\"",
   "Isi partikel: しょくどう（ ）ごはん（ ）たべます。",
   "Ajak teman makan siang bersama."
  ],
  "jawaban": [
   "コーヒーを のみます。 (koohii o nomimasu.)",
   "で ／ を (de / o)",
   "いっしょに ひるごはんを たべませんか。 (issho ni hirugohan o tabemasen ka.)"
  ]
 },
 {
  "bab": 7,
  "title": "Alat, Memberi dan Menerima",
  "subtitle": "Menyebut alat/bahasa, memberi dan menerima barang.",
  "vocab": [
   {
    "jp": "きります",
    "romaji": "kirimasu",
    "arti": "memotong"
   },
   {
    "jp": "おくります",
    "romaji": "okurimasu",
    "arti": "mengirim"
   },
   {
    "jp": "あげます",
    "romaji": "agemasu",
    "arti": "memberi"
   },
   {
    "jp": "もらいます",
    "romaji": "moraimasu",
    "arti": "menerima"
   },
   {
    "jp": "かします",
    "romaji": "kashimasu",
    "arti": "meminjamkan"
   },
   {
    "jp": "かります",
    "romaji": "karimasu",
    "arti": "meminjam"
   },
   {
    "jp": "おしえます",
    "romaji": "oshiemasu",
    "arti": "mengajar"
   },
   {
    "jp": "ならいます",
    "romaji": "naraimasu",
    "arti": "belajar (dari seseorang)"
   },
   {
    "jp": "はし",
    "romaji": "hashi",
    "arti": "sumpit"
   },
   {
    "jp": "はさみ",
    "romaji": "hasami",
    "arti": "gunting"
   },
   {
    "jp": "パソコン",
    "romaji": "pasokon",
    "arti": "komputer"
   },
   {
    "jp": "プレゼント",
    "romaji": "purezento",
    "arti": "hadiah"
   },
   {
    "jp": "はな",
    "romaji": "hana",
    "arti": "bunga"
   },
   {
    "jp": "ちち はは",
    "romaji": "chichi / haha",
    "arti": "ayah / ibu (sendiri)"
   },
   {
    "jp": "もう",
    "romaji": "mou",
    "arti": "sudah"
   },
   {
    "jp": "まだ",
    "romaji": "mada",
    "arti": "belum"
   }
  ],
  "pola": [
   {
    "pattern": "N(alat / bahasa) で V",
    "note": "で menunjukkan alat atau cara.",
    "examples": [
     {
      "jp": "はしで ごはんを たべます。",
      "romaji": "hashi de gohan o tabemasu.",
      "arti": "Makan nasi dengan sumpit."
     },
     {
      "jp": "にほんごで レポートを かきます。",
      "romaji": "nihongo de repooto o kakimasu.",
      "arti": "Menulis laporan dalam bahasa Jepang."
     }
    ]
   },
   {
    "pattern": "「kata」は ～ご で なんですか",
    "note": "Menanyakan terjemahan.",
    "examples": [
     {
      "jp": "「terima kasih」は にほんごで なんですか。",
      "romaji": "\"terima kasih\" wa nihongo de nan desu ka.",
      "arti": "Apa bahasa Jepangnya \"terima kasih\"?"
     },
     {
      "jp": "「ありがとう」です。",
      "romaji": "\"arigatou\" desu.",
      "arti": "\"Arigatou\"."
     }
    ]
   },
   {
    "pattern": "N(orang) に N を あげます / かします / おしえます",
    "note": "に menandai penerima.",
    "examples": [
     {
      "jp": "ともだちに プレゼントを あげました。",
      "romaji": "tomodachi ni purezento o agemashita.",
      "arti": "Saya memberi hadiah kepada teman."
     }
    ]
   },
   {
    "pattern": "N(orang) に / から N を もらいます / かります / ならいます",
    "note": "に / から menandai pemberi.",
    "examples": [
     {
      "jp": "ははに はなを もらいました。",
      "romaji": "haha ni hana o moraimashita.",
      "arti": "Saya menerima bunga dari ibu."
     },
     {
      "jp": "たなかさんから にほんごを ならいます。",
      "romaji": "tanakasan kara nihongo o naraimasu.",
      "arti": "Saya belajar bahasa Jepang dari Tanaka-san."
     }
    ]
   },
   {
    "pattern": "もう V-ましたか",
    "note": "Jawab: はい、もう V-ました / いいえ、まだです.",
    "examples": [
     {
      "jp": "もう ひるごはんを たべましたか。",
      "romaji": "mou hirugohan o tabemashita ka.",
      "arti": "Sudah makan siang?"
     },
     {
      "jp": "いいえ、まだです。",
      "romaji": "iie, mada desu.",
      "arti": "Belum."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "すてきな かばんですね。",
    "romaji": "suteki na kaban desu ne.",
    "arti": "Tasnya bagus ya."
   },
   {
    "speaker": "B",
    "jp": "ありがとう。たんじょうびに ちちに もらいました。",
    "romaji": "arigatou. tanjoubi ni chichi ni moraimashita.",
    "arti": "Terima kasih. Saya dapat dari ayah waktu ulang tahun."
   },
   {
    "speaker": "A",
    "jp": "そうですか。いいですね。",
    "romaji": "sou desu ka. ii desu ne.",
    "arti": "Oh begitu. Bagus ya."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Saya memotong kertas dengan gunting.\"",
   "Terjemahkan: \"Saya meminjam buku dari teman.\"",
   "Jawab negatif: もう しゅくだいを しましたか。"
  ],
  "jawaban": [
   "はさみで かみを きります。 (hasami de kami o kirimasu.)",
   "ともだちに ほんを かりました。 (tomodachi ni hon o karimashita.)",
   "いいえ、まだです。 (iie, mada desu.)"
  ]
 },
 {
  "bab": 8,
  "title": "Kata Sifat",
  "subtitle": "Menjelaskan sifat orang, benda, dan tempat.",
  "vocab": [
   {
    "jp": "おおきい ちいさい",
    "romaji": "ookii / chiisai",
    "arti": "besar / kecil"
   },
   {
    "jp": "あたらしい ふるい",
    "romaji": "atarashii / furui",
    "arti": "baru / lama"
   },
   {
    "jp": "いい",
    "romaji": "ii",
    "arti": "bagus / baik"
   },
   {
    "jp": "たかい やすい",
    "romaji": "takai / yasui",
    "arti": "mahal (tinggi) / murah"
   },
   {
    "jp": "おいしい",
    "romaji": "oishii",
    "arti": "enak"
   },
   {
    "jp": "むずかしい",
    "romaji": "muzukashii",
    "arti": "sulit"
   },
   {
    "jp": "やさしい",
    "romaji": "yasashii",
    "arti": "mudah / ramah"
   },
   {
    "jp": "あつい さむい",
    "romaji": "atsui / samui",
    "arti": "panas / dingin (cuaca)"
   },
   {
    "jp": "おもしろい",
    "romaji": "omoshiroi",
    "arti": "menarik / lucu"
   },
   {
    "jp": "きれい（な）",
    "romaji": "kirei(na)",
    "arti": "cantik / bersih"
   },
   {
    "jp": "しずか（な）",
    "romaji": "shizuka(na)",
    "arti": "tenang / sepi"
   },
   {
    "jp": "にぎやか（な）",
    "romaji": "nigiyaka(na)",
    "arti": "ramai"
   },
   {
    "jp": "ゆうめい（な）",
    "romaji": "yuumei(na)",
    "arti": "terkenal"
   },
   {
    "jp": "しんせつ（な）",
    "romaji": "shinsetsu(na)",
    "arti": "baik hati"
   },
   {
    "jp": "げんき（な）",
    "romaji": "genki(na)",
    "arti": "sehat / bersemangat"
   },
   {
    "jp": "とても",
    "romaji": "totemo",
    "arti": "sangat"
   },
   {
    "jp": "あまり",
    "romaji": "amari",
    "arti": "tidak begitu (+ negatif)"
   }
  ],
  "pola": [
   {
    "pattern": "N は い-adj です / N は な-adj です",
    "note": "Ada 2 jenis kata sifat: い-adjektiva (berakhir い) dan な-adjektiva.",
    "examples": [
     {
      "jp": "この ラーメンは おいしいです。",
      "romaji": "kono raamen wa oishii desu.",
      "arti": "Ramen ini enak."
     },
     {
      "jp": "この まちは しずかです。",
      "romaji": "kono machi wa shizuka desu.",
      "arti": "Kota ini tenang."
     }
    ]
   },
   {
    "pattern": "Negatif kata sifat",
    "note": "い-adj: ganti い → くないです (pengecualian: いい → よくないです). な-adj: じゃ ありません.",
    "examples": [
     {
      "jp": "この ほんは たかくないです。",
      "romaji": "kono hon wa takakunai desu.",
      "arti": "Buku ini tidak mahal."
     },
     {
      "jp": "この へやは きれい じゃ ありません。",
      "romaji": "kono heya wa kirei ja arimasen.",
      "arti": "Kamar ini tidak bersih."
     }
    ]
   },
   {
    "pattern": "Kata sifat + N",
    "note": "い-adj langsung; な-adj tambahkan な.",
    "examples": [
     {
      "jp": "たかい とけい",
      "romaji": "takai tokei",
      "arti": "jam yang mahal"
     },
     {
      "jp": "きれいな へや",
      "romaji": "kirei na heya",
      "arti": "kamar yang bersih"
     },
     {
      "jp": "ジャカルタは にぎやかな まちです。",
      "romaji": "jakaruta wa nigiyaka na machi desu.",
      "arti": "Jakarta kota yang ramai."
     }
    ]
   },
   {
    "pattern": "とても / あまり",
    "note": "あまり selalu dengan bentuk negatif.",
    "examples": [
     {
      "jp": "ふじさんは とても たかいです。",
      "romaji": "fujisan wa totemo takai desu.",
      "arti": "Gunung Fuji sangat tinggi."
     },
     {
      "jp": "にほんごは あまり むずかしくないです。",
      "romaji": "nihongo wa amari muzukashikunai desu.",
      "arti": "Bahasa Jepang tidak begitu sulit."
     }
    ]
   },
   {
    "pattern": "どう / どんな ／ ～が、～",
    "note": "どう = bagaimana; どんな + N = N seperti apa; が di tengah = \"tetapi\". Positif Negatif い-adj おおきい です おおきくない です い-adj (いい) いい です よくない です な-adj しずか です しずか じゃ ありません",
    "examples": [
     {
      "jp": "にほんの せいかつは どうですか。",
      "romaji": "nihon no seikatsu wa dou desu ka.",
      "arti": "Bagaimana kehidupan di Jepang?"
     },
     {
      "jp": "たのしいですが、ちょっと たかいです。",
      "romaji": "tanoshii desu ga, chotto takai desu.",
      "arti": "Menyenangkan, tetapi agak mahal."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "リナさん、ジャカルタは どんな まちですか。",
    "romaji": "rinasan, jakaruta wa donna machi desu ka.",
    "arti": "Rina-san, Jakarta kota seperti apa?"
   },
   {
    "speaker": "B",
    "jp": "おおきくて にぎやかな まちです。",
    "romaji": "ookikute nigiyaka na machi desu.",
    "arti": "Kota yang besar dan ramai."
   },
   {
    "speaker": "A",
    "jp": "たべものは どうですか。",
    "romaji": "tabemono wa dou desu ka.",
    "arti": "Makanannya bagaimana?"
   },
   {
    "speaker": "B",
    "jp": "とても おいしいですが、ちょっと からいです。",
    "romaji": "totemo oishii desu ga, chotto karai desu.",
    "arti": "Sangat enak, tetapi agak pedas."
   }
  ],
  "latihan": [
   "Ubah ke negatif: さむいです",
   "Ubah ke negatif: げんきです",
   "Terjemahkan: \"Tanaka-san orang yang baik hati.\"",
   "Terjemahkan: \"Buku ini tidak begitu menarik.\""
  ],
  "jawaban": [
   "さむくないです (samukunai desu)",
   "げんき じゃ ありません (genki ja arimasen)",
   "たなかさんは しんせつな ひとです。 (tanakasan wa shinsetsu na hito desu.)",
   "この ほんは あまり おもしろくないです。 (kono hon wa amari omoshirokunai desu.)"
  ]
 },
 {
  "bab": 9,
  "title": "Suka, Bisa, Punya",
  "subtitle": "Menyatakan kesukaan, kemampuan, dan alasan.",
  "vocab": [
   {
    "jp": "すき（な）",
    "romaji": "suki(na)",
    "arti": "suka"
   },
   {
    "jp": "きらい（な）",
    "romaji": "kirai(na)",
    "arti": "tidak suka / benci"
   },
   {
    "jp": "じょうず（な）",
    "romaji": "jouzu(na)",
    "arti": "pandai"
   },
   {
    "jp": "へた（な）",
    "romaji": "heta(na)",
    "arti": "tidak pandai"
   },
   {
    "jp": "わかります",
    "romaji": "wakarimasu",
    "arti": "mengerti"
   },
   {
    "jp": "あります",
    "romaji": "arimasu",
    "arti": "punya / ada"
   },
   {
    "jp": "りょうり",
    "romaji": "ryouri",
    "arti": "masakan"
   },
   {
    "jp": "スポーツ",
    "romaji": "supootsu",
    "arti": "olahraga"
   },
   {
    "jp": "うた",
    "romaji": "uta",
    "arti": "lagu"
   },
   {
    "jp": "かんじ",
    "romaji": "kanji",
    "arti": "kanji"
   },
   {
    "jp": "じかん",
    "romaji": "jikan",
    "arti": "waktu"
   },
   {
    "jp": "やくそく",
    "romaji": "yakusoku",
    "arti": "janji"
   },
   {
    "jp": "よく",
    "romaji": "yoku",
    "arti": "dengan baik / sering"
   },
   {
    "jp": "すこし",
    "romaji": "sukoshi",
    "arti": "sedikit"
   },
   {
    "jp": "ぜんぜん",
    "romaji": "zenzen",
    "arti": "sama sekali (+ negatif)"
   },
   {
    "jp": "どうして",
    "romaji": "doushite",
    "arti": "mengapa"
   }
  ],
  "pola": [
   {
    "pattern": "N が すきです / きらいです / じょうずです / へたです",
    "note": "Objek kesukaan / kemampuan ditandai が, bukan を.",
    "examples": [
     {
      "jp": "わたしは ねこが すきです。",
      "romaji": "watashi wa neko ga suki desu.",
      "arti": "Saya suka kucing."
     },
     {
      "jp": "リナさんは りょうりが じょうずです。",
      "romaji": "rinasan wa ryouri ga jouzu desu.",
      "arti": "Rina-san pandai memasak."
     }
    ]
   },
   {
    "pattern": "N が わかります",
    "note": "",
    "examples": [
     {
      "jp": "かんじが すこし わかります。",
      "romaji": "kanji ga sukoshi wakarimasu.",
      "arti": "Saya sedikit mengerti kanji."
     },
     {
      "jp": "えいごが ぜんぜん わかりません。",
      "romaji": "eigo ga zenzen wakarimasen.",
      "arti": "Saya sama sekali tidak mengerti bahasa Inggris."
     }
    ]
   },
   {
    "pattern": "N が あります (memiliki)",
    "note": "",
    "examples": [
     {
      "jp": "きょうは じかんが ありません。",
      "romaji": "kyou wa jikan ga arimasen.",
      "arti": "Hari ini saya tidak punya waktu."
     },
     {
      "jp": "ともだちと やくそくが あります。",
      "romaji": "tomodachi to yakusoku ga arimasu.",
      "arti": "Saya ada janji dengan teman."
     }
    ]
   },
   {
    "pattern": "Kalimat 1 から、Kalimat 2",
    "note": "から di akhir kalimat = \"karena\". Alasan diletakkan di depan.",
    "examples": [
     {
      "jp": "じかんが ありませんから、いきません。",
      "romaji": "jikan ga arimasen kara, ikimasen.",
      "arti": "Karena tidak ada waktu, saya tidak pergi."
     }
    ]
   },
   {
    "pattern": "どうして ～か。…～から。",
    "note": "Menanyakan alasan.",
    "examples": [
     {
      "jp": "どうして きのう やすみましたか。",
      "romaji": "doushite kinou yasumimashita ka.",
      "arti": "Mengapa kemarin tidak masuk?"
     },
     {
      "jp": "あたまが いたかったからです。",
      "romaji": "atama ga itakatta kara desu.",
      "arti": "Karena kepala saya sakit."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "どんな スポーツが すきですか。",
    "romaji": "donna supootsu ga suki desu ka.",
    "arti": "Suka olahraga apa?"
   },
   {
    "speaker": "B",
    "jp": "サッカーが すきです。",
    "romaji": "sakkaa ga suki desu.",
    "arti": "Saya suka sepak bola."
   },
   {
    "speaker": "A",
    "jp": "あした いっしょに サッカーを しませんか。",
    "romaji": "ashita issho ni sakkaa o shimasen ka.",
    "arti": "Besok mau main sepak bola bersama?"
   },
   {
    "speaker": "B",
    "jp": "すみません、あしたは やくそくが ありますから……",
    "romaji": "sumimasen, ashita wa yakusoku ga arimasu kara......",
    "arti": "Maaf, karena besok saya ada janji..."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Saya tidak suka ikan.\"",
   "Isi partikel: わたしは にほんご（ ）すこし わかります。",
   "Gabungkan dengan から: いそがしいです ／ いきません"
  ],
  "jawaban": [
   "わたしは さかなが きらいです。 (watashi wa sakana ga kirai desu.)",
   "が (ga)",
   "いそがしいですから、いきません。 (isogashii desu kara, ikimasen.)"
  ]
 },
 {
  "bab": 10,
  "title": "Ada di Mana? (あります・います)",
  "subtitle": "Menyatakan keberadaan dan posisi.",
  "vocab": [
   {
    "jp": "あります",
    "romaji": "arimasu",
    "arti": "ada (benda mati, tumbuhan)"
   },
   {
    "jp": "います",
    "romaji": "imasu",
    "arti": "ada (manusia, hewan)"
   },
   {
    "jp": "うえ した",
    "romaji": "ue / shita",
    "arti": "atas / bawah"
   },
   {
    "jp": "まえ うしろ",
    "romaji": "mae / ushiro",
    "arti": "depan / belakang"
   },
   {
    "jp": "みぎ ひだり",
    "romaji": "migi / hidari",
    "arti": "kanan / kiri"
   },
   {
    "jp": "なか そと",
    "romaji": "naka / soto",
    "arti": "dalam / luar"
   },
   {
    "jp": "となり",
    "romaji": "tonari",
    "arti": "sebelah"
   },
   {
    "jp": "ちかく",
    "romaji": "chikaku",
    "arti": "dekat"
   },
   {
    "jp": "あいだ",
    "romaji": "aida",
    "arti": "di antara"
   },
   {
    "jp": "つくえ",
    "romaji": "tsukue",
    "arti": "meja"
   },
   {
    "jp": "いす",
    "romaji": "isu",
    "arti": "kursi"
   },
   {
    "jp": "はこ",
    "romaji": "hako",
    "arti": "kotak"
   },
   {
    "jp": "いぬ",
    "romaji": "inu",
    "arti": "anjing"
   },
   {
    "jp": "こうえん",
    "romaji": "kouen",
    "arti": "taman"
   },
   {
    "jp": "コンビニ",
    "romaji": "konbini",
    "arti": "minimarket"
   },
   {
    "jp": "こども",
    "romaji": "kodomo",
    "arti": "anak"
   }
  ],
  "pola": [
   {
    "pattern": "N(tempat) に N が あります / います",
    "note": "\"Di (tempat) ada N\". あります untuk benda, います untuk makhluk hidup.",
    "examples": [
     {
      "jp": "つくえの うえに ほんが あります。",
      "romaji": "tsukue no ue ni hon ga arimasu.",
      "arti": "Di atas meja ada buku."
     },
     {
      "jp": "こうえんに こどもが います。",
      "romaji": "kouen ni kodomo ga imasu.",
      "arti": "Di taman ada anak-anak."
     }
    ]
   },
   {
    "pattern": "N は N(tempat) に あります / います",
    "note": "Fokus pada lokasi benda yang sudah diketahui.",
    "examples": [
     {
      "jp": "ねこは いすの したに います。",
      "romaji": "neko wa isu no shita ni imasu.",
      "arti": "Kucingnya ada di bawah kursi."
     },
     {
      "jp": "トイレは どこに ありますか。",
      "romaji": "toire wa doko ni arimasu ka.",
      "arti": "Toilet ada di mana?"
     }
    ]
   },
   {
    "pattern": "N1 の [posisi]",
    "note": "Posisi diletakkan setelah の.",
    "examples": [
     {
      "jp": "えきの まえに コンビニが あります。",
      "romaji": "eki no mae ni konbini ga arimasu.",
      "arti": "Di depan stasiun ada minimarket."
     },
     {
      "jp": "ぎんこうと ゆうびんきょくの あいだ",
      "romaji": "ginkou to yuubinkyoku no aida",
      "arti": "di antara bank dan kantor pos"
     }
    ]
   },
   {
    "pattern": "N1 や N2 (など)",
    "note": "や = \"dan (lain-lain)\", daftar tidak lengkap.",
    "examples": [
     {
      "jp": "はこの なかに ペンや ノートが あります。",
      "romaji": "hako no naka ni pen ya nooto ga arimasu.",
      "arti": "Di dalam kotak ada pulpen, buku tulis, dan lain-lain."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "すみません、この ちかくに コンビニが ありますか。",
    "romaji": "sumimasen, kono chikaku ni konbini ga arimasu ka.",
    "arti": "Permisi, apakah di dekat sini ada minimarket?"
   },
   {
    "speaker": "B",
    "jp": "ええ、あの ビルの となりに あります。",
    "romaji": "ee, ano biru no tonari ni arimasu.",
    "arti": "Ya, ada di sebelah gedung itu."
   },
   {
    "speaker": "A",
    "jp": "ありがとう ございます。",
    "romaji": "arigatou gozaimasu.",
    "arti": "Terima kasih."
   }
  ],
  "latihan": [
   "Pilih: こうえんに いぬが（あります／います）。",
   "Terjemahkan: \"Di dalam tas ada kamus.\"",
   "Terjemahkan: \"Tanaka-san ada di depan kelas.\""
  ],
  "jawaban": [
   "います (imasu)",
   "かばんの なかに じしょが あります。 (kaban no naka ni jisho ga arimasu.)",
   "たなかさんは きょうしつの まえに います。 (tanakasan wa kyoushitsu no mae ni imasu.)"
  ]
 },
 {
  "bab": 11,
  "title": "Bilangan dan Satuan",
  "subtitle": "Menghitung benda, orang, dan lamanya waktu.",
  "vocab": [
   {
    "jp": "ひとつ、ふたつ とお",
    "romaji": "hitotsu, futatsu... too",
    "arti": "1 buah, 2 buah ... 10 buah"
   },
   {
    "jp": "～にん",
    "romaji": "~nin",
    "arti": "~ orang"
   },
   {
    "jp": "～だい",
    "romaji": "~dai",
    "arti": "~ unit (mesin, kendaraan)"
   },
   {
    "jp": "～まい",
    "romaji": "~mai",
    "arti": "~ lembar (benda tipis)"
   },
   {
    "jp": "～かい",
    "romaji": "~kai",
    "arti": "~ kali"
   },
   {
    "jp": "～じかん",
    "romaji": "~jikan",
    "arti": "~ jam (lamanya)"
   },
   {
    "jp": "～しゅうかん",
    "romaji": "~shuukan",
    "arti": "~ minggu"
   },
   {
    "jp": "～かげつ",
    "romaji": "~kagetsu",
    "arti": "~ bulan (lamanya)"
   },
   {
    "jp": "～ねん",
    "romaji": "~nen",
    "arti": "~ tahun"
   },
   {
    "jp": "どのくらい",
    "romaji": "donokurai",
    "arti": "berapa lama"
   },
   {
    "jp": "～ぐらい",
    "romaji": "~gurai",
    "arti": "kira-kira ~"
   },
   {
    "jp": "かかります",
    "romaji": "kakarimasu",
    "arti": "memakan (waktu / biaya)"
   },
   {
    "jp": "りんご",
    "romaji": "ringo",
    "arti": "apel"
   },
   {
    "jp": "きって",
    "romaji": "kitte",
    "arti": "perangko"
   },
   {
    "jp": "きょうだい",
    "romaji": "kyoudai",
    "arti": "saudara kandung"
   },
   {
    "jp": "だけ",
    "romaji": "dake",
    "arti": "hanya"
   }
  ],
  "pola": [
   {
    "pattern": "N を [jumlah] V",
    "note": "Kata bilangan biasanya diletakkan setelah partikel, sebelum kata kerja.",
    "examples": [
     {
      "jp": "りんごを みっつ かいました。",
      "romaji": "ringo o mittsu kaimashita.",
      "arti": "Saya membeli 3 buah apel."
     },
     {
      "jp": "きってを 5まい ください。",
      "romaji": "kitte o 5mai kudasai.",
      "arti": "Minta perangko 5 lembar."
     }
    ]
   },
   {
    "pattern": "[periode] に [jumlah] かい",
    "note": "Frekuensi.",
    "examples": [
     {
      "jp": "1しゅうかんに 2かい テニスを します。",
      "romaji": "1shuukan ni 2kai tenisu o shimasu.",
      "arti": "Seminggu dua kali saya bermain tenis."
     }
    ]
   },
   {
    "pattern": "どのくらい かかりますか / ～ぐらい",
    "note": "Menanyakan lama waktu.",
    "examples": [
     {
      "jp": "ジャカルタから とうきょうまで ひこうきで 7じかん ぐらい かかります。",
      "romaji": "jakaruta kara toukyou made hikouki de 7jikan gurai kakarimasu.",
      "arti": "Dari Jakarta ke Tokyo naik pesawat kira-kira 7 jam."
     }
    ]
   },
   {
    "pattern": "N だけ",
    "note": "\"Hanya\". ～つ (benda) ～にん (orang) ～まい (lembar) 1 ひとつ ひとり いちまい 2 ふたつ ふたり にまい 3 みっつ さんにん さんまい 4 よっつ よにん よんまい 5 いつつ ごにん ごまい 6 むっつ ろくにん ろくまい 7 ななつ しちにん ななまい 8 やっつ はちにん はちまい 9 ここのつ きゅうにん きゅうまい 10 とお じゅうにん じゅうまい ? いくつ なんにん なんまい",
    "examples": [
     {
      "jp": "やすみは にちようび だけです。",
      "romaji": "yasumi wa nichiyoubi dake desu.",
      "arti": "Liburnya hanya hari Minggu."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "ごかぞくは なんにんですか。",
    "romaji": "gokazoku wa nannin desu ka.",
    "arti": "Keluarga Anda berapa orang?"
   },
   {
    "speaker": "B",
    "jp": "5にんです。りょうしんと あにと いもうとが います。",
    "romaji": "5nin desu. ryoushin to ani to imouto ga imasu.",
    "arti": "5 orang. Ada orang tua, kakak laki-laki, dan adik perempuan."
   },
   {
    "speaker": "A",
    "jp": "にほんに どのくらい いましたか。",
    "romaji": "nihon ni donokurai imashita ka.",
    "arti": "Berapa lama Anda tinggal di Jepang?"
   },
   {
    "speaker": "B",
    "jp": "2ねん いました。",
    "romaji": "2nen imashita.",
    "arti": "Saya tinggal 2 tahun."
   }
  ],
  "latihan": [
   "Baca: 4 orang, 2 buah, 3 lembar",
   "Terjemahkan: \"Saya membeli 2 buah apel.\"",
   "Terjemahkan: \"Sebulan sekali saya pulang kampung.\""
  ],
  "jawaban": [
   "よにん、ふたつ、さんまい (yonin, futatsu, sanmai)",
   "りんごを ふたつ かいました。 (ringo o futatsu kaimashita.)",
   "1かげつに 1かい くにへ かえります。 (1kagetsu ni 1kai kuni e kaerimasu.)"
  ]
 },
 {
  "bab": 12,
  "title": "Lampau dan Perbandingan",
  "subtitle": "Membandingkan dan menceritakan keadaan masa lalu.",
  "vocab": [
   {
    "jp": "ちかい とおい",
    "romaji": "chikai / tooi",
    "arti": "dekat / jauh"
   },
   {
    "jp": "はやい おそい",
    "romaji": "hayai / osoi",
    "arti": "cepat / lambat"
   },
   {
    "jp": "おおい すくない",
    "romaji": "ooi / sukunai",
    "arti": "banyak / sedikit"
   },
   {
    "jp": "あたたかい すずしい",
    "romaji": "atatakai / suzushii",
    "arti": "hangat / sejuk"
   },
   {
    "jp": "あまい からい",
    "romaji": "amai / karai",
    "arti": "manis / pedas"
   },
   {
    "jp": "おもい かるい",
    "romaji": "omoi / karui",
    "arti": "berat / ringan"
   },
   {
    "jp": "かんたん（な）",
    "romaji": "kantan(na)",
    "arti": "mudah / sederhana"
   },
   {
    "jp": "きせつ",
    "romaji": "kisetsu",
    "arti": "musim"
   },
   {
    "jp": "はる なつ あき ふゆ",
    "romaji": "haru / natsu / aki / fuyu",
    "arti": "semi / panas / gugur / dingin"
   },
   {
    "jp": "てんき",
    "romaji": "tenki",
    "arti": "cuaca"
   },
   {
    "jp": "あめ",
    "romaji": "ame",
    "arti": "hujan"
   },
   {
    "jp": "しけん",
    "romaji": "shiken",
    "arti": "ujian"
   },
   {
    "jp": "くだもの",
    "romaji": "kudamono",
    "arti": "buah-buahan"
   },
   {
    "jp": "いちばん",
    "romaji": "ichiban",
    "arti": "paling"
   },
   {
    "jp": "ずっと",
    "romaji": "zutto",
    "arti": "jauh lebih"
   }
  ],
  "pola": [
   {
    "pattern": "Bentuk lampau kata sifat & kata benda",
    "note": "Lihat tabel. Ingat: いい → よかった.",
    "examples": [
     {
      "jp": "きのうは あめでした。",
      "romaji": "kinou wa ame deshita.",
      "arti": "Kemarin hujan."
     },
     {
      "jp": "しけんは むずかしかったです。",
      "romaji": "shiken wa muzukashikatta desu.",
      "arti": "Ujiannya sulit."
     },
     {
      "jp": "パーティーは たのしくなかったです。",
      "romaji": "paatii wa tanoshikunakatta desu.",
      "arti": "Pestanya tidak menyenangkan."
     }
    ]
   },
   {
    "pattern": "N1 は N2 より adj です",
    "note": "\"N1 lebih ~ daripada N2\".",
    "examples": [
     {
      "jp": "インドネシアは にほんより あついです。",
      "romaji": "indoneshia wa nihon yori atsui desu.",
      "arti": "Indonesia lebih panas daripada Jepang."
     }
    ]
   },
   {
    "pattern": "N1 と N2 と どちらが adj ですか",
    "note": "Jawab: N の ほうが adj です.",
    "examples": [
     {
      "jp": "コーヒーと こうちゃと どちらが すきですか。",
      "romaji": "koohii to koucha to dochira ga suki desu ka.",
      "arti": "Kopi dan teh, mana yang lebih disukai?"
     },
     {
      "jp": "コーヒーの ほうが すきです。",
      "romaji": "koohii no hou ga suki desu.",
      "arti": "Saya lebih suka kopi."
     }
    ]
   },
   {
    "pattern": "N1 [の なか] で なに / どこ / だれ / いつ が いちばん adj ですか",
    "note": "Superlatif \"paling\". Lampau positif Lampau negatif N あめ でした あめ じゃ ありませんでした な-adj ひま でした ひま じゃ ありませんでした い-adj あつかった です あつくなかった です いい よかった です よくなかった です",
    "examples": [
     {
      "jp": "くだもので なにが いちばん すきですか。",
      "romaji": "kudamono de nani ga ichiban suki desu ka.",
      "arti": "Di antara buah-buahan, apa yang paling Anda sukai?"
     },
     {
      "jp": "マンゴーが いちばん すきです。",
      "romaji": "mangoo ga ichiban suki desu.",
      "arti": "Saya paling suka mangga."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "りょこうは どうでしたか。",
    "romaji": "ryokou wa dou deshita ka.",
    "arti": "Bagaimana perjalanannya?"
   },
   {
    "speaker": "B",
    "jp": "とても たのしかったです。でも、ちょっと さむかったです。",
    "romaji": "totemo tanoshikatta desu. demo, chotto samukatta desu.",
    "arti": "Sangat menyenangkan. Tapi agak dingin."
   },
   {
    "speaker": "A",
    "jp": "にほんの きせつで いつが いちばん すきですか。",
    "romaji": "nihon no kisetsu de itsu ga ichiban suki desu ka.",
    "arti": "Di antara musim di Jepang, kapan yang paling Anda sukai?"
   },
   {
    "speaker": "B",
    "jp": "あきが いちばん すきです。",
    "romaji": "aki ga ichiban suki desu.",
    "arti": "Saya paling suka musim gugur."
   }
  ],
  "latihan": [
   "Ubah ke lampau: しずかです ／ おいしいです",
   "Terjemahkan: \"Kereta lebih cepat daripada bus.\"",
   "Terjemahkan: \"Di keluarga, siapa yang paling tinggi?\""
  ],
  "jawaban": [
   "しずかでした ／ おいしかったです (shizuka deshita / oishikatta desu)",
   "でんしゃは バスより はやいです。 (densha wa basu yori hayai desu.)",
   "かぞくで だれが いちばん せが たかいですか。 (kazoku de dare ga ichiban se ga takai desu ka.)"
  ]
 },
 {
  "bab": 13,
  "title": "Keinginan dan Tujuan",
  "subtitle": "Menyatakan keinginan dan tujuan pergi.",
  "vocab": [
   {
    "jp": "ほしい",
    "romaji": "hoshii",
    "arti": "ingin (memiliki benda)"
   },
   {
    "jp": "あそびます",
    "romaji": "asobimasu",
    "arti": "bermain"
   },
   {
    "jp": "およぎます",
    "romaji": "oyogimasu",
    "arti": "berenang"
   },
   {
    "jp": "むかえます",
    "romaji": "mukaemasu",
    "arti": "menjemput"
   },
   {
    "jp": "つかれます",
    "romaji": "tsukaremasu",
    "arti": "lelah"
   },
   {
    "jp": "けっこんします",
    "romaji": "kekkonshimasu",
    "arti": "menikah"
   },
   {
    "jp": "かいものします",
    "romaji": "kaimonoshimasu",
    "arti": "berbelanja"
   },
   {
    "jp": "さんぽします",
    "romaji": "sanposhimasu",
    "arti": "jalan-jalan santai"
   },
   {
    "jp": "うみ",
    "romaji": "umi",
    "arti": "laut"
   },
   {
    "jp": "びじゅつかん",
    "romaji": "bijutsukan",
    "arti": "museum seni"
   },
   {
    "jp": "デパート",
    "romaji": "depaato",
    "arti": "pusat perbelanjaan"
   },
   {
    "jp": "ひるごはん",
    "romaji": "hirugohan",
    "arti": "makan siang"
   },
   {
    "jp": "のどが かわきます",
    "romaji": "nodo ga kawakimasu",
    "arti": "haus"
   },
   {
    "jp": "おなかが すきます",
    "romaji": "onaka ga sukimasu",
    "arti": "lapar"
   },
   {
    "jp": "なにか",
    "romaji": "nanika",
    "arti": "sesuatu"
   },
   {
    "jp": "どこか",
    "romaji": "dokoka",
    "arti": "suatu tempat"
   }
  ],
  "pola": [
   {
    "pattern": "N が ほしいです",
    "note": "Ingin memiliki sesuatu (untuk diri sendiri / ditanyakan ke lawan bicara).",
    "examples": [
     {
      "jp": "あたらしい パソコンが ほしいです。",
      "romaji": "atarashii pasokon ga hoshii desu.",
      "arti": "Saya ingin komputer baru."
     },
     {
      "jp": "いま なにが いちばん ほしいですか。",
      "romaji": "ima nani ga ichiban hoshii desu ka.",
      "arti": "Sekarang paling ingin apa?"
     }
    ]
   },
   {
    "pattern": "N を V-たいです",
    "note": "Ganti ます → たい: たべます → たべたい. Negatif: たくないです. Objek boleh pakai が.",
    "examples": [
     {
      "jp": "にほんへ いきたいです。",
      "romaji": "nihon e ikitai desu.",
      "arti": "Saya ingin pergi ke Jepang."
     },
     {
      "jp": "きょうは なにも たべたくないです。",
      "romaji": "kyou wa nani mo tabetakunai desu.",
      "arti": "Hari ini saya tidak ingin makan apa-apa."
     }
    ]
   },
   {
    "pattern": "N(tempat) へ [V-stem / N] に いきます",
    "note": "Menyatakan tujuan pergi. V-stem = bentuk ます tanpa ます.",
    "examples": [
     {
      "jp": "デパートへ くつを かいに いきます。",
      "romaji": "depaato e kutsu o kai ni ikimasu.",
      "arti": "Saya pergi ke pusat perbelanjaan untuk membeli sepatu."
     },
     {
      "jp": "こうえんへ さんぽに いきます。",
      "romaji": "kouen e sanpo ni ikimasu.",
      "arti": "Saya pergi ke taman untuk jalan-jalan."
     }
    ]
   },
   {
    "pattern": "どこか / なにか",
    "note": "\"Suatu tempat\" / \"sesuatu\". へ dan を boleh dihilangkan.",
    "examples": [
     {
      "jp": "ふゆやすみは どこか いきましたか。",
      "romaji": "fuyuyasumi wa dokoka ikimashita ka.",
      "arti": "Liburan musim dingin pergi ke suatu tempat?"
     },
     {
      "jp": "のどが かわきましたから、なにか のみたいです。",
      "romaji": "nodo ga kawakimashita kara, nanika nomitai desu.",
      "arti": "Karena haus, saya ingin minum sesuatu."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "おなかが すきましたね。",
    "romaji": "onaka ga sukimashita ne.",
    "arti": "Lapar ya."
   },
   {
    "speaker": "B",
    "jp": "そうですね。なにか たべに いきませんか。",
    "romaji": "sou desu ne. nanika tabe ni ikimasen ka.",
    "arti": "Iya. Mau pergi makan sesuatu?"
   },
   {
    "speaker": "A",
    "jp": "いいですね。わたしは ラーメンが たべたいです。",
    "romaji": "ii desu ne. watashi wa raamen ga tabetai desu.",
    "arti": "Boleh. Saya ingin makan ramen."
   }
  ],
  "latihan": [
   "Ubah ke たい: ねます",
   "Terjemahkan: \"Saya pergi ke laut untuk berenang.\"",
   "Terjemahkan: \"Saya ingin mobil.\""
  ],
  "jawaban": [
   "ねたいです (netai desu)",
   "うみへ およぎに いきます。 (umi e oyogi ni ikimasu.)",
   "くるまが ほしいです。 (kuruma ga hoshii desu.)"
  ]
 },
 {
  "bab": 14,
  "title": "Bentuk て (Meminta dan Sedang)",
  "subtitle": "Mengenal golongan kata kerja, bentuk て, meminta tolong, dan menyatakan sedang.",
  "vocab": [
   {
    "jp": "つけます けします",
    "romaji": "tsukemasu / keshimasu",
    "arti": "menyalakan / mematikan"
   },
   {
    "jp": "あけます しめます",
    "romaji": "akemasu / shimemasu",
    "arti": "membuka / menutup"
   },
   {
    "jp": "いそぎます",
    "romaji": "isogimasu",
    "arti": "bergegas"
   },
   {
    "jp": "まちます",
    "romaji": "machimasu",
    "arti": "menunggu"
   },
   {
    "jp": "もちます",
    "romaji": "mochimasu",
    "arti": "membawa / memegang"
   },
   {
    "jp": "てつだいます",
    "romaji": "tetsudaimasu",
    "arti": "membantu"
   },
   {
    "jp": "よびます",
    "romaji": "yobimasu",
    "arti": "memanggil"
   },
   {
    "jp": "はなします",
    "romaji": "hanashimasu",
    "arti": "berbicara"
   },
   {
    "jp": "みせます",
    "romaji": "misemasu",
    "arti": "memperlihatkan"
   },
   {
    "jp": "ふります（あめが）",
    "romaji": "furimasu(ame ga)",
    "arti": "turun (hujan)"
   },
   {
    "jp": "まど",
    "romaji": "mado",
    "arti": "jendela"
   },
   {
    "jp": "でんき",
    "romaji": "denki",
    "arti": "lampu"
   },
   {
    "jp": "なまえ",
    "romaji": "namae",
    "arti": "nama"
   },
   {
    "jp": "じゅうしょ",
    "romaji": "juusho",
    "arti": "alamat"
   },
   {
    "jp": "ゆっくり",
    "romaji": "yukkuri",
    "arti": "pelan-pelan"
   },
   {
    "jp": "すぐ",
    "romaji": "sugu",
    "arti": "segera"
   }
  ],
  "pola": [
   {
    "pattern": "Golongan kata kerja",
    "note": "Semua kata kerja Jepang dibagi 3 golongan. Grup I: bunyi sebelum ます berakhiran -i (かきます, のみます, かいます, かえります*). Grup II: bunyi sebelum ます berakhiran -e dan beberapa -i (たべます, ねます, みます*, おきます*). Grup III: tidak beraturan (します, きます). Tanda * = pengecualian yang perlu dihafal.",
    "examples": []
   },
   {
    "pattern": "Membuat bentuk て",
    "note": "Grup I: ～い・ち・り → って; ～み・び・に → んで; ～き → いて (いきます → いって); ～ぎ → いで; ～し → して. Grup II: ます → て. Grup III: して, きて. Contoh: かいます→かって, まちます→まって, よみます→よんで, かきます→かいて, はなします→はなして, たべます→たべて.",
    "examples": []
   },
   {
    "pattern": "V-て ください",
    "note": "Meminta dengan sopan: \"Tolong ~\".",
    "examples": [
     {
      "jp": "ちょっと まって ください。",
      "romaji": "chotto matte kudasai.",
      "arti": "Tolong tunggu sebentar."
     },
     {
      "jp": "ここに なまえを かいて ください。",
      "romaji": "koko ni namae o kaite kudasai.",
      "arti": "Tolong tulis nama di sini."
     }
    ]
   },
   {
    "pattern": "V-て います (sedang)",
    "note": "Kegiatan yang sedang berlangsung.",
    "examples": [
     {
      "jp": "いま あめが ふって います。",
      "romaji": "ima ame ga futte imasu.",
      "arti": "Sekarang sedang hujan."
     },
     {
      "jp": "リナさんは いま でんわを かけて います。",
      "romaji": "rinasan wa ima denwa o kakete imasu.",
      "arti": "Rina-san sedang menelepon."
     }
    ]
   },
   {
    "pattern": "V-ましょうか",
    "note": "Menawarkan bantuan: \"Bagaimana kalau saya ~?\"",
    "examples": [
     {
      "jp": "まどを あけましょうか。",
      "romaji": "mado o akemashou ka.",
      "arti": "Mau saya bukakan jendela?"
     },
     {
      "jp": "ええ、おねがいします。",
      "romaji": "ee, onegaishimasu.",
      "arti": "Ya, tolong."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "すみません、もう いちど ゆっくり いって ください。",
    "romaji": "sumimasen, mou ichido yukkuri itte kudasai.",
    "arti": "Maaf, tolong ucapkan sekali lagi pelan-pelan."
   },
   {
    "speaker": "B",
    "jp": "はい。ここに じゅうしょを かいて ください。",
    "romaji": "hai. koko ni juusho o kaite kudasai.",
    "arti": "Baik. Tolong tulis alamat di sini."
   },
   {
    "speaker": "A",
    "jp": "わかりました。",
    "romaji": "wakarimashita.",
    "arti": "Baik, saya mengerti."
   }
  ],
  "latihan": [
   "Ubah ke bentuk て: のみます, かきます, おきます, します",
   "Terjemahkan: \"Tolong matikan lampu.\"",
   "Terjemahkan: \"Tanaka-san sedang membaca koran.\""
  ],
  "jawaban": [
   "のんで、かいて、おきて、して (nonde, kaite, okite, shite)",
   "でんきを けして ください。 (denki o keshite kudasai.)",
   "たなかさんは しんぶんを よんで います。 (tanakasan wa shinbun o yonde imasu.)"
  ]
 },
 {
  "bab": 15,
  "title": "Boleh dan Tidak Boleh",
  "subtitle": "Meminta izin, melarang, dan menyatakan keadaan.",
  "vocab": [
   {
    "jp": "おきます（Nを）",
    "romaji": "okimasu(N o)",
    "arti": "dengan おきます = bangun)"
   },
   {
    "jp": "すわります",
    "romaji": "suwarimasu",
    "arti": "duduk"
   },
   {
    "jp": "たちます",
    "romaji": "tachimasu",
    "arti": "berdiri"
   },
   {
    "jp": "はいります",
    "romaji": "hairimasu",
    "arti": "masuk"
   },
   {
    "jp": "でます",
    "romaji": "demasu",
    "arti": "keluar"
   },
   {
    "jp": "つくります",
    "romaji": "tsukurimasu",
    "arti": "membuat"
   },
   {
    "jp": "うります",
    "romaji": "urimasu",
    "arti": "menjual"
   },
   {
    "jp": "しります",
    "romaji": "shirimasu",
    "arti": "mengetahui"
   },
   {
    "jp": "すみます",
    "romaji": "sumimasu",
    "arti": "tinggal"
   },
   {
    "jp": "すいます（たばこを）",
    "romaji": "suimasu(tabako o)",
    "arti": "merokok"
   },
   {
    "jp": "とめます",
    "romaji": "tomemasu",
    "arti": "memarkir / menghentikan"
   },
   {
    "jp": "どくしん",
    "romaji": "dokushin",
    "arti": "lajang"
   },
   {
    "jp": "びょういん",
    "romaji": "byouin",
    "arti": "rumah sakit"
   },
   {
    "jp": "せいひん",
    "romaji": "seihin",
    "arti": "produk"
   },
   {
    "jp": "しりょう",
    "romaji": "shiryou",
    "arti": "dokumen / materi"
   }
  ],
  "pola": [
   {
    "pattern": "V-ても いいです(か)",
    "note": "Memberi atau meminta izin: \"Boleh ~?\"",
    "examples": [
     {
      "jp": "しゃしんを とっても いいですか。",
      "romaji": "shashin o totte mo ii desu ka.",
      "arti": "Bolehkah saya mengambil foto?"
     },
     {
      "jp": "ええ、どうぞ。",
      "romaji": "ee, douzo.",
      "arti": "Ya, silakan."
     }
    ]
   },
   {
    "pattern": "V-ては いけません",
    "note": "Larangan: \"Tidak boleh ~\".",
    "examples": [
     {
      "jp": "ここで たばこを すっては いけません。",
      "romaji": "koko de tabako o sutte wa ikemasen.",
      "arti": "Tidak boleh merokok di sini."
     },
     {
      "jp": "びょういんで でんわを かけては いけません。",
      "romaji": "byouin de denwa o kakete wa ikemasen.",
      "arti": "Tidak boleh menelepon di rumah sakit."
     }
    ]
   },
   {
    "pattern": "V-て います (keadaan / kebiasaan)",
    "note": "Juga dipakai untuk keadaan hasil dan pekerjaan / tempat tinggal.",
    "examples": [
     {
      "jp": "あには けっこんして います。",
      "romaji": "ani wa kekkonshite imasu.",
      "arti": "Kakak laki-laki saya sudah menikah."
     },
     {
      "jp": "ジャカルタに すんで います。",
      "romaji": "jakaruta ni sunde imasu.",
      "arti": "Saya tinggal di Jakarta."
     },
     {
      "jp": "この かいしゃは くるまを つくって います。",
      "romaji": "kono kaisha wa kuruma o tsukutte imasu.",
      "arti": "Perusahaan ini memproduksi mobil."
     }
    ]
   },
   {
    "pattern": "しって います / しりません",
    "note": "Bentuk negatif しる adalah しりません (bukan しっていません).",
    "examples": [
     {
      "jp": "たなかさんの でんわばんごうを しって いますか。",
      "romaji": "tanakasan no denwabangou o shitte imasu ka.",
      "arti": "Apakah Anda tahu nomor telepon Tanaka-san?"
     },
     {
      "jp": "いいえ、しりません。",
      "romaji": "iie, shirimasen.",
      "arti": "Tidak, saya tidak tahu."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "すみません、ここに すわっても いいですか。",
    "romaji": "sumimasen, koko ni suwatte mo ii desu ka.",
    "arti": "Permisi, bolehkah saya duduk di sini?"
   },
   {
    "speaker": "B",
    "jp": "ええ、どうぞ。",
    "romaji": "ee, douzo.",
    "arti": "Ya, silakan."
   },
   {
    "speaker": "A",
    "jp": "どちらに すんで いますか。",
    "romaji": "dochira ni sunde imasu ka.",
    "arti": "Anda tinggal di mana?"
   },
   {
    "speaker": "B",
    "jp": "バンドンに すんで います。",
    "romaji": "bandon ni sunde imasu.",
    "arti": "Saya tinggal di Bandung."
   }
  ],
  "latihan": [
   "Minta izin: まどを あけます",
   "Larangan: ここで しゃしんを とります",
   "Terjemahkan: \"Saya tinggal di Surabaya.\""
  ],
  "jawaban": [
   "まどを あけても いいですか。 (mado o akete mo ii desu ka.)",
   "ここで しゃしんを とっては いけません。 (koko de shashin o totte wa ikemasen.)",
   "スラバヤに すんで います。 (surabaya ni sunde imasu.)"
  ]
 },
 {
  "bab": 16,
  "title": "Menyambung Kalimat",
  "subtitle": "Menyambung beberapa kegiatan dan sifat.",
  "vocab": [
   {
    "jp": "のります（Nに）",
    "romaji": "norimasu(N ni)",
    "arti": "naik (kendaraan)"
   },
   {
    "jp": "おります（Nを）",
    "romaji": "orimasu(N o)",
    "arti": "turun"
   },
   {
    "jp": "のりかえます",
    "romaji": "norikaemasu",
    "arti": "ganti kendaraan"
   },
   {
    "jp": "あびます（シャワーを",
    "romaji": "） abimasu(shawaa o)",
    "arti": "mandi (shower)"
   },
   {
    "jp": "いれます",
    "romaji": "iremasu",
    "arti": "memasukkan"
   },
   {
    "jp": "だします",
    "romaji": "dashimasu",
    "arti": "mengeluarkan / menyerahkan"
   },
   {
    "jp": "おろします（おかねを",
    "romaji": "） oroshimasu(okane o)",
    "arti": "menarik (uang)"
   },
   {
    "jp": "わかい",
    "romaji": "wakai",
    "arti": "muda"
   },
   {
    "jp": "ながい みじかい",
    "romaji": "nagai / mijikai",
    "arti": "panjang / pendek"
   },
   {
    "jp": "あかるい くらい",
    "romaji": "akarui / kurai",
    "arti": "terang / gelap"
   },
   {
    "jp": "ひろい せまい",
    "romaji": "hiroi / semai",
    "arti": "luas / sempit"
   },
   {
    "jp": "せが たかい",
    "romaji": "se ga takai",
    "arti": "tinggi (badan)"
   },
   {
    "jp": "かみ",
    "romaji": "kami",
    "arti": "rambut"
   },
   {
    "jp": "め",
    "romaji": "me",
    "arti": "mata"
   },
   {
    "jp": "どうやって",
    "romaji": "douyatte",
    "arti": "bagaimana caranya"
   },
   {
    "jp": "どれ",
    "romaji": "dore",
    "arti": "yang mana"
   }
  ],
  "pola": [
   {
    "pattern": "V1-て、V2-て、V3",
    "note": "Menyusun urutan kegiatan. Waktu (lampau/sekarang) ditentukan oleh kata kerja terakhir.",
    "examples": [
     {
      "jp": "あさ おきて、シャワーを あびて、がっこうへ いきます。",
      "romaji": "asa okite, shawaa o abite, gakkou e ikimasu.",
      "arti": "Pagi bangun, mandi, lalu pergi ke sekolah."
     }
    ]
   },
   {
    "pattern": "V-て から",
    "note": "\"Setelah ~\".",
    "examples": [
     {
      "jp": "しごとが おわってから、ジムへ いきます。",
      "romaji": "shigoto ga owatte kara, jimu e ikimasu.",
      "arti": "Setelah pekerjaan selesai, saya pergi ke gym."
     }
    ]
   },
   {
    "pattern": "い-adj くて ／ な-adj・N で",
    "note": "Menyambung kata sifat atau kata benda: \"dan\".",
    "examples": [
     {
      "jp": "この へやは ひろくて、あかるいです。",
      "romaji": "kono heya wa hirokute, akarui desu.",
      "arti": "Kamar ini luas dan terang."
     },
     {
      "jp": "リナさんは きれいで、しんせつです。",
      "romaji": "rinasan wa kirei de, shinsetsu desu.",
      "arti": "Rina-san cantik dan baik hati."
     },
     {
      "jp": "たなかさんは 30さいで、どくしんです。",
      "romaji": "tanakasan wa 30sai de, dokushin desu.",
      "arti": "Tanaka-san berumur 30 tahun dan masih lajang."
     }
    ]
   },
   {
    "pattern": "N1 は N2 が adj",
    "note": "N1 adalah topik, N2 adalah bagian dari N1.",
    "examples": [
     {
      "jp": "ジャカルタは ひとが おおいです。",
      "romaji": "jakaruta wa hito ga ooi desu.",
      "arti": "Jakarta (itu) orangnya banyak."
     },
     {
      "jp": "リナさんは かみが ながいです。",
      "romaji": "rinasan wa kami ga nagai desu.",
      "arti": "Rambut Rina-san panjang."
     }
    ]
   },
   {
    "pattern": "どうやって",
    "note": "Menanyakan cara.",
    "examples": [
     {
      "jp": "だいがくまで どうやって いきますか。",
      "romaji": "daigaku made douyatte ikimasu ka.",
      "arti": "Bagaimana caranya pergi ke universitas?"
     },
     {
      "jp": "えきで 3ばんの バスに のって、だいがくまえで おります。",
      "romaji": "eki de 3ban no basu ni notte, daigakumae de orimasu.",
      "arti": "Naik bus nomor 3 di stasiun, lalu turun di Daigaku-mae."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "すみません、おかねを おろしたいんですが……",
    "romaji": "sumimasen, okane o oroshitai n desu ga......",
    "arti": "Permisi, saya ingin menarik uang..."
   },
   {
    "speaker": "B",
    "jp": "まず、カードを いれて、ばんごうを おして ください。",
    "romaji": "mazu, kaado o irete, bangou o oshite kudasai.",
    "arti": "Pertama, masukkan kartu, lalu tekan nomor PIN."
   },
   {
    "speaker": "A",
    "jp": "それから？",
    "romaji": "sore kara?",
    "arti": "Lalu?"
   },
   {
    "speaker": "B",
    "jp": "きんがくを おして、ボタンを おして ください。",
    "romaji": "kingaku o oshite, botan o oshite kudasai.",
    "arti": "Tekan jumlah uang, lalu tekan tombolnya."
   }
  ],
  "latihan": [
   "Gabungkan: うちへ かえります ／ ごはんを たべます ／ ねます",
   "Gabungkan: やすいです ／ おいしいです",
   "Terjemahkan: \"Setelah makan, saya minum obat.\""
  ],
  "jawaban": [
   "うちへ かえって、ごはんを たべて、ねます。 (uchi e kaette, gohan o tabete, nemasu.)",
   "やすくて、おいしいです。 (yasukute, oishii desu.)",
   "ごはんを たべてから、くすりを のみます。 (gohan o tabete kara, kusuri o nomimasu.)"
  ]
 },
 {
  "bab": 17,
  "title": "Bentuk ない (Jangan, Harus)",
  "subtitle": "Melarang dengan halus, menyatakan keharusan.",
  "vocab": [
   {
    "jp": "おぼえます",
    "romaji": "oboemasu",
    "arti": "menghafal"
   },
   {
    "jp": "わすれます",
    "romaji": "wasuremasu",
    "arti": "lupa"
   },
   {
    "jp": "なくします",
    "romaji": "nakushimasu",
    "arti": "menghilangkan"
   },
   {
    "jp": "はらいます",
    "romaji": "haraimasu",
    "arti": "membayar"
   },
   {
    "jp": "かえします",
    "romaji": "kaeshimasu",
    "arti": "mengembalikan"
   },
   {
    "jp": "でかけます",
    "romaji": "dekakemasu",
    "arti": "keluar (rumah)"
   },
   {
    "jp": "ぬぎます",
    "romaji": "nugimasu",
    "arti": "melepas (pakaian / sepatu)"
   },
   {
    "jp": "しんぱいします",
    "romaji": "shinpaishimasu",
    "arti": "khawatir"
   },
   {
    "jp": "ざんぎょうします",
    "romaji": "zangyoushimasu",
    "arti": "lembur"
   },
   {
    "jp": "しゅっちょうします",
    "romaji": "shutchoushimasu",
    "arti": "dinas luar"
   },
   {
    "jp": "くすり",
    "romaji": "kusuri",
    "arti": "obat"
   },
   {
    "jp": "おふろ",
    "romaji": "ofuro",
    "arti": "bak mandi"
   },
   {
    "jp": "うわぎ",
    "romaji": "uwagi",
    "arti": "jaket"
   },
   {
    "jp": "パスポート",
    "romaji": "pasupooto",
    "arti": "paspor"
   },
   {
    "jp": "～までに",
    "romaji": "~madeni",
    "arti": "paling lambat ~"
   }
  ],
  "pola": [
   {
    "pattern": "Membuat bentuk ない",
    "note": "Grup I: bunyi -i sebelum ます → -a + ない (かきます → かかない); ～います → ～わない (かいます → かわない). Grup II: ます → ない. Grup III: しない, こない.",
    "examples": []
   },
   {
    "pattern": "V-ないで ください",
    "note": "\"Tolong jangan ~\".",
    "examples": [
     {
      "jp": "しんぱいしないで ください。",
      "romaji": "shinpaishinaide kudasai.",
      "arti": "Jangan khawatir."
     },
     {
      "jp": "ここに くるまを とめないで ください。",
      "romaji": "koko ni kuruma o tomenaide kudasai.",
      "arti": "Tolong jangan parkir mobil di sini."
     }
    ]
   },
   {
    "pattern": "V-なければ なりません",
    "note": "\"Harus ~\". Ganti ない → なければ なりません.",
    "examples": [
     {
      "jp": "くすりを のまなければ なりません。",
      "romaji": "kusuri o nomanakereba narimasen.",
      "arti": "Saya harus minum obat."
     },
     {
      "jp": "パスポートを みせなければ なりません。",
      "romaji": "pasupooto o misenakereba narimasen.",
      "arti": "Harus memperlihatkan paspor."
     }
    ]
   },
   {
    "pattern": "V-なくても いいです",
    "note": "\"Tidak perlu ~\".",
    "examples": [
     {
      "jp": "あした こなくても いいです。",
      "romaji": "ashita konakute mo ii desu.",
      "arti": "Besok tidak perlu datang."
     },
     {
      "jp": "くつを ぬがなくても いいです。",
      "romaji": "kutsu o nuganakute mo ii desu.",
      "arti": "Tidak perlu melepas sepatu."
     }
    ]
   },
   {
    "pattern": "N(waktu) までに V",
    "note": "Batas waktu \"paling lambat\". Bandingkan: まで = sampai (terus-menerus). ます ない Grup かきます かかない I のみます のまない I かいます かわない I まちます またない I はなします はなさない I あります ない I (khusus) たべます たべない II みます みない II します しない III きます こない III",
    "examples": [
     {
      "jp": "きんようびまでに レポートを ださなければ なりません。",
      "romaji": "kin'youbi madeni repooto o dasanakereba narimasen.",
      "arti": "Paling lambat Jumat harus menyerahkan laporan."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "せんせい、だいじょうぶですか。",
    "romaji": "sensei, daijoubu desu ka.",
    "arti": "Dokter, apakah saya baik-baik saja?"
   },
   {
    "speaker": "B",
    "jp": "ええ、しんぱいしないで ください。でも、まいにち くすりを のまなければ なりません。",
    "romaji": "ee, shinpaishinaide kudasai. demo, mainichi kusuri o nomanakereba narimasen.",
    "arti": "Ya, jangan khawatir. Tapi Anda harus minum obat setiap hari."
   },
   {
    "speaker": "A",
    "jp": "おふろに はいっても いいですか。",
    "romaji": "ofuro ni haitte mo ii desu ka.",
    "arti": "Boleh mandi berendam?"
   },
   {
    "speaker": "B",
    "jp": "きょうは はいらないで ください。",
    "romaji": "kyou wa hairanaide kudasai.",
    "arti": "Hari ini tolong jangan berendam."
   }
  ],
  "latihan": [
   "Ubah ke bentuk ない: いきます, おきます, きます",
   "Terjemahkan: \"Tolong jangan lupa.\"",
   "Terjemahkan: \"Besok saya harus bekerja.\""
  ],
  "jawaban": [
   "いかない、おきない、こない (ikanai, okinai, konai)",
   "わすれないで ください。 (wasurenaide kudasai.)",
   "あした はたらかなければ なりません。 (ashita hatarakanakereba narimasen.)"
  ]
 },
 {
  "bab": 18,
  "title": "Bentuk Kamus (Bisa, Hobi, Sebelum)",
  "subtitle": "Menyatakan kemampuan, hobi, dan urutan sebelum.",
  "vocab": [
   {
    "jp": "できます",
    "romaji": "dekimasu",
    "arti": "bisa / dapat"
   },
   {
    "jp": "あらいます",
    "romaji": "araimasu",
    "arti": "mencuci"
   },
   {
    "jp": "ひきます（ピアノを）",
    "romaji": "hikimasu(piano o)",
    "arti": "memainkan (alat musik)"
   },
   {
    "jp": "うたいます",
    "romaji": "utaimasu",
    "arti": "menyanyi"
   },
   {
    "jp": "あつめます",
    "romaji": "atsumemasu",
    "arti": "mengumpulkan"
   },
   {
    "jp": "すてます",
    "romaji": "sutemasu",
    "arti": "membuang"
   },
   {
    "jp": "かえます",
    "romaji": "kaemasu",
    "arti": "menukar"
   },
   {
    "jp": "うんてんします",
    "romaji": "untenshimasu",
    "arti": "menyetir"
   },
   {
    "jp": "よやくします",
    "romaji": "yoyakushimasu",
    "arti": "memesan (tempat)"
   },
   {
    "jp": "しゅみ",
    "romaji": "shumi",
    "arti": "hobi"
   },
   {
    "jp": "にっき",
    "romaji": "nikki",
    "arti": "buku harian"
   },
   {
    "jp": "りょこう",
    "romaji": "ryokou",
    "arti": "perjalanan wisata"
   },
   {
    "jp": "て",
    "romaji": "te",
    "arti": "tangan"
   },
   {
    "jp": "なかなか",
    "romaji": "nakanaka",
    "arti": "tidak mudah (+ negatif)"
   },
   {
    "jp": "ぜひ",
    "romaji": "zehi",
    "arti": "pasti / sungguh"
   }
  ],
  "pola": [
   {
    "pattern": "Membuat bentuk kamus",
    "note": "Grup I: bunyi -i → -u (かきます → かく, のみます → のむ). Grup II: ます → る (たべる). Grup III: する, くる.",
    "examples": []
   },
   {
    "pattern": "N / V-る こと が できます",
    "note": "\"Bisa ~\".",
    "examples": [
     {
      "jp": "わたしは にほんごが できます。",
      "romaji": "watashi wa nihongo ga dekimasu.",
      "arti": "Saya bisa bahasa Jepang."
     },
     {
      "jp": "リナさんは ピアノを ひく ことが できます。",
      "romaji": "rinasan wa piano o hiku koto ga dekimasu.",
      "arti": "Rina-san bisa bermain piano."
     }
    ]
   },
   {
    "pattern": "しゅみは N / V-る こと です",
    "note": "Menyebut hobi.",
    "examples": [
     {
      "jp": "わたしの しゅみは しゃしんを とる ことです。",
      "romaji": "watashi no shumi wa shashin o toru koto desu.",
      "arti": "Hobi saya mengambil foto."
     }
    ]
   },
   {
    "pattern": "V-る / N の / [waktu] まえに",
    "note": "\"Sebelum ~\". Kata kerja sebelum まえに selalu bentuk kamus. ます kamus Grup かきます かく I のみます のむ I かいます かう I はなします はなす I まちます まつ I あそびます あそぶ I かえります かえる I たべます たべる II みます みる II します する III きます くる III",
    "examples": [
     {
      "jp": "ねる まえに、にっきを かきます。",
      "romaji": "neru mae ni, nikki o kakimasu.",
      "arti": "Sebelum tidur, saya menulis buku harian."
     },
     {
      "jp": "しょくじの まえに、てを あらいます。",
      "romaji": "shokuji no mae ni, te o araimasu.",
      "arti": "Sebelum makan, saya mencuci tangan."
     },
     {
      "jp": "3ねん まえに にほんへ きました。",
      "romaji": "3nen mae ni nihon e kimashita.",
      "arti": "Tiga tahun yang lalu saya datang ke Jepang."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "しゅみは なんですか。",
    "romaji": "shumi wa nan desu ka.",
    "arti": "Hobi Anda apa?"
   },
   {
    "speaker": "B",
    "jp": "うたを うたう ことです。",
    "romaji": "uta o utau koto desu.",
    "arti": "Menyanyi."
   },
   {
    "speaker": "A",
    "jp": "にほんの うたも うたう ことが できますか。",
    "romaji": "nihon no uta mo utau koto ga dekimasu ka.",
    "arti": "Bisa menyanyi lagu Jepang juga?"
   },
   {
    "speaker": "B",
    "jp": "ええ、すこし できます。",
    "romaji": "ee, sukoshi dekimasu.",
    "arti": "Ya, sedikit bisa."
   }
  ],
  "latihan": [
   "Ubah ke bentuk kamus: よみます, ねます, します",
   "Terjemahkan: \"Saya bisa menyetir mobil.\"",
   "Terjemahkan: \"Sebelum tidur, saya mandi.\""
  ],
  "jawaban": [
   "よむ、ねる、する (yomu, neru, suru)",
   "くるまを うんてんする ことが できます。 (kuruma o untensuru koto ga dekimasu.)",
   "ねる まえに、シャワーを あびます。 (neru mae ni, shawaa o abimasu.)"
  ]
 },
 {
  "bab": 19,
  "title": "Bentuk た (Pengalaman)",
  "subtitle": "Menceritakan pengalaman, beberapa kegiatan, dan perubahan.",
  "vocab": [
   {
    "jp": "のぼります",
    "romaji": "noborimasu",
    "arti": "mendaki"
   },
   {
    "jp": "とまります（ホテルに",
    "romaji": "） tomarimasu(hoteru ni)",
    "arti": "menginap"
   },
   {
    "jp": "そうじします",
    "romaji": "soujishimasu",
    "arti": "bersih-bersih"
   },
   {
    "jp": "せんたくします",
    "romaji": "sentakushimasu",
    "arti": "mencuci baju"
   },
   {
    "jp": "れんしゅうします",
    "romaji": "renshuushimasu",
    "arti": "berlatih"
   },
   {
    "jp": "なります",
    "romaji": "narimasu",
    "arti": "menjadi"
   },
   {
    "jp": "ねむい",
    "romaji": "nemui",
    "arti": "mengantuk"
   },
   {
    "jp": "つよい よわい",
    "romaji": "tsuyoi / yowai",
    "arti": "kuat / lemah"
   },
   {
    "jp": "ちょうし",
    "romaji": "choushi",
    "arti": "kondisi"
   },
   {
    "jp": "すもう",
    "romaji": "sumou",
    "arti": "sumo"
   },
   {
    "jp": "いちど",
    "romaji": "ichido",
    "arti": "sekali"
   },
   {
    "jp": "いちども",
    "romaji": "ichido mo",
    "arti": "belum sekali pun (+ negatif)"
   },
   {
    "jp": "だんだん",
    "romaji": "dandan",
    "arti": "berangsur-angsur"
   },
   {
    "jp": "もうすぐ",
    "romaji": "mousugu",
    "arti": "sebentar lagi"
   }
  ],
  "pola": [
   {
    "pattern": "Membuat bentuk た",
    "note": "Sama dengan bentuk て, cukup ganti て → た dan で → だ: かいて → かいた, よんで → よんだ, たべて → たべた, して → した.",
    "examples": []
   },
   {
    "pattern": "V-た ことが あります",
    "note": "Pengalaman: \"Pernah ~\".",
    "examples": [
     {
      "jp": "ふじさんに のぼった ことが あります。",
      "romaji": "fujisan ni nobotta koto ga arimasu.",
      "arti": "Saya pernah mendaki Gunung Fuji."
     },
     {
      "jp": "すもうを みた ことが ありますか。",
      "romaji": "sumou o mita koto ga arimasu ka.",
      "arti": "Pernah menonton sumo?"
     },
     {
      "jp": "いいえ、いちども ありません。",
      "romaji": "iie, ichido mo arimasen.",
      "arti": "Belum, sekali pun belum pernah."
     }
    ]
   },
   {
    "pattern": "V-たり、V-たり します",
    "note": "Menyebut beberapa contoh kegiatan.",
    "examples": [
     {
      "jp": "にちようびは そうじしたり、せんたくしたり します。",
      "romaji": "nichiyoubi wa soujishitari, sentakushitari shimasu.",
      "arti": "Hari Minggu saya bersih-bersih, mencuci baju, dan lain-lain."
     }
    ]
   },
   {
    "pattern": "い-adj く ／ な-adj・N に + なります",
    "note": "\"Menjadi ~\".",
    "examples": [
     {
      "jp": "さむく なりました。",
      "romaji": "samuku narimashita.",
      "arti": "Sudah menjadi dingin."
     },
     {
      "jp": "げんきに なりました。",
      "romaji": "genki ni narimashita.",
      "arti": "Sudah sehat kembali."
     },
     {
      "jp": "いしゃに なりたいです。",
      "romaji": "isha ni naritai desu.",
      "arti": "Saya ingin menjadi dokter."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "にほんの おんせんに はいった ことが ありますか。",
    "romaji": "nihon no onsen ni haitta koto ga arimasu ka.",
    "arti": "Pernah berendam di onsen Jepang?"
   },
   {
    "speaker": "B",
    "jp": "いいえ、いちども ありません。",
    "romaji": "iie, ichido mo arimasen.",
    "arti": "Belum, sekali pun belum."
   },
   {
    "speaker": "A",
    "jp": "じゃ、こんど いっしょに いきましょう。",
    "romaji": "ja, kondo issho ni ikimashou.",
    "arti": "Kalau begitu, lain kali kita pergi bersama."
   }
  ],
  "latihan": [
   "Ubah ke bentuk た: のみます, いきます, おきます",
   "Terjemahkan: \"Saya pernah makan sushi.\"",
   "Terjemahkan: \"Sudah menjadi gelap.\""
  ],
  "jawaban": [
   "のんだ、いった、おきた (nonda, itta, okita)",
   "すしを たべた ことが あります。 (sushi o tabeta koto ga arimasu.)",
   "くらく なりました。 (kuraku narimashita.)"
  ]
 },
 {
  "bab": 20,
  "title": "Bentuk Biasa (Bahasa Santai)",
  "subtitle": "Berbicara santai dengan teman dan keluarga.",
  "vocab": [
   {
    "jp": "いります",
    "romaji": "irimasu",
    "arti": "perlu"
   },
   {
    "jp": "しらべます",
    "romaji": "shirabemasu",
    "arti": "memeriksa / mencari tahu"
   },
   {
    "jp": "なおします",
    "romaji": "naoshimasu",
    "arti": "memperbaiki"
   },
   {
    "jp": "でんわします",
    "romaji": "denwashimasu",
    "arti": "menelepon"
   },
   {
    "jp": "ぼく",
    "romaji": "boku",
    "arti": "aku (laki-laki)"
   },
   {
    "jp": "きみ",
    "romaji": "kimi",
    "arti": "kamu (laki-laki ke bawahan / teman)"
   },
   {
    "jp": "～くん",
    "romaji": "~kun",
    "arti": "panggilan anak laki-laki"
   },
   {
    "jp": "うん",
    "romaji": "un",
    "arti": "ya (santai)"
   },
   {
    "jp": "ううん",
    "romaji": "uun",
    "arti": "tidak (santai)"
   },
   {
    "jp": "ことば",
    "romaji": "kotoba",
    "arti": "kata / bahasa"
   },
   {
    "jp": "みんなで",
    "romaji": "minna de",
    "arti": "semua bersama-sama"
   },
   {
    "jp": "どっち",
    "romaji": "kotchi / sotchi / atchi / dotchi",
    "arti": "そちら / あちら / どちら"
   }
  ],
  "pola": [
   {
    "pattern": "Bentuk sopan vs bentuk biasa",
    "note": "Bentuk biasa (futsuu-kei) dipakai dengan teman, keluarga, dan di tulisan seperti diari. Lihat tabel.",
    "examples": []
   },
   {
    "pattern": "Pertanyaan santai",
    "note": "か biasanya dihilangkan, cukup intonasi naik. だ sering dihilangkan pada pertanyaan.",
    "examples": [
     {
      "jp": "コーヒー、のむ？",
      "romaji": "koohii, nomu?",
      "arti": "Mau minum kopi?"
     },
     {
      "jp": "うん、のむ。",
      "romaji": "un, nomu.",
      "arti": "Iya, mau."
     },
     {
      "jp": "ううん、いらない。",
      "romaji": "uun, iranai.",
      "arti": "Nggak, nggak perlu."
     },
     {
      "jp": "あした ひま？",
      "romaji": "ashita hima?",
      "arti": "Besok senggang?"
     }
    ]
   },
   {
    "pattern": "Partikel dihilangkan",
    "note": "Dalam percakapan santai, partikel は, を, へ sering dihilangkan. Perbandingan sopan → biasa: かきます/かきません → かく/かかない; かきました → かいた; たかいです → たかい; たかかったです → たかかった; ひまです → ひまだ; ひまでした → ひまだった; あめです → あめだ; あめでした → あめだった.",
    "examples": [
     {
      "jp": "ごはん、たべた？",
      "romaji": "gohan, tabeta?",
      "arti": "Sudah makan?"
     },
     {
      "jp": "ぼく、あした ジャカルタ いく。",
      "romaji": "boku, ashita jakaruta iku.",
      "arti": "Aku besok ke Jakarta."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "あした みんなで うみへ いくけど、いっしょに いかない？",
    "romaji": "ashita minna de umi e iku kedo, issho ni ikanai?",
    "arti": "Besok kami semua mau ke pantai, ikut nggak?"
   },
   {
    "speaker": "B",
    "jp": "いいね。なんじに あう？",
    "romaji": "iine. nanji ni au?",
    "arti": "Asyik. Ketemu jam berapa?"
   },
   {
    "speaker": "A",
    "jp": "9じに えきの まえ。",
    "romaji": "9ji ni eki no mae.",
    "arti": "Jam 9 di depan stasiun."
   },
   {
    "speaker": "B",
    "jp": "うん、わかった。",
    "romaji": "un, wakatta.",
    "arti": "Oke, siap."
   }
  ],
  "latihan": [
   "Ubah ke bentuk biasa: たべませんでした",
   "Ubah ke bentuk biasa: しずかでした",
   "Ubah ke bentuk biasa: いきたいです"
  ],
  "jawaban": [
   "たべなかった (tabenakatta)",
   "しずか だった (shizuka datta)",
   "いきたい (ikitai)"
  ]
 },
 {
  "bab": 21,
  "title": "Pendapat dan Kutipan",
  "subtitle": "Menyampaikan pendapat dan perkataan orang lain.",
  "vocab": [
   {
    "jp": "おもいます",
    "romaji": "omoimasu",
    "arti": "berpikir / menurut saya"
   },
   {
    "jp": "いいます",
    "romaji": "iimasu",
    "arti": "berkata"
   },
   {
    "jp": "たります",
    "romaji": "tarimasu",
    "arti": "cukup"
   },
   {
    "jp": "かちます まけます",
    "romaji": "kachimasu / makemasu",
    "arti": "menang / kalah"
   },
   {
    "jp": "やくに たちます",
    "romaji": "yaku ni tachimasu",
    "arti": "berguna"
   },
   {
    "jp": "ふべん（な）",
    "romaji": "fuben(na)",
    "arti": "tidak praktis"
   },
   {
    "jp": "おなじ",
    "romaji": "onaji",
    "arti": "sama"
   },
   {
    "jp": "すごい",
    "romaji": "sugoi",
    "arti": "hebat"
   },
   {
    "jp": "しあい",
    "romaji": "shiai",
    "arti": "pertandingan"
   },
   {
    "jp": "いけん",
    "romaji": "iken",
    "arti": "pendapat"
   },
   {
    "jp": "ニュース",
    "romaji": "nyuusu",
    "arti": "berita"
   },
   {
    "jp": "たぶん",
    "romaji": "tabun",
    "arti": "mungkin"
   },
   {
    "jp": "きっと",
    "romaji": "kitto",
    "arti": "pasti"
   },
   {
    "jp": "ほんとうに",
    "romaji": "hontou ni",
    "arti": "sungguh"
   },
   {
    "jp": "もちろん",
    "romaji": "mochiron",
    "arti": "tentu saja"
   }
  ],
  "pola": [
   {
    "pattern": "[bentuk biasa] と おもいます",
    "note": "\"Saya pikir ~\". Untuk な-adj dan N, tambahkan だ.",
    "examples": [
     {
      "jp": "あしたは あめが ふると おもいます。",
      "romaji": "ashita wa ame ga furu to omoimasu.",
      "arti": "Saya pikir besok akan hujan."
     },
     {
      "jp": "たなかさんは もう かえったと おもいます。",
      "romaji": "tanakasan wa mou kaetta to omoimasu.",
      "arti": "Saya pikir Tanaka-san sudah pulang."
     },
     {
      "jp": "この まちは べんりだと おもいます。",
      "romaji": "kono machi wa benri da to omoimasu.",
      "arti": "Menurut saya kota ini praktis."
     }
    ]
   },
   {
    "pattern": "N に ついて どう おもいますか",
    "note": "Menanyakan pendapat tentang N.",
    "examples": [
     {
      "jp": "にほんの でんしゃに ついて どう おもいますか。",
      "romaji": "nihon no densha ni tsuite dou omoimasu ka.",
      "arti": "Bagaimana pendapat Anda tentang kereta di Jepang?"
     },
     {
      "jp": "とても べんりだと おもいます。",
      "romaji": "totemo benri da to omoimasu.",
      "arti": "Saya pikir sangat praktis."
     }
    ]
   },
   {
    "pattern": "「～」と いいました / [biasa] と いいました",
    "note": "Kutipan langsung dan tidak langsung.",
    "examples": [
     {
      "jp": "せんせいは「あした テストが あります」と いいました。",
      "romaji": "sensei wa\"ashita tesuto ga arimasu\" to iimashita.",
      "arti": "Guru berkata, \"Besok ada tes.\""
     },
     {
      "jp": "リナさんは あした こないと いいました。",
      "romaji": "rinasan wa ashita konai to iimashita.",
      "arti": "Rina-san bilang besok tidak datang."
     }
    ]
   },
   {
    "pattern": "[biasa] でしょう？",
    "note": "Meminta persetujuan: \"... kan?\" (な-adj / N tanpa だ).",
    "examples": [
     {
      "jp": "あしたの パーティーに いくでしょう？",
      "romaji": "ashita no paatii ni iku deshou?",
      "arti": "Besok kamu ke pesta, kan?"
     },
     {
      "jp": "ええ、いきます。",
      "romaji": "ee, ikimasu.",
      "arti": "Ya, saya pergi."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "きのうの サッカーの しあい、みましたか。",
    "romaji": "kinou no sakkaa no shiai, mimashita ka.",
    "arti": "Sudah nonton pertandingan sepak bola kemarin?"
   },
   {
    "speaker": "B",
    "jp": "ええ。インドネシアが かちましたね。すごいと おもいました。",
    "romaji": "ee. indoneshia ga kachimashita ne. sugoi to omoimashita.",
    "arti": "Ya. Indonesia menang ya. Saya pikir hebat."
   },
   {
    "speaker": "A",
    "jp": "つぎの しあいも きっと かつと おもいます。",
    "romaji": "tsugi no shiai mo kitto katsu to omoimasu.",
    "arti": "Saya pikir pertandingan berikutnya pasti menang juga."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Saya pikir bahasa Jepang menarik.\"",
   "Terjemahkan: \"Tanaka-san bilang besok sibuk.\"",
   "Terjemahkan: \"Saya pikir dia tidak akan datang.\""
  ],
  "jawaban": [
   "にほんごは おもしろいと おもいます。 (nihongo wa omoshiroi to omoimasu.)",
   "たなかさんは あした いそがしいと いいました。 (tanakasan wa ashita isogashii to iimashita.)",
   "かれは こないと おもいます。 (kare wa konai to omoimasu.)"
  ]
 },
 {
  "bab": 22,
  "title": "Kalimat Penjelas Kata Benda",
  "subtitle": "Menjelaskan kata benda dengan kalimat (anak kalimat).",
  "vocab": [
   {
    "jp": "きます（シャツを）",
    "romaji": "kimasu(shatsu o)",
    "arti": "memakai (baju atasan)"
   },
   {
    "jp": "はきます",
    "romaji": "hakimasu",
    "arti": "memakai (celana, sepatu)"
   },
   {
    "jp": "かぶります",
    "romaji": "kaburimasu",
    "arti": "memakai (topi)"
   },
   {
    "jp": "かけます（めがねを）",
    "romaji": "kakemasu(megane o)",
    "arti": "memakai (kacamata)"
   },
   {
    "jp": "うまれます",
    "romaji": "umaremasu",
    "arti": "lahir"
   },
   {
    "jp": "コート",
    "romaji": "kooto",
    "arti": "mantel"
   },
   {
    "jp": "セーター",
    "romaji": "seetaa",
    "arti": "sweter"
   },
   {
    "jp": "ぼうし",
    "romaji": "boushi",
    "arti": "topi"
   },
   {
    "jp": "めがね",
    "romaji": "megane",
    "arti": "kacamata"
   },
   {
    "jp": "ケーキ",
    "romaji": "keeki",
    "arti": "kue"
   },
   {
    "jp": "おべんとう",
    "romaji": "obentou",
    "arti": "bekal makan"
   },
   {
    "jp": "アパート",
    "romaji": "apaato",
    "arti": "apartemen"
   },
   {
    "jp": "やちん",
    "romaji": "yachin",
    "arti": "uang sewa"
   },
   {
    "jp": "ようじ",
    "romaji": "youji",
    "arti": "urusan / keperluan"
   },
   {
    "jp": "おめでとう ございます",
    "romaji": "omedetou gozaimasu",
    "arti": "selamat"
   }
  ],
  "pola": [
   {
    "pattern": "[kalimat bentuk biasa] + N",
    "note": "Dalam bahasa Jepang, keterangan diletakkan SEBELUM kata benda (kebalikan bahasa Indonesia: \"N yang ...\").",
    "examples": [
     {
      "jp": "これは わたしが とった しゃしんです。",
      "romaji": "kore wa watashi ga totta shashin desu.",
      "arti": "Ini foto yang saya ambil."
     },
     {
      "jp": "あそこで しんぶんを よんで いる ひとは たなかさんです。",
      "romaji": "asoko de shinbun o yonde iru hito wa tanakasan desu.",
      "arti": "Orang yang sedang membaca koran di sana adalah Tanaka-san."
     },
     {
      "jp": "めがねを かけて いる ひとは だれですか。",
      "romaji": "megane o kakete iru hito wa dare desu ka.",
      "arti": "Orang yang memakai kacamata itu siapa?"
     }
    ]
   },
   {
    "pattern": "Subjek anak kalimat memakai が",
    "note": "は diganti が di dalam anak kalimat.",
    "examples": [
     {
      "jp": "リナさんが つくった ケーキは おいしいです。",
      "romaji": "rinasan ga tsukutta keeki wa oishii desu.",
      "arti": "Kue yang dibuat Rina-san enak."
     },
     {
      "jp": "わたしが うまれた ところは ちいさい まちです。",
      "romaji": "watashi ga umareta tokoro wa chiisai machi desu.",
      "arti": "Tempat saya lahir adalah kota kecil."
     }
    ]
   },
   {
    "pattern": "V-る + じかん / やくそく / ようじ",
    "note": "",
    "examples": [
     {
      "jp": "あさごはんを たべる じかんが ありません。",
      "romaji": "asagohan o taberu jikan ga arimasen.",
      "arti": "Tidak ada waktu untuk makan pagi."
     },
     {
      "jp": "ともだちと あう やくそくが あります。",
      "romaji": "tomodachi to au yakusoku ga arimasu.",
      "arti": "Saya ada janji bertemu teman."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "どんな アパートが いいですか。",
    "romaji": "donna apaato ga ii desu ka.",
    "arti": "Apartemen seperti apa yang Anda inginkan?"
   },
   {
    "speaker": "B",
    "jp": "えきから ちかくて、やちんが やすい アパートが いいです。",
    "romaji": "eki kara chikakute, yachin ga yasui apaato ga ii desu.",
    "arti": "Apartemen yang dekat dari stasiun dan sewanya murah."
   },
   {
    "speaker": "A",
    "jp": "この アパートは どうですか。",
    "romaji": "kono apaato wa dou desu ka.",
    "arti": "Bagaimana dengan apartemen ini?"
   }
  ],
  "latihan": [
   "Terjemahkan: \"Ini buku yang saya beli kemarin.\"",
   "Terjemahkan: \"Orang yang memakai topi itu guru saya.\"",
   "Terjemahkan: \"Saya tidak punya waktu untuk belajar.\""
  ],
  "jawaban": [
   "これは きのう わたしが かった ほんです。 (kore wa kinou watashi ga katta hon desu.)",
   "ぼうしを かぶって いる ひとは わたしの せんせいです。 (boushi o kabutte iru hito wa watashi no sensei desu.)",
   "べんきょうする じかんが ありません。 (benkyousuru jikan ga arimasen.)"
  ]
 },
 {
  "bab": 23,
  "title": "Ketika dan Jika (とき・と)",
  "subtitle": "Menyatakan waktu kejadian dan akibat yang pasti.",
  "vocab": [
   {
    "jp": "ききます（せんせいに",
    "romaji": "） kikimasu(sensei ni)",
    "arti": "bertanya"
   },
   {
    "jp": "まわします",
    "romaji": "mawashimasu",
    "arti": "memutar"
   },
   {
    "jp": "おします",
    "romaji": "oshimasu",
    "arti": "menekan"
   },
   {
    "jp": "さわります（Nに）",
    "romaji": "sawarimasu(N ni)",
    "arti": "menyentuh"
   },
   {
    "jp": "でます（おつりが）",
    "romaji": "demasu(otsuri ga)",
    "arti": "keluar (uang kembalian)"
   },
   {
    "jp": "あるきます",
    "romaji": "arukimasu",
    "arti": "berjalan"
   },
   {
    "jp": "わたります（はしを）",
    "romaji": "watarimasu(hashi o)",
    "arti": "menyeberang"
   },
   {
    "jp": "まがります（みぎへ）",
    "romaji": "magarimasu(migi e)",
    "arti": "berbelok"
   },
   {
    "jp": "さびしい",
    "romaji": "sabishii",
    "arti": "kesepian"
   },
   {
    "jp": "おゆ",
    "romaji": "oyu",
    "arti": "air panas"
   },
   {
    "jp": "みち",
    "romaji": "michi",
    "arti": "jalan"
   },
   {
    "jp": "こうさてん",
    "romaji": "kousaten",
    "arti": "perempatan"
   },
   {
    "jp": "しんごう",
    "romaji": "shingou",
    "arti": "lampu lalu lintas"
   },
   {
    "jp": "かど",
    "romaji": "kado",
    "arti": "sudut / tikungan"
   },
   {
    "jp": "はし",
    "romaji": "hashi",
    "arti": "jembatan"
   },
   {
    "jp": "～め",
    "romaji": "~me",
    "arti": "ke- (urutan)"
   }
  ],
  "pola": [
   {
    "pattern": "[V biasa / い-adj / な-adj な / N の] とき、～",
    "note": "\"Ketika ~\".",
    "examples": [
     {
      "jp": "ひまな とき、えいがを みます。",
      "romaji": "hima na toki, eiga o mimasu.",
      "arti": "Ketika senggang, saya menonton film."
     },
     {
      "jp": "こどもの とき、よく うみで およぎました。",
      "romaji": "kodomo no toki, yoku umi de oyogimashita.",
      "arti": "Ketika kecil, saya sering berenang di laut."
     },
     {
      "jp": "さびしい とき、かぞくに でんわします。",
      "romaji": "sabishii toki, kazoku ni denwashimasu.",
      "arti": "Ketika kesepian, saya menelepon keluarga."
     }
    ]
   },
   {
    "pattern": "V-る とき vs V-た とき",
    "note": "V-る とき: sebelum kegiatan selesai. V-た とき: setelah kegiatan selesai.",
    "examples": [
     {
      "jp": "くにへ かえる とき、かばんを かいました。",
      "romaji": "kuni e kaeru toki, kaban o kaimashita.",
      "arti": "Waktu akan pulang kampung, saya membeli tas (sebelum berangkat)."
     },
     {
      "jp": "くにへ かえった とき、ともだちに あいました。",
      "romaji": "kuni e kaetta toki, tomodachi ni aimashita.",
      "arti": "Waktu sudah pulang kampung, saya bertemu teman."
     }
    ]
   },
   {
    "pattern": "V-る と、～",
    "note": "\"Kalau / setiap kali ~, (pasti) ~\". Untuk akibat yang otomatis atau petunjuk arah.",
    "examples": [
     {
      "jp": "この ボタンを おすと、おつりが でます。",
      "romaji": "kono botan o osu to, otsuri ga demasu.",
      "arti": "Kalau menekan tombol ini, kembalian akan keluar."
     },
     {
      "jp": "みぎへ まがると、ぎんこうが あります。",
      "romaji": "migi e magaru to, ginkou ga arimasu.",
      "arti": "Kalau belok ke kanan, ada bank."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "すみません、としょかんは どこですか。",
    "romaji": "sumimasen, toshokan wa doko desu ka.",
    "arti": "Permisi, perpustakaan di mana?"
   },
   {
    "speaker": "B",
    "jp": "この みちを まっすぐ いって、2つめの かどを ひだりへ まがると、みぎに あります。",
    "romaji": "kono michi o massugu itte,2tsume no kado o hidari e magaru to, migi ni arimasu.",
    "arti": "Jalan lurus di jalan ini, lalu kalau belok kiri di tikungan kedua, ada di sebelah kanan."
   },
   {
    "speaker": "A",
    "jp": "どうも ありがとう ございます。",
    "romaji": "doumo arigatou gozaimasu.",
    "arti": "Terima kasih banyak."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Ketika sakit, saya pergi ke rumah sakit.\"",
   "Terjemahkan: \"Kalau memutar ini, suaranya jadi besar.\"",
   "Terjemahkan: \"Ketika muda, saya tinggal di Bali.\""
  ],
  "jawaban": [
   "びょうきの とき、びょういんへ いきます。 (byouki no toki, byouin e ikimasu.)",
   "これを まわすと、おとが おおきく なります。 (kore o mawasu to, oto ga ookiku narimasu.)",
   "わかい とき、バリに すんで いました。 (wakai toki, bari ni sunde imashita.)"
  ]
 },
 {
  "bab": 24,
  "title": "Memberi dan Menerima Bantuan",
  "subtitle": "Menyatakan bantuan yang diberikan dan diterima.",
  "vocab": [
   {
    "jp": "くれます",
    "romaji": "kuremasu",
    "arti": "memberi (kepada saya)"
   },
   {
    "jp": "つれて いきます",
    "romaji": "tsurete ikimasu",
    "arti": "mengajak / membawa (orang) pergi"
   },
   {
    "jp": "つれて きます",
    "romaji": "tsurete kimasu",
    "arti": "membawa (orang) datang"
   },
   {
    "jp": "おくります（ひとを）",
    "romaji": "okurimasu(hito o)",
    "arti": "mengantar (orang)"
   },
   {
    "jp": "しょうかいします",
    "romaji": "shoukaishimasu",
    "arti": "memperkenalkan"
   },
   {
    "jp": "あんないします",
    "romaji": "annaishimasu",
    "arti": "memandu"
   },
   {
    "jp": "せつめいします",
    "romaji": "setsumeishimasu",
    "arti": "menjelaskan"
   },
   {
    "jp": "いれます（コーヒーを",
    "romaji": "） iremasu(koohii o)",
    "arti": "membuat (kopi / teh)"
   },
   {
    "jp": "じゅんび",
    "romaji": "junbi",
    "arti": "persiapan"
   },
   {
    "jp": "ひっこし",
    "romaji": "hikkoshi",
    "arti": "pindahan rumah"
   },
   {
    "jp": "おかし",
    "romaji": "okashi",
    "arti": "kue / camilan"
   },
   {
    "jp": "じぶんで",
    "romaji": "jibun de",
    "arti": "sendiri"
   },
   {
    "jp": "ほかに",
    "romaji": "hoka ni",
    "arti": "selain itu"
   },
   {
    "jp": "ぜんぶ",
    "romaji": "zenbu",
    "arti": "semua"
   }
  ],
  "pola": [
   {
    "pattern": "[orang] は わたしに N を くれます",
    "note": "くれます: orang lain memberi KEPADA SAYA (atau keluarga saya). あげます: saya memberi kepada orang lain.",
    "examples": [
     {
      "jp": "ははは わたしに セーターを くれました。",
      "romaji": "haha wa watashi ni seetaa o kuremashita.",
      "arti": "Ibu memberi saya sweter."
     },
     {
      "jp": "ともだちが おかしを くれました。",
      "romaji": "tomodachi ga okashi o kuremashita.",
      "arti": "Teman memberi saya camilan."
     }
    ]
   },
   {
    "pattern": "V-て あげます",
    "note": "Saya melakukan sesuatu untuk orang lain. Hati-hati: kurang sopan jika dipakai langsung ke atasan.",
    "examples": [
     {
      "jp": "わたしは ともだちに ほんを かして あげました。",
      "romaji": "watashi wa tomodachi ni hon o kashite agemashita.",
      "arti": "Saya meminjamkan buku kepada teman."
     }
    ]
   },
   {
    "pattern": "V-て もらいます",
    "note": "Saya menerima bantuan dari orang lain.",
    "examples": [
     {
      "jp": "わたしは たなかさんに えきまで おくって もらいました。",
      "romaji": "watashi wa tanakasan ni eki made okutte moraimashita.",
      "arti": "Saya diantar Tanaka-san sampai stasiun."
     }
    ]
   },
   {
    "pattern": "V-て くれます",
    "note": "Orang lain melakukan sesuatu untuk saya. Ungkapan Arah Contoh わたしは リナさんに はなを あげます saya → orang lain あげました わたしは リナさんに はなを もらいます saya ← orang lain (saya subjek) もらいました リナさんは わたしに はなを くれます orang lain → saya (orang lain subjek) くれました",
    "examples": [
     {
      "jp": "リナさんは にほんの りょうりを おしえて くれました。",
      "romaji": "rinasan wa nihon no ryouri o oshiete kuremashita.",
      "arti": "Rina-san mengajari saya masakan Jepang."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "ひっこしは もう おわりましたか。",
    "romaji": "hikkoshi wa mou owarimashita ka.",
    "arti": "Pindahannya sudah selesai?"
   },
   {
    "speaker": "B",
    "jp": "ええ。ともだちが てつだって くれましたから、はやく おわりました。",
    "romaji": "ee. tomodachi ga tetsudatte kuremashita kara, hayaku owarimashita.",
    "arti": "Ya. Karena teman membantu saya, cepat selesai."
   },
   {
    "speaker": "A",
    "jp": "よかったですね。",
    "romaji": "yokatta desu ne.",
    "arti": "Syukurlah."
   }
  ],
  "latihan": [
   "Pilih: ともだちが わたしに プレゼントを（あげました／くれました）。",
   "Terjemahkan: \"Saya diajari bahasa Jepang oleh Tanaka-san.\"",
   "Terjemahkan: \"Teman membuatkan saya kopi.\""
  ],
  "jawaban": [
   "くれました (kuremashita)",
   "わたしは たなかさんに にほんごを おしえて もらいました。 (watashi wa tanakasan ni nihongo o oshiete moraimashita.)",
   "ともだちが コーヒーを いれて くれました。 (tomodachi ga koohii o irete kuremashita.)"
  ]
 },
 {
  "bab": 25,
  "title": "Jika dan Meskipun (たら・ても)",
  "subtitle": "Menyatakan pengandaian dan perlawanan.",
  "vocab": [
   {
    "jp": "かんがえます",
    "romaji": "kangaemasu",
    "arti": "berpikir / mempertimbangkan"
   },
   {
    "jp": "つきます（えきに）",
    "romaji": "tsukimasu(eki ni)",
    "arti": "tiba"
   },
   {
    "jp": "りゅうがくします",
    "romaji": "ryuugakushimasu",
    "arti": "belajar di luar negeri"
   },
   {
    "jp": "としを とります",
    "romaji": "toshi o torimasu",
    "arti": "bertambah tua"
   },
   {
    "jp": "いなか",
    "romaji": "inaka",
    "arti": "desa / kampung"
   },
   {
    "jp": "たいしかん",
    "romaji": "taishikan",
    "arti": "kedutaan besar"
   },
   {
    "jp": "チャンス",
    "romaji": "chansu",
    "arti": "kesempatan"
   },
   {
    "jp": "～おく",
    "romaji": "~oku",
    "arti": "~ ratus juta"
   },
   {
    "jp": "もし",
    "romaji": "moshi",
    "arti": "seandainya"
   },
   {
    "jp": "いくら",
    "romaji": "ikura",
    "arti": "berapa pun (+ ても)"
   },
   {
    "jp": "てんきん",
    "romaji": "tenkin",
    "arti": "mutasi kerja"
   },
   {
    "jp": "がんばります",
    "romaji": "ganbarimasu",
    "arti": "berusaha keras"
   },
   {
    "jp": "おせわに なりました",
    "romaji": "osewa ni narimashita",
    "arti": "terima kasih atas bantuannya selama ini"
   }
  ],
  "pola": [
   {
    "pattern": "[bentuk biasa lampau] ら、～ (jika)",
    "note": "V-たら, い-adj かったら, な-adj / N だったら.",
    "examples": [
     {
      "jp": "おかねが あったら、りょこうします。",
      "romaji": "okane ga attara, ryokoushimasu.",
      "arti": "Kalau punya uang, saya akan berwisata."
     },
     {
      "jp": "あめが ふったら、いきません。",
      "romaji": "ame ga futtara, ikimasen.",
      "arti": "Kalau hujan, saya tidak pergi."
     },
     {
      "jp": "ひまだったら、てつだって ください。",
      "romaji": "hima dattara, tetsudatte kudasai.",
      "arti": "Kalau senggang, tolong bantu saya."
     },
     {
      "jp": "やすかったら、かいます。",
      "romaji": "yasukattara, kaimasu.",
      "arti": "Kalau murah, saya beli."
     }
    ]
   },
   {
    "pattern": "V-たら (setelah, pasti terjadi)",
    "note": "\"Begitu / setelah ~\" untuk hal yang pasti akan terjadi.",
    "examples": [
     {
      "jp": "10じに なったら、でかけましょう。",
      "romaji": "10ji ni nattara, dekakemashou.",
      "arti": "Kalau sudah jam 10, ayo berangkat."
     },
     {
      "jp": "うちへ かえったら、すぐ シャワーを あびます。",
      "romaji": "uchi e kaettara, sugu shawaa o abimasu.",
      "arti": "Begitu sampai di rumah, saya langsung mandi."
     }
    ]
   },
   {
    "pattern": "V-ても ／ い-adj くても ／ な-adj・N でも",
    "note": "\"Meskipun ~\".",
    "examples": [
     {
      "jp": "あめが ふっても、いきます。",
      "romaji": "ame ga futte mo, ikimasu.",
      "arti": "Meskipun hujan, saya tetap pergi."
     },
     {
      "jp": "やすくても、かいません。",
      "romaji": "yasukute mo, kaimasen.",
      "arti": "Meskipun murah, saya tidak beli."
     },
     {
      "jp": "にちようびでも、はたらきます。",
      "romaji": "nichiyoubi demo, hatarakimasu.",
      "arti": "Meskipun hari Minggu, saya tetap bekerja."
     }
    ]
   },
   {
    "pattern": "もし ～たら ／ いくら ～ても",
    "note": "もし menegaskan pengandaian; いくら menegaskan \"sekeras apa pun\".",
    "examples": [
     {
      "jp": "もし 1おくえん あったら、なにを しますか。",
      "romaji": "moshi 1okuen attara, nani o shimasu ka.",
      "arti": "Seandainya punya 100 juta yen, apa yang akan Anda lakukan?"
     },
     {
      "jp": "いくら かんがえても、わかりません。",
      "romaji": "ikura kangaete mo, wakarimasen.",
      "arti": "Sekeras apa pun saya pikir, tetap tidak mengerti."
     }
    ]
   }
  ],
  "percakapan": [
   {
    "speaker": "A",
    "jp": "らいげつ にほんへ りゅうがくします。",
    "romaji": "raigetsu nihon e ryuugakushimasu.",
    "arti": "Bulan depan saya akan belajar ke Jepang."
   },
   {
    "speaker": "B",
    "jp": "そうですか。にほんに ついたら、メールを くださいね。",
    "romaji": "sou desu ka. nihon ni tsuitara, meeru o kudasai ne.",
    "arti": "Oh begitu. Kalau sudah sampai di Jepang, kirimi saya email ya."
   },
   {
    "speaker": "A",
    "jp": "はい。いろいろ おせわに なりました。",
    "romaji": "hai. iroiro osewa ni narimashita.",
    "arti": "Baik. Terima kasih atas segala bantuannya."
   },
   {
    "speaker": "B",
    "jp": "がんばって くださいね。",
    "romaji": "ganbatte kudasai ne.",
    "arti": "Semangat ya."
   }
  ],
  "latihan": [
   "Terjemahkan: \"Kalau besok cerah, ayo pergi ke laut.\"",
   "Terjemahkan: \"Meskipun mahal, saya ingin membelinya.\"",
   "Terjemahkan: \"Seandainya ke Jepang, saya ingin melihat Gunung Fuji.\""
  ],
  "jawaban": [
   "あした はれたら、うみへ いきましょう。 (ashita haretara, umi e ikimashou.)",
   "たかくても、かいたいです。 (takakute mo, kaitai desu.)",
   "もし にほんへ いったら、ふじさんを みたいです。 (moshi nihon e ittara, fujisan o mitai desu.)"
  ]
 }
];
