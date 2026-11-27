import { dur, money, MT, MT_FONT, Unit, unitQty } from './tokens';

/**
 * 摸鱼结束反馈卡片, rebuilt from SlackingFeedbackCard.swift.
 *
 * A transient NSPopover off the status item: a 打工人 quote from QuoteBank, this session's
 * length and earnings, then today's running total. 300pt wide, 16pt padding.
 */

export const CARD_W = 300;

const Line: React.FC<{ size: number; color?: string; children: React.ReactNode }> = ({
  size,
  color = MT.ink,
  children,
}) => (
  <div style={{ fontFamily: MT_FONT.sans, fontSize: size, color, lineHeight: 1.35 }}>
    {children}
  </div>
);

const amount = (v: number, u?: Unit) =>
  u ? `${unitQty(v, u.price)} ${u.emoji} ${u.name}` : money(v);

export const FeedbackCard: React.FC<{
  quote: string;
  sessionSec: number;
  sessionEarn: number;
  todaySec: number;
  todayEarn: number;
  unit?: Unit;
}> = ({ quote, sessionSec, sessionEarn, todaySec, todayEarn, unit }) => (
  <div
    style={{
      width: CARD_W,
      padding: 16,
      boxSizing: 'border-box',
      borderRadius: 10,
      background: 'rgba(247,247,248,0.975)',
      border: '0.5px solid rgba(0,0,0,0.12)',
      boxShadow: '0 12px 34px rgba(0,0,0,0.22), 0 0 0 0.5px rgba(0,0,0,0.04)',
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    }}
  >
    <div
      style={{
        fontFamily: MT_FONT.sans,
        fontSize: 18,
        fontWeight: 600,
        color: MT.ink,
        lineHeight: 1.3,
      }}
    >
      {quote}
    </div>
    <Line size={13.5}>本次摸鱼 {dur(sessionSec)}</Line>
    <Line size={13.5} color={MT.secondary}>
      多挣 {amount(sessionEarn, unit)}
    </Line>
    <div style={{ height: 1, background: MT.line, margin: '2px 0' }} />
    <Line size={11.5} color={MT.secondary}>
      今日累计摸鱼 {dur(todaySec)} · 多挣 {amount(todayEarn, unit)}
    </Line>
  </div>
);
