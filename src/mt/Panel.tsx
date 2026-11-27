import { dur, money, MT, MT_FONT, Privacy, Unit, unitLabel, unitQty } from './tokens';

/**
 * The NSPopover dropdown, rebuilt from DropdownPanelView.swift at native size.
 * 364pt wide (340 content + 12 padding), system vibrancy, ~10pt corners.
 *
 * Every label string here is the literal one hardcoded in the Swift source.
 */

export const PANEL_W = 364;

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
    <span style={{ fontFamily: MT_FONT.sans, fontSize: 13, color: MT.secondary }}>{label}</span>
    <span
      style={{
        fontFamily: MT_FONT.mono,
        fontSize: 13,
        color: MT.ink,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {children}
    </span>
  </div>
);

/** 约 4.2 🐱 猫罐头 */
const UnitAmount: React.FC<{ v: number; u: Unit }> = ({ v, u }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
    <span style={{ fontFamily: MT_FONT.mono, fontSize: 13 }}>约 {unitQty(v, u.price)}</span>
    <span style={{ fontSize: 13 }}>{u.emoji}</span>
    <span style={{ fontFamily: MT_FONT.sans, fontSize: 13 }}>{u.name}</span>
  </span>
);

const Amount: React.FC<{ v: number; u?: Unit }> = ({ v, u }) =>
  u ? <UnitAmount v={v} u={u} /> : <>{money(v)}</>;

const Caption: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: MT_FONT.sans, fontSize: 10, color: MT.secondary }}>{children}</div>
);

const Rule = () => <div style={{ height: 1, background: MT.line, margin: '0 -12px' }} />;

const Chip: React.FC<{ on?: boolean; ring?: number; children: React.ReactNode }> = ({
  on,
  ring = 0,
  children,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 3,
      padding: '4px 8px',
      borderRadius: 6,
      background: on ? 'rgba(17,189,117,0.20)' : 'rgba(0,0,0,0.07)',
      boxShadow: ring > 0 ? `0 0 0 ${2.5 * ring}px rgba(17,189,117,${0.35 * ring})` : undefined,
      fontFamily: MT_FONT.sans,
      fontSize: 13,
      color: MT.ink,
      whiteSpace: 'nowrap',
    }}
  >
    {on && (
      <svg width={10} height={10} viewBox="0 0 10 10">
        <path
          d="M1 5.2l2.6 2.6L9 2.2"
          fill="none"
          stroke={MT.accent}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )}
    {children}
  </div>
);

/** eye.fill / eye.slash.fill / lock.fill — the button shows the level you are currently on. */
const Eye: React.FC<{ level: Privacy; ring?: number }> = ({ level, ring = 0 }) => (
  <div
    style={{
      borderRadius: 4,
      padding: 1,
      boxShadow: ring > 0 ? `0 0 0 ${2.5 * ring}px rgba(17,189,117,${0.35 * ring})` : undefined,
    }}
  >
    <svg width={13} height={13} viewBox="0 0 16 16">
      {level === 'fullPrivacy' ? (
        <>
          <rect x="3.2" y="7" width="9.6" height="7" rx="1.6" fill="rgba(0,0,0,0.6)" />
          <path d="M5.4 7V5.2a2.6 2.6 0 015.2 0V7" fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth={1.4} />
        </>
      ) : (
        <>
          <path
            d="M8 3.2c3.1 0 5.7 2 6.8 4.8-1.1 2.8-3.7 4.8-6.8 4.8S2.3 10.8 1.2 8C2.3 5.2 4.9 3.2 8 3.2zm0 8a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4z"
            fill={level === 'normal' ? 'rgba(0,0,0,0.78)' : 'rgba(0,0,0,0.5)'}
          />
          {level === 'privacy' && (
            <path d="M2.4 13.6L13.6 2.4" stroke="rgba(0,0,0,0.62)" strokeWidth={1.6} strokeLinecap="round" />
          )}
        </>
      )}
    </svg>
  </div>
);

const Btn: React.FC<{ children: React.ReactNode; ring?: number }> = ({ children, ring = 0 }) => (
  <div
    style={{
      flex: 1,
      padding: '4px 11px',
      borderRadius: 6,
      background: 'linear-gradient(180deg,#FFF 0%,#F6F6F6 100%)',
      border: '0.5px solid rgba(0,0,0,0.16)',
      boxShadow:
        ring > 0
          ? `0 0.5px 1px rgba(0,0,0,0.06), 0 0 0 ${2.5 * ring}px rgba(17,189,117,${0.35 * ring})`
          : '0 0.5px 1px rgba(0,0,0,0.06)',
      fontFamily: MT_FONT.sans,
      fontSize: 13,
      color: MT.ink,
      textAlign: 'center',
    }}
  >
    {children}
  </div>
);

export const Panel: React.FC<{
  value: number;
  /** Units offered as chips, in order. */
  units: Unit[];
  /** The active one. Undefined means ¥ 金额. */
  unit?: Unit;
  slacking?: boolean;
  tab?: 'today' | 'stats';
  /** 0..1 ring on the chip at this index (0 = ¥ 金额). */
  chipPress?: number;
  chipIndex?: number;
  /** Only fullPrivacy masks the today tab; privacy just changes the eye. */
  privacy?: Privacy;
  /** 0..1 ring on the eye button. */
  eyePress?: number;
  /** 0..1 ring on the 开始/结束摸鱼 button. */
  fishPress?: number;
  /** Live slacking session, so 摸鱼汇总 counts up during the shot. */
  slackSec?: number;
  slackEarn?: number;
}> = ({
  value,
  units,
  unit,
  slacking = false,
  tab = 'today',
  chipPress = 0,
  chipIndex = -1,
  privacy = 'normal',
  eyePress = 0,
  fishPress = 0,
  slackSec = 20 * 60,
  slackEarn = 27.78,
}) => (
  <div
    style={{
      width: PANEL_W,
      padding: 12,
      boxSizing: 'border-box',
      borderRadius: 10,
      background: 'rgba(247,247,248,0.975)',
      border: '0.5px solid rgba(0,0,0,0.12)',
      boxShadow: '0 12px 34px rgba(0,0,0,0.22), 0 0 0 0.5px rgba(0,0,0,0.04)',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }}
  >
    {/* Header. */}
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span
        style={{
          fontFamily: MT_FONT.mono,
          fontSize: 26,
          fontWeight: 600,
          color: MT.ink,
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: -0.5,
        }}
      >
        {privacy === 'fullPrivacy' ? '***' : unit ? unitLabel(value, unit) : money(value)}
      </span>
      <div style={{ flex: 1 }} />
      <span
        style={{ fontFamily: MT_FONT.sans, fontSize: 10, color: slacking ? MT.orange : MT.accent }}
      >
        {slacking ? '🐟 摸鱼中' : '工作中'}
      </span>
      <Eye level={privacy} ring={eyePress} />
    </div>

    <Rule />

    {/* Unit switcher. */}
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Caption>显示单位</Caption>
      <div style={{ display: 'flex', gap: 6 }}>
        <Chip on={!unit} ring={chipIndex === 0 ? chipPress : 0}>
          ¥ 金额
        </Chip>
        {units.map((u, i) => (
          <Chip key={u.name} on={unit?.name === u.name} ring={chipIndex === i + 1 ? chipPress : 0}>
            <span style={{ fontSize: 12 }}>{u.emoji}</span>
            {u.name}
          </Chip>
        ))}
      </div>
    </div>

    <Rule />

    {/* Tabs. */}
    <div
      style={{
        display: 'flex',
        padding: 2,
        borderRadius: 7,
        background: 'rgba(0,0,0,0.06)',
        fontFamily: MT_FONT.sans,
        fontSize: 12.5,
      }}
    >
      {(['today', 'stats'] as const).map((t) => (
        <div
          key={t}
          style={{
            flex: 1,
            textAlign: 'center',
            padding: '3px 0',
            borderRadius: 5.5,
            background: tab === t ? MT.paper : 'transparent',
            boxShadow: tab === t ? '0 0.5px 2px rgba(0,0,0,0.14)' : undefined,
            color: MT.ink,
          }}
        >
          {t === 'today' ? '今日' : '统计'}
        </div>
      ))}
    </div>

    <Rule />

    {tab === 'today' ? (
      <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Row label="今日已挣">
            <Amount v={value} u={unit} />
          </Row>
          <Row label="本月已挣">
            <Amount v={3456.78} u={unit} />
          </Row>
          <Row label="时薪">
            {unit ? `${unit.emoji} ×${unitQty(59.4, unit.price)}/h` : '¥59.40/h'}
          </Row>
          <Row label="秒薪">{unit ? `${unit.emoji} ×0.0000/s` : '¥0.0165/s'}</Row>
          <Row label="距离下班">{dur(7 * 3600 + 36 * 60)}</Row>
          <Row label="距离发薪日">12 天</Row>
        </div>

        <Rule />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Caption>摸鱼汇总</Caption>
          <Row label="今日摸鱼时长">{dur(slackSec)}</Row>
          <Row label="不干活也有钱">
            <Amount v={slackEarn} u={unit} />
          </Row>
        </div>
      </>
    ) : (
      <>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              display: 'flex',
              padding: 2,
              borderRadius: 6,
              background: 'rgba(0,0,0,0.06)',
              fontFamily: MT_FONT.sans,
              fontSize: 11.5,
            }}
          >
            <span
              style={{
                padding: '2px 10px',
                borderRadius: 4.5,
                background: MT.paper,
                boxShadow: '0 0.5px 2px rgba(0,0,0,0.14)',
              }}
            >
              本周
            </span>
            <span style={{ padding: '2px 10px', color: MT.secondary }}>本月</span>
          </div>
          <div style={{ flex: 1 }} />
          <Caption>10/13 – 10/19</Caption>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Row label="总收入">
            <Amount v={3456.78} u={unit} />
          </Row>
          <Row label="工作时长">40h 30m</Row>
          <Row label="摸鱼时长">6h 12m</Row>
          <Row label="摸鱼占比">15%</Row>
          <Row label="摸鱼收益">
            <Amount v={524.5} u={unit} />
          </Row>
        </div>
      </>
    )}

    <Rule />

    <div style={{ display: 'flex', gap: 8 }}>
      <Btn ring={fishPress}>{slacking ? '结束摸鱼' : '开始摸鱼'}</Btn>
      <Btn>临时调整今日</Btn>
    </div>

    <Rule />

    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontFamily: MT_FONT.sans,
        fontSize: 10,
        color: MT.secondary,
      }}
    >
      <span>⚙ 设置</span>
      <span>ℹ 关于</span>
      <span>✕ 退出</span>
    </div>
  </div>
);
