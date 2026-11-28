import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { KC, KF } from '../tokens';
import { E, hitPulse, prog, tw } from '../../lib/anim';
import { ACT, CUE } from '../timeline';

const L = (abs: number) => abs - ACT.pain.from;

const KEYS = [
  ['Tab', 'Q', 'W', 'E', 'R', 'T'],
  ['Caps', 'A', 'S', 'D', 'F', 'G'],
  ['Shift', 'Z', 'X', 'C', 'V', 'B'],
];
const KEY_W = 72;
const KEY_H = 64;
const KEY_GAP = 6;
const KB_X = 200;
const KB_Y = 300;

const Key: React.FC<{
  label: string;
  x: number;
  y: number;
  w?: number;
  pressed?: number;
  highlight?: boolean;
}> = ({ label, x, y, w = KEY_W, pressed = 0, highlight = false }) => {
  const lift = 4;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + pressed * lift,
        width: w,
        height: KEY_H - pressed * lift,
        borderRadius: 10,
        background: highlight
          ? KC.blue
          : pressed > 0.5
          ? KC.bg2
          : KC.surface,
        border: `1px solid ${highlight ? KC.blue : KC.border}`,
        boxShadow: highlight
          ? `0 0 16px ${KC.blueGlow}`
          : pressed > 0.5
          ? 'none'
          : `0 ${4 - pressed * 4}px 0 ${KC.bg}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: KF.mono,
        fontSize: label.length > 2 ? 14 : 18,
        fontWeight: 500,
        color: highlight ? '#fff' : KC.mute2,
        userSelect: 'none',
      }}
    >
      {label}
    </div>
  );
};

export const Act1Pain: React.FC = () => {
  const f = useCurrentFrame();
  const fd = Math.round(f);

  const kbIn = prog(f, 0, 40, E.out);
  const press1 = hitPulse(fd - L(CUE.keyPress1), 2, 6);
  const press2 = hitPulse(fd - L(CUE.keyPress2), 2, 6);
  const layerKeyPress = hitPulse(fd - L(CUE.layerKey), 2, 8);

  const confusionIn = prog(f, L(CUE.confusion) - 10, L(CUE.confusion) + 20, E.out);
  const confusionShake = fd >= L(CUE.confusion) && fd < L(CUE.confusion) + 60
    ? Math.sin((fd - L(CUE.confusion)) * 0.6) * tw(f, L(CUE.confusion), L(CUE.confusion) + 60, 6, 0, E.outSoft)
    : 0;

  const questionFade = prog(f, L(CUE.confusion) + 10, L(CUE.confusion) + 35, E.out);

  const layerLabelOpacity = fd < L(CUE.layerKey) + 5 ? 0 : prog(f, L(CUE.layerKey) + 5, L(CUE.layerKey) + 20, E.out);
  const layerLabelFadeOut = fd > L(CUE.confusion) - 20
    ? prog(f, L(CUE.confusion) - 20, L(CUE.confusion) - 5, E.in)
    : 0;

  const bgIn = prog(f, 0, 30, E.out);

  return (
    <AbsoluteFill
      style={{
        background: KC.bg,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 900px 600px at 50% 60%, ${KC.bg2} 0%, ${KC.bg} 100%)`,
          opacity: bgIn,
        }}
      />

      {/* Keyboard */}
      <div
        style={{
          position: 'absolute',
          left: KB_X,
          top: KB_Y,
          transform: `translateY(${(1 - kbIn) * 40}px) translateX(${confusionShake}px)`,
          opacity: kbIn,
        }}
      >
        {KEYS.map((row, ri) =>
          row.map((key, ki) => {
            const x = ki * (KEY_W + KEY_GAP) + ri * 20;
            const y = ri * (KEY_H + KEY_GAP);
            const isLayerKey = key === 'Tab';
            const pressed = isLayerKey
              ? layerKeyPress
              : ki === 1 && ri === 0
              ? press1
              : ki === 2 && ri === 1
              ? press2
              : 0;
            return (
              <Key
                key={`${ri}-${ki}`}
                label={key}
                x={x}
                y={y}
                pressed={pressed}
                highlight={isLayerKey && layerKeyPress > 0.1}
              />
            );
          })
        )}
      </div>

      {/* Layer badge — appears after layer key, then vanishes into confusion */}
      {layerLabelOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: KB_X + 10,
            top: KB_Y - 60,
            fontFamily: KF.mono,
            fontSize: 24,
            fontWeight: 600,
            color: KC.blue,
            opacity: layerLabelOpacity * (1 - layerLabelFadeOut),
            transform: `translateY(${(1 - layerLabelOpacity) * 10}px)`,
            letterSpacing: '-0.02em',
          }}
        >
          Layer 2
        </div>
      )}

      {/* Question mark — the confusion */}
      {confusionIn > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 960,
            top: 480,
            transform: `translate(-50%, -50%) scale(${confusionIn}) translateX(${confusionShake * 2}px)`,
            opacity: confusionIn * (1 - prog(f, ACT.pain.dur - 30, ACT.pain.dur, E.in)),
            fontFamily: KF.sans,
            fontSize: 220,
            fontWeight: 700,
            color: KC.mute,
            lineHeight: 1,
            userSelect: 'none',
          }}
        >
          ?
        </div>
      )}

      {/* Sub-caption */}
      {questionFade > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 760,
            textAlign: 'center',
            fontFamily: KF.sans,
            fontSize: 36,
            fontWeight: 400,
            color: KC.mute,
            opacity: questionFade * (1 - prog(f, ACT.pain.dur - 30, ACT.pain.dur, E.in)),
            letterSpacing: '-0.02em',
          }}
        >
          Which layer is active?
        </div>
      )}

      {/* Bilingual sub */}
      {questionFade > 0.5 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 810,
            textAlign: 'center',
            fontFamily: KF.sans,
            fontSize: 24,
            fontWeight: 400,
            color: KC.mute,
            opacity: (questionFade - 0.5) * 2 * (1 - prog(f, ACT.pain.dur - 30, ACT.pain.dur, E.in)),
            letterSpacing: '0.01em',
          }}
        >
          当前在第几层？
        </div>
      )}
    </AbsoluteFill>
  );
};
