import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { KC, KF } from '../tokens';
import { E, prog, spr, SPR } from '../../lib/anim';
import { ACT, CUE } from '../timeline';

const L = (abs: number) => abs - ACT.setup.from;

const LINE1 = '- remote: https://github.com/ykiewang/zmk-keybeacon';
const LINE2 = 'CONFIG_KEYBEACON=y';


export const Act5Setup: React.FC = () => {
  const f = useCurrentFrame();

  const codeAt = L(CUE.codeIn);
  const line2At = L(CUE.lineTwo);

  const blockIn = spr(f, codeAt - 10, SPR.soft);
  const line1Progress = prog(f, codeAt, codeAt + 40, E.outSoft);
  const line2Progress = prog(f, line2At, line2At + 30, E.outSoft);

  const captionIn = prog(f, line2At + 30, line2At + 60, E.out);

  return (
    <AbsoluteFill style={{ background: KC.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 900px 600px at 50% 45%, ${KC.bg2} 0%, ${KC.bg} 100%)`,
        }}
      />

      {/* Code block */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 320,
          transform: `translateX(-50%) translateY(${(1 - blockIn) * 30}px)`,
          opacity: blockIn,
          width: 860,
        }}
      >
        {/* File label */}
        <div
          style={{
            fontFamily: KF.mono,
            fontSize: 16,
            color: KC.mute,
            marginBottom: 12,
            letterSpacing: '0.04em',
          }}
        >
          west.yml
        </div>

        {/* Code card */}
        <div
          style={{
            background: KC.surface,
            border: `1px solid ${KC.border}`,
            borderRadius: 14,
            padding: '28px 36px',
            boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
          }}
        >
          {/* Context lines (dimmed) */}
          <div style={{ fontFamily: KF.mono, fontSize: 24, color: KC.mute, lineHeight: 1.7, marginBottom: 4 }}>
            manifest:
          </div>
          <div style={{ fontFamily: KF.mono, fontSize: 24, color: KC.mute, lineHeight: 1.7, marginBottom: 4 }}>
            {'  projects:'}
          </div>

          {/* Animated line 1 */}
          {line1Progress > 0 && (
            <div
              style={{
                fontFamily: KF.mono,
                fontSize: 26,
                lineHeight: 1.7,
                whiteSpace: 'pre',
                color: KC.text,
                paddingLeft: 16,
                borderLeft: `2px solid ${KC.blue}`,
                marginLeft: 16,
              }}
            >
              <span style={{ color: KC.mute }}>
                {'  - remote: '}
              </span>
              <span style={{ color: KC.blue }}>
                {LINE1.replace('- remote: ', '').slice(0, Math.round((LINE1.replace('- remote: ', '').length) * line1Progress))}
              </span>
            </div>
          )}

          <div style={{ height: 16 }} />

          {/* File label 2 */}
          {line2Progress > 0.1 && (
            <div
              style={{
                fontFamily: KF.mono,
                fontSize: 16,
                color: KC.mute,
                marginTop: 20,
                marginBottom: 8,
                letterSpacing: '0.04em',
                opacity: prog(f, line2At, line2At + 15, E.out),
              }}
            >
              .conf
            </div>
          )}

          {line2Progress > 0 && (
            <div
              style={{
                fontFamily: KF.mono,
                fontSize: 26,
                lineHeight: 1.7,
                whiteSpace: 'pre',
                color: KC.text,
                paddingLeft: 16,
                borderLeft: `2px solid ${KC.green}`,
                marginLeft: 0,
                opacity: prog(f, line2At, line2At + 15, E.out),
              }}
            >
              <span style={{ color: KC.green }}>
                {LINE2.slice(0, Math.round(LINE2.length * line2Progress))}
              </span>
            </div>
          )}
        </div>

        {/* Two-line badge */}
        {line2Progress > 0.9 && (
          <div
            style={{
              marginTop: 20,
              textAlign: 'center',
              fontFamily: KF.mono,
              fontSize: 18,
              color: KC.mute2,
              opacity: prog(f, line2At + 25, line2At + 45, E.out),
              letterSpacing: '0.02em',
            }}
          >
            2 lines. Done.
          </div>
        )}
      </div>

      {/* Caption */}
      {captionIn > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 740,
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
            One entry in west.yml, one Kconfig symbol.
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 790,
              textAlign: 'center',
              fontFamily: KF.sans,
              fontSize: 22,
              fontWeight: 400,
              color: KC.mute2,
              opacity: captionIn * (captionIn > 0.5 ? 1 : captionIn * 2),
            }}
          >
            west.yml 加一行，.conf 加一行，完成
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
