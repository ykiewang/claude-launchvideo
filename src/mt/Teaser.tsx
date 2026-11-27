import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { E, hitPulse, mix, prog, SPR, spr } from '../lib/anim';
import { Cursor } from '../fx/Cursor';
import { MenuBar, TICKER_FROM_RIGHT } from './MenuBar';
import { Panel, PANEL_W } from './Panel';
import { Settings, WIN } from './Settings';
import { FORM_WIN, SalaryForm } from './SalaryForm';
import { CARD_W, FeedbackCard } from './FeedbackCard';
import { BIGG, CAT, MT, MT_FONT, MT_GRAD, Privacy, Unit } from './tokens';
import { ActIntro } from './ActIntro';

/**
 * Workfor — 46s teaser, framed for any aspect ratio.
 *
 * The hook is the name: you don't work for money, you work for the thing money buys.
 * So the film opens on an abstract number, walks through actually defining a unit in
 * settings, and turns the whole product into cat food. Then it tries the same trick with
 * a ¥1,000,000 car, gets ×0.0, and goes back to the cat.
 *
 * Every shot is a framing — a point in desktop space, a scale, and where that point should
 * land in the frame as a fraction of width and height. LAYOUTS tunes those per aspect ratio,
 * so the same beat sheet plays landscape for the App Store and vertical for 小红书.
 *
 * Beat map (60 fps):
 *    0  配置薪资: where the number comes from
 *  470  the bar starts ticking
 *  756  settings → 显示单位 → 添加换算单位 → 猫罐头
 * 1346  the dropdown: every number is cat food now
 * 1566  settings again: 🚙 大G, ¥1,000,000 / 个 → ×0.0
 * 1996  back to the cat
 * 2168  privacy: 🐱 ×*.* — a meeting is starting
 * 2380  the meeting is over: 开始摸鱼, the number keeps going
 * 2730  结束摸鱼 → the feedback card totals the session
 * 3030  lockup
 */
export const TEASER_TOTAL = 3720;

const O = 360;

export const T = {
  // 配置薪资: where the number comes from.
  formIn: O + 16,
  cap0: O + 76,
  cap0b: O + 226,
  doneClick: O + 392,
  formShut: O + 410,
  // The bar starts ticking.
  cap1: O + 470,
  push: O + 586,
  cap2: O + 666,
  // 换算单位.
  setOpen: O + 756,
  cap3: O + 826,
  addClick: O + 906,
  sheetOpen: O + 924,
  typeName: O + 956,
  cap4: O + 974,
  typePrice: O + 1030,
  typeEmoji: O + 1082,
  saveClick: O + 1138,
  sheetShut: O + 1156,
  setShut: O + 1226,
  cap5: O + 1272,
  panelOpen: O + 1346,
  // 大G.
  setOpen2: O + 1566,
  cap7: O + 1612,
  setShut2: O + 1702,
  panelOpen2: O + 1732,
  bigClick: O + 1792,
  cap8: O + 1822,
  cap9: O + 1910,
  catClick: O + 1996,
  cap10: O + 2028,
  // 隐私模式.
  cap11: O + 2112,
  eyeClick: O + 2168,
  panelShut: O + 2208,
  cap12: O + 2268,
  // 摸鱼: the meeting is over.
  cap13: O + 2380,
  panelOpen3: O + 2450,
  fishClick: O + 2530,
  cap14: O + 2556,
  fishEndClick: O + 2730,
  cardIn: O + 2746,
  cap15: O + 2782,
  cardOut: O + 2960,
  // Lockup.
  out: O + 3000,
  lockup: O + 3030,
  slogan: O + 3124,
};

/** One frame of the slacking shot stands for 9 s, so the session reads 30 min by the end. */
const SLACK_RATE = 9;
/** ¥59.40/h, the hourly rate the panel shows. */
const PER_SEC = 59.4 / 3600;
/** 摸鱼汇总 already had this on the books before the shot. */
const SLACK_BEFORE = { sec: 20 * 60, earn: 27.78 };

const CARD = { w: 1520, h: 900 };
const TICKER = { x: CARD.w - TICKER_FROM_RIGHT, y: 12 };
const PANEL_TOP = 32;
const PANEL_H = 517;

/** Where the two windows sit on the desktop. */
const WIN_AT = { x: (CARD.w - WIN.w) / 2, y: (CARD.h - WIN.h) / 2 };
const FORM_AT = { x: (CARD.w - FORM_WIN.w) / 2, y: (CARD.h - FORM_WIN.h) / 2 };

/** Today's earnings. Sped up for the teaser so the cents visibly roll. */
const earned = (f: number) => 83.42 + (f / 60) * 0.62;

/** A framing: a desktop point (ax, ay) shown at (px, py) of the frame, at scale k. */
type Cam = { k: number; ax: number; ay: number; px: number; py: number };

type Layout = {
  wide: Cam;
  close: Cam;
  panel: Cam;
  card: Cam;
  set: Cam;
  form: Cam;
  /** Caption block distance from the bottom, as a fraction of height. */
  capBottom: number;
  /** Caption type scale, relative to the landscape sizes passed by each Caption. */
  capScale: number;
  /** Sub-caption scale, on top of capScale — vertical needs a bigger jump than the main line. */
  subScale: number;
  /** Lockup type scale. */
  lockScale: number;
  /** Height of the white scrim under the captions, as a fraction of height. */
  scrim: number;
};

const CARD_MID = { ax: CARD.w / 2, ay: CARD.h / 2 };
const PANEL_MID = { ax: TICKER.x, ay: PANEL_TOP + PANEL_H / 2 };
const CARD_MID_POP = { ax: TICKER.x, ay: PANEL_TOP + 76 };
const SET_MID = { ax: WIN_AT.x + WIN.w / 2, ay: WIN_AT.y + WIN.h / 2 };
const FORM_MID = { ax: FORM_AT.x + FORM_WIN.w / 2, ay: FORM_AT.y + FORM_WIN.h / 2 };

/**
 * Landscape keeps the whole Mac screen in view and pushes in from the side.
 * Vertical gets closer on everything — a 1080-wide frame has no room for context, so each
 * window is sized to nearly fill the width and the caption sits in the lower third.
 */
const LAYOUTS: Record<'wide' | 'tall', Layout> = {
  wide: {
    wide: { k: 0.74, ...CARD_MID, px: 0.5, py: 0.398 },
    close: { k: 4.6, ax: TICKER.x, ay: TICKER.y, px: 0.5, py: 0.278 },
    panel: { k: 1.5, ...PANEL_MID, px: 0.5625, py: 0.39 },
    card: { k: 2.5, ...CARD_MID_POP, px: 0.5, py: 0.40 },
    set: { k: 1.35, ...SET_MID, px: 0.469, py: 0.421 },
    form: { k: 1.3, ...FORM_MID, px: 0.469, py: 0.426 },
    capBottom: 0.05,
    capScale: 1,
    subScale: 1,
    lockScale: 1,
    scrim: 0.3,
  },
  tall: {
    wide: { k: 0.654, ...CARD_MID, px: 0.5, py: 0.34 },
    close: { k: 4.4, ax: TICKER.x, ay: TICKER.y, px: 0.27, py: 0.3 },
    panel: { k: 2.2, ...PANEL_MID, px: 0.54, py: 0.415 },
    card: { k: 2.9, ...CARD_MID_POP, px: 0.5, py: 0.335 },
    set: { k: 1.7, ...SET_MID, px: 0.5, py: 0.38 },
    form: { k: 1.83, ...FORM_MID, px: 0.5, py: 0.38 },
    capBottom: 0.165,
    capScale: 1.18,
    subScale: 1.5,
    lockScale: 1,
    scrim: 0.42,
  },
};

const shotsOf = (L: Layout): { f: number; cam: Cam; ease?: (t: number) => number }[] => [
  { f: 0, cam: L.form },
  { f: T.formShut, cam: L.form },
  { f: T.formShut + 70, cam: L.wide, ease: E.cam },
  { f: T.push, cam: L.wide },
  { f: T.push + 75, cam: L.close, ease: E.cam },
  { f: T.setOpen - 10, cam: L.close },
  { f: T.setOpen + 70, cam: L.set, ease: E.cam },
  { f: T.setShut, cam: L.set },
  { f: T.setShut + 70, cam: L.close, ease: E.cam },
  { f: T.panelOpen, cam: L.close },
  { f: T.panelOpen + 66, cam: L.panel, ease: E.cam },
  { f: T.setOpen2, cam: L.panel },
  { f: T.setOpen2 + 62, cam: L.set, ease: E.cam },
  { f: T.setShut2, cam: L.set },
  { f: T.panelOpen2 + 46, cam: L.panel, ease: E.cam },
  { f: T.panelShut, cam: L.panel },
  { f: T.panelShut + 62, cam: L.close, ease: E.cam },
  { f: T.panelOpen3 - 16, cam: L.close },
  { f: T.panelOpen3 + 58, cam: L.panel, ease: E.cam },
  { f: T.cardIn - 12, cam: L.panel },
  { f: T.cardIn + 54, cam: L.card, ease: E.cam },
  { f: T.out, cam: L.card },
];

const camAt = (f: number, L: Layout): Cam => {
  const shots = shotsOf(L);
  if (f <= shots[0].f) return shots[0].cam;
  for (let i = 1; i < shots.length; i++) {
    const a = shots[i - 1];
    const b = shots[i];
    if (f > b.f) continue;
    const t = prog(f, a.f, b.f, b.ease ?? E.linear);
    return {
      k: Math.exp(mix(Math.log(a.cam.k), Math.log(b.cam.k), t)),
      ax: mix(a.cam.ax, b.cam.ax, t),
      ay: mix(a.cam.ay, b.cam.ay, t),
      px: mix(a.cam.px, b.cam.px, t),
      py: mix(a.cam.py, b.cam.py, t),
    };
  }
  return shots[shots.length - 1].cam;
};

/** Card-space targets the cursor aims at, measured against the rebuilt layouts. */
const HOT = {
  done: { x: FORM_AT.x + 469, y: FORM_AT.y + 615 },
  eye: { x: TICKER.x + 162, y: PANEL_TOP + 34 },
  add: { x: WIN_AT.x + 75, y: WIN_AT.y + 217 },
  save: { x: WIN_AT.x + 410, y: WIN_AT.y + 517 },
  chipCat: { x: TICKER.x - PANEL_W / 2 + 115, y: PANEL_TOP + 105 },
  chipBig: { x: TICKER.x - PANEL_W / 2 + 193, y: PANEL_TOP + 105 },
  fish: { x: TICKER.x - PANEL_W / 2 + 95, y: PANEL_TOP + 495 },
};

/** Characters revealed one step at a time, so the field fills like someone is typing. */
const typed = (s: string, start: number, step: number, f: number) => {
  const cs = Array.from(s);
  const n = Math.max(0, Math.min(cs.length, Math.floor((f - start) / step) + 1));
  return cs.slice(0, n).join('');
};

const Caption: React.FC<{
  f: number;
  at: number;
  until: number;
  text: React.ReactNode;
  sub?: React.ReactNode;
  size?: number;
  L: Layout;
  H: number;
}> = ({ f, at, until, text, sub, size = 52, L, H }) => {
  const i = spr(f, at, SPR.soft);
  const o = i * (1 - prog(f, until, until + 18, E.swift));
  if (o <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: H * L.capBottom,
        textAlign: 'center',
        opacity: o,
        transform: `translateY(${(1 - i) * 24}px)`,
        textShadow: '0 2px 24px rgba(255,255,255,0.9)',
      }}
    >
      <div
        style={{
          fontFamily: MT_FONT.sans,
          fontSize: size * L.capScale,
          fontWeight: 600,
          color: MT.ink,
          letterSpacing: 1,
          lineHeight: 1.35,
        }}
      >
        {text}
      </div>
      {sub && (
        <div
          style={{
            fontFamily: MT_FONT.sans,
            fontSize: 24 * L.capScale * L.subScale,
            color: MT.secondary,
            marginTop: 13 * L.capScale,
            letterSpacing: 1.5,
            lineHeight: 1.4,
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

const Lockup: React.FC<{ f: number; s: number }> = ({ f, s: S }) => {
  const i = spr(f, T.lockup, SPR.soft);
  if (i <= 0.001) return null;
  const w = spr(f, T.lockup + 12, SPR.soft);
  const s1 = spr(f, T.slogan, SPR.soft);
  const s2 = spr(f, T.slogan + 26, SPR.soft);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: i }}>
      <Img
        src={staticFile('mt/icon.png')}
        style={{
          width: 172 * S,
          height: 172 * S,
          borderRadius: 38 * S,
          transform: `scale(${0.84 + 0.16 * i})`,
          boxShadow: '0 28px 64px rgba(3,120,80,0.28)',
        }}
      />
      <div
        style={{
          fontFamily: MT_FONT.sans,
          fontSize: 84 * S,
          fontWeight: 600,
          color: MT.ink,
          marginTop: 36 * S,
          letterSpacing: -1,
          opacity: w,
          transform: `translateY(${(1 - w) * 18}px)`,
        }}
      >
        Workfor
      </div>
      <div
        style={{
          marginTop: 44 * S,
          textAlign: 'center',
          fontFamily: MT_FONT.sans,
          fontSize: 34 * S,
          lineHeight: 1.6,
          color: MT.secondary,
        }}
      >
        <div style={{ opacity: s1, transform: `translateY(${(1 - s1) * 14}px)` }}>
          你每天上班，到底是
        </div>
        <div style={{ opacity: s2, transform: `translateY(${(1 - s2) * 14}px)`, marginTop: 6 }}>
          <span style={{ fontFamily: MT_FONT.mono, color: MT.ink, fontWeight: 500 }}>
            workformoney
          </span>
          <span>，还是 </span>
          <span style={{ fontFamily: MT_FONT.mono, color: MT.green, fontWeight: 600 }}>
            workformycat
          </span>
          <span>？</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Teaser: React.FC = () => {
  const f = useCurrentFrame();
  const fd = Math.round(f);
  const { width: W, height: H } = useVideoConfig();
  const L = LAYOUTS[W >= H ? 'wide' : 'tall'];
  const cam = camAt(f, L);
  const v = earned(fd);

  // Which unit the product is counting in.
  const unit: Unit | undefined =
    fd >= T.catClick ? CAT : fd >= T.bigClick ? BIGG : fd >= T.saveClick ? CAT : undefined;
  const saved: Unit[] = fd >= T.setOpen2 ? [CAT, BIGG] : fd >= T.saveClick ? [CAT] : [];
  // The slacking session: started when the meeting ends, closed by the feedback card.
  const slacking = fd >= T.fishClick && fd < T.fishEndClick;
  const sessionSec =
    Math.max(0, Math.min(fd, T.fishEndClick) - T.fishClick) * SLACK_RATE;
  const sessionEarn = sessionSec * PER_SEC;
  // Privacy is for the meeting only; it comes back off when the panel reopens after it.
  const privacy: Privacy = fd >= T.eyeClick && fd < T.panelOpen3 ? 'privacy' : 'normal';

  const cardIn = spr(f, O, SPR.soft);
  const lockFade = prog(f, T.out, T.lockup + 10, E.swift);

  // Settings window: in for the cat, out, in again for the car.
  const setT =
    Math.max(
      spr(f, T.setOpen, SPR.soft) * (1 - prog(f, T.setShut, T.setShut + 26, E.in)),
      spr(f, T.setOpen2, SPR.soft) * (1 - prog(f, T.setShut2, T.setShut2 + 26, E.in)),
    );
  const sheetOn = fd >= T.sheetOpen && fd < T.sheetShut;

  // 配置薪资 window: the film's first shot, gone once you hit 完成.
  const formT = spr(f, T.formIn, SPR.soft) * (1 - prog(f, T.formShut, T.formShut + 26, E.in));

  // Dropdown: open for the cat reveal, and again for the car.
  const panelT = Math.max(
    spr(f, T.panelOpen, SPR.snap) * (1 - prog(f, T.setOpen2, T.setOpen2 + 20, E.in)),
    spr(f, T.panelOpen2, SPR.snap) * (1 - prog(f, T.panelShut, T.panelShut + 20, E.in)),
    spr(f, T.panelOpen3, SPR.snap) * (1 - prog(f, T.fishEndClick, T.fishEndClick + 16, E.in)),
  );

  // The popover the app throws up when a session closes.
  const cardT = spr(f, T.cardIn, SPR.snap) * (1 - prog(f, T.cardOut, T.cardOut + 20, E.in));

  // Clicks.
  const donePress = hitPulse(f - T.doneClick + 2, 2, 7);
  const eyePress = hitPulse(f - T.eyeClick + 2, 2, 7);
  const addPress = hitPulse(f - T.addClick + 2, 2, 7);
  const savePress = hitPulse(f - T.saveClick + 2, 2, 7);
  const catPress = hitPulse(f - T.catClick + 2, 2, 7);
  const bigPress = hitPulse(f - T.bigClick + 2, 2, 7);
  const fishPress = Math.max(
    hitPulse(f - T.fishClick + 2, 2, 7),
    hitPulse(f - T.fishEndClick + 2, 2, 7),
  );
  const barFocus = Math.max(
    hitPulse(f - T.saveClick - 20 + 2, 3, 12),
    hitPulse(f - T.bigClick + 2, 3, 12),
    hitPulse(f - T.catClick + 2, 3, 12),
    hitPulse(f - T.fishClick + 2, 3, 12),
    hitPulse(f - T.fishEndClick + 2, 3, 12),
    hitPulse(f - T.eyeClick + 2, 3, 12),
  );

  // The cursor visits four targets in turn.
  const visit = (target: { x: number; y: number }, at: number) => {
    const c = camAt(at, L);
    return { x: c.px * W + (target.x - c.ax) * c.k, y: c.py * H + (target.y - c.ay) * c.k };
  };
  const trips = [
    { at: T.doneClick, to: visit(HOT.done, T.doneClick), press: donePress },
    { at: T.addClick, to: visit(HOT.add, T.addClick), press: addPress },
    { at: T.saveClick, to: visit(HOT.save, T.saveClick), press: savePress },
    { at: T.bigClick, to: visit(HOT.chipBig, T.bigClick), press: bigPress },
    { at: T.catClick, to: visit(HOT.chipCat, T.catClick), press: catPress },
    { at: T.eyeClick, to: visit(HOT.eye, T.eyeClick), press: eyePress },
    { at: T.fishClick, to: visit(HOT.fish, T.fishClick), press: fishPress },
    { at: T.fishEndClick, to: visit(HOT.fish, T.fishEndClick), press: fishPress },
  ];
  const trip = trips.find((t) => f >= t.at - 64 && f < t.at + 48);
  const curIn = trip ? prog(f, trip.at - 56, trip.at - 6, E.glide) : 0;
  const curX = trip ? mix(trip.to.x + W * 0.13, trip.to.x, curIn) : 0;
  const curY = trip ? mix(trip.to.y + H * 0.3, trip.to.y, curIn) : 0;
  const curO = trip
    ? prog(f, trip.at - 62, trip.at - 46) * (1 - prog(f, trip.at + 22, trip.at + 46))
    : 0;

  const ox = cam.px * W - cam.ax * cam.k;
  const oy = cam.py * H - cam.ay * cam.k;

  const sheet = sheetOn
    ? {
        name: typed('猫罐头', T.typeName, 18, f),
        price: typed('20', T.typePrice, 16, f),
        emoji: typed('🐱', T.typeEmoji, 10, f),
        caret: (fd < T.typePrice ? 'name' : fd < T.typeEmoji ? 'price' : 'emoji') as
          | 'name'
          | 'price'
          | 'emoji',
      }
    : undefined;

  return (
    <AbsoluteFill style={{ background: MT.desk, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(120% 90% at 50% 6%, rgba(54,206,133,0.20) 0%, rgba(54,206,133,0.05) 45%, rgba(255,255,255,0) 72%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: CARD.w,
          height: CARD.h,
          transform: `translate(${ox}px, ${oy}px) scale(${cam.k}) translateY(${(1 - cardIn) * 50}px)`,
          transformOrigin: '0 0',
          opacity: cardIn * (1 - lockFade),
          borderRadius: 20,
          background: MT.paper,
          boxShadow: '0 50px 120px rgba(3,70,48,0.26), 0 2px 8px rgba(0,0,0,0.08)',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, borderRadius: 20, overflow: 'hidden' }}>
          <div
            style={{ position: 'absolute', left: 0, right: 0, top: 24, bottom: 0, background: MT_GRAD }}
          >
            <AbsoluteFill
              style={{
                background:
                  'radial-gradient(70% 60% at 30% 20%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 60%)',
              }}
            />
          </div>

          {/* 配置薪资, the opening shot. */}
          {formT > 0.002 && (
            <div
              style={{
                position: 'absolute',
                left: FORM_AT.x,
                top: FORM_AT.y,
                opacity: Math.min(1, formT * 1.5),
                transform: `scale(${mix(0.95, 1, formT)})`,
                transformOrigin: '50% 50%',
              }}
            >
              <SalaryForm donePress={donePress} />
            </div>
          )}

          {/* Settings window, on the desktop under the bar. */}
          {setT > 0.002 && (
            <div
              style={{
                position: 'absolute',
                left: WIN_AT.x,
                top: WIN_AT.y,
                opacity: Math.min(1, setT * 1.5),
                transform: `scale(${mix(0.95, 1, setT)})`,
                transformOrigin: '50% 50%',
              }}
            >
              <Settings
                units={saved}
                activeName={unit?.name}
                sheet={sheet}
                addPress={addPress}
                savePress={savePress}
                sample={v}
              />
            </div>
          )}

          <MenuBar
            value={v}
            unit={unit}
            slacking={slacking}
            masked={privacy === 'privacy'}
            press={Math.max(catPress, bigPress)}
            focus={barFocus}
          />
        </div>

        {/* The dropdown, hanging under the ticker. */}
        {panelT > 0.002 && (
          <div
            style={{
              position: 'absolute',
              left: TICKER.x - PANEL_W / 2,
              top: PANEL_TOP,
              opacity: Math.min(1, panelT * 1.4),
              transform: `scale(${mix(0.94, 1, panelT)})`,
              transformOrigin: '50% 0%',
            }}
          >
            <Panel
              value={v}
              units={saved}
              unit={unit}
              slacking={slacking}
              tab="today"
              chipPress={Math.max(catPress, bigPress)}
              chipIndex={catPress > bigPress ? 1 : 2}
              privacy={privacy}
              eyePress={eyePress}
              fishPress={fishPress}
              slackSec={SLACK_BEFORE.sec + sessionSec}
              slackEarn={SLACK_BEFORE.earn + sessionEarn}
            />
          </div>
        )}

        {/* 摸鱼结束反馈卡片, same status-item anchor as the dropdown. */}
        {cardT > 0.002 && (
          <div
            style={{
              position: 'absolute',
              left: TICKER.x - CARD_W / 2,
              top: PANEL_TOP,
              opacity: Math.min(1, cardT * 1.4),
              transform: `scale(${mix(0.9, 1, cardT)})`,
              transformOrigin: '50% 0%',
            }}
          >
            <FeedbackCard
              quote="打工人的胜利 +1"
              sessionSec={(T.fishEndClick - T.fishClick) * SLACK_RATE}
              sessionEarn={(T.fishEndClick - T.fishClick) * SLACK_RATE * PER_SEC}
              todaySec={SLACK_BEFORE.sec + (T.fishEndClick - T.fishClick) * SLACK_RATE}
              todayEarn={SLACK_BEFORE.earn + (T.fishEndClick - T.fishClick) * SLACK_RATE * PER_SEC}
              unit={unit}
            />
          </div>
        )}
      </div>

      {/* Captions often land on the green desktop, which eats dark type. A soft white
          scrim keeps them legible without putting a hard box on screen. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: H * L.scrim,
          opacity: 1 - lockFade,
          background:
            'linear-gradient(to top, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.80) 42%, rgba(255,255,255,0) 100%)',
        }}
      />

      <div style={{ opacity: 1 - lockFade }}>
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap0}
          until={T.cap0b}
          text="先告诉它，你的薪资怎么算"
          sub="只存在你自己的 Mac 上，不联网、不要账号"
          size={48}
        />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap0b}
          until={T.doneClick}
          text="月薪 ÷ 本月实际工作日 ÷ 每日有效工时"
          sub="午休不计薪 · 法定节假日和调休，它自己认得"
          size={40}
        />
        <Caption L={L} H={H} f={f} at={T.cap1} until={T.push} text="然后，每一秒都在变成钱" sub="菜单栏就能看见" />
        <Caption L={L} H={H} f={f} at={T.cap2} until={T.setOpen} text="但「钱」太抽象了" />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap3}
          until={T.sheetOpen}
          text="设置里有个「换算单位」"
          sub="换成什么，你自己定"
          size={48}
        />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap4}
          until={T.saveClick}
          text="起个名字，填个单价"
          sub="预览里就能看到菜单栏会变成什么样"
          size={48}
        />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap5}
          until={T.setOpen2}
          text="你 workfor 什么，它就显示什么"
          sub="🐱 猫罐头 · ¥20/罐 — 所有数字同步换算"
          size={46}
        />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap7}
          until={T.bigClick}
          text="当然，你也可以 workfor 别的"
          sub="🚙 大G · ¥1,000,000 / 个"
          size={46}
        />
        <Caption L={L} H={H} f={f} at={T.cap8} until={T.cap9} text="今天已经 workformy 大G……" size={48} />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap9}
          until={T.catClick}
          text="0.0 个"
          sub="干满一个月，也凑不出 0.1 个"
          size={58}
        />
        <Caption L={L} H={H} f={f} at={T.cap10} until={T.cap11} text="我还是更爱 workfor 我的猫" size={48} />
        <Caption L={L} H={H} f={f} at={T.cap11} until={T.cap12} text="——等等，要开会了" size={50} />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap12}
          until={T.cap13}
          text="一键切到隐私模式"
          sub="数字糊成 ×*.*，鼠标碰一下才给你看"
          size={48}
        />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap13}
          until={T.cap14}
          text="开会结束，好累"
          sub="摸一会儿鱼吧"
          size={50}
        />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap14}
          until={T.cap15}
          text="一键切到摸鱼"
          sub="🐟 摸鱼中 — 这段时间的钱，照样一秒一秒进来"
          size={48}
        />
        <Caption
          L={L}
          H={H}
          f={f}
          at={T.cap15}
          until={T.out}
          text="摸鱼结束，弹窗给你结算"
          sub="这一趟摸了多久、多挣了几罐猫罐头"
          size={46}
        />
        <Cursor x={curX} y={curY} scale={1.4 * L.lockScale} press={trip?.press ?? 0} opacity={curO} />
      </div>

      <Lockup f={f} s={L.lockScale} />

      {f < O + 20 && (
        <AbsoluteFill style={{ opacity: 1 - prog(f, O - 24, O + 8, E.swift) }}>
          <ActIntro />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
