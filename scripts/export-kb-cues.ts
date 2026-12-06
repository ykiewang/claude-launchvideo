// Exports every sync point of the KeyBeacon film to out/kb-cues.json for the soundtrack
// generator. Camera moves are measured for their velocity peak so whooshes sit where the
// frame is actually moving fastest, not where the keyframe happens to be.
// Run: npx tsx scripts/export-kb-cues.ts
import { writeFileSync, mkdirSync } from 'fs';
import { ACT, b, FPS, T, TOTAL } from '../src/kb/timeline';
import { camAt, KB_PRESSES, SHOTS } from '../src/kb/KeyBeacon';

const peakBetween = (f0: number, f1: number) => {
  let best = f0;
  let bestV = -1;
  for (let f = f0 + 1; f <= f1; f++) {
    const a = camAt(f - 1);
    const c = camAt(f);
    const v = Math.hypot(c.ax - a.ax, c.ay - a.ay, (Math.log(c.k) - Math.log(a.k)) * 900);
    if (v > bestV) {
      bestV = v;
      best = f;
    }
  }
  return best;
};

// one whoosh anchor per camera move, named by the shot it arrives at
const peaks: Record<string, number> = {};
for (let i = 1; i < SHOTS.length; i++) peaks[`shot${i}`] = peakBetween(SHOTS[i - 1].f + 1, SHOTS[i].f);

const cues = {
  fps: FPS,
  total: TOTAL,
  bpm: 120,
  bars: Math.ceil(TOTAL / 120),
  acts: ACT,
  t: T,
  // every physical key press: typing ticks; layer keys also glitch the harmony
  presses: KB_PRESSES.map((p) => ({ i: p.i, at: p.at, hold: p.hold ?? 7 })),
  peaks,
  sfx: {
    // act 1 — the silent keyboard
    dim: T.dim, // riser lands on the ignite
    caps: [T.cap1, T.cap2, T.cap2b, T.cap3, T.cap4, T.cap5, T.cap6, T.cap7, T.cap7b, T.cap8, T.cap9],
    navHold: [T.holdNav1, T.holdNav2, T.hudLiveNav],
    navRelease: [T.releaseNav1, T.releaseNav2, T.hudLiveBase],
    shiftHold: T.shiftHold,
    shiftRelease: T.shiftRelease,
    // act 2 — the beacon
    ignite: T.ignite,
    compact: T.compactOpen,
    mark: T.markIn,
    word: T.wordIn,
    fly: T.flyIn,
    // act 3 — live
    expand: T.expand,
    // act 4 — hosts
    hostFlip: T.hostFlip,
    hostBack: T.hostBack,
    battLow: T.battLow,
    battRestore: T.battRestore,
    // act 5 — keymap
    chord: [T.chordCmd, T.chordShift, T.chordK],
    hudIn: T.hudIn,
    hudOut: T.hudOut,
    pin: T.pinSym,
    // act 6 — anywhere
    corner: T.cornerPin,
    nos: [T.no1, T.no2, T.no3],
    cap9: T.cap9,
    // act 7 — lockup
    out: T.out,
    markStart: T.markStart,
    arcs: T.arcsIn,
    lockWord: T.lockWord,
    tagline: T.tagline,
    platforms: T.platforms,
    url: T.url,
    final: T.finalTick,
  },
};
mkdirSync('out', { recursive: true });
writeFileSync('out/kb-cues.json', JSON.stringify(cues, null, 1));
console.log('wrote out/kb-cues.json', JSON.stringify(peaks));
