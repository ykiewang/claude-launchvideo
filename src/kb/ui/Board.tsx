import React from 'react';
import { boardBounds, capAngle, centroid, corners, contentSize, labelSize, Pt, TOTEM_38, GEOM } from '../data';
import { K, KB_FONT } from '../tokens';
import { spr, SPR } from '../../lib/anim';

export type Press = { i: number; at: number; hold?: number; rise?: number; fall?: number };

const pressEnv = (f: number, press: Press[]) => {
  let v = 0;
  for (const p of press) {
    const rise = p.rise ?? 2;
    const hold = p.hold ?? 7;
    const fall = p.fall ?? 7;
    const t = f - p.at;
    let e = 0;
    if (t >= 0) e = t < rise ? t / rise : t < hold ? 1 : Math.max(0, 1 - (t - hold) / fall);
    if (e > v) v = e;
  }
  return v;
};

const ptsAttr = (pts: Pt[]) => pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

/**
 * The board, drawn exactly as KeymapView draws it: quads in ZMK space, one
 * continuous cluster, mono labels sized by character count, thumb-cap labels
 * rotated with their caps. `frames` bends it to the film: press glow, a live
 * layer swap, and a staggered draw-in.
 */
export const Board: React.FC<{
  s?: number;
  labels: string[];
  f: number;
  presses?: Press[];
  draw?: { start: number; step: number };
  glow?: number;
  capFill?: string;
  capStroke?: string;
  labelColor?: string;
  labelDim?: number;
  strike?: number;
}> = ({
  s = 1,
  labels,
  f,
  presses = [],
  draw,
  glow = 1,
  capFill = 'rgba(255,255,255,0.055)',
  capStroke = 'rgba(255,255,255,0.22)',
  labelColor = 'rgba(255,255,255,0.9)',
  labelDim = 0.42,
  strike,
}) => {
  const size = contentSize(TOTEM_38, s);
  const bounds = boardBounds(TOTEM_38, s);
  const keys = TOTEM_38.map((k, i) => {
    const pts = corners(k, s);
    const c = centroid(pts);
    const ang = k.r !== 0 ? capAngle(pts) : 0;
    const label = labels[i] ?? '?';
    const appear = draw ? spr(f, draw.start + i * draw.step, SPR.soft) : 1;
    return { i, pts, c, ang, label, appear };
  });
  const strokeW = Math.max(1, 1 * s);

  return (
    <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} shapeRendering="geometricPrecision" style={{ display: 'block', overflow: 'visible' }}>
      <g transform={`translate(${GEOM.pad * s - bounds.x} ${GEOM.pad * s - bounds.y})`}>
      {keys.map(({ i, pts, c, ang, label, appear }) => {
        const env = pressEnv(f, presses.filter((p) => p.i === i));
        const e = env * glow;
        const struck = strike !== undefined && i === strike ? 1 : 0;
        const fill = e > 0.001 ? `rgba(50,215,75,${0.10 + 0.22 * e})` : capFill;
        const stroke = e > 0.001 ? `rgba(50,215,75,${0.35 + 0.55 * e})` : struck ? 'rgba(50,215,75,0.8)' : capStroke;
        const sc = 1 - 0.05 * e;
        return (
          <g key={i} opacity={appear} transform={`translate(${c.x} ${c.y}) scale(${sc}) translate(${-c.x} ${-c.y})`}>
            {e > 0.01 && (
              <polygon points={ptsAttr(pts)} fill="none" stroke={K.green} strokeOpacity={0.35 * e} strokeWidth={7 * s} strokeLinejoin="round" />
            )}
            <polygon points={ptsAttr(pts)} fill={fill} stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round" />
            <text
              x={c.x}
              y={c.y}
              fontSize={labelSize(label) * s}
              fontFamily={KB_FONT.mono}
              fontWeight={500}
              textRendering="geometricPrecision"
              fill={label === '▽' ? `rgba(255,255,255,${labelDim})` : labelColor}
              textAnchor="middle"
              dominantBaseline="central"
              transform={ang !== 0 ? `rotate(${ang} ${c.x} ${c.y})` : undefined}
            >
              {label}
            </text>
          </g>
        );
      })}
      </g>
    </svg>
  );
};

export const BoardSize = (s = 1) => contentSize(TOTEM_38, s);
