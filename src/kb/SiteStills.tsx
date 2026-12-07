import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CompactPanel, FullPanel, PanelState, baseState } from './ui/Panel';
import { HOST, K, KB_FONT } from './tokens';

/**
 * Stills for https://ykiewang.github.io/keybeacon — every picture on the site is
 * rendered from the same components the film uses, so nothing on the page is a
 * screenshot of a machine we cannot reproduce.
 *
 * Render with scripts/render-site-stills.sh (writes straight into the site repo).
 */

export const HERE: PanelState = { ...baseState };

export const ELSEWHERE: PanelState = {
  ...baseState,
  host: 'elsewhere',
  profile: { idx: 2, slots: 5 },
  split: { leftOn: true, rightOn: true, left: 75, right: 98 },
};

export const DOWN: PanelState = {
  ...baseState,
  host: 'down',
  connected: false,
  profile: { idx: 3, slots: 5 },
  split: { leftOn: true, rightOn: true, left: 78, right: 91 },
  output: '—',
};

const Plate: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>{children}</AbsoluteFill>
);

export const PanelShot: React.FC<{ state: PanelState }> = ({ state }) => (
  <Plate>
    <FullPanel state={state} S={3} width={288 * 3} />
  </Plate>
);

export const CompactShot: React.FC<{ state: PanelState }> = ({ state }) => (
  <Plate>
    <CompactPanel state={state} S={3.6} />
  </Plate>
);

// ---------------------------------------------------------------------------
// The menu-bar menu, re-drawn: 13 pt SF, a dark vibrant sheet, 4 % hairlines.
// ---------------------------------------------------------------------------

const Chevron: React.FC<{ size?: number }> = ({ size = 9 }) => (
  <svg width={size} height={size * 1.6} viewBox="0 0 9 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1.5 2 7 7 1.5 12" />
  </svg>
);

const Row: React.FC<{
  label: string;
  keycap?: string;
  sub?: boolean;
  check?: boolean;
  dim?: boolean;
  size: number;
}> = ({ label, keycap, sub, check, dim, size }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6 * size,
      height: 22 * size,
      padding: `0 ${14 * size}px`,
      fontFamily: KB_FONT.sans,
      fontSize: 13 * size,
      color: dim ? 'rgba(255,255,255,0.35)' : '#FFFFFF',
      letterSpacing: 0.1,
    }}
  >
    <span style={{ width: 12 * size, flexShrink: 0, display: 'inline-flex' }}>
      {check ? (
        <svg width={11 * size} height={11 * size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : null}
    </span>
    <span style={{ flex: 1 }}>{label}</span>
    {keycap ? (
      <span style={{ color: 'rgba(255,255,255,0.45)', fontFamily: KB_FONT.sans, fontSize: 13 * size }}>{keycap}</span>
    ) : null}
    {sub ? <span style={{ color: 'rgba(255,255,255,0.55)', marginLeft: 4 * size }}><Chevron size={9 * size} /></span> : null}
  </div>
);

const Sep: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ height: 1 * size, background: 'rgba(255,255,255,0.12)', margin: `${5 * size}px ${14 * size}px` }} />
);

export const MenuShot: React.FC<{ s?: number }> = ({ s = 3.5 }) => {
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          width: 210 * s,
          borderRadius: 10 * s,
          background: 'rgba(28,30,34,0.82)',
          border: `${Math.max(0.5, 0.5 * s)}px solid rgba(255,255,255,0.12)`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.55), 0 2px 10px rgba(0,0,0,0.4)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          padding: `${6 * s}px 0`,
          color: K.paper,
        }}
      >
        <Row label="TOTEM" dim size={s} />
        <Sep size={s} />
        <Row label="Keyboard" sub size={s} />
        <Sep size={s} />
        <Row label="Reconnect" keycap="⌘R" size={s} />
        <Row label="Show Floating Panel" check size={s} />
        <Row label="Lock / Click-through" keycap="⌘L" size={s} />
        <Row label="Pin to Corner" sub size={s} />
        <Row label="Display Mode" sub size={s} />
        <Row label="Language" sub size={s} />
        <Sep size={s} />
        <Row label="Quit" keycap="⌘Q" size={s} />
      </div>
    </AbsoluteFill>
  );
};

export const STATE_BY_NAME = { here: HERE, elsewhere: ELSEWHERE, down: DOWN } as const;
export type StateName = keyof typeof STATE_BY_NAME;
export const stateColor = (n: StateName) => HOST[STATE_BY_NAME[n].host].color;
