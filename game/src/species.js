// species.js — data ikan, spot, umpan, joran + logika alam (bulan & pasang)
// Mancing Jam Tiga Pagi: Pak Rudi mancing di Muara Angke, 03.00 sampai fajar.

// ---------- SPOTS ----------
export const SPOTS = [
  {
    id: 'dermaga',
    name: 'Dermaga Beton',
    desc: 'Tiang pancang berlumut, bau solar dan kopi sachet. Ikan kecil-kecil rajin nyamber.',
    depthBonus: 0.0,
    biteRate: 1.25,
  },
  {
    id: 'muara',
    name: 'Mulut Muara',
    desc: 'Air kali ketemu air laut. Arus bawa plankton, ikan predator ikut nongkrong.',
    depthBonus: 0.35,
    biteRate: 1.0,
  },
  {
    id: 'kapal',
    name: 'Bawah Kapal Nelayan',
    desc: 'Gelap, dalam, sunyi. Yang tinggal di sini bukan ikan kaleng-kaleng.',
    depthBonus: 0.7,
    biteRate: 0.75,
  },
];

// ---------- BAITS ----------
export const BAITS = [
  {
    id: 'cacing',
    name: 'Cacing Tanah',
    price: 5000,
    attract: { rarityBonus: 0 },
    desc: 'Klasik abadi. Semua ikan kenal, semua ikan mau. Sepaket isi banyak.',
  },
  {
    id: 'udang',
    name: 'Udang Kupas',
    price: 15000,
    attract: { rarityBonus: 0.6 },
    desc: 'Wanginya nembus arus. Ikan kelas menengah langsung merapat.',
  },
  {
    id: 'cumi',
    name: 'Potongan Cumi',
    price: 25000,
    attract: { rarityBonus: 1.2 },
    desc: 'Kenyal, amis, awet di kail. Umpan langganan pemburu kakap.',
  },
  {
    id: 'kepiting',
    name: 'Kepiting Hidup',
    price: 40000,
    attract: { rarityBonus: 2.0 },
    desc: 'Mahal, galak, dan cuma ikan sultan yang berani nyamber.',
  },
];

// ---------- RODS ----------
export const RODS = [
  {
    id: 'bambu',
    name: 'Joran Bambu Warisan',
    price: 0,
    power: 1.0,
    desc: 'Peninggalan bapak. Lentur, sabar, tapi jangan diajak tarik tambang sama kerapu.',
  },
  {
    id: 'fiber',
    name: 'Joran Fiber Pasar Pagi',
    price: 85000,
    power: 1.45,
    desc: 'Ringan, cincin keramik, bunyi reel-nya bikin tetangga sebelah iri.',
  },
  {
    id: 'carbon',
    name: 'Joran Carbon Pro',
    price: 275000,
    power: 2.1,
    desc: 'Sekali sentak langsung naik. Investasi dari hasil narik ojek sebulan.',
  },
];

// ---------- SPECIES ----------
// depth: 0 permukaan, 1 dasar. strength: 0..1 tenaga melawan saat ditarik.
export const SPECIES = [
  {
    id: 'belanak',
    name: 'Belanak',
    latin: 'Mugil cephalus',
    color: '#8fa3a8', belly: '#e8ece7', accent: '#5d7076',
    pattern: 'plain',
    minKg: 0.08, maxKg: 0.9, pricePerKg: 35000,
    rarity: 1, spots: ['dermaga', 'muara'], depth: 0.15, strength: 0.18,
    blurb: 'Rombongan, cerewet, sekali kena langsung pamer ke teman-temannya.',
  },
  {
    id: 'mujair',
    name: 'Mujair',
    latin: 'Oreochromis mossambicus',
    color: '#6b7a5e', belly: '#cfd3b8', accent: '#3f4a38',
    pattern: 'bands',
    minKg: 0.1, maxKg: 1.1, pricePerKg: 32000,
    rarity: 1, spots: ['dermaga', 'muara'], depth: 0.35, strength: 0.25,
    blurb: 'Ikan sejuta umat tambak. Digoreng kering, sambal terasi, selesai urusan.',
  },
  {
    id: 'lele',
    name: 'Lele Dumbo',
    latin: 'Clarias gariepinus',
    color: '#4a4f55', belly: '#b9b3a4', accent: '#2c3034',
    pattern: 'plain',
    minKg: 0.2, maxKg: 3.5, pricePerKg: 28000,
    rarity: 1, spots: ['dermaga', 'muara'], depth: 0.8, strength: 0.38,
    blurb: 'Kumisnya panjang, nyalinya juga. Pecel lele jam sebelas malam, siapa yang nolak?',
  },
  {
    id: 'nila',
    name: 'Nila Merah',
    latin: 'Oreochromis niloticus',
    color: '#c46a5a', belly: '#f0c9b8', accent: '#8f4438',
    pattern: 'bands',
    minKg: 0.15, maxKg: 1.6, pricePerKg: 42000,
    rarity: 2, spots: ['dermaga', 'muara'], depth: 0.4, strength: 0.32,
    blurb: 'Merahnya bukan malu, itu tanda siap dibakar bumbu kuning.',
  },
  {
    id: 'bandeng',
    name: 'Bandeng',
    latin: 'Chanos chanos',
    color: '#aebfc4', belly: '#f2f4ef', accent: '#71868d',
    pattern: 'plain',
    minKg: 0.25, maxKg: 2.2, pricePerKg: 45000,
    rarity: 2, spots: ['muara', 'dermaga'], depth: 0.25, strength: 0.45,
    blurb: 'Duri seribu, rasa sejuta. Yang sabar makan bandeng, sabar menghadapi hidup.',
  },
  {
    id: 'gabus',
    name: 'Gabus',
    latin: 'Channa striata',
    color: '#5c6650', belly: '#d8dcc4', accent: '#333b2c',
    pattern: 'stripes',
    minKg: 0.3, maxKg: 2.8, pricePerKg: 55000,
    rarity: 2, spots: ['muara'], depth: 0.55, strength: 0.55,
    blurb: 'Predator kali yang bisa napas di darat. Jangan ditinggal meleng, dia kabur jalan kaki.',
  },
  {
    id: 'sembilang',
    name: 'Sembilang',
    latin: 'Plotosus canius',
    color: '#7a6a58', belly: '#e3d9c6', accent: '#4c4034',
    pattern: 'stripes',
    minKg: 0.2, maxKg: 2.0, pricePerKg: 48000,
    rarity: 3, spots: ['muara', 'kapal'], depth: 0.85, strength: 0.5,
    blurb: 'Lele laut berduri berbisa. Enak di gulai, tapi pegangnya pakai perasaan.',
  },
  {
    id: 'baronang',
    name: 'Baronang',
    latin: 'Siganus canaliculatus',
    color: '#9aa578', belly: '#eef0d8', accent: '#c9a13b',
    pattern: 'spots',
    minKg: 0.15, maxKg: 1.2, pricePerKg: 70000,
    rarity: 3, spots: ['dermaga', 'kapal'], depth: 0.45, strength: 0.42,
    blurb: 'Totol-totolnya kayak batik. Harga pasarnya juga ikut naik kelas.',
  },
  {
    id: 'pari',
    name: 'Pari Kembang Kecil',
    latin: 'Neotrygon kuhlii',
    color: '#8a7f6d', belly: '#efe9dc', accent: '#5a5142',
    pattern: 'spots',
    minKg: 0.5, maxKg: 4.5, pricePerKg: 60000,
    rarity: 3, spots: ['muara', 'kapal'], depth: 0.95, strength: 0.68,
    blurb: 'Terbang di dasar laut, bukan di langit. Ekornya jangan dipegang, serius.',
  },
  {
    id: 'kakap',
    name: 'Kakap Putih',
    latin: 'Lates calcarifer',
    color: '#b9c4c6', belly: '#f5f6f2', accent: '#7d8f93',
    pattern: 'plain',
    minKg: 0.6, maxKg: 7.0, pricePerKg: 95000,
    rarity: 4, spots: ['muara', 'kapal'], depth: 0.6, strength: 0.78,
    blurb: 'Raja muara. Sekali sambar, reel bunyi kayak alarm sahur.',
  },
  {
    id: 'kerapu',
    name: 'Kerapu Macan',
    latin: 'Epinephelus fuscoguttatus',
    color: '#8a6b4a', belly: '#e8dcc4', accent: '#4a3826',
    pattern: 'spots',
    minKg: 0.8, maxKg: 9.0, pricePerKg: 130000,
    rarity: 4, spots: ['kapal'], depth: 0.92, strength: 0.88,
    blurb: 'Nongkrong di karang, sekali narik kayak narik karung beras basah.',
  },
  {
    id: 'emas',
    name: 'Kakap Emas Nyi Roro Kidul',
    latin: 'Lates aurum fabulosus',
    color: '#e8b73a', belly: '#fff0b8', accent: '#b57f14',
    pattern: 'stripes',
    minKg: 2.0, maxKg: 12.0, pricePerKg: 1500000,
    rarity: 5, spots: ['kapal', 'muara'], depth: 0.75, strength: 0.97,
    blurb: 'Konon cuma muncul pas bulan penuh dan pasang tertinggi. Sekali dapat, cicilan motor lunas.',
  },
];

// ---------- Helpers ----------

const spotById = (id) => SPOTS.find((s) => s.id === id) || SPOTS[0];
const baitById = (id) => BAITS.find((b) => b.id === id) || BAITS[0];

/**
 * Pilih spesies yang menyambar, berbobot oleh spot, kelangkaan, umpan,
 * terang bulan, dan tinggi pasang.
 * moonIllum 0..1, tideM meter (kira-kira -0.4..1.6), rng() -> 0..1.
 */
export function pickSpecies(spotId, baitId, moonIllum = 0.5, tideM = 0.6, rng = Math.random) {
  const spot = spotById(spotId);
  const bait = baitById(baitId);
  const rarityBonus = bait.attract?.rarityBonus ?? 0;

  // Pasang tinggi + bulan terang = ikan besar berani keluar.
  const tideFactor = Math.max(0, Math.min(1, (tideM + 0.4) / 2.0)); // 0..1
  const bigFishMood = 0.55 + 0.45 * tideFactor + 0.35 * moonIllum; // ~0.55..1.35

  const weighted = [];
  let total = 0;
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spot.id)) continue;

    // Basis: makin langka makin kecil peluangnya (turun tajam per tingkat).
    let w = Math.pow(0.42, sp.rarity - 1); // r1=1, r2=.42, r3=.18, r4=.07, r5=.03

    // Umpan mahal menggeser peluang ke ikan langka.
    w *= 1 + rarityBonus * (sp.rarity - 1) * 0.55;

    // Bulan terang + pasang tinggi menaikkan ikan langka/besar,
    // menekan sedikit ikan receh yang sembunyi dari cahaya.
    if (sp.rarity >= 3) w *= bigFishMood;
    else w *= 1.08 - 0.18 * moonIllum;

    // Kedalaman spot cocok dengan habitat ikan = bonus.
    const depthMatch = 1 - Math.abs(sp.depth - (0.25 + spot.depthBonus * 0.7));
    w *= 0.55 + 0.65 * Math.max(0, depthMatch);

    // Legenda: nyaris mustahil kecuali bulan hampir penuh DAN pasang tinggi.
    if (sp.rarity === 5) {
      const gate = Math.max(0, moonIllum - 0.72) * Math.max(0, tideFactor - 0.55);
      w *= gate * 2.2; // nol total di malam biasa; ~2% di purnama + pasang penuh + umpan sultan
    }

    if (w > 0) { weighted.push([sp, w]); total += w; }
  }

  if (!weighted.length) return SPECIES[0];
  let roll = rng() * total;
  for (const [sp, w] of weighted) {
    roll -= w;
    if (roll <= 0) return sp;
  }
  return weighted[weighted.length - 1][0];
}

/** Berat tangkapan (kg), miring ke ukuran kecil — monster itu langka. */
export function rollWeight(species, rng = Math.random) {
  const t = Math.pow(rng(), 1.9); // skew ke 0
  const kg = species.minKg + (species.maxKg - species.minKg) * t;
  return Math.round(kg * 100) / 100;
}

/** 47500 -> "Rp 47.500" */
export function formatRupiah(n) {
  const v = Math.round(Number(n) || 0);
  const sign = v < 0 ? '-' : '';
  const digits = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${digits}`;
}

// ---------- Bulan ----------
// Bulan baru acuan: 6 Jan 2000 18:14 UTC (lunasi terkenal), sinodis 29,53058867 hari.
const SYNODIC_DAYS = 29.53058867;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) / 86400000;

export function moonPhase(date = new Date()) {
  const days = date.getTime() / 86400000;
  const age = ((days - KNOWN_NEW_MOON) % SYNODIC_DAYS + SYNODIC_DAYS) % SYNODIC_DAYS;
  const frac = age / SYNODIC_DAYS; // 0 baru, 0.5 purnama
  const illum = (1 - Math.cos(2 * Math.PI * frac)) / 2;

  let label;
  if (frac < 0.03 || frac > 0.97) label = 'Bulan Mati';
  else if (frac < 0.22) label = 'Sabit Muda';
  else if (frac < 0.28) label = 'Kuartir Awal';
  else if (frac < 0.47) label = 'Cembung Muda';
  else if (frac < 0.53) label = 'Bulan Purnama';
  else if (frac < 0.72) label = 'Cembung Tua';
  else if (frac < 0.78) label = 'Kuartir Akhir';
  else label = 'Sabit Tua';

  return { illum: Math.round(illum * 1000) / 1000, label, ageDays: Math.round(age * 10) / 10 };
}

// ---------- Pasang surut ----------
// Semidiurnal sederhana: dua pasang sehari, rentang kira-kira -0,4..1,6 m.
// Pasang penuh kira-kira jam 05.30 & 17.30 (enak buat mancing subuh).
export function tideHeight(hourFloat) {
  const h = ((hourFloat % 24) + 24) % 24;
  const phase = ((h - 5.5) / 12.42) * 2 * Math.PI;
  return Math.round((0.6 + 1.0 * Math.cos(phase)) * 100) / 100;
}

export function tideLabel(h) {
  if (h >= 1.35) return 'Pasang Penuh';
  if (h >= 0.85) return 'Pasang Naik';
  if (h >= 0.25) return 'Air Bergerak';
  if (h >= -0.15) return 'Mulai Surut';
  return 'Surut';
}
