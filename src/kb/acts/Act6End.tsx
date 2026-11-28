import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { KC, KF } from '../tokens';
import { E, hitPulse, prog, spr, SPR } from '../../lib/anim';
import { ACT, CUE } from '../timeline';
import { Panel, PANEL_W, PANEL_H } from '../Panel';

const L = (abs: number) => abs - ACT.end.from;

export const Act6End: React.FC = () => {
  const f = useCurrentFrame();
  const fd = Math.round(f);

  const sloganAt = L(CUE.sloganIn);
  const urlAt = L(CUE.urlIn);
  const finalAt = L(CUE.final);

  const bgFlood = prog(f, 0, 25, E.out);

  const panelIn = spr(f, 10, SPR.pop);
  const panelPulse = hitPulse(fd - 10, 4, 14);

  const line1In = prog(f, sloganAt, sloganAt + 35, E.out);
  const line2In = prog(f, sloganAt + 20, sloganAt + 55, E.out);
  const urlIn = prog(f, urlAt, urlAt + 30, E.out);

  const finalPulse = hitPulse(fd - finalAt, 4, 20);
  const panelScale = 1 + 0.03 * panelPulse + 0.02 * finalPulse;

  const beaconDot = 1 + 0.4 * Math.max(
    hitPulse(fd - sloganAt, 3, 8),
    hitPulse(fd - finalAt, 3, 8),
  );

  return (
    <AbsoluteFill style={{ background: KC.bg, overflow: 'hidden' }}>
      {/* Deep glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 1000px 700px at 50% 42%, rgba(59,130,246,${0.07 * bgFlood}) 0%, ${KC.bg} 70%)`,
        }}
      />

      {/* Panel — centred */}
      {panelIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 960 - PANEL_W / 2,
            top: 320,
            transform: `scale(${panelScale}) translateY(${(1 - panelIn) * -24}px)`,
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

      {/* Slogan */}
      {line1In > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 320 + PANEL_H + 52,
            textAlign: 'center',
            fontFamily: KF.sans,
            fontSize: 54,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            color: KC.white,
            opacity: line1In,
            transform: `translateY(${(1 - line1In) * 16}px)`,
          }}
        >
          Your keyboard's screen doesn't have to be on the keyboard.
        </div>
      )}

      {line2In > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 320 + PANEL_H + 52 + 72,
            textAlign: 'center',
            fontFamily: KF.sans,
            fontSize: 30,
            fontWeight: 400,
            letterSpacing: '0.01em',
            color: KC.mute2,
            opacity: line2In,
            transform: `translateY(${(1 - line2In) * 10}px)`,
          }}
        >
          键盘的屏幕，不一定要在键盘上。
        </div>
      )}

      {/* URL */}
      {urlIn > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 320 + PANEL_H + 52 + 72 + 60,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 10,
            opacity: urlIn,
            transform: `translateY(${(1 - urlIn) * 8}px)`,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: KC.green,
              boxShadow: `0 0 ${8 * beaconDot}px ${KC.green}`,
              transform: `scale(${beaconDot})`,
            }}
          />
          <span
            style={{
              fontFamily: KF.mono,
              fontSize: 20,
              color: KC.mute2,
              letterSpacing: '0.02em',
            }}
          >
            github.com/ykiewang/keybeacon
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
