import React from 'react';
import { KC, KF } from './tokens';

export const PANEL_W = 320;
export const PANEL_H = 200;

const LAYERS = ['Base', 'Nav', 'Sym', 'Fn', 'Mouse'];
const MODS = ['⌘', '⌥', '⌃', '⇧'];

interface PanelProps {
  layer?: number;
  mods?: boolean[];
  leftBattery?: number;
  rightBattery?: number;
  connected?: boolean;
  opacity?: number;
  scale?: number;
}

const Battery: React.FC<{ pct: number; label: string }> = ({ pct, label }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
    <div
      style={{
        width: 28,
        height: 14,
        borderRadius: 3,
        border: `1.5px solid ${KC.border}`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${pct}%`,
          background: pct > 20 ? KC.green : KC.orange,
          borderRadius: 1.5,
          transition: 'width 0.3s',
        }}
      />
    </div>
    <span
      style={{
        fontFamily: KF.mono,
        fontSize: 11,
        color: KC.mute2,
        lineHeight: 1,
      }}
    >
      {label}
    </span>
  </div>
);

export const Panel: React.FC<PanelProps> = ({
  layer = 0,
  mods = [false, false, false, false],
  leftBattery = 100,
  rightBattery = 100,
  connected = true,
  opacity = 1,
  scale = 1,
}) => (
  <div
    style={{
      width: PANEL_W,
      height: PANEL_H,
      background: KC.surface,
      borderRadius: 16,
      border: `1px solid ${KC.border}`,
      boxShadow: '0 8px 40px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.4)',
      display: 'flex',
      flexDirection: 'column',
      padding: '18px 20px',
      gap: 14,
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: '50% 50%',
      fontFamily: KF.sans,
      boxSizing: 'border-box',
    }}
  >
    {/* Header */}
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: connected ? KC.green : KC.mute,
            boxShadow: connected ? `0 0 8px ${KC.greenGlow}` : 'none',
          }}
        />
        <span style={{ fontSize: 13, fontWeight: 500, color: KC.mute2, letterSpacing: '-0.01em' }}>
          KeyBeacon
        </span>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <Battery pct={leftBattery} label="L" />
        <Battery pct={rightBattery} label="R" />
      </div>
    </div>

    {/* Layer */}
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {LAYERS.map((name, i) => (
          <div
            key={name}
            style={{
              flex: 1,
              height: 32,
              borderRadius: 8,
              background: i === layer ? KC.blue : KC.bg2,
              border: `1px solid ${i === layer ? KC.blue : KC.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: i === layer ? 600 : 400,
              color: i === layer ? '#fff' : KC.mute,
              letterSpacing: '-0.01em',
              boxShadow: i === layer ? `0 0 12px ${KC.blueGlow}` : 'none',
            }}
          >
            {name}
          </div>
        ))}
      </div>
    </div>

    {/* Mods */}
    <div style={{ display: 'flex', gap: 6 }}>
      {MODS.map((sym, i) => (
        <div
          key={sym}
          style={{
            flex: 1,
            height: 36,
            borderRadius: 8,
            background: mods[i] ? KC.blueGlow : KC.bg2,
            border: `1px solid ${mods[i] ? KC.blue : KC.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            color: mods[i] ? KC.blue : KC.mute,
            boxShadow: mods[i] ? `0 0 10px ${KC.blueGlow}` : 'none',
          }}
        >
          {sym}
        </div>
      ))}
    </div>
  </div>
);
