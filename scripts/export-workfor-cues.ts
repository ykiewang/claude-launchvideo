// Exports Workfor's sync points to out/workfor-cues.json for the soundtrack generator.
// Everything comes from T in Teaser.tsx, so the sound cannot drift from the picture.
// Run: npx tsx scripts/export-workfor-cues.ts
import { writeFileSync, mkdirSync } from 'node:fs';
import { TEASER_TOTAL, T } from '../src/mt/Teaser';

const FPS = 60;
const BPM = 120;
const BEAT = FPS * 60 / BPM; // 30 frames
const BAR = BEAT * 4; // 120 frames

/** Frames where the menu-bar number visibly rolls. */
const tickRanges: [number, number][] = [
  [T.doneClick + 4, T.setOpen], // the bar is alive before the settings open
  [T.setShut + 8, T.setOpen2], // cat food is the unit now
  [T.catClick + 4, T.eyeClick], // and again after the car
  [T.fishClick + 4, T.fishEndClick], // the whole slacking session
];

/** One tick every 10 cents; 0.62 ¥/s means ~6 ticks a second. Matches `earned()` in the film. */
const ticks: number[] = [];
for (const [a, b] of tickRanges) {
  for (let f = a; f < b; f++) if (f % 10 === 0) ticks.push(f);
}

const cues = {
  fps: FPS,
  total: TEASER_TOTAL,
  bpm: BPM,
  beat: BEAT,
  bar: BAR,
  bars: Math.floor(TEASER_TOTAL / BAR),
  t: T,
  clicks: {
    done: T.doneClick,
    add: T.addClick,
    save: T.saveClick,
    big: T.bigClick,
    cat: T.catClick,
    eye: T.eyeClick,
    fish: T.fishClick,
    fishEnd: T.fishEndClick,
  },
  windows: {
    formIn: T.formIn,
    formShut: T.formShut,
    setOpen: T.setOpen,
    setShut: T.setShut,
    setOpen2: T.setOpen2,
    setShut2: T.setShut2,
    sheetOpen: T.sheetOpen,
    sheetShut: T.sheetShut,
    panelOpen: T.panelOpen,
    panelShut: T.panelShut,
    panelOpen2: T.panelOpen2,
    panelOpen3: T.panelOpen3,
    cardIn: T.cardIn,
    cardOut: T.cardOut,
  },
  camera: {
    push: T.push,
    out: T.out,
  },
  captions: [T.cap0, T.cap0b, T.cap1, T.cap2, T.cap3, T.cap4, T.cap5, T.cap7, T.cap8, T.cap9, T.cap10, T.cap11, T.cap12, T.cap13, T.cap14, T.cap15],
  typing: { name: T.typeName, price: T.typePrice, emoji: T.typeEmoji },
  lockup: { in: T.lockup, slogan: T.slogan },
  ticks,
};

mkdirSync('out', { recursive: true });
writeFileSync('out/workfor-cues.json', JSON.stringify(cues, null, 2));
console.log('wrote out/workfor-cues.json', Object.keys(cues).join(', '), `${ticks.length} ticks`);
