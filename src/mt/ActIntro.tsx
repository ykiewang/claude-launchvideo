import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { E, prog, SPR, spr } from '../lib/anim';
import { MT, MT_FONT } from './tokens';

export const INTRO_FRAMES = 360;

const fmt = (v: number) => {
  const [int, dec] = v.toFixed(2).split('.');
  return `¥${int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec}`;
};

export const ActIntro: React.FC = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const tall = H > W;
  const S = tall ? 1.0 : 0.82;

  const line1In = spr(f, 18, SPR.soft);
  const line1Out = prog(f, 100, 128, E.in);
  const line1O = line1In * (1 - line1Out);

  const line2In = spr(f, 108, SPR.soft);
  const line2Out = prog(f, 210, 240, E.in);
  const line2O = line2In * (1 - line2Out);

  const numProg = prog(f, 136, 220, E.outSoft);
  const numVal = numProg * 1286.74;
  const numIn = prog(f, 136, 162, E.out);
  const numOut = prog(f, 220, 248, E.in);
  const numO = numIn * (1 - numOut);

  const logoI = spr(f, 264, SPR.soft);
  const wordI = spr(f, 278, SPR.soft);
  const sloganI = spr(f, 306, SPR.soft);

  const topY = tall ? 0.22 : 0.20;
  const midY = tall ? 0.36 : 0.34;
  const numY = tall ? 0.50 : 0.48;

  return (
    <AbsoluteFill style={{ background: '#0C110E', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(55% 50% at 50% 48%, rgba(54,206,133,0.10) 0%, transparent 70%)',
        }}
      />

      {line1O > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: H * topY,
            textAlign: 'center',
            opacity: line1O,
            transform: `translateY(${(1 - line1In) * 32}px)`,
          }}
        >
          <div
            style={{
              fontFamily: MT_FONT.sans,
              fontSize: 62 * S,
              fontWeight: 700,
              color: 'rgba(255,255,255,0.72)',
              letterSpacing: 3,
            }}
          >
            工作没有动力？
          </div>
        </div>
      )}

      {line2O > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: H * midY,
            textAlign: 'center',
            opacity: line2O,
            transform: `translateY(${(1 - line2In) * 28}px)`,
          }}
        >
          <div
            style={{
              fontFamily: MT_FONT.sans,
              fontSize: 36 * S,
              fontWeight: 400,
              color: 'rgba(255,255,255,0.46)',
              letterSpacing: 2,
              lineHeight: 1.7,
            }}
          >
            <span style={{ color: MT.green, fontWeight: 600 }}>Workfor</span>
            {' '}把你的每一秒
            <br />
            都换算成可视化的钱
          </div>
        </div>
      )}

      {numO > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: H * numY,
            textAlign: 'center',
            opacity: numO,
            transform: `translateY(${(1 - numIn) * 24}px)`,
          }}
        >
          <div
            style={{
              fontFamily: MT_FONT.mono,
              fontSize: 104 * S,
              fontWeight: 700,
              color: MT.green,
              letterSpacing: -2,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {fmt(numVal)}
          </div>
          <div
            style={{
              fontFamily: MT_FONT.sans,
              fontSize: 24 * S,
              color: 'rgba(255,255,255,0.35)',
              marginTop: 12,
              letterSpacing: 3,
            }}
          >
            今天已入账
          </div>
        </div>
      )}

      {logoI > 0.001 && (
        <AbsoluteFill
          style={{ alignItems: 'center', justifyContent: 'center', opacity: logoI }}
        >
          <Img
            src={staticFile('mt/icon.png')}
            style={{
              width: 136 * S,
              height: 136 * S,
              borderRadius: 30 * S,
              transform: `scale(${0.82 + 0.18 * logoI})`,
              boxShadow: '0 18px 50px rgba(3,120,80,0.38)',
            }}
          />
          <div
            style={{
              fontFamily: MT_FONT.sans,
              fontSize: 76 * S,
              fontWeight: 600,
              color: '#FFFFFF',
              marginTop: 28 * S,
              letterSpacing: -1,
              opacity: wordI,
              transform: `translateY(${(1 - wordI) * 16}px)`,
            }}
          >
            Workfor
          </div>
          <div
            style={{
              marginTop: 28 * S,
              fontFamily: MT_FONT.sans,
              fontSize: 28 * S,
              color: 'rgba(255,255,255,0.46)',
              letterSpacing: 2,
              opacity: sloganI,
              transform: `translateY(${(1 - sloganI) * 12}px)`,
            }}
          >
            可视化你每一秒的努力
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
