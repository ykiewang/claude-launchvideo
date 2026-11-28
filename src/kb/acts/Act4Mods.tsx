import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { KC, KF } from '../tokens';
import { E, hitPulse, prog } from '../../lib/anim';
import { ACT, CUE } from '../timeline';
import { Panel, PANEL_W, PANEL_H } from '../Panel';

const L = (abs: number) => abs - ACT.mods.from;

export const Act4Mods: React.FC = () => {
  const f = useCurrentFrame();
  const fd = Math.round(f);

  const mod1At = L(CUE.modPress1);
  const mod2At = L(CUE.modPress2);
  const batteryAt = L(CUE.batteryIn);

  const mod1Active = fd >= mod1At;
  const mod2Active = fd >= mod2At;

  const pulse1 = hitPulse(fd - mod1At, 3, 10);
  const pulse2 = hitPulse(fd - mod2At, 3, 10);
  const anyPulse = Math.max(pulse1, pulse2);

  const batteryIn = prog(f, batteryAt, batteryAt + 30, E.out);

  const captionIn = prog(f, mod2At + 20, mod2At + 50, E.out);

  const panelScale = 1 + 0.025 * anyPulse;

  return (
    <AbsoluteFill style={{ background: KC.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 700px 500px at 50% 48%, ${KC.bg2} 0%, ${KC.bg} 100%)`,
        }}
      />

      {/* Mod glow */}
      {anyPulse > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 960 - 120,
            top: 540 - 120,
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: `rgba(59,130,246,${0.2 * anyPulse})`,
            filter: 'blur(60px)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Panel */}
      <div
        style={{
          position: 'absolute',
          left: 960 - PANEL_W / 2,
          top: 440 - PANEL_H / 2,
          transform: `scale(${panelScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        <Panel
          layerName="Base"
          mods={[mod1Active, false, false, mod2Active]}
          connectivity={{
            hostConnected: true,
            leftBattery: batteryIn > 0 ? Math.round(87 - 5 * batteryIn) : 87,
            rightBattery: batteryIn > 0 ? Math.round(82 - 4 * batteryIn) : 82,
          }}
        />
      </div>

      {/* Battery section callout */}
      {batteryIn > 0.1 && (
        <div
          style={{
            position: 'absolute',
            right: 960 - PANEL_W / 2 - 40,
            top: 440 - PANEL_H / 2 + 8,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            opacity: batteryIn,
            transform: `translateX(${(1 - batteryIn) * -16}px)`,
          }}
        >
          <div
            style={{
              width: 32,
              height: 1.5,
              background: KC.mute,
            }}
          />
          <span
            style={{
              fontFamily: KF.mono,
              fontSize: 13,
              color: KC.mute2,
              letterSpacing: '0.02em',
            }}
          >
            per-half battery
          </span>
        </div>
      )}

      {captionIn > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 440 + PANEL_H / 2 + 50,
              textAlign: 'center',
              fontFamily: KF.sans,
              fontSize: 36,
              fontWeight: 500,
              color: KC.text,
              letterSpacing: '-0.025em',
              opacity: captionIn,
              transform: `translateY(${(1 - captionIn) * 10}px)`,
            }}
          >
            Modifiers. Battery. Live.
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 440 + PANEL_H / 2 + 95,
              textAlign: 'center',
              fontFamily: KF.sans,
              fontSize: 22,
              fontWeight: 400,
              color: KC.mute2,
              opacity: captionIn * (captionIn > 0.5 ? 1 : captionIn * 2),
            }}
          >
            修饰键与电量，实时同步
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
