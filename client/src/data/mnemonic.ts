// Jembatan ingatan (mnemonic) tiap huruf dasar: objek yang bentuknya
// mirip hurufnya, digambar sebagai ilustrasi garis di latar flashcard
// (lihat client/src/mnemonic-art.tsx). Dakuon memakai gambar huruf
// dasarnya, yōon memakai huruf pertamanya.

export type MnemonicIcon =
  | "anchor" | "armchair" | "axe" | "balloon" | "ban" | "bird" | "bow"
  | "bridge" | "bucket" | "cake" | "cat" | "chevron" | "cloud-rain"
  | "compass" | "cross" | "door" | "equal" | "eye" | "ferris" | "fish" | "flag"
  | "footprints" | "frown" | "globe" | "hand" | "hook" | "house" | "key"
  | "ladder" | "leaf" | "moon" | "mountain" | "mountain-snow" | "person"
  | "rabbit" | "rainbow" | "refresh" | "rod" | "route" | "rows" | "sailboat"
  | "scale" | "scissors" | "shirt" | "slash" | "smile" | "snail" | "snow"
  | "soup" | "spool" | "square" | "swords" | "target" | "tent" | "tent-tree"
  | "tornado" | "tree" | "trend" | "triangle" | "tv" | "utensils" | "waves"
  | "wheat" | "wine" | "x" | "yo-yo" | "zap";

export type MnemonicTone = "coral" | "sky" | "teal" | "leaf" | "gold" | "violet";

export type Mnemonic = { icon: MnemonicIcon; tone: MnemonicTone; text: string };

const HIRAGANA_MNEMONIC: Record<string, Mnemonic> = {
  "あ": { icon: "ferris", tone: "coral", text: "Bianglala: palang menyilang, lingkaran di kanan bawah — a." },
  "い": { icon: "utensils", tone: "sky", text: "Dua sumpit melengkung berdampingan — i." },
  "う": { icon: "rabbit", tone: "violet", text: "Telinga kelinci terkulai membuka ke kiri — u." },
  "え": { icon: "bird", tone: "sky", text: "Leher angsa berzigzag turun — e." },
  "お": { icon: "balloon", tone: "coral", text: "Balon dengan tali melingkar di bawahnya — o." },
  "か": { icon: "sailboat", tone: "teal", text: "Layar perahu miring dengan coretan kecil di kanan — ka." },
  "き": { icon: "key", tone: "gold", text: "Kunci: dua garis gigi dan lengkungan pegangannya — ki (key)." },
  "く": { icon: "chevron", tone: "violet", text: "Paruh terbuka berbentuk tanda < — ku." },
  "け": { icon: "bucket", tone: "sky", text: "Ember dengan gagang tegak di kanan — ke." },
  "こ": { icon: "fish", tone: "teal", text: "Dua ikan koi berenang sejajar — ko." },
  "さ": { icon: "rod", tone: "sky", text: "Kail pancing menyilang garis air — sa." },
  "し": { icon: "hook", tone: "teal", text: "Kail pancing melengkung ke atas — shi." },
  "す": { icon: "tornado", tone: "violet", text: "Tali melingkar di ujung tiang — su." },
  "せ": { icon: "globe", tone: "sky", text: "Garis khatulistiwa menyilang bumi — se." },
  "そ": { icon: "zap", tone: "gold", text: "Petir berzigzag dari atas ke bawah — so." },
  "た": { icon: "ladder", tone: "leaf", text: "Tangga kecil dengan dua kaki melengkung — ta." },
  "ち": { icon: "cake", tone: "coral", text: "Potongan keju yang melingkar — chi (cheese)." },
  "つ": { icon: "waves", tone: "sky", text: "Ombak besar berbentuk C — tsu." },
  "て": { icon: "hand", tone: "coral", text: "Telapak tangan melengkung — te berarti tangan." },
  "と": { icon: "footprints", tone: "violet", text: "Jari kaki dengan coretan kecil di kanan — to (toe)." },
  "な": { icon: "spool", tone: "gold", text: "Simpul tali melingkar di kanan bawah — na." },
  "に": { icon: "person", tone: "leaf", text: "Lutut menekuk: garis atas, tiang kiri, garis bawah — ni (knee)." },
  "ぬ": { icon: "soup", tone: "coral", text: "Mi melingkar menyilang — nu (noodle)." },
  "ね": { icon: "cat", tone: "violet", text: "Ekor kucing melingkar di kanan bawah — ne (neko)." },
  "の": { icon: "ban", tone: "coral", text: "Tanda dilarang: lingkaran dicoret miring — no." },
  "は": { icon: "flag", tone: "teal", text: "Tiang kiri, palang tengah, lingkaran di kanan bawah — ha." },
  "ひ": { icon: "smile", tone: "gold", text: "Senyuman lebar yang gembira — hi." },
  "ふ": { icon: "mountain-snow", tone: "sky", text: "Gunung Fuji: puncak kecil dan lereng melengkung — fu." },
  "へ": { icon: "mountain", tone: "leaf", text: "Atap gunung yang runcing — he." },
  "ほ": { icon: "tree", tone: "leaf", text: "Pohon dengan lingkaran buah di kanan bawah — ho." },
  "ま": { icon: "target", tone: "coral", text: "Target melingkar di bawah dua garis — ma." },
  "み": { icon: "waves", tone: "teal", text: "Dua gelombang air melingkar — mi (mizu)." },
  "む": { icon: "snail", tone: "leaf", text: "Siput melingkar dengan antena kecil di kanan — mu." },
  "め": { icon: "eye", tone: "sky", text: "Bola mata melingkar dicoret miring — me berarti mata." },
  "も": { icon: "anchor", tone: "teal", text: "Jangkar dengan dua palang di atasnya — mo." },
  "や": { icon: "bow", tone: "coral", text: "Busur panah yang ditarik — ya berarti anak panah." },
  "ゆ": { icon: "fish", tone: "teal", text: "Ikan melingkar menyilang tiang — yu." },
  "よ": { icon: "yo-yo", tone: "gold", text: "Yo-yo: garis di atas, tali melingkar di bawah — yo." },
  "ら": { icon: "rabbit", tone: "violet", text: "Kelinci melompat turun melengkung — ra (rabbit)." },
  "り": { icon: "wheat", tone: "gold", text: "Dua batang padi tegak berdampingan — ri (rice)." },
  "る": { icon: "refresh", tone: "teal", text: "Pusaran air melingkar di bawah — ru." },
  "れ": { icon: "footprints", tone: "leaf", text: "Kaki melangkah melengkung ke kanan — re." },
  "ろ": { icon: "route", tone: "sky", text: "Jalan berzigzag menurun — ro." },
  "わ": { icon: "bird", tone: "violet", text: "Angsa berleher melingkar ke kanan — wa." },
  "を": { icon: "refresh", tone: "violet", text: "Pusaran di bawah palang, dibaca o saja." },
  "ん": { icon: "bridge", tone: "sky", text: "Jembatan melengkung dengan lengkungan kecil — n." },
};

const KATAKANA_MNEMONIC: Record<string, Mnemonic> = {
  "ア": { icon: "axe", tone: "coral", text: "Kapak: mata mendatar, gagang miring turun — a." },
  "イ": { icon: "person", tone: "sky", text: "Orang berjalan miring ke depan — i." },
  "ウ": { icon: "house", tone: "gold", text: "Atap rumah dengan tiang di kiri — u." },
  "エ": { icon: "equal", tone: "violet", text: "Balok huruf I: atas, tiang, bawah — e." },
  "オ": { icon: "cross", tone: "coral", text: "Salib dengan kaki miring ke kiri bawah — o." },
  "カ": { icon: "swords", tone: "teal", text: "Pedang disilangkan garis miring — ka." },
  "キ": { icon: "key", tone: "gold", text: "Kunci bersudut tajam — ki (key)." },
  "ク": { icon: "hook", tone: "sky", text: "Kait bersudut membuka ke kiri — ku." },
  "ケ": { icon: "cake", tone: "coral", text: "Potongan kue bersudut — ke (keeki)." },
  "コ": { icon: "compass", tone: "violet", text: "Penggaris siku membentuk sudut kotak — ko." },
  "サ": { icon: "leaf", tone: "leaf", text: "Tiga ranting daun menyilang tiang — sa." },
  "シ": { icon: "smile", tone: "gold", text: "Wajah tersenyum: dua titik, lengkungan naik — shi." },
  "ス": { icon: "snow", tone: "sky", text: "Pemain ski menyilang menuruni lereng — su." },
  "セ": { icon: "armchair", tone: "violet", text: "Kursi menyamping bersandaran tegak — se." },
  "ソ": { icon: "cloud-rain", tone: "sky", text: "Tetes hujan jatuh turun ke kiri — so." },
  "タ": { icon: "moon", tone: "gold", text: "Bulan sabit bersudut dengan coretan — ta." },
  "チ": { icon: "scale", tone: "teal", text: "Timbangan: palang atas, tiang, alas bawah — chi." },
  "ツ": { icon: "frown", tone: "violet", text: "Wajah sedih: lengkungannya turun, beda dari シ — tsu." },
  "テ": { icon: "tv", tone: "sky", text: "Antena televisi di atas tiang — te (terebi)." },
  "ト": { icon: "door", tone: "coral", text: "Tiang pintu dengan pegangan kecil ke kanan — to." },
  "ナ": { icon: "cross", tone: "teal", text: "Salib miring: palang mendatar, tiang diagonal — na." },
  "ニ": { icon: "equal", tone: "sky", text: "Tanda sama dengan, dua garis sejajar — ni." },
  "ヌ": { icon: "scissors", tone: "coral", text: "Gunting yang bilahnya menyilang — nu." },
  "ネ": { icon: "shirt", tone: "violet", text: "Dasi dengan dua ujung menyebar — ne (nekutai)." },
  "ノ": { icon: "slash", tone: "teal", text: "Lereng miring dari kanan atas — no." },
  "ハ": { icon: "tent", tone: "leaf", text: "Tenda: dua sisi miring bertemu di atas — ha." },
  "ヒ": { icon: "armchair", tone: "gold", text: "Kursi bersudut dengan alas melengkung — hi." },
  "フ": { icon: "hook", tone: "sky", text: "Kait satu goresan berbelok turun — fu." },
  "ヘ": { icon: "mountain", tone: "leaf", text: "Atap gunung runcing, sama seperti hiragana へ — he." },
  "ホ": { icon: "tree", tone: "leaf", text: "Pohon pinus: batang tegak, cabang menyebar — ho." },
  "マ": { icon: "triangle", tone: "coral", text: "Segitiga miring disilang garis — ma." },
  "ミ": { icon: "waves", tone: "teal", text: "Tiga garis ombak miring makin panjang — mi." },
  "ム": { icon: "tent-tree", tone: "violet", text: "Tenda segitiga dengan coretan di dalamnya — mu." },
  "メ": { icon: "x", tone: "coral", text: "Tanda silang X yang besar — me." },
  "モ": { icon: "ladder", tone: "gold", text: "Tangga tiga anak dengan tiang melengkung — mo." },
  "ヤ": { icon: "bow", tone: "coral", text: "Busur panah bersudut tajam — ya." },
  "ユ": { icon: "compass", tone: "sky", text: "Penggaris siku terbalik di kiri — yu." },
  "ヨ": { icon: "rows", tone: "gold", text: "Jendela dengan tiga garis mendatar — yo." },
  "ラ": { icon: "ladder", tone: "sky", text: "Tangga dua anak berbelok turun — ra." },
  "リ": { icon: "wheat", tone: "gold", text: "Dua batang padi tegak, yang kanan melengkung — ri." },
  "ル": { icon: "footprints", tone: "leaf", text: "Dua kaki yang sedang berjalan — ru." },
  "レ": { icon: "trend", tone: "teal", text: "Grafik yang naik ke kanan atas — re." },
  "ロ": { icon: "square", tone: "violet", text: "Kotak persegi seperti mulut terbuka — ro." },
  "ワ": { icon: "wine", tone: "coral", text: "Gelas anggur bersudut — wa (wain)." },
  "ヲ": { icon: "ladder", tone: "violet", text: "Tangga tiga garis berkaki miring, dibaca o." },
  "ン": { icon: "rainbow", tone: "sky", text: "Pelangi kecil naik ke kanan atas — n." },
};

const ALL: Record<string, Mnemonic> = { ...HIRAGANA_MNEMONIC, ...KATAKANA_MNEMONIC };

/**
 * Jembatan ingatan untuk satu huruf/kata: huruf dasar langsung ketemu,
 * dakuon/handakuon memakai huruf dasarnya (が → か), yōon dan kata memakai
 * huruf pertamanya (きゃ → き, ねこ → ね). Null bila huruf pertama bukan kana
 * dasar (mis. kanji).
 */
/**
 * Kalimat pengingat tanpa nama/bacaan hurufnya, untuk sisi depan flashcard
 * yang belum dibalik: akhiran "— tsu." (atau ", dibaca o.") dibuang, jadi
 * yang tersisa hanya gambaran objeknya. Bacaan lengkapnya baru tampil di
 * sisi belakang setelah kartu dibalik.
 */
export function mnemonicHintText(text: string): string {
  return text
    .replace(/\s*—[^—]*$/, ".")
    .replace(/,\s*dibaca[^.]*\.$/, ".")
    .replace(/\.\.$/, ".");
}

export function mnemonicFor(jp: string): Mnemonic | null {
  const direct = ALL[jp];
  if (direct) return direct;
  const first = [...jp][0];
  if (!first) return null;
  if (ALL[first]) return ALL[first] as Mnemonic;
  const base = [...first.normalize("NFD")][0];
  if (base && ALL[base]) return ALL[base] as Mnemonic;
  return null;
}
