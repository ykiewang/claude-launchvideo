// KeyBeacon brand tokens. The app ships no custom colours — every surface is a macOS
// system semantic colour on a dark HUD — so the film uses the system palette as its
// graphic language: green is "live", orange "elsewhere", red "down", and the rest is ink.

export const K = {
  ink: '#0A0C10',
  ink2: '#0E1218',
  ink3: '#151B24',
  deep: '#07080B',
  paper: '#F5F7FA',

  green: '#32D74B', // ● in use on this computer
  orange: '#FF9F0A', // ◐ active elsewhere
  blue: '#0A84FF', // ◆ on USB
  gray: '#98989D', // ○ cannot determine
  red: '#FF453A', // ✕ disconnected / low battery

  secondary: 'rgba(255,255,255,0.62)',
  tertiary: 'rgba(255,255,255,0.38)',
  faint: 'rgba(255,255,255,0.16)',
  hair: 'rgba(255,255,255,0.14)',
  card: 'rgba(255,255,255,0.07)',
  panel: 'rgba(8,10,14,0.62)',
  hud: 'rgba(20,22,26,0.9)',
};

export const KB_FONT = {
  // CJK falls through to the system faces so the Chinese cut keeps the same weight and feel.
  sans: '"Geist Variable", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, system-ui, sans-serif',
  mono: '"Geist Mono Variable", "SF Mono", "PingFang SC", "Hiragino Sans GB", ui-monospace, monospace',
};

export type HostKind = 'here' | 'elsewhere' | 'usb' | 'unknown' | 'down';

export const HOST: Record<HostKind, { color: string; symbol: string; text: (p?: number) => string }> = {
  here: { color: K.green, symbol: '●', text: () => 'In use on this computer' },
  elsewhere: { color: K.orange, symbol: '◐', text: () => 'In use on another computer' },
  usb: { color: K.blue, symbol: '◆', text: () => 'Keyboard on USB (not this BLE link)' },
  unknown: { color: K.gray, symbol: '○', text: () => 'Cannot determine' },
  down: { color: K.red, symbol: '✕', text: () => 'Disconnected' },
};

export const batteryColor = (pct: number) => (pct < 20 ? K.red : pct < 40 ? K.orange : K.green);
