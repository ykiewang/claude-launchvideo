import React from 'react';
import { K } from '../tokens';

const arc = (cx: number, cy: number, r: number, from: number, to: number) => {
  const a = (from * Math.PI) / 180;
  const b = (to * Math.PI) / 180;
  const x1 = cx + r * Math.cos(a);
  const y1 = cy + r * Math.sin(a);
  const x2 = cx + r * Math.cos(b);
  const y2 = cy + r * Math.sin(b);
  return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
};

/**
 * The KeyBeacon mark: one keycap, and inside it a beacon dot broadcasting two arcs.
 * `p` drives the assembly — cap first, then the dot, then the waves out.
 */
export const Mark: React.FC<{
  size: number;
  stroke?: number;
  p?: { cap?: number; dot?: number; wave?: number };
  color?: string;
}> = ({ size, stroke = 2, p, color = '#FFFFFF' }) => {
  const cap = p?.cap ?? 1;
  const dot = p?.dot ?? 1;
  const wave = p?.wave ?? 1;
  const S = size / 160;
  const r = 34 * (0.7 + 0.3 * dot);
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" style={{ display: 'block', overflow: 'visible' }}>
      <rect
        x={8}
        y={8}
        width={144}
        height={144}
        rx={34}
        fill={color}
        opacity={cap}
        transform={`translate(80 80) scale(${0.9 + 0.1 * cap}) translate(-80 -80)`}
      />
      <g opacity={dot}>
        <circle cx={80} cy={80} r={13 * (0.6 + 0.4 * dot)} fill={K.green} />
        {[r * 0.9, r * 1.45].map((rr, i) => (
          <path
            key={i}
            d={arc(80, 80, rr, -52, 52)}
            fill="none"
            stroke={K.green}
            strokeWidth={(i === 0 ? 6 : 4.4) * S + stroke * 0.6}
            strokeLinecap="round"
            opacity={(i === 0 ? 0.95 : 0.5) * wave}
            pathLength={1}
            strokeDasharray={wave >= 1 ? undefined : `${Math.max(0.001, wave)} 1`}
          />
        ))}
      </g>
    </svg>
  );
};

/** The menu-bar status item: the cap and the dot, no waves — it must read at 20 px. */
export const MenuGlyph: React.FC<{ size?: number; glow?: number }> = ({ size = 20, glow = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" style={{ display: 'block' }}>
    <rect x={1.5} y={1.5} width={17} height={17} rx={5} fill="rgba(255,255,255,0.92)" />
    <circle cx={10} cy={10} r={3.2} fill={K.green} />
    {glow > 0 && <circle cx={10} cy={10} r={3.2 + 6 * glow} fill="none" stroke={K.green} strokeWidth={1.2} opacity={0.5 * (1 - glow)} />}
  </svg>
);

export const WifiGlyph: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = 'rgba(255,255,255,0.75)' }) => (
  <svg width={size} height={size} viewBox="0 0 24 18" style={{ display: 'block' }}>
    {[9, 6, 3].map((rr, i) => (
      <path key={i} d={arc(12, 15, rr * 1.35, -128, -52)} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    ))}
    <circle cx={12} cy={15.2} r={1.5} fill={color} />
  </svg>
);
