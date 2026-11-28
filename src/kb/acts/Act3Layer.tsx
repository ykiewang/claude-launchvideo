import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { KC, KF } from '../tokens';
import { E, hitPulse, prog } from '../../lib/anim';
import { ACT, CUE } from '../timeline';
import { Panel, PANEL_W, PANEL_H } from '../Panel';

const L = (abs: number) => abs - ACT.layer.from;

const LAYER_NAMES = ['Base', 'Nav', 'Sym', 'Fn', 'Mouse'];

export const Act3Layer: React.FC = () => {
  const f = useCurrentFrame();
  const fd = Math.round(f);

  const switch1 = fd >= L(CUE.layerSwitch1);
  const switch2 = fd >= L(CUE.layerSwitch2);
  const switch3 = fd >= L(CUE.layerSwitch3);

  const currentLayer = switch3 ? 3 : switch2 ? 2 : switch1 ? 1 : 0;

  const pulse1 = hitPulse(fd - L(CUE.layerSwitch1), 3, 8);
  const pulse2 = hitPulse(fd - L(CUE.layerSwitch2), 3, 8);
  const pulse3 = hitPulse(fd - L(CUE.layerSwitch3), 3, 8);
  const anyPulse = Math.max(pulse1, pulse2, pulse3);

  const panelScale = 1 + 0.03 * anyPulse;

  const captionIn = prog(f, L(CUE.layerSwitch2) + 10, L(CUE.layerSwitch2) + 40, E.out);

  return (
    <AbsoluteFill style={{ background: KC.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 700px 500px at 50% 50%, ${KC.bg2} 0%, ${KC.bg} 100%)`,
        }}
      />

      {/* Layer name big behind panel */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '50%',
          transform: 'translate(0, -50%)',
          textAlign: 'center',
          fontFamily: KF.mono,
          fontSize: 280,
          fontWeight: 700,
          color: `rgba(59,130,246,${0.04 + 0.03 * anyPulse})`,
          letterSpacing: '-0.05em',
          userSelect: 'none',
          lineHeight: 1,
        }}
      >
        {LAYER_NAMES[currentLayer]}
      </div>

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
          layerName={['Base', 'Nav', 'Sym', 'Fn', 'Mouse'][currentLayer]}
          mods={[false, false, false, false]}
          connectivity={{ hostConnected: true, leftBattery: 87, rightBattery: 82 }}
        />
      </div>

      {/* Dot indicator pulses */}
      {anyPulse > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 960 - 60,
            top: 440 - 60,
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: `rgba(59,130,246,${0.15 * anyPulse})`,
            filter: 'blur(30px)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Caption */}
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
            Live layer. Always.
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
            层切换，实时可见
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
