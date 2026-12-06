// The Totem's real 38-key physical layout, copied from KeyBeacon's LayoutLibraryData.swift
// (which is itself generated from totem-layout.dtsi), and the real keymap labels from
// zmk-config-totem/config/totem.keymap. Units match the wire format KeyBeacon uses:
// x/y are hundredths of a keycap unit, w/h tenths, r/rx/ry hundredths of a degree.

export type KeyEntry = { x: number; y: number; w: number; h: number; r: number; rx: number; ry: number };

const key = (x: number, y: number, r = 0, rx = 0, ry = 0, w = 100, h = 100): KeyEntry => ({ x, y, w, h, r, rx, ry });

export const TOTEM_38: KeyEntry[] = [
  key(71, 148, -1000, 121, 198),
  key(180, 59, -400, 230, 109),
  key(292, 0),
  key(389, 48),
  key(486, 64),
  key(852, 64),
  key(950, 48),
  key(1047, 0),
  key(1158, 59, 400, 1208, 109),
  key(1267, 148, 1000, 1317, 198),
  key(87, 243, -1000, 137, 293),
  key(187, 156, -400, 237, 206),
  key(292, 97),
  key(389, 145),
  key(486, 161),
  key(852, 161),
  key(950, 145),
  key(1047, 97),
  key(1152, 156, 400, 1202, 206),
  key(1251, 243, 1000, 1301, 293),
  key(0, 314, -1000, 50, 364),
  key(103, 339, -1000, 153, 389),
  key(193, 253, -400, 243, 303),
  key(292, 194),
  key(389, 242),
  key(486, 258),
  key(852, 258),
  key(950, 242),
  key(1047, 194),
  key(1145, 253, 400, 1195, 303),
  key(1235, 339, 1000, 1285, 389),
  key(1339, 314, 1000, 1389, 364),
  key(362, 361),
  key(470, 377, 1500, 520, 427),
  key(569, 421, 3000, 619, 471),
  key(769, 421, -3000, 819, 471),
  key(869, 377, -1500, 919, 427),
  key(977, 361),
];

export const KEY_COUNT = TOTEM_38.length;

// KeymapView draws labels exactly like this: 2 chars → 13 pt, 3–4 → 10, 5–6 → 8, longer → 7.
export const labelSize = (t: string) => (t.length <= 2 ? 13 : t.length <= 4 ? 10 : t.length <= 6 ? 8 : 7);

// BASE / NAVI / SYM / ADJ, in firmware order. Labels are displayLabel()'s output:
// &kp HID → the key name; &mt MOD KEY → "MOD/KEY"; &lt n KEY → "LAYER/KEY"; &trans → "▽".
export const LAYER_NAMES = ['BASE', 'NAVI', 'SYM', 'ADJ'] as const;

export const LAYERS: Record<(typeof LAYER_NAMES)[number], string[]> = {
  BASE: [
    'TAB/Q', 'W', 'E', 'R', 'T',
    'Y', 'U', 'I', 'O', 'P',
    '⇧/A', 'S', 'D', 'ADJ/F', 'G',
    'H', 'J', 'K', 'L', '⇧/L',
    '⌘', 'Z', 'X', 'C', 'V', 'B',
    'N', 'M', ',', '.', '⌘//', '⌫',
    '⌃', 'NAVI/TAB', 'NAVI/SPC',
    'SYM/RET', 'SYM/⌥', '⎋',
  ],
  NAVI: [
    '!', '@', '#', '$', '%',
    '^', '&', '*', '(', ')',
    '←', '↑', '↓', '→', '`',
    '-', '=', '{', '}', '|',
    '▽', '▽', '▽', '<', '>', '▽',
    ')', '+', '[', ']', '~', '▽',
    '⌃', '▽', '▽',
    '▽', '▽', '▽',
  ],
  SYM: [
    '▽', '▽', '▽', '▽', '▽',
    '▽', 'F1', 'F2', 'F3', 'F4',
    'BT CLR', 'BT PRV', 'BT NXT', '▽', '▽',
    '▽', 'F5', 'F6', 'F7', 'F8',
    '▽', '▽', '▽', '▽', '▽', '▽',
    '▽', 'F9', 'F10', 'F11', 'F12', '⌫',
    '▽', '▽', '▽',
    '▽', '▽', '▽',
  ],
  ADJ: [
    '▽', '▽', '▽', '▽', '▽',
    '▽', '7', '8', '9', '▽',
    '▽', '▽', '▽', '▽', '▽',
    '▽', '4', '5', '6', '▽',
    '▽', '▽', '▽', '▽', '▽', '0',
    '1', '2', '3', '▽', '▽', '▽',
    '▽', '▽', '▽',
    '▽', '▽', '▽',
  ],
};

// Ported from KeymapGeometry.swift: 54 pt per unit, 3 pt inset (48 pt cap, 6 pt gap), 12 pt padding.
// The dtsi (and LayoutLibraryData) express w/h in hundredths of a unit — 100 = 1u — so the
// size scale is 100 here; KeyBeacon's wire format sends tenths and divides by 10, same result.
export const GEOM = { coord: 100, size: 100, unit: 54, inset: 3, pad: 12 };

export type Pt = { x: number; y: number };

export const corners = (k: KeyEntry, s = 1): Pt[] => {
  const u = (GEOM.unit * s) / GEOM.coord;
  const uw = (GEOM.unit * s) / GEOM.size;
  const ox = k.x * u;
  const oy = k.y * u;
  const w = k.w * uw;
  const h = k.h * uw;
  const i = GEOM.inset * s;
  let pts: Pt[] = [
    { x: ox + i, y: oy + i },
    { x: ox + w - i, y: oy + i },
    { x: ox + w - i, y: oy + h - i },
    { x: ox + i, y: oy + h - i },
  ];
  if (k.r !== 0) {
    const cx = k.rx * u;
    const cy = k.ry * u;
    const th = ((k.r / GEOM.coord) * Math.PI) / 180;
    const c = Math.cos(th);
    const sn = Math.sin(th);
    pts = pts.map((p) => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      return { x: cx + dx * c - dy * sn, y: cy + dx * sn + dy * c };
    });
  }
  return pts;
};

export const boardBounds = (keys: KeyEntry[], s = 1) => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const k of keys)
    for (const p of corners(k, s)) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
};

export const contentSize = (keys: KeyEntry[], s = 1) => {
  const bd = boardBounds(keys, s);
  return { w: bd.w + GEOM.pad * 2 * s, h: bd.h + GEOM.pad * 2 * s };
};

export const centroid = (pts: Pt[]) => ({
  x: (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4,
  y: (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4,
});

export const capAngle = (pts: Pt[]) => (Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x) * 180) / Math.PI;
