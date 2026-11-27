/**
 * Workfor brand tokens.
 *
 * The app itself ships no custom colours — every surface is a macOS system semantic colour.
 * The only brand colour in the product is the icon's green gradient, so the film uses green as
 * its graphic language (captions, backdrop, lockup) and renders the UI with a green accent,
 * which is a stock macOS accent choice.
 */
export const MT = {
  greenHi: '#36CE85',
  green: '#11BD75',
  greenLo: '#03A97B',
  greenInk: '#046B4A',

  paper: '#FFFFFF',
  ink: '#16181A',
  desk: '#F2F4F3',

  // macOS system semantics, light appearance.
  accent: '#11BD75', // green accent
  orange: '#FF9F0A', // 🐟 摸鱼中 badge
  secondary: 'rgba(0,0,0,0.56)',
  tertiary: 'rgba(0,0,0,0.26)',
  line: 'rgba(0,0,0,0.10)',
};

export const MT_FONT = {
  sans: '"PingFang SC", "Geist Variable", -apple-system, sans-serif',
  mono: '"SF Mono", "Geist Mono Variable", ui-monospace, monospace',
};

export const MT_GRAD = `linear-gradient(145deg, ${MT.greenHi} 0%, ${MT.green} 45%, ${MT.greenLo} 100%)`;

/** A 换算单位: what you actually work for. */
export type Unit = { emoji: string; name: string; price: number };

/** The two units the film sets up: one you can reach, one you very much cannot. */
export const CAT: Unit = { emoji: '🐱', name: '猫罐头', price: 20 };
export const BIGG: Unit = { emoji: '🚙', name: '大G', price: 1000000 };

const group = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** ¥1,234.56 — two decimals, the working state. */
export const money = (v: number) => `¥${group(v.toFixed(2))}`;

/** ¥1,234 — floored integer, the slacking state. */
export const moneyInt = (v: number) => `¥${group(String(Math.floor(v)))}`;

/** ×4.1 — earnings over unit price, floored to one decimal. A ¥1,000,000 unit therefore reads ×0.0. */
export const unitQty = (v: number, price: number) =>
  (Math.floor((v / price) * 10) / 10).toFixed(1);

/** 🐱 ×4.1 — the menu bar label. */
export const unitLabel = (v: number, u: Unit) => `${u.emoji} ×${unitQty(v, u.price)}`;

/** ¥20 / 个 — the price line in the settings list. */
export const unitPrice = (u: Unit) => `¥${group(String(u.price))} / 个`;

/**
 * Privacy masking, exactly as MenuBarLabelRenderer.maskLike does it: digits become `*`,
 * everything else survives. So ¥83.42 → ¥**.** and 🐱 ×4.1 → 🐱 ×*.*
 */
export const maskLike = (s: string) => s.replace(/\d/g, '*');

export type Privacy = 'normal' | 'privacy' | 'fullPrivacy';

/** 1h 30m / 30m / 45s */
export const dur = (sec: number) =>
  sec < 60 ? `${Math.floor(sec)}s` : sec < 3600 ? `${Math.floor(sec / 60)}m` : `${Math.floor(sec / 3600)}h ${Math.floor((sec % 3600) / 60)}m`;
