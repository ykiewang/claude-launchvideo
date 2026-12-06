import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { E, hitPulse, mix, prog, SPR, spr } from '../lib/anim';
import { Words } from '../fx/Words';
import { b, T, TOTAL } from './timeline';
import { HostKind, K, KB_FONT } from './tokens';
import { Board, Press } from './ui/Board';
import { baseState, CompactPanel, FullPanel, PanelState } from './ui/Panel';
import { Hud } from './ui/Hud';
import { Desk } from './ui/Desk';
import { Mark, MenuGlyph } from './ui/Mark';
import { LAYER_NAMES, LAYERS, contentSize, TOTEM_38 } from './data';

const PANEL_AT = { x: 1384, y: 76 };
// The full card is wider than the compact strip: the battery row needs ~244 pt at 1×
// (caption + two bars at the original 60 pt track + both percentages), which the
// shipping app fits by letting the panel exceed its 240 pt nominal width. Right edges
// stay flush at x = 1864 so the expansion reads as the card growing leftwards.
const FULL_W = 576;
const FULL_AT = { x: 1864 - FULL_W, y: PANEL_AT.y };
const CORNER_AT = { x: 56, y: 76 };
const BOARD_CENTER = { x: 930, y: 640 };
const BOARD_S = 90 / 54;
const BOARD_SIZE = contentSize(TOTEM_38, BOARD_S);
const HUD_S = 1.7;
const HUD_AT = { x: 960, y: 462 };
const HUD_SIZE = (() => {
  const bd = contentSize(TOTEM_38, HUD_S);
  return { w: Math.max(bd.w, 400 * HUD_S), h: bd.h + 40 * HUD_S };
})();

export const SHOTS = [
  { f: 0, k: 1.06, ax: 930, ay: 620 },
  { f: 360, k: 1.14, ax: 930, ay: 632 },
  { f: 720, k: 1.2, ax: 884, ay: 668 },
  { f: 960, k: 1.0, ax: 960, ay: 600, ease: E.cam },
  { f: 1020, k: 1.45, ax: 1560, ay: 300, ease: E.cam },
  { f: 1260, k: 1.0, ax: 960, ay: 470, ease: E.cam },
  { f: 1560, k: 1.52, ax: 1540, ay: 320, ease: E.cam },
  { f: 2040, k: 1.68, ax: 1500, ay: 335, ease: E.cam },
  { f: 2280, k: 1.5, ax: 1560, ay: 330, ease: E.cam },
  { f: 2460, k: 1.45, ax: 980, ay: 470, ease: E.cam },
  { f: 2760, k: 1.42, ax: 990, ay: 470, ease: E.cam },
  { f: 2880, k: 1.06, ax: 960, ay: 520, ease: E.cam },
  { f: 3660, k: 1.0, ax: 960, ay: 540, ease: E.cam },
];

export const camAt = (f: number) => {
  if (f <= SHOTS[0].f) return SHOTS[0];
  for (let i = 1; i < SHOTS.length; i++) {
    const a = SHOTS[i - 1];
    const c = SHOTS[i];
    if (f > c.f) continue;
    const t = prog(f, a.f, c.f, c.ease ?? E.cam);
    return {
      k: Math.exp(mix(Math.log(a.k), Math.log(c.k), t)),
      ax: mix(a.ax, c.ax, t),
      ay: mix(a.ay, c.ay, t),
    };
  }
  return SHOTS[SHOTS.length - 1];
};

// Physical key presses on the Totem (indices into TOTEM_38). Typed letters spell out words;
// the layer keys are held exactly while the panel reads NAVI.
export const KB_PRESSES: Press[] = [
  { i: 15, at: T.typeStart + 0, hold: 5 },
  { i: 2, at: T.typeStart + 9, hold: 5 },
  { i: 18, at: T.typeStart + 18, hold: 5 },
  { i: 18, at: T.typeStart + 27, hold: 5 },
  { i: 8, at: T.typeStart + 36, hold: 5 },
  { i: 33, at: T.holdNav1, hold: T.releaseNav1 - T.holdNav1 },
  { i: 17, at: T.typeLive + 0, hold: 5 },
  { i: 2, at: T.typeLive + 9, hold: 5 },
  { i: 5, at: T.typeLive + 18, hold: 5 },
  { i: 33, at: T.holdNav2, hold: T.releaseNav2 - T.holdNav2 },
  { i: 19, at: T.shiftHold, hold: T.shiftRelease - T.shiftHold },
  { i: 33, at: T.hudLiveNav, hold: T.hudLiveBase - T.hudLiveNav },
  { i: 15, at: T.no1, hold: 24 },
  { i: 17, at: T.no2, hold: 24 },
  { i: 37, at: T.no3, hold: 24 },
];

const CHORD = [
  { at: T.chordCmd, ch: '⌘' },
  { at: T.chordShift, ch: '⇧' },
  { at: T.chordK, ch: 'K' },
];

const Cap: React.FC<{
  f: number;
  at: number;
  until: number;
  text: string;
  sub?: React.ReactNode;
  size?: number;
  y?: number;
  align?: 'center' | 'left';
  charge?: string;
}> = ({ f, at, until, text, sub, size = 44, y = 86, align = 'center', charge = K.green }) => {
  const o = prog(f, until, until + 14, E.swift);
  if (f < at - 4 || o >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: y,
        opacity: 1 - o,
        textAlign: align,
        padding: '0 120px',
        transform: `translateY(${o * 14}px)`,
      }}
    >
      <div style={{ fontFamily: KB_FONT.sans, fontSize: size, fontWeight: 500, color: 'rgba(255,255,255,0.95)', letterSpacing: -0.4, lineHeight: 1.24 }}>
        <Words text={text} frame={f} start={at} stagger={5} dur={20} rise={0.4} blur={10} />
      </div>
      {sub && (
        <div style={{ fontFamily: KB_FONT.sans, fontSize: 24, fontWeight: 400, color: 'rgba(255,255,255,0.55)', marginTop: 16, lineHeight: 1.4 }}>
          <Words text="" frame={f} start={at + 8} stagger={4} dur={18} rise={0.5} blur={8} />
          <span style={{ opacity: prog(f, at + 8, at + 26, E.out) }}>{sub}</span>
        </div>
      )}
      <span style={{ display: 'none' }}>{charge}</span>
    </div>
  );
};

const NoLine: React.FC<{ f: number; at: number; until: number; idx: number; text: string }> = ({ f, at, until, idx, text }) => {
  if (f < at - 2) return null;
  const p = prog(f, at, at + 18, E.out);
  const dimmed = prog(f, at + 26, at + 40, E.smooth) * (until > at + 40 ? 1 : 0);
  const out = prog(f, until, until + 16, E.in);
  return (
    <div
      style={{
        position: 'absolute',
        left: 150,
        top: 360 + idx * 96,
        opacity: (1 - out) * (1 - 0.62 * dimmed),
        transform: `translateX(${(1 - p) * 34}px)`,
        filter: `blur(${(1 - p) * 12}px)`,
        display: 'flex',
        alignItems: 'baseline',
        gap: 26,
      }}
    >
      <span style={{ fontFamily: KB_FONT.mono, fontSize: 20, color: 'rgba(255,255,255,0.35)', width: 44 }}>0{idx + 1}</span>
      <span style={{ fontFamily: KB_FONT.sans, fontSize: 62, fontWeight: 600, letterSpacing: -1, color: '#FFFFFF' }}>{text}</span>
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; r: number; o?: number; halo?: number }> = ({ x, y, r, o = 1, halo = 0 }) => (
  <>
    {halo > 0.01 && <div style={{ position: 'absolute', left: x - r * 6, top: y - r * 6, width: r * 12, height: r * 12, borderRadius: '50%', background: `radial-gradient(circle, rgba(50,215,75,${0.35 * halo}) 0%, rgba(50,215,75,0) 62%)` }} />}
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: K.green, opacity: o, boxShadow: '0 0 18px rgba(50,215,75,0.75)' }} />
  </>
);

export const KeyBeacon: React.FC = () => {
  const f = useCurrentFrame();
  const fd = Math.round(f);
  const { width: W, height: H } = useVideoConfig();
  const cam = camAt(fd);

  const nav1 = fd >= T.holdNav1 && fd < T.releaseNav1;
  const nav2 = fd >= T.holdNav2 && fd < T.releaseNav2;
  const navHud = fd >= T.hudLiveNav && fd < T.hudLiveBase;
  const layer: 'BASE' | 'NAVI' = nav1 || nav2 || navHud ? 'NAVI' : 'BASE';
  const shift = fd >= T.shiftHold && fd < T.shiftRelease;

  const host: HostKind = fd >= T.hostFlip && fd < T.hostBack ? 'elsewhere' : 'here';
  const low = fd >= T.battLow && fd < T.battRestore;

  const state: PanelState = {
    ...baseState,
    layer,
    mods: { ...baseState.mods, shift },
    host,
    split: { leftOn: true, rightOn: !low, left: 75, right: low ? 19 : 91 },
  };

  const compactOn = fd >= T.ignite && fd < T.expand;
  const fullOn = fd >= T.expand && fd < T.cornerPin;
  const cornerOn = fd >= T.cornerPin;

  const parts = Math.max(1, Math.min(4, 1 + Math.floor((fd - T.ignite) / 9)));
  const rowsN = Math.max(0, Math.min(7, 1 + Math.floor((fd - T.expand - 6) / 6)));
  const cardIn = prog(f, T.expand, T.expand + 10, E.out);

  const compactIn = spr(f, T.ignite, SPR.snap);

  const cornerX = mix(PANEL_AT.x, CORNER_AT.x, spr(f, T.cornerPin, SPR.snap));

  const hudIn = spr(f, T.hudIn, SPR.snap);
  const hudOutP = prog(f, T.hudOut, T.hudOut + 22, E.in);
  const pinned = fd >= T.pinSym;
  const hudShown: (typeof LAYER_NAMES)[number] = pinned ? 'SYM' : layer;
  const hudLive: (typeof LAYER_NAMES)[number] = layer;
  const chipPulse = {
    NAVI: hitPulse(fd - T.hudLiveNav + 2, 2, 8),
    SYM: hitPulse(fd - T.pinSym + 2, 2, 8),
  };

  const menuGlow = hitPulse(fd - T.ignite + 2, 2, 9) + hitPulse(fd - T.finalTick + 2, 2, 12);
  const deskDim = 1 - 0.55 * prog(f, T.no1, T.no1 + 24) - 0.45 * prog(f, T.out, T.out + 30);

  const lockFade = prog(f, T.out, T.out + 26, E.in);

  // The board is the subject while it types; once the panel or the HUD takes over it
  // steps back to a texture, so captions and cards never fight the key labels.
  const boardBehindMark = prog(f, T.markIn - 6, T.markIn + 12, E.smooth) * (1 - prog(f, T.flyIn + 18, T.flyIn + 40, E.smooth));
  const boardBehindPanel = prog(f, T.expand - 8, T.expand + 14, E.smooth) * (1 - prog(f, T.cornerPin, T.cornerPin + 24, E.smooth));
  const boardBehindNo = prog(f, T.no1 - 8, T.no1 + 16, E.smooth);
  const boardBehindHud = prog(f, T.hudIn - 6, T.hudIn + 12, E.smooth) * (1 - prog(f, T.hudOut + 4, T.hudOut + 22, E.smooth));
  const boardDim = Math.min(
    mix(1, 0.18, boardBehindMark),
    mix(1, 0.44, boardBehindPanel),
    mix(1, 0.22, boardBehindNo),
    mix(1, 0.08, boardBehindHud),
  );

  // The full card leaves when the HUD arrives and does not come back; the compact
  // corner strip takes over at the pin.
  const panelDash = 1 - prog(f, T.hudIn - 8, T.hudIn + 14, E.smooth);

  // The green dot: ignites in the menu bar, then flies to the lockup where it becomes the mark's beacon.
  const dotFly = prog(f, T.out + 4, T.markStart + 20, E.glide);
  const dotX = mix(1772, HUD_AT.x, dotFly);
  const dotY = mix(20, 430, dotFly) - Math.sin(dotFly * Math.PI) * 90;
  const dotO = prog(f, T.ignite - 2, T.ignite + 6) * (1 - prog(f, T.markStart + 18, T.markStart + 26));

  const boardLabels = LAYERS[layer];

  const push = (x: number, y: number) => `translate(${960 - x * cam.k}px, ${540 - y * cam.k}px) scale(${cam.k})`;

  return (
    <AbsoluteFill style={{ background: K.ink, overflow: 'hidden' }}>
      <Desk dim={deskDim} windows={prog(f, T.cornerPin + 6, T.cornerPin + 34, E.out) * (1 - prog(f, T.no1 + 10, T.no1 + 40))} />

      {/* World: moves with the camera. */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: 1 - lockFade }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: push(cam.ax, cam.ay), willChange: 'transform' }}>
          <div
            style={{
              position: 'absolute',
              left: BOARD_CENTER.x - BOARD_SIZE.w / 2,
              top: BOARD_CENTER.y - BOARD_SIZE.h / 2,
              opacity: boardDim,
            }}
          >
            <Board s={BOARD_S} labels={boardLabels} f={f} presses={KB_PRESSES} draw={{ start: T.boardDraw, step: 1.6 }} />
          </div>

          {compactOn && (
            <div
              style={{
                position: 'absolute',
                left: PANEL_AT.x,
                top: PANEL_AT.y,
                opacity: Math.min(1, compactIn * 1.3),
                transform: `translateY(${(1 - compactIn) * -16}px) scale(${0.96 + 0.04 * compactIn})`,
                transformOrigin: '85% 0%',
              }}
            >
              <CompactPanel state={state} S={2} parts={parts} />
            </div>
          )}

          {fullOn && (
            <div style={{ position: 'absolute', left: FULL_AT.x, top: FULL_AT.y, opacity: Math.min(1, cardIn * 2) * panelDash }}>
              <FullPanel state={state} S={2} card={cardIn} rows={rowsN} width={FULL_W} />
            </div>
          )}

          {cornerOn && (
            <div
              style={{
                position: 'absolute',
                left: cornerX,
                top: CORNER_AT.y,
                opacity: prog(f, T.cornerPin - 2, T.cornerPin + 8),
                transform: `scale(${0.94 + 0.06 * spr(f, T.cornerPin, SPR.snap)})`,
                transformOrigin: '0% 0%',
              }}
            >
              <CompactPanel state={state} S={2} parts={4} />
            </div>
          )}

          {fd >= T.hudIn && fd < T.hudOut + 26 && (
            <div
              style={{
                position: 'absolute',
                left: HUD_AT.x - HUD_SIZE.w / 2,
                top: HUD_AT.y - HUD_SIZE.h / 2,
                opacity: Math.min(1, hudIn * 2) * (1 - hudOutP),
                transform: `scale(${(0.94 + 0.06 * hudIn) * (1 - 0.08 * hudOutP)}) translateY(${(1 - hudIn) * 18 + hudOutP * -20}px)`,
                filter: `blur(${(1 - hudIn) * 8}px)`,
              }}
            >
              <Hud f={f} s={HUD_S} shownLayer={hudShown} liveLayer={hudLive} pinned={pinned} presses={KB_PRESSES} chipPulse={chipPulse} />
            </div>
          )}
        </div>
      </div>

      {/* Screen space from here on. */}
      <div style={{ position: 'absolute', left: 1772 - 30, top: 20 - 30, opacity: menuGlow > 0.01 ? 1 : 0 }}>
        {menuGlow > 0.01 && (
          <div style={{ position: 'absolute', left: 30 - 18, top: 30 - 18 }}>
            <MenuGlyph size={20} glow={Math.min(1, menuGlow)} />
          </div>
        )}
      </div>

      <Dot x={dotX} y={dotY} r={7} o={dotO} halo={hitPulse(fd - T.ignite + 2, 2, 16) + (fd > T.finalTick ? hitPulse(fd - T.finalTick + 2, 2, 12) : 0)} />

      {/* Act 2 wordmark, which then flies into the menu-bar corner. */}
      {fd >= T.markIn - 2 && fd < T.flyIn + 30 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 330,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: (() => {
              const inn = prog(f, T.markIn, T.markIn + 16, E.out);
              const out = prog(f, T.flyIn, T.flyIn + 24, E.in);
              return inn * (1 - out);
            })(),
            transform: (() => {
              const inn = prog(f, T.markIn, T.markIn + 16, E.out);
              const out = prog(f, T.flyIn, T.flyIn + 24, E.in);
              const s = (0.92 + 0.08 * inn) * (1 - 0.72 * out);
              return `translate(${out * 800}px, ${out * -260}px) scale(${s})`;
            })(),
          }}
        >
          <div style={{ position: 'absolute', left: '50%', top: 10, width: 1360, height: 860, marginLeft: -680, pointerEvents: 'none', background: 'radial-gradient(closest-side, rgba(50,215,75,0.16) 0%, rgba(50,215,75,0.05) 46%, rgba(50,215,75,0) 72%)', opacity: prog(f, T.markIn, T.markIn + 14, E.out) * (1 - prog(f, T.flyIn - 6, T.flyIn + 20, E.in)) }} />
          <Mark size={184} p={{ cap: prog(f, T.markIn, T.markIn + 14, E.out), dot: prog(f, T.markIn + 6, T.markIn + 18), wave: prog(f, T.markIn + 10, T.markIn + 26, E.out) }} />
          <div style={{ marginTop: 20, fontFamily: KB_FONT.sans, fontSize: 98, fontWeight: 600, letterSpacing: -1.6, color: '#FFFFFF' }}>
            <Words text="KeyBeacon" frame={f} start={T.wordIn} stagger={2} dur={22} rise={0.28} blur={12} />
          </div>
          <div style={{ marginTop: 18, fontFamily: KB_FONT.mono, fontSize: 22, letterSpacing: 4, color: 'rgba(255,255,255,0.4)', opacity: prog(f, T.wordIn + 14, T.wordIn + 30, E.out) }}>
            KEYBOARD STATE, ON SCREEN
          </div>
        </div>
      )}

      {/* ⌘⇧K chord chips. */}
      {fd >= T.chordCmd - 6 && fd < T.hudIn + 40 && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, display: 'flex', justifyContent: 'center', gap: 14, opacity: prog(f, T.chordCmd - 8, T.chordCmd - 2) * (1 - prog(f, T.hudIn + 16, T.hudIn + 36, E.in)) }}>
          {CHORD.map((c, i) => {
            const down = fd >= c.at && fd < c.at + 12 ? 1 : 0;
            const appear = prog(f, T.chordCmd - 8 + i * 3, T.chordCmd + i * 3, E.out);
            return (
              <div
                key={c.ch}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 12,
                  background: down ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.22)',
                  boxShadow: down ? 'inset 0 2px 10px rgba(0,0,0,0.5)' : '0 6px 20px rgba(0,0,0,0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: KB_FONT.mono,
                  fontSize: 26,
                  color: 'rgba(255,255,255,0.92)',
                  opacity: appear,
                  transform: `translateY(${(1 - appear) * 16 + down * 2}px) scale(${down ? 0.94 : 1})`,
                }}
              >
                {c.ch}
              </div>
            );
          })}
        </div>
      )}

      {/* Captions. */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 440, pointerEvents: 'none', background: 'linear-gradient(to top, rgba(4,5,8,0.94) 0%, rgba(4,5,8,0.72) 30%, rgba(4,5,8,0.32) 62%, rgba(4,5,8,0) 100%)', opacity: 1 - lockFade }} />
      <div style={{ position: 'absolute', left: 0, top: 210, width: 1120, height: 520, pointerEvents: 'none', background: 'linear-gradient(to right, rgba(4,5,8,0.88) 0%, rgba(4,5,8,0.6) 54%, rgba(4,5,8,0) 100%)', opacity: prog(f, T.no1 - 8, T.no1 + 10, E.smooth) * (1 - prog(f, T.cap9 - 6, T.cap9 + 14, E.smooth)) }} />
      <Cap f={f} at={T.cap1} until={T.cap2} text="38 keys. No screen." sub="Your layer, your mods, your battery — all invisible." />
      <Cap f={f} at={T.cap2} until={T.cap2b} text="Hold NAVI — every key becomes something else." sub="ZMK calls it a layer. Your keyboard won't tell you." />
      <Cap f={f} at={T.cap2b} until={T.cap3} text="…and nothing tells you where you are." />
      <Cap f={f} at={T.cap3} until={T.dim} text="Until now." size={58} />
      <Cap f={f} at={T.cap4} until={T.expand} text="It reads your keyboard over Bluetooth LE." sub="One Kconfig symbol. An open protocol. ZMK first." />
      <Cap f={f} at={T.cap5} until={T.releaseNav2 + 10} text="Live layer. Live modifiers." sub="Not a guess — the firmware itself is talking." />
      <Cap f={f} at={T.hostFlip} until={T.battRestore + 60} text="Typing here — or on the other computer?" sub="● here   ◐ elsewhere   ○ unknown   ✕ link down" />
      <Cap f={f} at={T.cap7} until={T.cap7b} text="Every key. Every layer. One glance." sub="⌘⇧K lifts the keymap HUD, as a cheat sheet you can keep." />
      <Cap f={f} at={T.cap7b} until={T.cornerPin - 6} text="It follows the live layer. Click a chip to pin it." />
      <Cap f={f} at={T.cap8} until={T.no1 - 8} text="Pin it, lock it — it gets out of your way." />
      <Cap f={f} at={T.cap9} until={T.out - 2} text="Your computer screen is the biggest screen you own." sub="Add zmk-keybeacon — a few lines in your ZMK config." size={54} />

      {fd >= T.no1 - 4 && fd < T.cap9 + 22 && (
        <>
          <NoLine f={f} at={T.no1} until={T.cap9} idx={0} text="No extra hardware." />
          <NoLine f={f} at={T.no2} until={T.cap9} idx={1} text="No soldering." />
          <NoLine f={f} at={T.no3} until={T.cap9} idx={2} text="No screen to bolt on." />
          <div style={{ position: 'absolute', left: 150, top: 300, opacity: prog(f, T.no1, T.no1 + 16) * (1 - prog(f, T.cap9 - 6, T.cap9 + 10)), fontFamily: KB_FONT.mono, fontSize: 18, letterSpacing: 5, color: K.green }}>
            WHAT YOU DON&rsquo;T NEED
          </div>
        </>
      )}

      {/* Lockup. */}
      {fd >= T.markStart - 2 && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 318, display: 'flex', justifyContent: 'center' }}>
            <Mark
              size={172}
              p={{
                cap: prog(f, T.markStart, T.markStart + 14, E.out),
                dot: prog(f, T.arcsIn - 4, T.arcsIn + 8),
                wave: prog(f, T.arcsIn + 2, T.arcsIn + 22, E.out),
              }}
            />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontFamily: KB_FONT.sans, fontSize: 96, fontWeight: 600, letterSpacing: -2, color: '#FFFFFF' }}>
            <Words text="KeyBeacon" frame={f} start={T.lockWord} stagger={2} dur={24} rise={0.26} blur={14} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 678, textAlign: 'center', fontFamily: KB_FONT.sans, fontSize: 33, fontWeight: 400, color: 'rgba(255,255,255,0.62)' }}>
            <Words text="See what your keyboard can't show you." frame={f} start={T.tagline} stagger={4} dur={22} rise={0.4} blur={10} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 746, textAlign: 'center', fontFamily: KB_FONT.mono, fontSize: 21, letterSpacing: 3, color: 'rgba(255,255,255,0.4)', opacity: prog(f, T.platforms, T.platforms + 24, E.out) }}>
            ZMK&nbsp;&nbsp;·&nbsp;&nbsp;macOS&nbsp;&nbsp;·&nbsp;&nbsp;Windows&nbsp;&nbsp;·&nbsp;&nbsp;over Bluetooth LE
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 92, textAlign: 'center', fontFamily: KB_FONT.mono, fontSize: 24, color: K.green, opacity: prog(f, T.url, T.url + 24, E.out), letterSpacing: 0.5 }}>
            ykiewang.github.io/keybeacon
          </div>
        </div>
      )}

      <AbsoluteFill style={{ background: '#000', opacity: prog(f, TOTAL - 22, TOTAL - 2, E.in) }} />
    </AbsoluteFill>
  );
};

export const KB_TOTAL = TOTAL;
export { b };
