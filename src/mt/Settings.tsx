import { money, MT, MT_FONT, Unit, unitPrice, unitQty } from './tokens';

/**
 * The settings window's 显示单位 tab, and the add-unit sheet, rebuilt from
 * DisplayUnitSettingsView.swift / DisplayUnitFormView.swift at native size (560 × 640).
 *
 * This is the surface that tells the viewer the feature exists: you name a thing,
 * you say what it costs, and the whole product starts counting in it.
 */

export const WIN = { w: 560, h: 580 };
export const SHEET_W = 360;

const Head: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: MT_FONT.sans, fontSize: 13, fontWeight: 600, color: MT.ink }}>
    {children}
  </div>
);

const Cap: React.FC<{ children: React.ReactNode; t3?: boolean }> = ({ children, t3 }) => (
  <div style={{ fontFamily: MT_FONT.sans, fontSize: 10.5, color: t3 ? MT.tertiary : MT.secondary }}>
    {children}
  </div>
);

const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      background: MT.paper,
      borderRadius: 8,
      border: '0.5px solid rgba(0,0,0,0.09)',
      overflow: 'hidden',
    }}
  >
    {children}
  </div>
);

const Field: React.FC<{ value: string; placeholder: string; w?: number; caret?: boolean }> = ({
  value,
  placeholder,
  w,
  caret,
}) => (
  <div
    style={{
      width: w,
      flex: w ? undefined : 1,
      padding: '4px 7px',
      borderRadius: 5,
      background: MT.paper,
      border: '0.5px solid rgba(0,0,0,0.22)',
      boxShadow: 'inset 0 1px 1.5px rgba(0,0,0,0.05)',
      fontFamily: MT_FONT.sans,
      fontSize: 12.5,
      color: value ? MT.ink : MT.tertiary,
      display: 'flex',
      alignItems: 'center',
      height: 22,
      boxSizing: 'border-box',
    }}
  >
    {value || placeholder}
    {caret && (
      <span
        style={{
          display: 'inline-block',
          width: 1.4,
          height: 14,
          background: MT.accent,
          marginLeft: 1.5,
        }}
      />
    )}
  </div>
);

const Btn: React.FC<{ children: React.ReactNode; primary?: boolean; glow?: number }> = ({
  children,
  primary,
  glow = 0,
}) => (
  <div
    style={{
      padding: '4px 14px',
      borderRadius: 6,
      background: primary ? MT.accent : 'linear-gradient(180deg,#FFF 0%,#F6F6F6 100%)',
      border: primary ? 'none' : '0.5px solid rgba(0,0,0,0.18)',
      boxShadow: glow > 0 ? `0 0 0 ${3 * glow}px rgba(17,189,117,${0.3 * glow})` : '0 0.5px 1px rgba(0,0,0,0.06)',
      fontFamily: MT_FONT.sans,
      fontSize: 12.5,
      color: primary ? MT.paper : MT.ink,
    }}
  >
    {children}
  </div>
);

const Seg: React.FC<{ items: string[]; on: number; small?: boolean }> = ({ items, on, small }) => (
  <div
    style={{
      display: 'inline-flex',
      padding: 2,
      borderRadius: 7,
      background: 'rgba(0,0,0,0.06)',
      fontFamily: MT_FONT.sans,
      fontSize: small ? 11.5 : 12.5,
    }}
  >
    {items.map((s, i) => (
      <div
        key={s}
        style={{
          padding: small ? '2px 11px' : '3px 15px',
          borderRadius: 5.5,
          background: i === on ? MT.paper : 'transparent',
          boxShadow: i === on ? '0 0.5px 2px rgba(0,0,0,0.14)' : undefined,
          color: i === on ? MT.ink : MT.secondary,
        }}
      >
        {s}
      </div>
    ))}
  </div>
);

/** One row in the saved-units list. */
const UnitRow: React.FC<{ u: Unit; active?: boolean; last?: boolean }> = ({ u, active, last }) => (
  <>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 12px',
      }}
    >
      <span style={{ fontSize: 16 }}>{u.emoji}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.ink }}>{u.name}</span>
        <Cap>{unitPrice(u)}</Cap>
      </div>
      <div style={{ flex: 1 }} />
      {active && (
        <svg width={13} height={13} viewBox="0 0 16 16">
          <circle cx="8" cy="8" r="7" fill={MT.accent} />
          <path d="M4.6 8.2l2.3 2.3 4.5-4.8" fill="none" stroke="#fff" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span style={{ fontFamily: MT_FONT.sans, fontSize: 12, color: MT.secondary }}>✎</span>
      <span style={{ fontFamily: MT_FONT.sans, fontSize: 12, color: MT.secondary }}>🗑</span>
    </div>
    {!last && <div style={{ height: 1, background: MT.line, marginLeft: 8 }} />}
  </>
);

export const Settings: React.FC<{
  /** Units already saved. Empty shows the empty-state card. */
  units: Unit[];
  activeName?: string;
  /** The add-unit sheet. */
  sheet?: { name: string; price: string; emoji: string; caret?: 'name' | 'price' | 'emoji' };
  /** 0..1 click highlight on 添加换算单位 / 保存. */
  addPress?: number;
  savePress?: number;
  sample?: number;
}> = ({ units, activeName, sheet, addPress = 0, savePress = 0, sample = 83.42 }) => {
  const draft: Unit = {
    emoji: sheet?.emoji || '·',
    name: sheet?.name || '单位',
    price: Number(sheet?.price) || 0,
  };
  const qty = draft.price > 0 ? unitQty(sample, draft.price) : '0.0';

  return (
    <div
      style={{
        position: 'relative',
        width: WIN.w,
        height: WIN.h,
        borderRadius: 10,
        background: '#ECECEE',
        boxShadow: '0 30px 80px rgba(0,0,0,0.34), 0 0 0 0.5px rgba(0,0,0,0.14)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Title bar. */}
      <div
        style={{
          height: 30,
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 11,
          gap: 8,
          background: 'linear-gradient(180deg,#EFEFF1 0%,#E6E6E8 100%)',
          borderBottom: '0.5px solid rgba(0,0,0,0.12)',
        }}
      >
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
        ))}
        <div style={{ flex: 1 }} />
        <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, fontWeight: 500, color: MT.ink }}>
          设置
        </span>
        <div style={{ flex: 1 }} />
        <div style={{ width: 44 }} />
      </div>

      {/* Tabs. */}
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 12, paddingBottom: 8 }}>
        <Seg items={['薪资配置', '通用', '显示单位', '关于']} on={2} />
      </div>

      {/* 显示单位. */}
      <div style={{ padding: 20, paddingTop: 4, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Head>换算单位</Head>
        <Cap>把今日收益显示从钱换成其他单位</Cap>

        {units.length === 0 ? (
          <Card>
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.secondary }}>
                还没有换算单位
              </span>
              <Cap t3>例：🐱猫罐头 · ☕奶茶 · 🎬电影票</Cap>
            </div>
          </Card>
        ) : (
          <Card>
            {units.map((u, i) => (
              <UnitRow key={u.name} u={u} active={u.name === activeName} last={i === units.length - 1} />
            ))}
          </Card>
        )}

        <div
          style={{
            alignSelf: 'flex-start',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '3px 7px',
            borderRadius: 6,
            marginTop: 2,
            background: addPress > 0 ? `rgba(17,189,117,${0.16 * addPress})` : 'transparent',
            boxShadow: addPress > 0 ? `0 0 0 ${2.5 * addPress}px rgba(17,189,117,${0.28 * addPress})` : undefined,
          }}
        >
          <svg width={13} height={13} viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="7" fill="none" stroke={MT.accent} strokeWidth={1.3} />
            <path d="M8 4.6v6.8M4.6 8h6.8" stroke={MT.accent} strokeWidth={1.3} strokeLinecap="round" />
          </svg>
          <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.accent }}>
            添加换算单位
          </span>
        </div>
      </div>

      {/* The add-unit sheet. */}
      {sheet && (
        <>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.13)' }} />
          <div
            style={{
              position: 'absolute',
              left: (WIN.w - SHEET_W) / 2,
              top: 50,
              width: SHEET_W,
              padding: 24,
              boxSizing: 'border-box',
              borderRadius: 10,
              background: '#F3F3F5',
              boxShadow: '0 22px 50px rgba(0,0,0,0.30)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <Head>添加换算单位</Head>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'baseline' }}>
                <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.ink }}>名称</span>
                <div style={{ flex: 1 }} />
                <Cap t3>{sheet.name.length}/10</Cap>
              </div>
              <Field value={sheet.name} placeholder="如：猫罐头" caret={sheet.caret === 'name'} />
              <Cap t3>显示在下拉面板</Cap>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.ink }}>
                单价（元）
              </span>
              <Field value={sheet.price} placeholder="如：20" w={92} caret={sheet.caret === 'price'} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.ink }}>图标</span>
              <Seg items={['Emoji', '自定义图片']} on={0} small />
              <Field
                value={sheet.emoji}
                placeholder="输入一个 Emoji，如 🐱"
                w={150}
                caret={sheet.caret === 'emoji'}
              />
            </div>

            {/* 效果预览 */}
            <div
              style={{
                padding: 10,
                borderRadius: 8,
                background: MT.paper,
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
              }}
            >
              <Cap>效果预览</Cap>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Cap t3>菜单栏</Cap>
                  <div
                    style={{
                      padding: '4px 8px',
                      borderRadius: 5,
                      background: '#ECECEE',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                  >
                    <span style={{ fontSize: 14 }}>{draft.emoji}</span>
                    <span style={{ fontFamily: MT_FONT.mono, fontSize: 12.5 }}>×{qty}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
                  <Cap t3>下拉面板</Cap>
                  <div
                    style={{
                      padding: '4px 8px',
                      borderRadius: 5,
                      background: '#ECECEE',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontFamily: MT_FONT.sans,
                      fontSize: 12,
                    }}
                  >
                    <span style={{ color: MT.secondary }}>今日已挣</span>
                    <div style={{ flex: 1 }} />
                    <span style={{ fontFamily: MT_FONT.mono }}>约 {qty}</span>
                    <span style={{ fontSize: 12 }}>{draft.emoji}</span>
                    <span>{draft.name}</span>
                  </div>
                </div>
              </div>
              <Cap t3>以{money(sample)}为示例收益计算</Cap>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width: 28,
                  height: 16,
                  borderRadius: 9,
                  background: MT.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  padding: 2,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ width: 12, height: 12, borderRadius: 7, background: '#fff' }} />
              </div>
              <span style={{ fontFamily: MT_FONT.sans, fontSize: 12, color: MT.ink }}>
                保存后立即激活显示
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Btn>取消</Btn>
              <Btn primary glow={savePress}>
                保存
              </Btn>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
