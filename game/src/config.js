// Every tuning number, colour and piece of game data in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule depends on screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Real seconds of dusk before night falls (shown as 30 "minutes" of dusk in the HUD). */
export const DUSK_SECONDS = 180;

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const PALETTE = {
  duskSkyTop: '#ff9a3d',
  duskSkyMid: '#ff6b6b',
  duskSkyBot: '#7b2d8b',
  nightSkyTop: '#0b1035',
  nightSkyMid: '#1b2a52',
  nightSkyBot: '#2c3e6b',
  panel: '#2a1f2e',
  panelEdge: '#ffb347',
  text: '#fff3e0',
  muted: '#d8b48f',
  accent: '#ffd166',
  lampGlow: '#ffdf6b',
};

/** Puzzle items: id, name, points, inventory icon colour + glyph drawn in code. */
export const ITEMS = {
  kerupuk: { name: 'Kerupuk', points: 100, color: '#f4d35e', glyph: 'K' },
  minyak: { name: 'Minyak Tanah', points: 100, color: '#8ecae6', glyph: 'M' },
  sumbu: { name: 'Sumbu', points: 100, color: '#e0aaff', glyph: 'S' },
  korek: { name: 'Korek Api', points: 100, color: '#ef476f', glyph: 'A' },
  lampuIsi: { name: 'Lampu Terisi', points: 0, color: '#ffd166', glyph: 'L' },
  lampuSiap: { name: 'Lampu Siap', points: 0, color: '#ffdf6b', glyph: '★' },
};

/** Combine pairs (order-independent): [a, b] -> result. */
export const COMBINES = [
  { a: 'minyak', b: 'sumbu', result: 'lampuIsi', text: 'Minyak dituang ke sumbu — lampu terisi!' },
  { a: 'lampuIsi', b: 'korek', result: 'lampuSiap', text: 'Korek siap — lampu tinggal dinyalakan!' },
];

/** The three quests in the journal (in order). Kept short so each fits one line. */
export const QUESTS = [
  { id: 'cari', text: 'Cari Minyak, Sumbu, Korek' },
  { id: 'gabung', text: 'Gabung barang di tas' },
  { id: 'nyala', text: 'Nyalakan lampu warung' },
];

/** Hotspots per scene: rect, label, kind (talk | pickup | examine | lamp | nav | firefly). */
export const SCENES = {
  warung: {
    name: 'Warung',
    hotspots: [
      { id: 'ibu', label: 'Ibu', kind: 'talk', npc: 'ibu', x: 280, y: 330, w: 110, h: 180 },
      { id: 'lampu', label: 'Lampu Warung', kind: 'lamp', x: 600, y: 60, w: 90, h: 110 },
      { id: 'kerupuk', label: 'Kerupuk', kind: 'pickup', item: 'kerupuk', x: 860, y: 400, w: 110, h: 90 },
      { id: 'meja', label: 'Meja Makan', kind: 'examine', x: 1010, y: 460, w: 150, h: 90 },
      { id: 'kunang1', label: 'Kunang-kunang', kind: 'firefly', firefly: 'warung', x: 1090, y: 150, w: 60, h: 60 },
      { id: 'nav-kebun', label: 'Ke Kebun →', kind: 'nav', to: 'kebun', x: 1224, y: 320, w: 48, h: 90 },
      { id: 'nav-gudang', label: '← Ke Gudang', kind: 'nav', to: 'gudang', x: 8, y: 320, w: 48, h: 90 },
    ],
  },
  kebun: {
    name: 'Kebun Belakang',
    hotspots: [
      { id: 'dedi', label: 'Pak Dedi', kind: 'talk', npc: 'dedi', x: 830, y: 330, w: 120, h: 190 },
      { id: 'pot', label: 'Pot Melati', kind: 'pickup', item: 'sumbu', x: 370, y: 430, w: 120, h: 100 },
      { id: 'pohon', label: 'Pohon Mangga', kind: 'examine', x: 120, y: 220, w: 170, h: 260 },
      { id: 'kunang2', label: 'Kunang-kunang', kind: 'firefly', firefly: 'kebun', x: 660, y: 150, w: 60, h: 60 },
      { id: 'nav-warung', label: '← Ke Warung', kind: 'nav', to: 'warung', x: 8, y: 320, w: 48, h: 90 },
    ],
  },
  gudang: {
    name: 'Gudang',
    hotspots: [
      { id: 'minyak', label: 'Minyak Tanah', kind: 'pickup', item: 'minyak', x: 450, y: 420, w: 110, h: 100 },
      { id: 'peti', label: 'Peti Kayu', kind: 'examine', x: 800, y: 430, w: 150, h: 90 },
      { id: 'kunang3', label: 'Kunang-kunang', kind: 'firefly', firefly: 'gudang', x: 1020, y: 170, w: 60, h: 60 },
      { id: 'nav-warung', label: 'Ke Warung →', kind: 'nav', to: 'warung', x: 1224, y: 320, w: 48, h: 90 },
    ],
  },
};

/** Where Nara stands in each scene. */
export const NARA_POS = {
  warung: { x: 640, y: 480 },
  kebun: { x: 620, y: 480 },
  gudang: { x: 620, y: 480 },
};

/** Firefly score each; puzzle items are scored via ITEMS.points. */
export const FIREFLY_POINTS = 100;
