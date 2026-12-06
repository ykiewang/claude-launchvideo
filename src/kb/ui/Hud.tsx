import React from 'react';
import { Board, Press } from './Board';
import { K, KB_FONT } from '../tokens';
import { contentSize, LAYER_NAMES, LAYERS, TOTEM_38 } from '../data';

/**
 * The keymap HUD, re-drawn from KeymapPanel.swift + KeymapView.swift: a HUD-material
 * window (radius 14) with capsule layer chips, a ✕, a source badge, and the board at
 * 54 pt per unit / 3 pt inset / 12 pt padding. It follows the live layer unless a
 * chip is pinned; then the live badge says where the keyboard actually is.
 */
export const Hud: React.FC<{
  f: number;
  s?: number;
  shownLayer: (typeof LAYER_NAMES)[number];
  liveLayer: (typeof LAYER_NAMES)[number];
  pinned: boolean;
  presses?: Press[];
  chipPulse?: Partial<Record<(typeof LAYER_NAMES)[number], number>>;
}> = ({ f, s = 2, shownLayer, liveLayer, pinned, presses = [], chipPulse = {} }) => {
  const board = contentSize(TOTEM_38, s);
  const chrome = 40 * s;
  const W = Math.max(board.w, 400 * s);
  const Hh = board.h + chrome;
  const selected = LAYER_NAMES.indexOf(shownLayer);
  return (
    <div
      style={{
        width: W,
        height: Hh,
        borderRadius: 14 * s,
        background: K.hud,
        border: `${Math.max(0.5, 0.5 * s)}px solid rgba(255,255,255,0.12)`,
        boxShadow: '0 40px 120px rgba(0,0,0,0.6), 0 4px 18px rgba(0,0,0,0.4)',
        backdropFilter: 'blur(30px) saturate(1.4)',
        WebkitBackdropFilter: 'blur(30px) saturate(1.4)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 10 * s,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 2 * s,
          height: 22 * s,
          padding: `${2 * s}px`,
          borderRadius: 11 * s,
          background: 'rgba(255,255,255,0.08)',
          boxSizing: 'border-box',
        }}
      >
        {LAYER_NAMES.map((name, i) => {
          const on = i === selected;
          const pulse = chipPulse[name] ?? 0;
          return (
            <div
              key={name}
              style={{
                padding: `0 ${9 * s}px`,
                height: 18 * s,
                display: 'flex',
                alignItems: 'center',
                borderRadius: 9 * s,
                background: on ? 'rgba(255,255,255,0.28)' : pulse > 0.01 ? `rgba(255,255,255,${0.1 + 0.14 * pulse})` : 'transparent',
                color: on ? '#FFFFFF' : 'rgba(255,255,255,0.68)',
                fontFamily: KB_FONT.sans,
                fontSize: 12 * s,
                fontWeight: 500,
                letterSpacing: 0.2,
              }}
            >
              {name}
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          top: 8 * s,
          right: 10 * s,
          width: 20 * s,
          height: 20 * s,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'rgba(255,255,255,0.55)',
          fontSize: 12 * s,
          fontWeight: 500,
        }}
      >
        ✕
      </div>

      {pinned && (
        <div
          style={{
            position: 'absolute',
            left: 12 * s,
            top: 10 * s,
            height: 22 * s,
            display: 'flex',
            alignItems: 'center',
            fontFamily: KB_FONT.sans,
            fontSize: 10 * s,
            fontWeight: 500,
            color: 'rgba(255,255,255,0.55)',
          }}
        >
          live: {liveLayer}
        </div>
      )}

      <div style={{ position: 'absolute', left: (W - board.w) / 2, top: chrome, width: board.w, height: board.h }}>
        <Board s={s} labels={LAYERS[shownLayer]} f={f} presses={presses} capFill="rgba(255,255,255,0.08)" capStroke="rgba(255,255,255,0.28)" />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 12 * s,
          bottom: 8 * s,
          fontFamily: KB_FONT.sans,
          fontSize: 10 * s,
          fontWeight: 500,
          color: 'rgba(255,255,255,0.5)',
        }}
      >
        Layout: library (Totem (38 keys))
      </div>
    </div>
  );
};
