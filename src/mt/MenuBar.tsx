import { maskLike, money, moneyInt, MT, MT_FONT, Unit, unitLabel } from './tokens';

/**
 * The macOS menu bar, drawn at native size (height 24, label 13px mono) and scaled by the camera.
 *
 * The label follows MenuBarLabelRenderer exactly:
 *   working   ¥83.42        two decimals
 *   slacking  ¥83 🐟        floored integer, so the width stops twitching
 *   unit      🐱 ×4.1       emoji, space, multiplication sign, one floored decimal
 *   unit+fish 🐱 ×4.1 🐟
 */

export const BAR_H = 24;

/** Ticker centre measured from the right edge of the bar. Acts aim the camera with this. */
export const TICKER_FROM_RIGHT = 196;

const Item: React.FC<{ children: React.ReactNode; bold?: boolean; dim?: boolean }> = ({
  children,
  bold,
  dim,
}) => (
  <span
    style={{
      fontFamily: MT_FONT.sans,
      fontSize: 12.5,
      fontWeight: bold ? 600 : 400,
      color: dim ? 'rgba(22,24,26,0.55)' : MT.ink,
      padding: '0 9px',
      letterSpacing: 0.1,
    }}
  >
    {children}
  </span>
);

export const MenuBar: React.FC<{
  /** Today's earnings in yuan. */
  value: number;
  /** Render as a unit count (🐱 ×4.1) instead of money. */
  unit?: Unit;
  slacking?: boolean;
  /** Privacy is on and the pointer is away: digits become asterisks. */
  masked?: boolean;
  /** 0..1 highlight behind the ticker item. */
  press?: number;
  /** 0..1 attention ring around the ticker item. */
  focus?: number;
  clock?: string;
}> = ({ value, unit, slacking = false, masked = false, press = 0, focus = 0, clock = '周一 10:24' }) => {
  const raw = unit ? unitLabel(value, unit) : slacking ? moneyInt(value) : money(value);
  const label = masked ? maskLike(raw) : raw;

  return (
    <div
      style={{
        height: BAR_H,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(249,250,250,0.90)',
        borderBottom: `0.5px solid rgba(0,0,0,0.10)`,
        paddingLeft: 10,
        paddingRight: 12,
        boxSizing: 'border-box',
      }}
    >
      <svg width={13} height={15} viewBox="0 0 13 15" style={{ marginRight: 2 }}>
        <path
          d="M10.6 7.9c0-1.7 1.4-2.5 1.45-2.55-.8-1.15-2-1.3-2.45-1.35-1.05-.1-2.05.6-2.55.6-.55 0-1.35-.6-2.2-.58-1.15.02-2.2.65-2.8 1.65-1.2 2.05-.3 5.1.85 6.77.57.82 1.25 1.73 2.15 1.7.85-.03 1.2-.55 2.25-.55s1.35.55 2.25.53c.93-.02 1.52-.83 2.1-1.65.65-.95.92-1.87.93-1.92-.02-.01-1.78-.68-1.8-2.7zM8.95 2.55c.47-.57.78-1.35.7-2.13-.67.03-1.5.45-1.98 1.01-.43.5-.8 1.3-.7 2.07.75.06 1.51-.38 1.98-.95z"
          fill="rgba(22,24,26,0.85)"
        />
      </svg>
      <Item bold>Finder</Item>
      <Item dim>文件</Item>
      <Item dim>编辑</Item>
      <Item dim>显示</Item>
      <Item dim>前往</Item>

      <div style={{ flex: 1 }} />

      {/* The Workfor item. */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          padding: '2.5px 8px',
          borderRadius: 5,
          background: press > 0 ? `rgba(17,189,117,${0.18 * press})` : 'transparent',
        }}
      >
        {focus > 0 && (
          <div
            style={{
              position: 'absolute',
              inset: -2.5,
              borderRadius: 7,
              border: `1.2px solid ${MT.accent}`,
              opacity: focus,
            }}
          />
        )}
        <span
          style={{
            fontFamily: MT_FONT.mono,
            fontSize: 13,
            fontWeight: 400,
            color: MT.ink,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'pre',
          }}
        >
          {label}
        </span>
        {slacking && <span style={{ fontSize: 11.5, lineHeight: 1, marginLeft: 2 }}>🐟</span>}
      </div>

      <svg width={15} height={13} viewBox="0 0 15 13" style={{ margin: '0 6px' }}>
        <path
          d="M7.5 11.2l-2-2a2.9 2.9 0 014 0l-2 2zM7.5 7.6a5.2 5.2 0 00-3.6 1.45L2.5 7.65a7.2 7.2 0 0110 0L11.1 9.05A5.2 5.2 0 007.5 7.6zm0-3.3c-2.2 0-4.2.85-5.7 2.25L.4 5.15A10.2 10.2 0 0114.6 5.15l-1.4 1.4A8.2 8.2 0 007.5 4.3z"
          fill="rgba(22,24,26,0.78)"
        />
      </svg>
      <svg width={22} height={12} viewBox="0 0 22 12" style={{ margin: '0 6px' }}>
        <rect x="0.5" y="1.5" width="17" height="9" rx="2.6" fill="none" stroke="rgba(22,24,26,0.5)" />
        <rect x="2" y="3" width="11" height="6" rx="1.4" fill="rgba(22,24,26,0.78)" />
        <path d="M19 4.6v2.8c.9-.25 1.3-.75 1.3-1.4S19.9 4.85 19 4.6z" fill="rgba(22,24,26,0.5)" />
      </svg>
      <Item dim>{clock}</Item>
    </div>
  );
};
