import { MT, MT_FONT } from './tokens';

/**
 * The 配置薪资 window, rebuilt from Onboarding/SalaryConfigForm.swift.
 *
 * This is the first thing a new user sees, and the only place the film can explain where the
 * number comes from: a monthly salary, the hours you are actually on the clock, and a lunch
 * break that doesn't pay. Everything else in the product is derived from this one screen.
 */

export const FORM_WIN = { w: 520, h: 648 };

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.ink }}>{children}</span>
);

const Cap: React.FC<{ children: React.ReactNode; green?: boolean }> = ({ children, green }) => (
  <div
    style={{
      fontFamily: MT_FONT.sans,
      fontSize: 10,
      lineHeight: 1.35,
      color: green ? MT.accent : MT.secondary,
    }}
  >
    {children}
  </div>
);

const Group: React.FC<{ header?: string; children: React.ReactNode }> = ({ header, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
    {header && (
      <div style={{ fontFamily: MT_FONT.sans, fontSize: 10, color: MT.secondary, paddingLeft: 2 }}>
        {header}
      </div>
    )}
    <div
      style={{
        background: MT.paper,
        borderRadius: 7,
        border: '0.5px solid rgba(0,0,0,0.09)',
        padding: '2px 10px',
      }}
    >
      {children}
    </div>
  </div>
);

const Row: React.FC<{ children: React.ReactNode; tall?: boolean }> = ({ children, tall }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      minHeight: tall ? 24 : 30,
      padding: tall ? '5px 0' : 0,
      gap: 10,
    }}
  >
    {children}
  </div>
);

const Sep = () => <div style={{ height: 1, background: MT.line, margin: '0 -10px' }} />;

const Text: React.FC<{ value: string; w: number }> = ({ value, w }) => (
  <div
    style={{
      width: w,
      height: 21,
      padding: '0 7px',
      borderRadius: 5,
      background: MT.paper,
      border: '0.5px solid rgba(0,0,0,0.22)',
      boxShadow: 'inset 0 1px 1.5px rgba(0,0,0,0.05)',
      fontFamily: MT_FONT.sans,
      fontSize: 12.5,
      color: MT.ink,
      display: 'flex',
      alignItems: 'center',
      boxSizing: 'border-box',
    }}
  >
    {value}
  </div>
);

/** Two 44pt number fields with a colon, plus a stepper. Not a system DatePicker. */
const HourMinute: React.FC<{ h: string; m: string }> = ({ h, m }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
    {[h, ':', m].map((s, i) =>
      s === ':' ? (
        <span key={i} style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.ink }}>
          :
        </span>
      ) : (
        <div
          key={i}
          style={{
            width: 44,
            height: 21,
            borderRadius: 5,
            background: MT.paper,
            border: '0.5px solid rgba(0,0,0,0.22)',
            boxShadow: 'inset 0 1px 1.5px rgba(0,0,0,0.05)',
            fontFamily: MT_FONT.sans,
            fontSize: 12.5,
            color: MT.ink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
          }}
        >
          {s}
        </div>
      ),
    )}
    <div
      style={{
        marginLeft: 2,
        width: 15,
        height: 21,
        borderRadius: 4,
        background: 'linear-gradient(180deg,#FFF 0%,#F2F2F2 100%)',
        border: '0.5px solid rgba(0,0,0,0.18)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
      }}
    >
      <svg width={7} height={4} viewBox="0 0 8 5">
        <path d="M1 4L4 1l3 3" fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth={1.3} strokeLinecap="round" />
      </svg>
      <svg width={7} height={4} viewBox="0 0 8 5">
        <path d="M1 1l3 3 3-3" fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth={1.3} strokeLinecap="round" />
      </svg>
    </div>
  </div>
);

const Toggle: React.FC<{ on: boolean }> = ({ on }) => (
  <div
    style={{
      width: 28,
      height: 16,
      borderRadius: 9,
      background: on ? MT.accent : 'rgba(0,0,0,0.18)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: on ? 'flex-end' : 'flex-start',
      padding: 2,
      boxSizing: 'border-box',
    }}
  >
    <div style={{ width: 12, height: 12, borderRadius: 7, background: '#fff' }} />
  </div>
);

const Seg: React.FC<{ items: string[]; on: number }> = ({ items, on }) => (
  <div
    style={{
      display: 'inline-flex',
      padding: 2,
      borderRadius: 6,
      background: 'rgba(0,0,0,0.06)',
      fontFamily: MT_FONT.sans,
      fontSize: 11.5,
    }}
  >
    {items.map((s, i) => (
      <div
        key={s}
        style={{
          padding: '2px 10px',
          borderRadius: 4.5,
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

const DAYS = ['一', '二', '三', '四', '五', '六', '日'];

export const SalaryForm: React.FC<{
  /** 0..1 click highlight on 完成. */
  donePress?: number;
}> = ({ donePress = 0 }) => (
  <div
    style={{
      width: FORM_WIN.w,
      height: FORM_WIN.h,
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
      <div style={{ width: 11, height: 11, borderRadius: 6, background: '#FF5F57' }} />
      <div style={{ width: 11, height: 11, borderRadius: 6, background: '#D6D6D8' }} />
      <div style={{ width: 11, height: 11, borderRadius: 6, background: '#D6D6D8' }} />
      <div style={{ flex: 1 }} />
      <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, fontWeight: 500, color: MT.ink }}>
        配置薪资
      </span>
      <div style={{ flex: 1 }} />
      <div style={{ width: 44 }} />
    </div>

    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
      <div style={{ fontFamily: MT_FONT.sans, fontSize: 17, fontWeight: 600, color: MT.ink }}>
        配置你的薪资信息
      </div>
      <div style={{ fontFamily: MT_FONT.sans, fontSize: 11.5, color: MT.secondary, marginTop: -6 }}>
        我们只在本机保存，不联网。菜单栏将在提交后立刻开始跳动。
      </div>

      <Group>
        <Row>
          <Label>月薪(税后)</Label>
          <div style={{ flex: 1 }} />
          <Text value="10000" w={200} />
        </Row>
      </Group>

      <Group header="工作日历">
        <Row>
          <Label>规则</Label>
          <div style={{ flex: 1 }} />
          <Seg items={['中国大陆（含调休）', '自定义']} on={0} />
        </Row>
        <Sep />
        <Row tall>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Cap>法定节假日不算，国务院调休算工作</Cap>
            <Cap green>📅 秒薪按本月真实工作日自动算，无需填「每月工作日」</Cap>
          </div>
        </Row>
      </Group>

      <Group>
        <Row>
          <Label>上班时间</Label>
          <div style={{ flex: 1 }} />
          <HourMinute h="09" m="00" />
        </Row>
        <Sep />
        <Row>
          <Label>下班时间</Label>
          <div style={{ flex: 1 }} />
          <HourMinute h="18" m="00" />
        </Row>
        <Sep />
        <Row>
          <Label>有午休(不计薪)</Label>
          <div style={{ flex: 1 }} />
          <Toggle on />
        </Row>
        <Row tall>
          <Cap>开启后，午休期间菜单栏显示「午休中」，数字停止跳动</Cap>
        </Row>
        <Sep />
        <Row>
          <Label>午休开始</Label>
          <div style={{ flex: 1 }} />
          <HourMinute h="12" m="00" />
        </Row>
        <Sep />
        <Row>
          <Label>午休结束</Label>
          <div style={{ flex: 1 }} />
          <HourMinute h="13" m="00" />
        </Row>
      </Group>

      <Group header="正常上班的周几">
        <Row>
          <div style={{ display: 'flex', gap: 5 }}>
            {DAYS.map((d, i) => (
              <div
                key={d}
                style={{
                  width: 28,
                  height: 22,
                  borderRadius: 5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: MT_FONT.sans,
                  fontSize: 12,
                  background: i < 5 ? MT.accent : 'linear-gradient(180deg,#FFF 0%,#F4F4F4 100%)',
                  border: i < 5 ? 'none' : '0.5px solid rgba(0,0,0,0.16)',
                  color: i < 5 ? MT.paper : MT.secondary,
                }}
              >
                {d}
              </div>
            ))}
          </div>
        </Row>
      </Group>

      <Group>
        <Row>
          <Label>配置发薪日（可选）</Label>
          <div style={{ flex: 1 }} />
          <Toggle on={false} />
        </Row>
      </Group>

      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span style={{ fontFamily: MT_FONT.sans, fontSize: 12.5, color: MT.accent }}>
          一键采用推荐值
        </span>
        <div style={{ flex: 1 }} />
        <div
          style={{
            padding: '4px 18px',
            borderRadius: 6,
            background: MT.accent,
            boxShadow:
              donePress > 0
                ? `0 0 0 ${3 * donePress}px rgba(17,189,117,${0.3 * donePress})`
                : '0 0.5px 1px rgba(0,0,0,0.06)',
            fontFamily: MT_FONT.sans,
            fontSize: 12.5,
            color: MT.paper,
          }}
        >
          完成
        </div>
      </div>
    </div>
  </div>
);
