// Data kana: tabel & aturan baca mengikuti modul (Bagian 2-3).
// Contoh kata dipilih dari kosakata modul bila ada; urutan goresan adalah
// pengetahuan baku kana (modul hanya memuat tabel huruf + romaji).

export type Kana = {
  k: string; // huruf
  r: string; // romaji / cara baca
  strokes: number; // jumlah goresan
  steps: string; // urutan goresan, dipisah " → "
  ex: [string, string, string]; // contoh: jp, romaji, arti
  note?: string;
  kind: "dasar" | "dakuon" | "yoon";
  script: "hiragana" | "katakana";
};

type Raw = [string, string, number, string, string, string, string, (string | undefined)?];

function make(script: Kana["script"], kind: Kana["kind"], rows: Raw[]): Kana[] {
  return rows.map(([k, r, strokes, steps, exJp, exR, exArti, note]) => ({
    k, r, strokes, steps, ex: [exJp, exR, exArti], note, kind, script,
  }));
}

export const HIRAGANA: Kana[] = make("hiragana", "dasar", [
  ["あ", "a", 3, "garis mendatar → garis tegak turun melengkung sedikit → lengkungan besar menyilang ke kiri bawah, berputar naik, lalu melingkar membentuk lingkaran di kanan bawah", "あめ", "ame", "hujan"],
  ["い", "i", 2, "lengkungan tegak panjang di kiri → lengkungan pendek di kanan", "いぬ", "inu", "anjing"],
  ["う", "u", 2, "goresan pendek miring di atas → lengkungan besar membuka ke kiri", "うみ", "umi", "laut"],
  ["え", "e", 2, "garis mendatar pendek di atas → garis zigzag melengkung di bawah", "えき", "eki", "stasiun"],
  ["お", "o", 3, "garis mendatar → garis tegak melengkung membentuk lingkaran kecil → lengkungan pendek di kanan atas", "おかあさん", "okaasan", "ibu"],
  ["か", "ka", 3, "garis mendatar melengkung turun → garis tegak melengkung → lengkungan kecil di kanan", "かさ", "kasa", "payung"],
  ["き", "ki", 4, "garis mendatar atas → garis mendatar bawah → garis tegak melengkung → lengkungan di bawah", "きって", "kitte", "perangko"],
  ["く", "ku", 1, "satu goresan membentuk sudut seperti tanda <", "くるま", "kuruma", "mobil"],
  ["け", "ke", 3, "garis tegak → garis mendatar → garis tegak melengkung di kanan", "けさ", "kesa", "tadi pagi"],
  ["こ", "ko", 2, "garis mendatar melengkung di atas → garis mendatar di bawah", "こども", "kodomo", "anak"],
  ["さ", "sa", 3, "garis mendatar → garis tegak melengkung → garis mendatar melengkung di bawah", "さかな", "sakana", "ikan"],
  ["し", "shi", 1, "satu lengkungan seperti kail pancing", "しごと", "shigoto", "pekerjaan", "Dibaca “shi”, bukan “si”."],
  ["す", "su", 2, "garis mendatar → garis tegak melengkung membentuk lingkaran kecil", "すし", "sushi", "sushi"],
  ["せ", "se", 3, "garis mendatar → garis tegak → lengkungan mendatar di bawah", "せんせい", "sensei", "guru"],
  ["そ", "so", 1, "satu goresan zigzag melengkung dari atas ke bawah", "そら", "sora", "langit"],
  ["た", "ta", 4, "garis mendatar → garis tegak → lengkungan kecil kiri bawah → lengkungan kecil kanan bawah", "たべもの", "tabemono", "makanan"],
  ["ち", "chi", 2, "garis mendatar → lengkungan besar melingkar ke bawah", "ちず", "chizu", "peta", "Dibaca “chi”, bukan “ti”."],
  ["つ", "tsu", 1, "satu lengkungan seperti huruf C", "つくえ", "tsukue", "meja", "Dibaca “tsu”. Versi kecilnya っ membuat konsonan berikutnya ganda."],
  ["て", "te", 1, "satu lengkungan mendatar lalu turun melengkung", "てがみ", "tegami", "surat"],
  ["と", "to", 2, "garis tegak melengkung → lengkungan kecil di kanan", "ともだち", "tomodachi", "teman"],
  ["な", "na", 4, "garis mendatar → garis tegak → lengkungan melingkar kiri bawah → lengkungan kanan", "なまえ", "namae", "nama"],
  ["に", "ni", 3, "garis mendatar atas → garis tegak di kiri → garis mendatar bawah", "にほん", "nihon", "Jepang"],
  ["ぬ", "nu", 2, "garis diagonal melengkung → lengkungan melingkar menyilang", "ぬの", "nuno", "kain"],
  ["ね", "ne", 2, "garis tegak → lengkungan melingkar di kanan bawah", "ねこ", "neko", "kucing"],
  ["の", "no", 1, "satu lengkungan melingkar", "のみもの", "nomimono", "minuman"],
  ["は", "ha", 3, "garis tegak → garis mendatar melengkung → lengkungan melingkar kanan bawah", "はな", "hana", "bunga", "Sebagai partikel dibaca “wa”: わたしは (watashi wa)."],
  ["ひ", "hi", 1, "satu lengkungan lebar seperti senyuman", "ひる", "hiru", "siang"],
  ["ふ", "fu", 4, "goresan pendek di atas → lengkungan di tengah → lengkungan kiri → lengkungan kanan", "ふゆ", "fuyu", "musim dingin", "Dibaca “fu”, bibir tidak menyentuh gigi."],
  ["へ", "he", 1, "satu goresan membentuk sudut seperti atap", "へや", "heya", "kamar", "Sebagai partikel dibaca “e”: がっこうへ (gakkou e)."],
  ["ほ", "ho", 4, "garis tegak → garis mendatar atas → garis mendatar tengah melengkung → lengkungan melingkar", "ほん", "hon", "buku"],
  ["ま", "ma", 3, "garis mendatar atas → garis mendatar bawah → garis tegak melengkung melingkar", "まち", "machi", "kota"],
  ["み", "mi", 2, "lengkungan melingkar di kiri → lengkungan di kanan", "みず", "mizu", "air"],
  ["む", "mu", 3, "garis mendatar → garis tegak melengkung melingkar → lengkungan kecil kanan atas", "むし", "mushi", "serangga"],
  ["め", "me", 2, "garis diagonal melengkung → lengkungan melingkar menyilang", "めがね", "megane", "kacamata"],
  ["も", "mo", 3, "garis mendatar atas → garis mendatar bawah → garis tegak melengkung", "もり", "mori", "hutan"],
  ["や", "ya", 3, "garis diagonal melengkung → garis mendatar → garis tegak melengkung", "やま", "yama", "gunung"],
  ["ゆ", "yu", 2, "garis tegak → lengkungan melingkar menyilang", "ゆき", "yuki", "salju"],
  ["よ", "yo", 2, "garis mendatar → garis tegak melengkung melingkar", "よる", "yoru", "malam"],
  ["ら", "ra", 2, "garis mendatar pendek di atas → lengkungan turun", "らいねん", "rainen", "tahun depan", "Bunyi r Jepang ringan, di antara r dan l."],
  ["り", "ri", 2, "garis tegak melengkung di kiri → garis tegak melengkung di kanan", "りんご", "ringo", "apel"],
  ["る", "ru", 1, "satu goresan zigzag melengkung melingkar di bawah", "るす", "rusu", "tidak di rumah"],
  ["れ", "re", 2, "garis tegak → lengkungan melingkar kanan bawah", "れいぞうこ", "reizouko", "kulkas"],
  ["ろ", "ro", 1, "satu goresan zigzag melengkung", "ろく", "roku", "enam"],
  ["わ", "wa", 2, "garis tegak → lengkungan melingkar di kanan", "わたし", "watashi", "saya"],
  ["を", "o", 3, "garis mendatar → garis tegak melengkung → lengkungan di bawah", "ほんを よみます", "hon o yomimasu", "membaca buku", "Ditulis “wo” tetapi dibaca “o”. Hanya dipakai sebagai partikel objek."],
  ["ん", "n", 1, "satu lengkungan seperti huruf n", "でんしゃ", "densha", "kereta", "Satu-satunya konsonan mandiri. Bunyinya bisa n, m, atau ng tergantung huruf setelahnya."],
]);

export const KATAKANA: Kana[] = make("katakana", "dasar", [
  ["ア", "a", 2, "garis mendatar melengkung → garis diagonal turun ke kiri bawah", "アイスクリーム", "aisukuriimu", "es krim"],
  ["イ", "i", 2, "garis diagonal pendek → garis tegak melengkung", "インドネシア", "indoneshia", "Indonesia"],
  ["ウ", "u", 3, "goresan tegak pendek di atas → garis mendatar → garis tegak melengkung di kiri", "ウイルス", "uirusu", "virus"],
  ["エ", "e", 3, "garis mendatar atas → garis tegak → garis mendatar bawah", "エアコン", "eakon", "AC"],
  ["オ", "o", 3, "garis mendatar → garis tegak → garis diagonal ke kiri bawah", "オレンジ", "orenji", "jeruk"],
  ["カ", "ka", 2, "garis mendatar melengkung turun tegak → garis diagonal menyilang", "カメラ", "kamera", "kamera"],
  ["キ", "ki", 3, "garis mendatar atas → garis mendatar bawah → garis tegak melengkung turun ke kanan bawah", "キロ", "kiro", "kilo"],
  ["ク", "ku", 2, "garis diagonal melengkung → garis mendatar melengkung turun", "クーラー", "kuuraa", "pendingin ruangan"],
  ["ケ", "ke", 3, "garis diagonal → garis mendatar → garis tegak", "ケーキ", "keeki", "kue"],
  ["コ", "ko", 2, "garis mendatar turun di kanan → garis mendatar bawah", "コーヒー", "koohii", "kopi", "Tanda ー memanjangkan bunyi vokal."],
  ["サ", "sa", 3, "garis mendatar → garis tegak → garis mendatar bawah", "サッカー", "sakkaa", "sepak bola"],
  ["シ", "shi", 3, "goresan pendek atas → goresan pendek tengah → lengkungan naik ke kanan atas", "シャワー", "shawaa", "shower", "Mirip ツ: goresan シ naik, ツ turun."],
  ["ス", "su", 2, "garis mendatar → garis diagonal melengkung menyilang", "スマホ", "sumaho", "smartphone"],
  ["セ", "se", 2, "garis mendatar turun tegak → garis mendatar bawah", "セーター", "seetaa", "sweter"],
  ["ソ", "so", 2, "goresan pendek di atas → lengkungan turun ke kiri bawah", "ソファ", "sofa", "sofa", "Mirip ン: goresan ソ turun, ン naik."],
  ["タ", "ta", 3, "garis diagonal melengkung → garis mendatar → goresan diagonal pendek", "タクシー", "takushii", "taksi"],
  ["チ", "chi", 3, "garis mendatar → garis tegak melengkung → garis mendatar bawah", "チョコレート", "chokoreeto", "cokelat"],
  ["ツ", "tsu", 3, "goresan pendek kiri → goresan pendek tengah → lengkungan turun ke kiri bawah", "ツアー", "tsuaa", "tur / wisata", "Mirip シ: goresan ツ turun, シ naik."],
  ["テ", "te", 3, "garis mendatar atas → garis mendatar bawah → garis tegak melengkung", "テレビ", "terebi", "televisi"],
  ["ト", "to", 2, "garis tegak → garis mendatar pendek ke kanan", "トイレ", "toire", "toilet"],
  ["ナ", "na", 2, "garis mendatar → garis tegak melengkung diagonal", "ナイフ", "naifu", "pisau"],
  ["ニ", "ni", 2, "garis mendatar atas → garis mendatar bawah lebih panjang", "ニュース", "nyuusu", "berita"],
  ["ヌ", "nu", 2, "garis diagonal melengkung → garis diagonal menyilang", "ヌードル", "nuudoru", "mi"],
  ["ネ", "ne", 4, "goresan pendek di atas → garis mendatar → diagonal kiri bawah → diagonal kanan bawah", "ネクタイ", "nekutai", "dasi"],
  ["ノ", "no", 1, "satu garis diagonal melengkung dari kanan atas ke kiri bawah", "ノート", "nooto", "buku tulis"],
  ["ハ", "ha", 2, "garis diagonal kiri → garis diagonal kanan", "ハンバーガー", "hanbaagaa", "hamburger"],
  ["ヒ", "hi", 2, "garis mendatar turun tegak → garis mendatar melengkung di bawah", "ヒーター", "hiitaa", "pemanas"],
  ["フ", "fu", 1, "satu goresan: mendatar lalu melengkung turun", "ファイル", "fairu", "file / map"],
  ["ヘ", "he", 1, "satu goresan membentuk sudut seperti atap", "ヘリコプター", "herikoputaa", "helikopter"],
  ["ホ", "ho", 4, "garis mendatar → garis tegak → diagonal kiri bawah → diagonal kanan bawah", "ホテル", "hoteru", "hotel"],
  ["マ", "ma", 2, "garis mendatar melengkung turun → garis diagonal menyilang", "マンガ", "manga", "komik"],
  ["ミ", "mi", 3, "garis mendatar miring di atas → garis mendatar miring di tengah → garis mendatar miring di bawah, paling panjang", "ミルク", "miruku", "susu"],
  ["ム", "mu", 2, "garis diagonal melengkung → goresan diagonal pendek menyilang", "ムード", "muudo", "suasana hati"],
  ["メ", "me", 2, "garis diagonal turun → garis diagonal menyilang", "メール", "meeru", "email"],
  ["モ", "mo", 3, "garis mendatar atas → garis mendatar tengah → garis tegak melengkung", "モデル", "moderu", "model"],
  ["ヤ", "ya", 2, "garis mendatar lalu berbelok diagonal turun ke kiri bawah → garis tegak melengkung", "ヤード", "yaado", "yard"],
  ["ユ", "yu", 2, "garis mendatar turun tegak di kiri → garis mendatar bawah", "ユニフォーム", "yunifoomu", "seragam"],
  ["ヨ", "yo", 3, "garis mendatar atas turun di kanan → garis mendatar tengah → garis mendatar bawah", "ヨーグルト", "yooguruto", "yogurt"],
  ["ラ", "ra", 2, "garis mendatar → garis mendatar melengkung turun", "ラジオ", "rajio", "radio"],
  ["リ", "ri", 2, "garis tegak pendek di kiri → garis tegak melengkung di kanan", "リモコン", "rimokon", "remote control"],
  ["ル", "ru", 2, "garis diagonal melengkung kiri → garis diagonal kanan", "ルール", "ruuru", "aturan"],
  ["レ", "re", 1, "satu garis tegak melengkung ke kanan bawah", "レストラン", "resutoran", "restoran"],
  ["ロ", "ro", 3, "garis tegak kiri → garis mendatar atas turun di kanan → garis mendatar bawah", "ロボット", "robotto", "robot"],
  ["ワ", "wa", 2, "garis mendatar turun di kanan → garis tegak melengkung di kiri", "ワイン", "wain", "anggur (wine)"],
  ["ヲ", "o", 3, "garis mendatar atas → garis mendatar tengah → garis tegak melengkung diagonal", "ヲタク", "wotaku", "otaku (slang)", "Sangat jarang dipakai; partikel objek biasanya ditulis を."],
  ["ン", "n", 2, "goresan pendek di atas → lengkungan naik ke kanan atas", "パン", "pan", "roti", "Mirip ソ: goresan ン naik, ソ turun."],
]);

// Dakuon & handakuon: huruf dasar + tanda ゛ (tenten) atau ゜ (maru).
const DAKU_H: Raw[] = [
  ["が", "ga", 5, "tulis か lalu tambah tanda ゛ di kanan atas", "がっこう", "gakkou", "sekolah"],
  ["ぎ", "gi", 6, "tulis き lalu tambah tanda ゛ di kanan atas", "ぎんこう", "ginkou", "bank"],
  ["ぐ", "gu", 3, "tulis く lalu tambah tanda ゛ di kanan atas", "ぐあい", "guai", "kondisi"],
  ["げ", "ge", 5, "tulis け lalu tambah tanda ゛ di kanan atas", "げんき", "genki", "sehat / bersemangat"],
  ["ご", "go", 4, "tulis こ lalu tambah tanda ゛ di kanan atas", "ごはん", "gohan", "nasi"],
  ["ざ", "za", 5, "tulis さ lalu tambah tanda ゛ di kanan atas", "ざっし", "zasshi", "majalah"],
  ["じ", "ji", 3, "tulis し lalu tambah tanda ゛ di kanan atas", "じかん", "jikan", "waktu", "Dibaca “ji”, bukan “zi”."],
  ["ず", "zu", 4, "tulis す lalu tambah tanda ゛ di kanan atas", "ずっと", "zutto", "terus-menerus"],
  ["ぜ", "ze", 5, "tulis せ lalu tambah tanda ゛ di kanan atas", "ぜんぶ", "zenbu", "semua"],
  ["ぞ", "zo", 3, "tulis そ lalu tambah tanda ゛ di kanan atas", "ぞう", "zou", "gajah"],
  ["だ", "da", 6, "tulis た lalu tambah tanda ゛ di kanan atas", "だいがく", "daigaku", "universitas"],
  ["ぢ", "ji", 4, "tulis ち lalu tambah tanda ゛ di kanan atas", "ちぢむ", "chijimu", "menyusut", "Jarang dipakai; bunyinya sama dengan じ."],
  ["づ", "zu", 3, "tulis つ lalu tambah tanda ゛ di kanan atas", "つづく", "tsuzuku", "berlanjut", "Jarang dipakai; bunyinya sama dengan ず."],
  ["で", "de", 3, "tulis て lalu tambah tanda ゛ di kanan atas", "でんしゃ", "densha", "kereta"],
  ["ど", "do", 4, "tulis と lalu tambah tanda ゛ di kanan atas", "どようび", "doyoubi", "hari Sabtu"],
  ["ば", "ba", 5, "tulis は lalu tambah tanda ゛ di kanan atas", "ばしょ", "basho", "tempat"],
  ["び", "bi", 3, "tulis ひ lalu tambah tanda ゛ di kanan atas", "びょういん", "byouin", "rumah sakit"],
  ["ぶ", "bu", 6, "tulis ふ lalu tambah tanda ゛ di kanan atas", "ぶた", "buta", "babi"],
  ["べ", "be", 3, "tulis へ lalu tambah tanda ゛ di kanan atas", "べんきょう", "benkyou", "belajar"],
  ["ぼ", "bo", 6, "tulis ほ lalu tambah tanda ゛ di kanan atas", "ぼうし", "boushi", "topi"],
  ["ぱ", "pa", 4, "tulis は lalu tambah tanda ゜ (lingkaran kecil) di kanan atas", "いっぱい", "ippai", "penuh / banyak"],
  ["ぴ", "pi", 2, "tulis ひ lalu tambah tanda ゜ di kanan atas", "ぴかぴか", "pikapika", "berkilau"],
  ["ぷ", "pu", 5, "tulis ふ lalu tambah tanda ゜ di kanan atas", "ぷんぷん", "punpun", "marah-marah"],
  ["ぺ", "pe", 2, "tulis へ lalu tambah tanda ゜ di kanan atas", "ぺらぺら", "perapera", "lancar (berbicara)"],
  ["ぽ", "po", 5, "tulis ほ lalu tambah tanda ゜ di kanan atas", "さんぽ", "sanpo", "jalan-jalan"],
];

const DAKU_K: Raw[] = [
  ["ガ", "ga", 4, "tulis カ lalu tambah tanda ゛ di kanan atas", "ガラス", "garasu", "kaca"],
  ["ギ", "gi", 5, "tulis キ lalu tambah tanda ゛ di kanan atas", "ギター", "gitaa", "gitar"],
  ["グ", "gu", 4, "tulis ク lalu tambah tanda ゛ di kanan atas", "グループ", "guruupu", "grup"],
  ["ゲ", "ge", 5, "tulis ケ lalu tambah tanda ゛ di kanan atas", "ゲーム", "geemu", "permainan"],
  ["ゴ", "go", 4, "tulis コ lalu tambah tanda ゛ di kanan atas", "ゴルフ", "gorufu", "golf"],
  ["ザ", "za", 5, "tulis サ lalu tambah tanda ゛ di kanan atas", "ピザ", "piza", "pizza"],
  ["ジ", "ji", 5, "tulis シ lalu tambah tanda ゛ di kanan atas", "ジュース", "juusu", "jus"],
  ["ズ", "zu", 4, "tulis ス lalu tambah tanda ゛ di kanan atas", "ズボン", "zubon", "celana"],
  ["ゼ", "ze", 4, "tulis セ lalu tambah tanda ゛ di kanan atas", "ゼロ", "zero", "nol"],
  ["ゾ", "zo", 4, "tulis ソ lalu tambah tanda ゛ di kanan atas", "ゾーン", "zoon", "zona"],
  ["ダ", "da", 5, "tulis タ lalu tambah tanda ゛ di kanan atas", "ダンス", "dansu", "dansa"],
  ["ヂ", "ji", 5, "tulis チ lalu tambah tanda ゛ di kanan atas", "ヂーゼル", "diizeru", "diesel (ejaan lama)", "Jarang dipakai; bunyinya sama dengan ジ."],
  ["ヅ", "zu", 5, "tulis ツ lalu tambah tanda ゛ di kanan atas", "ヅラ", "zura", "rambut palsu (slang)", "Sangat jarang dipakai."],
  ["デ", "de", 5, "tulis テ lalu tambah tanda ゛ di kanan atas", "デパート", "depaato", "department store"],
  ["ド", "do", 4, "tulis ト lalu tambah tanda ゛ di kanan atas", "ドア", "doa", "pintu"],
  ["バ", "ba", 4, "tulis ハ lalu tambah tanda ゛ di kanan atas", "バス", "basu", "bus"],
  ["ビ", "bi", 4, "tulis ヒ lalu tambah tanda ゛ di kanan atas", "ビール", "biiru", "bir"],
  ["ブ", "bu", 3, "tulis フ lalu tambah tanda ゛ di kanan atas", "ブーツ", "buutsu", "sepatu bot"],
  ["ベ", "be", 3, "tulis ヘ lalu tambah tanda ゛ di kanan atas", "ベッド", "beddo", "tempat tidur"],
  ["ボ", "bo", 6, "tulis ホ lalu tambah tanda ゛ di kanan atas", "ボール", "booru", "bola"],
  ["パ", "pa", 3, "tulis ハ lalu tambah tanda ゜ (lingkaran kecil) di kanan atas", "パン", "pan", "roti"],
  ["ピ", "pi", 3, "tulis ヒ lalu tambah tanda ゜ di kanan atas", "ピアノ", "piano", "piano"],
  ["プ", "pu", 2, "tulis フ lalu tambah tanda ゜ di kanan atas", "プール", "puuru", "kolam renang"],
  ["ペ", "pe", 2, "tulis ヘ lalu tambah tanda ゜ di kanan atas", "ペン", "pen", "pena"],
  ["ポ", "po", 5, "tulis ホ lalu tambah tanda ゜ di kanan atas", "ポスト", "posuto", "kotak pos"],
];

export const HIRAGANA_DAKUON: Kana[] = make("hiragana", "dakuon", DAKU_H);
export const KATAKANA_DAKUON: Kana[] = make("katakana", "dakuon", DAKU_K);

// Yōon: huruf berakhiran -i + ゃ/ゅ/ょ kecil = satu suku kata.
const YOON_H: [string, string, string, string, string][] = [
  ["きゃ", "kya", "きゃく", "kyaku", "tamu"], ["きゅ", "kyu", "きゅう", "kyuu", "sembilan"],
  ["きょ", "kyo", "きょう", "kyou", "hari ini"], ["しゃ", "sha", "しゃしん", "shashin", "foto"],
  ["しゅ", "shu", "しゅくだい", "shukudai", "PR"], ["しょ", "sho", "しょくどう", "shokudou", "kantin"],
  ["ちゃ", "cha", "おちゃ", "ocha", "teh"], ["ちゅ", "chu", "ちゅうごく", "chuugoku", "Tiongkok"],
  ["ちょ", "cho", "ちょっと", "chotto", "sebentar / sedikit"], ["にゃ", "nya", "にゃんこ", "nyanko", "kucing (lucu)"],
  ["にゅ", "nyu", "にゅうがく", "nyuugaku", "masuk sekolah"], ["にょ", "nyo", "にょ", "nyo", "bunyi gabungan nyo"],
  ["ひゃ", "hya", "ひゃく", "hyaku", "seratus"], ["ひゅ", "hyu", "ひゅう", "hyuu", "bunyi gabungan hyu"],
  ["ひょ", "hyo", "ひょう", "hyou", "tabel / daftar"], ["みゃ", "mya", "みゃく", "myaku", "denyut nadi"],
  ["みゅ", "myu", "みゅ", "myu", "bunyi gabungan myu"], ["みょ", "myo", "みょうじ", "myouji", "nama keluarga"],
  ["りゃ", "rya", "りゃく", "ryaku", "singkatan"], ["りゅ", "ryu", "りゅうがく", "ryuugaku", "belajar di luar negeri"],
  ["りょ", "ryo", "りょこう", "ryokou", "wisata"], ["ぎゃ", "gya", "ぎゃく", "gyaku", "kebalikan"],
  ["ぎゅ", "gyu", "ぎゅうにゅう", "gyuunyuu", "susu sapi"], ["ぎょ", "gyo", "ぎょ", "gyo", "bunyi gabungan gyo"],
  ["じゃ", "ja", "じゃあ", "jaa", "kalau begitu"], ["じゅ", "ju", "じゅぎょう", "jugyou", "pelajaran"],
  ["じょ", "jo", "じょせい", "josei", "perempuan"], ["びゃ", "bya", "びゃく", "byaku", "bunyi gabungan bya"],
  ["びゅ", "byu", "びゅ", "byu", "bunyi gabungan byu"], ["びょ", "byo", "びょういん", "byouin", "rumah sakit"],
  ["ぴゃ", "pya", "ぴゃ", "pya", "bunyi gabungan pya"], ["ぴゅ", "pyu", "ぴゅ", "pyu", "bunyi gabungan pyu"],
  ["ぴょ", "pyo", "ぴょんぴょん", "pyonpyon", "melompat-lompat"],
];

const YOON_K: [string, string, string, string, string][] = [
  ["キャ", "kya", "キャンプ", "kyanpu", "berkemah"], ["キュ", "kyu", "キュウリ", "kyuuri", "mentimun"],
  ["キョ", "kyo", "キョ", "kyo", "bunyi gabungan kyo"], ["シャ", "sha", "シャツ", "shatsu", "kemeja"],
  ["シュ", "shu", "シューズ", "shuuzu", "sepatu"], ["ショ", "sho", "ショー", "shoo", "pertunjukan"],
  ["チャ", "cha", "チャンス", "chansu", "kesempatan"], ["チュ", "chu", "チューブ", "chuubu", "tabung / selang"],
  ["チョ", "cho", "チョコ", "choko", "cokelat"], ["ニャ", "nya", "ニャー", "nyaa", "suara kucing"],
  ["ニュ", "nyu", "ニュース", "nyuusu", "berita"], ["ニョ", "nyo", "ニョ", "nyo", "bunyi gabungan nyo"],
  ["ヒャ", "hya", "ヒャ", "hya", "bunyi gabungan hya"], ["ヒュ", "hyu", "ヒュ", "hyu", "bunyi gabungan hyu"],
  ["ヒョ", "hyo", "ヒョ", "hyo", "bunyi gabungan hyo"], ["ミャ", "mya", "ミャンマー", "myanmaa", "Myanmar"],
  ["ミュ", "myu", "ミュージック", "myuujikku", "musik"], ["ミョ", "myo", "ミョ", "myo", "bunyi gabungan myo"],
  ["リャ", "rya", "リャ", "rya", "bunyi gabungan rya"], ["リュ", "ryu", "リュック", "ryukku", "ransel"],
  ["リョ", "ryo", "リョ", "ryo", "bunyi gabungan ryo"], ["ギャ", "gya", "ギャグ", "gyagu", "lelucon"],
  ["ギュ", "gyu", "ギュ", "gyu", "bunyi gabungan gyu"], ["ギョ", "gyo", "ギョーザ", "gyooza", "gyoza"],
  ["ジャ", "ja", "ジャカルタ", "jakaruta", "Jakarta"], ["ジュ", "ju", "ジュース", "juusu", "jus"],
  ["ジョ", "jo", "ジョギング", "jogingu", "jogging"], ["ビャ", "bya", "ビャ", "bya", "bunyi gabungan bya"],
  ["ビュ", "byu", "ビュッフェ", "byuffe", "prasmanan"], ["ビョ", "byo", "ビョ", "byo", "bunyi gabungan byo"],
  ["ピャ", "pya", "ピャ", "pya", "bunyi gabungan pya"], ["ピュ", "pyu", "ピュア", "pyua", "murni"],
  ["ピョ", "pyo", "ピョ", "pyo", "bunyi gabungan pyo"],
];

function yoon(script: Kana["script"], rows: [string, string, string, string, string][]): Kana[] {
  const small = script === "hiragana" ? "ゃ/ゅ/ょ" : "ャ/ュ/ョ";
  return rows.map(([k, r, exJp, exR, exArti]) => ({
    k, r, strokes: 0,
    steps: `tulis huruf pertama, lalu ${small} versi kecil di kanan bawahnya — dibaca satu suku kata`,
    ex: [exJp, exR, exArti] as [string, string, string],
    kind: "yoon" as const, script,
  }));
}

export const HIRAGANA_YOON: Kana[] = yoon("hiragana", YOON_H);
export const KATAKANA_YOON: Kana[] = yoon("katakana", YOON_K);

// Kombinasi khusus katakana untuk bunyi asing (modul Bagian 3).
export const KATAKANA_KHUSUS: { k: string; r: string; ex: [string, string, string] }[] = [
  { k: "ティ", r: "ti", ex: ["パーティー", "paatii", "pesta"] },
  { k: "ディ", r: "di", ex: ["ディズニー", "dizunii", "Disney"] },
  { k: "トゥ", r: "tu", ex: ["トゥ", "tu", "bunyi gabungan tu"] },
  { k: "デュ", r: "dyu", ex: ["デュエット", "dyuetto", "duet"] },
  { k: "ファ", r: "fa", ex: ["ファイル", "fairu", "file"] },
  { k: "フィ", r: "fi", ex: ["フィリピン", "firipin", "Filipina"] },
  { k: "フェ", r: "fe", ex: ["フェリー", "ferii", "kapal feri"] },
  { k: "フォ", r: "fo", ex: ["フォーク", "fooku", "garpu"] },
  { k: "ウィ", r: "wi", ex: ["ウィキ", "wiki", "wiki"] },
  { k: "ウェ", r: "we", ex: ["ウェブサイト", "webusaito", "situs web"] },
  { k: "ウォ", r: "wo", ex: ["ウォーター", "wootaa", "air (water)"] },
  { k: "シェ", r: "she", ex: ["シェフ", "shefu", "koki"] },
  { k: "ジェ", r: "je", ex: ["ジェット", "jetto", "jet"] },
  { k: "チェ", r: "che", ex: ["チェック", "chekku", "cek / periksa"] },
  { k: "ヴァ", r: "va", ex: ["ヴァイオリン", "vaiorin", "biola"] },
  { k: "ヴィ", r: "vi", ex: ["ヴィラ", "vira", "vila"] },
];

// Aturan khusus membaca (modul Bagian 2).
export const ATURAN_BACA: { judul: string; jelas: string; contoh: [string, string] }[] = [
  { judul: "っ kecil", jelas: "Konsonan berikutnya dibaca ganda, ada jeda sejenak.", contoh: ["きって", "kitte — perangko"] },
  { judul: "Vokal panjang あ・い・う・え", jelas: "Vokal yang sama ditulis dua kali.", contoh: ["おかあさん", "okaasan — ibu"] },
  { judul: "Vokal panjang お", jelas: "Biasanya ditulis おう, kadang おお.", contoh: ["とうきょう", "toukyou — Tokyo"] },
  { judul: "Vokal panjang え", jelas: "Biasanya ditulis えい.", contoh: ["せんせい", "sensei — guru"] },
  { judul: "Partikel は", jelas: "Ditulis ha, dibaca wa.", contoh: ["わたしは", "watashi wa — saya (topik)"] },
  { judul: "Partikel へ", jelas: "Ditulis he, dibaca e.", contoh: ["がっこうへ", "gakkou e — ke sekolah"] },
  { judul: "Partikel を", jelas: "Ditulis wo, dibaca o.", contoh: ["パンを", "pan o — roti (objek)"] },
  { judul: "ん", jelas: "Dibaca n, m, atau ng tergantung huruf setelahnya.", contoh: ["せんぱい", "senpai — senior"] },
  { judul: "Tanda panjang ー (katakana)", jelas: "Garis mendatar memanjangkan bunyi vokal sebelumnya.", contoh: ["コーヒー", "koohii — kopi"] },
];

// Latihan membaca dari modul.
export const LATIHAN_BACA_H: [string, string, string][] = [
  ["いぬ", "inu", "anjing"], ["ねこ", "neko", "kucing"], ["さかな", "sakana", "ikan"],
  ["やま", "yama", "gunung"], ["うみ", "umi", "laut"], ["はな", "hana", "bunga"],
  ["くるま", "kuruma", "mobil"], ["ともだち", "tomodachi", "teman"], ["がっこう", "gakkou", "sekolah"],
  ["きって", "kitte", "perangko"], ["おかあさん", "okaasan", "ibu"], ["とうきょう", "toukyou", "Tokyo"],
  ["でんしゃ", "densha", "kereta"], ["じゅぎょう", "jugyou", "pelajaran"], ["きゃく", "kyaku", "tamu"],
  ["ひゃく", "hyaku", "seratus"],
];
export const LATIHAN_BACA_K: [string, string, string][] = [
  ["コーヒー", "koohii", "kopi"], ["テレビ", "terebi", "televisi"], ["パン", "pan", "roti"],
  ["ホテル", "hoteru", "hotel"], ["タクシー", "takushii", "taksi"], ["インドネシア", "indoneshia", "Indonesia"],
  ["ジャカルタ", "jakaruta", "Jakarta"], ["スマホ", "sumaho", "smartphone"], ["アイスクリーム", "aisukuriimu", "es krim"],
  ["コンピューター", "konpyuutaa", "komputer"], ["パーティー", "paatii", "pesta"], ["サッカー", "sakkaa", "sepak bola"],
  ["ノート", "nooto", "buku tulis"], ["ボールペン", "boorupen", "pulpen"], ["チョコレート", "chokoreeto", "cokelat"],
  ["ファイル", "fairu", "file / map"],
];

export const ALL_KANA: Kana[] = [
  ...HIRAGANA, ...HIRAGANA_DAKUON, ...HIRAGANA_YOON,
  ...KATAKANA, ...KATAKANA_DAKUON, ...KATAKANA_YOON,
];
export const kanaKey = (k: Kana) => `${k.script}:${k.k}`;

/* Pengelompokan per baris (row) gojūon supaya huruf dihafal sedikit-sedikit:
   dasar = baris A/KA/SA/TA/NA/HA/MA/YA/RA/WA/N, dakuon = GA/ZA/DA/BA/PA,
   yōon = KYA/SHA/CHA/…/PYA. `slots` mempertahankan posisi kolom gojūon
   (baris YA/WA/N punya kolom kosong), `kana` hanya huruf yang ada. */
export type KanaRow = {
  id: string;
  /** Nama baris dari bunyi huruf pertamanya, mis. "KA", "SHA", "N". */
  name: string;
  kana: Kana[];
  slots: (Kana | null)[];
};

const BASIC_ROW_LAYOUT: (number | null)[][] = [
  [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24], [25, 26, 27, 28, 29], [30, 31, 32, 33, 34],
  [35, null, 36, null, 37], [38, 39, 40, 41, 42], [43, null, null, null, 44],
  [45, null, null, null, null],
];

export function kanaRows(script: Kana["script"], kind: Kana["kind"]): KanaRow[] {
  const list =
    kind === "dasar"
      ? script === "hiragana" ? HIRAGANA : KATAKANA
      : kind === "dakuon"
        ? script === "hiragana" ? HIRAGANA_DAKUON : KATAKANA_DAKUON
        : script === "hiragana" ? HIRAGANA_YOON : KATAKANA_YOON;
  const slotRows: (Kana | null)[][] =
    kind === "dasar"
      ? BASIC_ROW_LAYOUT.map((row) => row.map((idx) => (idx === null ? null : (list[idx] as Kana))))
      : Array.from({ length: Math.ceil(list.length / (kind === "dakuon" ? 5 : 3)) }, (_, i) =>
          list.slice(i * (kind === "dakuon" ? 5 : 3), (i + 1) * (kind === "dakuon" ? 5 : 3)),
        );
  return slotRows.map((slots) => {
    const kana = slots.filter((k): k is Kana => k !== null);
    const name = (kana[0]?.r ?? "").toUpperCase();
    return { id: `${script}-${kind}-${name.toLowerCase()}`, name, kana, slots };
  });
}

/** Baris tempat satu huruf berada (untuk label & pengecoh kuis sebaris). */
export function rowForKana(kana: Kana): KanaRow | undefined {
  return kanaRows(kana.script, kana.kind).find((row) =>
    row.kana.some((k) => k.k === kana.k),
  );
}

/**
 * Langkah menulis per goresan, berurutan dari goresan pertama sampai terakhir.
 * Dakuon/handakuon diuraikan dari huruf dasarnya + tanda ゛/゜, dan yōon
 * diuraikan jadi huruf pertama + huruf kecilnya, supaya jumlah langkah
 * selalu sama dengan jumlah goresan hurufnya.
 */
export function strokeSteps(kana: Kana): string[] {
  if (kana.kind === "dakuon") {
    // NFD memecah が menjadi か + tanda dakuten, ぱ menjadi は + tanda handakuten.
    const parts = [...kana.k.normalize("NFD")];
    const baseChar = parts[0];
    const mark = parts[1];
    const base = (kana.script === "hiragana" ? HIRAGANA : KATAKANA).find((k) => k.k === baseChar);
    if (base && mark) {
      const baseSteps = base.steps.split(" → ");
      if (mark === "\u309A") {
        return [...baseSteps, "tanda ゜: lingkaran kecil di kanan atas huruf"];
      }
      return [
        ...baseSteps,
        "tanda ゛: goresan pendek miring pertama di kanan atas huruf",
        "tanda ゛: goresan pendek miring kedua di kanan atas, sejajar goresan sebelumnya",
      ];
    }
  }
  if (kana.kind === "yoon") {
    const [first, small] = [...kana.k];
    if (first && small) {
      // Uraikan per goresan (huruf pertama, lalu huruf kecilnya) supaya
      // jumlah langkah sama dengan jumlah goresan panduannya di kanvas.
      const pool = kana.script === "hiragana"
        ? [...HIRAGANA, ...HIRAGANA_DAKUON]
        : [...KATAKANA, ...KATAKANA_DAKUON];
      const firstKana = pool.find((k) => k.k === first);
      const fullSmall = { "ゃ": "や", "ゅ": "ゆ", "ょ": "よ", "ャ": "ヤ", "ュ": "ユ", "ョ": "ヨ" }[small];
      const smallKana = fullSmall ? pool.find((k) => k.k === fullSmall) : undefined;
      if (firstKana && smallKana) {
        return [
          ...strokeSteps(firstKana).map((s) => `${first}: ${s}`),
          ...strokeSteps(smallKana).map(
            (s) => `huruf kecil ${small} di kanan bawah: ${s}`,
          ),
        ];
      }
    }
  }
  return kana.steps.split(" → ");
}
