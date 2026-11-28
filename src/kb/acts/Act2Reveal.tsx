import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { KC, KF } from '../tokens';
import { E, hitPulse, prog, spr, SPR } from '../../lib/anim';
import { ACT, CUE } from '../timeline';
import { Panel, PANEL_W, PANEL_H } from '../Panel';

const L = (abs: number) => abs - ACT.reveal.from;

export const Act2Reveal: React.FC = () => {
  const f = useCurrentFrame();

  const menuBarIn = prog(f, 0, 20, E.out);
  const panelIn = spr(f, L(CUE.panelIn), SPR.pop);

  const glowPulse = hitPulse(f - L(CUE.panelIn), 4, 12);

  const captionIn = prog(f, L(CUE.panelSettle) + 20, L(CUE.panelSettle) + 50, E.out);

  const panelX = 960 - PANEL_W / 2;
  const panelY = 400;

  return (
    <AbsoluteFill style={{ background: KC.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 800px 500px at 50% 55%, ${KC.bg2} 0%, ${KC.bg} 100%)`,
        }}
      />

      {/* Glow behind panel */}
      {panelIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: panelX - 60,
            top: panelY - 60,
            width: PANEL_W + 120,
            height: PANEL_H + 120,
            borderRadius: 40,
            background: `radial-gradient(ellipse at center, rgba(59,130,246,${0.12 * panelIn + 0.08 * glowPulse}) 0%, transparent 70%)`,
            filter: 'blur(20px)',
          }}
        />
      )}

      {/* macOS menu bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 28,
          background: 'rgba(20,20,24,0.92)',
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${KC.border}`,
          display: 'flex',
          alignItems: 'center',
          paddingRight: 16,
          justifyContent: 'flex-end',
          gap: 12,
          opacity: menuBarIn,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '0 10px',
            height: 22,
            borderRadius: 6,
            background: `rgba(59,130,246,${0.15 + 0.1 * glowPulse})`,
            border: `1px solid rgba(59,130,246,0.3)`,
          }}
        >
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: KC.green,
              boxShadow: `0 0 6px ${KC.greenGlow}`,
            }}
          />
          <span
            style={{
              fontFamily: KF.mono,
              fontSize: 11,
              color: KC.text,
              letterSpacing: '0.02em',
            }}
          >
            Base
          </span>
        </div>
        {['WiFi', 'Battery', 'Clock'].map((item) => (
          <div
            key={item}
            style={{
              width: item === 'Clock' ? 60 : 20,
              height: 14,
              borderRadius: 3,
              background: KC.border,
              opacity: 0.5,
            }}
          />
        ))}
      </div>

      {/* Panel */}
      {panelIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: panelX,
            top: panelY,
            transform: `scale(${panelIn}) translateY(${(1 - panelIn) * -20}px)`,
            transformOrigin: `${PANEL_W / 2}px 0`,
          }}
        >
          <Panel
            layerName="Base"
            mods={[false, false, false, false]}
            connectivity={{ hostConnected: true, leftBattery: 87, rightBattery: 82 }}
          />
        </div>
      )}

      {/* Caption */}
      {captionIn > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: panelY + PANEL_H + 48,
              textAlign: 'center',
              fontFamily: KF.sans,
              fontSize: 42,
              fontWeight: 600,
              color: KC.text,
              letterSpacing: '-0.03em',
              opacity: captionIn,
              transform: `translateY(${(1 - captionIn) * 12}px)`,
            }}
          >
            Your keyboard's screen doesn't have to be on the keyboard.
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: panelY + PANEL_H + 48 + 60,
              textAlign: 'center',
              fontFamily: KF.sans,
              fontSize: 26,
              fontWeight: 400,
              color: KC.mute2,
              letterSpacing: '0.01em',
              opacity: captionIn * (captionIn > 0.5 ? 1 : captionIn * 2),
            }}
          >
            键盘的屏幕，不一定要在键盘上。
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
