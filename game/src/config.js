// ARUNIKA — Ekspedisi Bintang Fajar: data sistem bintang, planet, situs dan setelan.
// Semua nama, warna dan angka di sini asli untuk game ini.

export const WORLD_WIDTH = 4200;
export const WORLD_HEIGHT = 2800;
export const STAR = { x: 2100, y: 1400, radius: 150, name: 'Bintang Fajar' };

export const PLANETS = [
  { id: 'arunika', name: 'Arunika Prime', orbit: 420, size: 64, color: '#2fd4c4', ring: true, ringColor: '#ffd166', speed: 0.021, angle: 0.6, atmosphere: '#2fd4c4' },
  { id: 'suralaya', name: 'Suralaya', orbit: 640, size: 52, color: '#e07840', ring: false, ringColor: '', speed: 0.016, angle: 2.4, atmosphere: '#ff9a5c' },
  { id: 'candramawa', name: 'Candramawa', orbit: 880, size: 58, color: '#7fc4ff', ring: false, ringColor: '', speed: 0.012, angle: 4.1, atmosphere: '#bfe3ff' },
  { id: 'kirana', name: 'Kirana', orbit: 1150, size: 92, color: '#a78bfa', ring: true, ringColor: '#e9d5ff', speed: 0.009, angle: 1.2, atmosphere: '#c4b5fd' },
  { id: 'bayu', name: 'Bayu Segara', orbit: 1420, size: 70, color: '#34d399', ring: false, ringColor: '', speed: 0.007, angle: 5.3, atmosphere: '#6ee7b7' },
];

export const STATION = { name: 'Pangkalan Fajar', x: 2100, y: 700, radius: 26 };

// Enam situs penemuan: scan minimal 4 untuk menyelesaikan misi.
export const SITES = [
  { id: 'monolit', name: 'Monolit Arunika', planet: 'arunika', dx: 90, dy: -40, find: 'Monolit Arunika — menara hitam berdenyut, 41°C', temp: '41°C' },
  { id: 'kawah', name: 'Kawah Suralaya', planet: 'suralaya', dx: -70, dy: 55, find: 'Kawah Suralaya — kristal besi di dasar kawah, 212°C', temp: '212°C' },
  { id: 'danau', name: 'Danau Metana Candramawa', planet: 'candramawa', dx: 80, dy: 30, find: 'Danau Metana Candramawa — lautan metana, -178°C', temp: '-178°C' },
  { id: 'reruntuhan', name: 'Reruntuhan Kirana', planet: 'kirana', dx: -120, dy: -60, find: 'Reruntuhan Kirana — kota kuno di cincin, -96°C', temp: '-96°C' },
  { id: 'ladang', name: 'Ladang Es Bayu Segara', planet: 'bayu', dx: 95, dy: 45, find: 'Ladang Es Bayu Segara — es air murni, -141°C', temp: '-141°C' },
  { id: 'stasiun', name: 'Stasiun Karam', planet: null, x: 1450, y: 2050, find: 'Stasiun Karam — kapsul penyelamat utuh, sinyal SOS', temp: 'SOS' },
];

export const ASTEROID_COUNT = 46;
export const BELT = { cx: 2100, cy: 1400, inner: 740, outer: 800 };

// Tiga target misi berurutan: ekspedisi terasa seperti perjalanan, bukan satu pemberhentian.
// Situs lain tetap bisa di-scan untuk poin bonus.
export const MISSION_TARGETS = ['monolit', 'reruntuhan', 'stasiun'];

export const TUNING = {
  thrust: 170,
  turnSpeed: 3.4,
  drag: 0.12,
  starGravity: 26000,
  planetGravity: 5200,
  fuelStart: 100,
  fuelThrustPerSec: 1.5,
  fuelIdlePerSec: 0.08,
  fuelStormPerSec: 0.9,
  scanRange: 130,
  scanTime: 1.1,
  mineRange: 110,
  sitesToWin: 4,
  stormEverySec: 42,
  stormLengthSec: 9,
  hullStart: 100,
  hullStormPerSec: 1.6,
  hullRegenPerSec: 0.8,
  scorePerSite: 250,
  scorePerTarget: 400,
  scorePerTitanium: 15,
  scorePerHelium: 20,
};

export const LOG_STARTERS = [
  'Pangkalan Fajar — misi dimulai, 6 situs menunggu',
  'Bintang Fajar — kelas G, angin surya stabil',
];
