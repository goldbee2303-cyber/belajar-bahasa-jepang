// Penilaian kemiripan goresan latihan menulis terhadap huruf panduan.
//
// Dua masker biner (huruf acuan dan goresan pengguna) dibandingkan dengan
// toleransi jarak: sebuah piksel dianggap "kena" bila ada tinta lawan dalam
// radius toleransi. Jadi menelusuri garis tengah huruf tetap dinilai tinggi
// walau pena pengguna lebih tipis dari huruf cetak, dan geseran kecil tidak
// langsung menggagalkan — tetapi goresan yang kurang, melenceng jauh, atau
// coretan tambahan tetap menurunkan skor.
//
// Skor akhir adalah rata-rata harmonik dari:
// - coverage: berapa persen bagian huruf acuan yang tertutup goresan pengguna
// - precision: berapa persen goresan pengguna yang berada di jalur huruf
// Rata-rata harmonik menghukum keras bila salah satunya rendah, sehingga
// huruf yang baru separuh tergambar atau coretan yang menutupi seluruh kotak
// tidak bisa mencapai ambang lulus 80%.

export type Similarity = {
  /** Skor kemiripan 0–100 (sudah dibulatkan, sama dengan yang ditampilkan). */
  score: number;
  /** Persen bagian huruf yang tertutup goresan, 0–100. */
  coverage: number;
  /** Persen goresan yang berada di jalur huruf, 0–100. */
  precision: number;
};

/** Jarak tiap piksel ke piksel tinta terdekat (transformasi jarak chamfer). */
function distanceTransform(mask: Uint8Array, size: number): Float32Array {
  const dist = new Float32Array(size * size);
  for (let i = 0; i < mask.length; i++) {
    dist[i] = mask[i] ? 0 : Number.POSITIVE_INFINITY;
  }
  const diag = Math.SQRT2;
  // Sapuan maju: tetangga kiri dan baris atas.
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      let d = dist[i] ?? Number.POSITIVE_INFINITY;
      if (x > 0) d = Math.min(d, (dist[i - 1] ?? d) + 1);
      if (y > 0) d = Math.min(d, (dist[i - size] ?? d) + 1);
      if (x > 0 && y > 0) d = Math.min(d, (dist[i - size - 1] ?? d) + diag);
      if (x < size - 1 && y > 0) d = Math.min(d, (dist[i - size + 1] ?? d) + diag);
      dist[i] = d;
    }
  }
  // Sapuan mundur: tetangga kanan dan baris bawah.
  for (let y = size - 1; y >= 0; y--) {
    for (let x = size - 1; x >= 0; x--) {
      const i = y * size + x;
      let d = dist[i] ?? Number.POSITIVE_INFINITY;
      if (x < size - 1) d = Math.min(d, (dist[i + 1] ?? d) + 1);
      if (y < size - 1) d = Math.min(d, (dist[i + size] ?? d) + 1);
      if (x < size - 1 && y < size - 1) d = Math.min(d, (dist[i + size + 1] ?? d) + diag);
      if (x > 0 && y < size - 1) d = Math.min(d, (dist[i + size - 1] ?? d) + diag);
      dist[i] = d;
    }
  }
  return dist;
}

function inkPoints(mask: Uint8Array, size: number): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (mask[y * size + x]) points.push({ x, y });
    }
  }
  return points;
}

/**
 * Bandingkan masker goresan pengguna dengan masker huruf acuan.
 * Pergeseran kecil (sampai ~4,5% lebar kotak) dicari yang terbaik agar
 * perbedaan render huruf antarperangkat dan penempatan yang sedikit bergeser
 * tidak menghukum pengguna; bentuk yang salah tetap rendah di semua geseran.
 */
export function scoreMasks(reference: Uint8Array, user: Uint8Array, size: number): Similarity {
  const refPoints = inkPoints(reference, size);
  const userPoints = inkPoints(user, size);
  if (refPoints.length === 0 || userPoints.length === 0) {
    return { score: 0, coverage: 0, precision: 0 };
  }

  const distToRef = distanceTransform(reference, size);
  const distToUser = distanceTransform(user, size);
  const tolerance = size * 0.035;
  const maxShift = Math.round(size * 0.045);

  let best: Similarity = { score: 0, coverage: 0, precision: 0 };
  for (let dy = -maxShift; dy <= maxShift; dy += 2) {
    for (let dx = -maxShift; dx <= maxShift; dx += 2) {
      let covered = 0;
      for (const p of refPoints) {
        const ux = p.x - dx;
        const uy = p.y - dy;
        if (ux < 0 || uy < 0 || ux >= size || uy >= size) continue;
        if ((distToUser[uy * size + ux] ?? Number.POSITIVE_INFINITY) <= tolerance) covered++;
      }
      let onPath = 0;
      for (const p of userPoints) {
        const rx = p.x + dx;
        const ry = p.y + dy;
        if (rx < 0 || ry < 0 || rx >= size || ry >= size) continue;
        if ((distToRef[ry * size + rx] ?? Number.POSITIVE_INFINITY) <= tolerance) onPath++;
      }
      const coverage = (covered / refPoints.length) * 100;
      const precision = (onPath / userPoints.length) * 100;
      const score = coverage + precision === 0 ? 0 : (2 * coverage * precision) / (coverage + precision);
      if (score > best.score) best = { score, coverage, precision };
    }
  }

  return {
    score: Math.round(best.score),
    coverage: Math.round(best.coverage),
    precision: Math.round(best.precision),
  };
}
