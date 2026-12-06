// KeyBeacon film — single source of truth for timing. 60 fps, 120 BPM → 1 beat = 30 frames, 1 bar = 120 frames.
// Pacing is set by subtitle reading speed, not by the edit. Comfortable adult reading of on-screen text
// runs ~15–17 characters/second (BBC caps subtitles at 160–180 WPM ≈ 15–18 cps; Netflix at 20 cps for
// adults), so every caption here gets at least max(2s, chars/17) rounded up to the beat grid, and each
// hero line ("38 keys. No screen.", "Until now.", the lockup) gets a half-bar of stillness after it lands.
// The picture reads T; the soundtrack generator reads the JSON exported by scripts/export-kb-cues.ts.

export const FPS = 60;
export const W = 1920;
export const H = 1080;

export const b = (bar: number, beat = 0, sub = 0) => Math.round(((bar - 1) * 4 + beat) * 30 + sub * 7.5);

// Acts (absolute frames). Everything is bar/beat-quantized so the score stays locked to the picture.
export const ACT = {
  silent: { from: b(1), dur: b(9, 2) - b(1) }, // 0.0s   the silent keyboard (17s)
  beacon: { from: b(9, 2), dur: b(14) - b(9, 2) }, // 17.0s  the dot, the strip, the wordmark (9s)
  live: { from: b(14), dur: b(17) - b(14) }, // 26.0s  full panel: layer, mods, power (6s)
  hosts: { from: b(17), dur: b(20) - b(17) }, // 32.0s  which computer is typing? (6s)
  keymap: { from: b(20), dur: b(25) - b(20) }, // 38.0s  ⌘⇧K keymap HUD (10s)
  anywhere: { from: b(25), dur: b(31, 2) - b(25) }, // 48.0s  pin, lock, no list, the biggest screen (13s)
  end: { from: b(31, 2), dur: b(36) - b(31, 2) }, // 61.0s  lockup (9s, incl. the tail)
};

export const TOTAL = b(36); // 70.0s

// Every sync point the picture and the score share (absolute frames).
export const T = {
  // 1 — the silent keyboard
  boardDraw: b(1),
  cap1: b(2), // "38 keys. No screen." — 4s on a bare board, then typing starts under it
  typeStart: b(4),
  cap2: b(4, 2), // "Hold NAVI — every key becomes something else." — 5s
  holdNav1: b(5),
  releaseNav1: b(6, 3),
  cap2b: b(7), // "…and nothing tells you where you are." — 3s
  cap3: b(8, 2), // "Until now." — 1s, then the riser carries straight into the ignite
  dim: b(9), // 16.0s

  // 2 — the beacon
  ignite: b(9, 2), // the dot lights up in the menu bar (17.0s — right after "Until now.")
  compactOpen: b(9, 2),
  markIn: b(9, 3),
  wordIn: b(10),
  cap4: b(10, 2), // "It reads your keyboard over Bluetooth LE."
  flyIn: b(12, 2), // the wordmark holds a full 5s before it flies into the corner
  typeLive: b(13, 2),

  // 3 — live
  expand: b(14),
  cap5: b(14, 2), // "Live layer. Live modifiers." — 4s
  holdNav2: b(15),
  shiftHold: b(15, 2),
  shiftRelease: b(16, 1, 2),
  releaseNav2: b(16, 2),

  // 4 — hosts
  hostFlip: b(17),
  cap6: b(17), // "Typing here — or on the other computer?" — 5s
  hostBack: b(18),
  battLow: b(18, 2),
  battRestore: b(19),

  // 5 — keymap
  chordCmd: b(20),
  chordShift: b(20, 1),
  chordK: b(20, 2),
  hudIn: b(20, 3),
  cap7: b(21), // "Every key. Every layer. One glance." — 5s
  hudLiveNav: b(21, 2),
  hudLiveBase: b(22),
  pinSym: b(22, 2),
  cap7b: b(23, 2), // "It follows the live layer. Click a chip to pin it." — 3s
  hudOut: b(24, 2),

  // 6 — anywhere
  cornerPin: b(25),
  cap8: b(25), // "Pin it, lock it — it gets out of your way." — 3s
  no1: b(26, 2), // "No extra hardware."
  no2: b(27), // "No soldering."
  no3: b(27, 2), // "No screen to bolt on."
  cap9: b(28, 2), // "Your computer screen is the biggest screen you own." + zmk-keybeacon — 6s, hero

  // 7 — lockup
  out: b(31, 2),
  markStart: b(31, 3),
  arcsIn: b(32),
  lockWord: b(32, 2),
  tagline: b(33),
  platforms: b(33, 2),
  url: b(34),
  finalTick: b(34, 2),
};
