import React from 'react';
import { KF } from './tokens';

export const PANEL_W = 240;
export const PANEL_H_BASE = 44;
export const PANEL_H = PANEL_H_BASE;

const MODS_FULL = ['⇧', '⌃', '⌥', '⌘'];

interface ConnectivityProps {
  hostConnected?: boolean;
  profileSlot?: number;
  leftBattery?: number;
  rightBattery?: number;
  endpoint?: string;
}

interface PanelProps {
  layerName?: string;
  mods?: boolean[];
  connectivity?: ConnectivityProps;
  compact?: boolean;
  opacity?: number;
  scale?: number;
}

const dot9: React.CSSProperties = {
  width: 9,
  height: 9,
  borderRadius: '50%',
  flexShrink: 0,
};

const dot7: React.CSSProperties = {
  width: 7,
  height: 7,
  borderRadius: '50%',
  flexShrink: 0,
};

const FullPanel: React.FC<PanelProps> = ({
  layerName = 'Base',
  mods = [false, false, false, false],
  connectivity,
}) => {
  const hasCard = !!connectivity;

  return (
    <div
      style={{
        width: PANEL_W,
        background: 'rgba(0,0,0,0.55)',
        borderRadius: 12,
        overflow: 'hidden',
        fontFamily: KF.mono,
      }}
    >
      {/* topRow: layer label + mods */}
      <div
        style={{
          height: PANEL_H_BASE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: 14,
          paddingRight: 14,
        }}
      >
        <span
          style={{
            fontFamily: KF.mono,
            fontSize: 15,
            fontWeight: 600,
            color: '#fff',
            letterSpacing: '-0.01em',
          }}
        >
          {layerName}
        </span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {MODS_FULL.map((sym, i) => (
            <span
              key={sym}
              style={{
                fontFamily: KF.mono,
                fontSize: 15,
                fontWeight: 400,
                color: mods[i] ? '#fff' : '#808080',
                lineHeight: 1,
              }}
            >
              {sym}
            </span>
          ))}
        </div>
      </div>

      {/* connectivityCard */}
      {hasCard && connectivity && (
        <div
          style={{
            margin: '0 10px 10px',
            background: 'rgba(255,255,255,0.07)',
            borderRadius: 8,
            padding: '6px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 500,
              color: 'rgba(255,255,255,0.72)',
              fontFamily: KF.sans,
              letterSpacing: '0.01em',
            }}
          >
            Connectivity & Power
          </span>

          {/* host row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                ...dot9,
                background: connectivity.hostConnected ? '#34c759' : '#808080',
              }}
            />
            <span
              style={{
                fontSize: 12,
                fontWeight: 500,
                color: '#fff',
                fontFamily: KF.sans,
              }}
            >
              {connectivity.hostConnected ? 'This Mac' : 'Disconnected'}
            </span>
          </div>

          {/* profile row */}
          {connectivity.profileSlot !== undefined && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 400,
                  color: 'rgba(255,255,255,0.72)',
                  fontFamily: KF.sans,
                }}
              >
                Profile
              </span>
              <div
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  borderRadius: 4,
                  padding: '1px 6px',
                  fontSize: 11,
                  fontFamily: KF.mono,
                  color: '#fff',
                  fontWeight: 500,
                }}
              >
                P{connectivity.profileSlot}
              </div>
            </div>
          )}

          {/* split battery row */}
          {(connectivity.leftBattery !== undefined || connectivity.rightBattery !== undefined) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {connectivity.leftBattery !== undefined && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div
                    style={{
                      ...dot9,
                      background: connectivity.leftBattery > 20 ? '#34c759' : '#ff9500',
                    }}
                  />
                  <span
                    style={{
                      fontFamily: KF.mono,
                      fontSize: 11,
                      fontWeight: 500,
                      color: '#fff',
                    }}
                  >
                    L{connectivity.leftBattery}
                  </span>
                </div>
              )}
              {connectivity.rightBattery !== undefined && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div
                    style={{
                      ...dot9,
                      background: connectivity.rightBattery > 20 ? '#34c759' : '#ff9500',
                    }}
                  />
                  <span
                    style={{
                      fontFamily: KF.mono,
                      fontSize: 11,
                      fontWeight: 500,
                      color: '#fff',
                    }}
                  >
                    R{connectivity.rightBattery}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* endpoint row */}
          {connectivity.endpoint && (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: '#fff',
                  fontFamily: KF.mono,
                }}
              >
                {connectivity.endpoint}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const CompactPanel: React.FC<PanelProps> = ({
  layerName = 'Base',
  mods = [false, false, false, false],
  connectivity,
}) => {
  const sep: React.CSSProperties = {
    fontFamily: KF.mono,
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    lineHeight: 1,
    flexShrink: 0,
  };

  return (
    <div
      style={{
        background: 'rgba(0,0,0,0.55)',
        borderRadius: 12,
        height: PANEL_H_BASE,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 14,
        paddingRight: 14,
        gap: 8,
        whiteSpace: 'nowrap',
      }}
    >
      {/* layer */}
      <span style={{ fontFamily: KF.mono, fontSize: 13, fontWeight: 600, color: '#fff', letterSpacing: '-0.01em' }}>
        {layerName}
      </span>

      {/* mods */}
      <div style={{ display: 'flex', gap: 3 }}>
        {MODS_FULL.map((sym, i) => (
          <span
            key={sym}
            style={{
              fontFamily: KF.mono,
              fontSize: 12,
              fontWeight: 400,
              color: mods[i] ? '#fff' : '#808080',
              lineHeight: 1,
            }}
          >
            {sym}
          </span>
        ))}
      </div>

      {connectivity && (
        <>
          <span style={sep}>│</span>

          {/* host symbol + profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 11, color: connectivity.hostConnected ? '#34c759' : '#808080', lineHeight: 1 }}>●</span>
            {connectivity.profileSlot !== undefined && (
              <span style={{ fontFamily: KF.mono, fontSize: 11, fontWeight: 500, color: '#fff' }}>
                P{connectivity.profileSlot}
              </span>
            )}
          </div>

          {(connectivity.leftBattery !== undefined || connectivity.rightBattery !== undefined) && (
            <>
              <span style={sep}>│</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {connectivity.leftBattery !== undefined && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    <div style={{ ...dot7, background: connectivity.leftBattery > 20 ? '#34c759' : '#ff9500' }} />
                    <span style={{ fontFamily: KF.mono, fontSize: 11, color: '#fff' }}>L{connectivity.leftBattery}</span>
                  </div>
                )}
                {connectivity.rightBattery !== undefined && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    <div style={{ ...dot7, background: connectivity.rightBattery > 20 ? '#34c759' : '#ff9500' }} />
                    <span style={{ fontFamily: KF.mono, fontSize: 11, color: '#fff' }}>R{connectivity.rightBattery}</span>
                  </div>
                )}
              </div>
            </>
          )}

          {connectivity.endpoint && (
            <>
              <span style={sep}>│</span>
              <span style={{ fontFamily: KF.mono, fontSize: 11, fontWeight: 500, color: '#fff' }}>
                {connectivity.endpoint}
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
};

export const Panel: React.FC<PanelProps> = (props) => {
  const { compact = false, opacity = 1, scale = 1 } = props;
  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: '50% 50%',
        display: 'inline-block',
      }}
    >
      {compact ? <CompactPanel {...props} /> : <FullPanel {...props} />}
    </div>
  );
};
