import React from 'react';
import { batteryColor, HOST, HostKind, K, KB_FONT } from '../tokens';

/**
 * The floating status panel, re-drawn from KeyBeacon's FloatingPanel.swift:
 * 240 pt wide, black 55 % over a system blur, radius 12; a 44 pt layer/modifier
 * row; a "Connectivity & Power" card (white 7 %, radius 8) whose rows appear
 * only when the firmware advertises the capability. Everything is data-driven —
 * the film feeds it the same state the app reads over KBP.
 */

export type PanelState = {
  layer: string;
  mods: { shift: boolean; ctrl: boolean; alt: boolean; cmd: boolean };
  host: HostKind;
  profile: { idx: number; slots: number; open?: boolean };
  split: { leftOn: boolean; rightOn: boolean; left: number | null; right: number | null };
  output: 'BLE' | 'USB' | '—';
  connected: boolean;
};

export const baseState: PanelState = {
  layer: 'BASE',
  mods: { shift: false, ctrl: false, alt: false, cmd: false },
  host: 'here',
  profile: { idx: 1, slots: 5 },
  split: { leftOn: true, rightOn: true, left: 75, right: 91 },
  output: 'BLE',
  connected: true,
};

const MOD_KEYS = ['shift', 'ctrl', 'alt', 'cmd'] as const;
const MOD_CHARS = ['⇧', '⌃', '⌥', '⌘'];

const Mods: React.FC<{ mods: PanelState['mods']; S: number; size: number; gap: number }> = ({ mods, S, size, gap }) => (
  <div style={{ display: 'flex', gap: gap * S }}>
    {MOD_KEYS.map((m, i) => (
      <span
        key={m}
        style={{
          fontFamily: KB_FONT.mono,
          fontSize: size * S,
          fontWeight: 400,
          color: mods[m] ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
          lineHeight: 1,
        }}
      >
        {MOD_CHARS[i]}
      </span>
    ))}
  </div>
);

const Badge: React.FC<{ i: number; current: boolean; open?: boolean; S: number }> = ({ i, current, open, S }) => (
  <div
    style={{
      width: 18 * S,
      height: 18 * S,
      borderRadius: 9 * S,
      boxSizing: 'border-box',
      border: current ? `${2 * S}px solid rgba(255,255,255,0.96)` : `${1 * S}px solid rgba(255,255,255,0.45)`,
      background: current ? 'rgba(255,255,255,0.22)' : 'transparent',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      outline: open ? `${1.5 * S}px dashed ${K.orange}` : 'none',
      outlineOffset: S,
    }}
  >
    <span style={{ fontFamily: KB_FONT.mono, fontSize: 10 * S, fontWeight: 500, color: current ? '#FFFFFF' : 'rgba(255,255,255,0.65)', lineHeight: 1 }}>{i + 1}</span>
    {open && (
      <span style={{ position: 'absolute', right: -4 * S, top: -8 * S, fontSize: 8 * S, fontWeight: 700, color: K.orange }}>⋯</span>
    )}
  </div>
);

const BatteryBar: React.FC<{ side?: 'L' | 'R'; pct: number | null; frozen: boolean; S: number }> = ({ side, pct, frozen, S }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4 * S, opacity: frozen ? 0.65 : 1 }}>
    {side && <span style={{ fontFamily: KB_FONT.sans, fontSize: 10 * S, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>{side}</span>}
    <div style={{ width: 60 * S, height: 6 * S, borderRadius: 3 * S, background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
      <div style={{ width: `${Math.max(0, Math.min(100, pct ?? 0))}%`, height: '100%', borderRadius: 3 * S, background: batteryColor(pct ?? 0) }} />
    </div>
    <span style={{ fontFamily: KB_FONT.mono, fontSize: 10 * S, color: '#FFFFFF', minWidth: 18 * S, marginLeft: 2 * S }}>{pct === null ? '—' : `${pct}%`}</span>
  </div>
);

export const FullPanel: React.FC<{
  state: PanelState;
  S?: number;
  /** How many card rows have arrived (0…7); the card itself fades with `card`. */
  card?: number;
  rows?: number;
  width?: number;
}> = ({ state, S = 2, card = 1, rows = 7, width }) => {
  const shown = (i: number) => (rows > i ? 1 : 0);
  const host = HOST[state.host];
  const W = width ?? 240 * S;
  const rowGap = 4 * S;
  return (
    <div
      style={{
        width: W,
        borderRadius: 12 * S,
        background: K.panel,
        border: `${Math.max(0.5, 0.5 * S)}px solid rgba(255,255,255,0.08)`,
        boxShadow: '0 24px 80px rgba(0,0,0,0.55), 0 2px 10px rgba(0,0,0,0.35)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        paddingBottom: 10 * S,
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      <div style={{ height: 44 * S, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${14 * S}px` }}>
        <span style={{ fontFamily: KB_FONT.mono, fontSize: 15 * S, fontWeight: 600, color: '#FFFFFF', letterSpacing: 0.5 }}>{state.layer}</span>
        <Mods mods={state.mods} S={S} size={15} gap={6} />
      </div>

      <div style={{ padding: `0 ${10 * S}px`, opacity: card }}>
        <div
          style={{
            background: K.card,
            borderRadius: 8 * S,
            padding: `${6 * S}px ${10 * S}px`,
            display: 'flex',
            flexDirection: 'column',
            gap: rowGap,
          }}
        >
          <div style={{ fontFamily: KB_FONT.sans, fontSize: 11 * S, fontWeight: 500, color: 'rgba(255,255,255,0.72)', opacity: shown(0) }}>
            Connectivity &amp; Power
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 * S, opacity: shown(1) }}>
            <span style={{ fontSize: 13 * S, color: host.color, lineHeight: 1 }}>{host.symbol}</span>
            <span style={{ fontFamily: KB_FONT.sans, fontSize: 12 * S, fontWeight: 600, color: '#FFFFFF', whiteSpace: 'nowrap' }}>
              {host.text(state.profile.idx)}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 * S, opacity: shown(2) }}>
            <div style={{ width: 10 * S, height: 10 * S, borderRadius: 5 * S, background: state.connected ? K.green : K.gray }} />
            <span style={{ fontFamily: KB_FONT.sans, fontSize: 12 * S, fontWeight: 500, color: '#FFFFFF' }}>
              {state.connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 * S, opacity: shown(3) }}>
            <span style={{ fontFamily: KB_FONT.sans, fontSize: 11 * S, color: 'rgba(255,255,255,0.72)' }}>Profile</span>
            <div style={{ display: 'flex', gap: 4 * S }}>
              {Array.from({ length: state.profile.slots }, (_, i) => (
                <Badge key={i} i={i} current={i + 1 === state.profile.idx} open={state.profile.open && i + 1 === state.profile.idx} S={S} />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 * S, opacity: shown(4) }}>
            {(['left', 'right'] as const).map((side) => (
              <div key={side} style={{ display: 'flex', alignItems: 'center', gap: 4 * S }}>
                <div style={{ width: 9 * S, height: 9 * S, borderRadius: 4.5 * S, background: state.split[`${side}On`] ? K.green : K.red }} />
                <span style={{ fontFamily: KB_FONT.sans, fontSize: 11 * S, fontWeight: 500, color: '#FFFFFF' }}>
                  {side === 'left' ? 'Left' : 'Right'} {state.split[`${side}On`] ? 'online' : 'offline'}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 * S, opacity: shown(5) }}>
            <span style={{ fontFamily: KB_FONT.sans, fontSize: 11 * S, color: 'rgba(255,255,255,0.72)' }}>Battery</span>
            <BatteryBar side="L" pct={state.split.left} frozen={!state.split.leftOn} S={S} />
            <BatteryBar side="R" pct={state.split.right} frozen={!state.split.rightOn} S={S} />
          </div>

          <div style={{ opacity: shown(6) }}>
            <span style={{ fontFamily: KB_FONT.sans, fontSize: 12 * S, fontWeight: 500, color: '#FFFFFF' }}>Output: {state.output}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/** The compact single-row strip: layer, mods │ ◐P2 │ ●L75 ●R91 │ BLE. */
export const CompactPanel: React.FC<{ state: PanelState; S?: number; parts?: number }> = ({ state, S = 2, parts = 4 }) => {
  const host = HOST[state.host];
  const sep = (
    <span style={{ fontFamily: KB_FONT.sans, fontSize: 12 * S, color: 'rgba(255,255,255,0.35)', lineHeight: 1 }}>│</span>
  );
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8 * S,
        padding: `${8 * S}px ${10 * S}px`,
        borderRadius: 12 * S,
        background: K.panel,
        border: `${Math.max(0.5, 0.5 * S)}px solid rgba(255,255,255,0.08)`,
        boxShadow: '0 20px 64px rgba(0,0,0,0.5), 0 2px 10px rgba(0,0,0,0.3)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        whiteSpace: 'nowrap',
        width: 'fit-content',
      }}
    >
      <span style={{ fontFamily: KB_FONT.mono, fontSize: 13 * S, fontWeight: 600, color: '#FFFFFF', letterSpacing: 0.4 }}>{state.layer}</span>
      <Mods mods={state.mods} S={S} size={12} gap={3} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 * S, opacity: parts > 1 ? 1 : 0 }}>
        {sep}
        <span style={{ fontSize: 11 * S, color: host.color, lineHeight: 1 }}>{host.symbol}</span>
        <span style={{ fontFamily: KB_FONT.mono, fontSize: 11 * S, fontWeight: 500, color: '#FFFFFF' }}>P{state.profile.idx}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 * S, opacity: parts > 2 ? 1 : 0 }}>
        {sep}
        {(['left', 'right'] as const).map((side) => (
          <div key={side} style={{ display: 'flex', alignItems: 'center', gap: 3 * S }}>
            <div style={{ width: 7 * S, height: 7 * S, borderRadius: 3.5 * S, background: state.split[`${side}On`] ? K.green : K.red }} />
            <span style={{ fontFamily: KB_FONT.mono, fontSize: 11 * S, color: '#FFFFFF' }}>
              {side === 'left' ? 'L' : 'R'}
              {state.split[side === 'left' ? 'left' : 'right'] ?? '—'}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 * S, opacity: parts > 3 ? 1 : 0 }}>
        {sep}
        <span style={{ fontFamily: KB_FONT.mono, fontSize: 11 * S, fontWeight: 500, color: '#FFFFFF' }}>{state.output}</span>
      </div>
    </div>
  );
};
