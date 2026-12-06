import React from 'react';
import { K, KB_FONT } from '../tokens';
import { MenuGlyph, WifiGlyph } from './Mark';

const clock = '9:41';

/** A generic dark desktop: wallpaper, a menu bar with the beacon item, ghost windows. */
export const Desk: React.FC<{ dim?: number; windows?: number; menu?: number }> = ({ dim = 1, windows = 0, menu = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: 'radial-gradient(120% 90% at 50% -10%, #1B2432 0%, #10141B 46%, #07080B 100%)' }}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(60% 44% at 50% 0%, rgba(50,215,75,0.10) 0%, rgba(50,215,75,0) 62%)',
        opacity: 0.9,
      }}
    />
    {windows > 0 && (
      <>
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 210,
            width: 620,
            height: 380,
            borderRadius: 12,
            background: 'rgba(255,255,255,0.045)',
            border: '1px solid rgba(255,255,255,0.09)',
            opacity: 0.9 * windows,
          }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 26, top: 34 + i * 34, width: 260 - (i % 3) * 40, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.13)' }} />
          ))}
          <div style={{ position: 'absolute', right: 26, top: 30, width: 250, height: 300, borderRadius: 8, background: 'rgba(255,255,255,0.06)' }} />
        </div>
        <div
          style={{
            position: 'absolute',
            right: 150,
            top: 420,
            width: 520,
            height: 320,
            borderRadius: 12,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            opacity: 0.8 * windows,
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 24, top: 30 + i * 30, width: 200 - (i % 2) * 50, height: 9, borderRadius: 4.5, background: 'rgba(255,255,255,0.12)' }} />
          ))}
          <div style={{ position: 'absolute', left: 24, top: 170, width: 300, height: 120, borderRadius: 8, background: 'rgba(50,215,75,0.08)' }} />
        </div>
      </>
    )}
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: 40,
        background: 'rgba(8,10,13,0.55)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 18px',
        opacity: menu,
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontFamily: KB_FONT.sans, fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>File</span>
        <span style={{ fontFamily: KB_FONT.sans, fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>Edit</span>
        <span style={{ fontFamily: KB_FONT.sans, fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>View</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div id="kb-menu-glyph" style={{ display: 'flex' }}>
          <MenuGlyph size={18} />
        </div>
        <WifiGlyph size={17} />
        <div style={{ width: 24, height: 12, borderRadius: 3.5, border: '1px solid rgba(255,255,255,0.55)', position: 'relative' }}>
          <div style={{ position: 'absolute', left: 1.5, top: 1.5, bottom: 1.5, width: 15, background: K.green, borderRadius: 1.5 }} />
          <div style={{ position: 'absolute', right: -3.5, top: 3.5, width: 2, height: 5, borderRadius: 1, background: 'rgba(255,255,255,0.55)' }} />
        </div>
        <span style={{ fontFamily: KB_FONT.mono, fontSize: 12.5, color: 'rgba(255,255,255,0.8)' }}>{clock}</span>
      </div>
    </div>
    <div style={{ position: 'absolute', inset: 0, background: '#05060A', opacity: (1 - dim) * 0.82, pointerEvents: 'none' }} />
  </div>
);
