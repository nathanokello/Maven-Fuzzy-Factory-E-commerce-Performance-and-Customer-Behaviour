import React from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import { rel, SEC } from '../data';
import { C, Kicker, Panel, SANS, SERIF, Stage, easeInOut, easeOut } from '../kit';

type Rec = {
  short: string;
  title: string;
  evidence: string;
  action: string;
  judge: string;
};

const RECS: Rec[] = [
  {
    short: 'Mobile purchase path',
    title: 'Fix the mobile purchase path',
    evidence: 'Mobile: 30.84% of sessions, 3.09% conversion vs 8.50% on desktop.',
    action:
      'Audit product, cart and payment states on mobile. Run a controlled checkout test aimed at the largest mobile segments.',
    judge:
      'Mobile conversion and revenue per session vs a pre-test baseline after 4 to 8 weeks, with desktop conversion as a guardrail.',
  },
  {
    short: 'Repeat purchasing',
    title: 'Build retention through post-purchase and win-back messages',
    evidence:
      'Returning sessions: 16.61% of traffic, 7.83% conversion, $4.74 per session. Only 1.91% of orders are later orders.',
    action:
      'Run a post-purchase sequence: delivery follow-up, product care, a second-purchase prompt and a win-back message. Test a loyalty incentive against a holdout.',
    judge:
      'Returning-session share, conversion and revenue per session, plus the share of orders from repeat customers.',
  },
  {
    short: 'Product concentration',
    title: 'Protect Original Mr. Fuzzy; investigate Birthday Sugar Panda',
    evidence:
      'Original Mr. Fuzzy: 62.47% of revenue and 72.46% of refund value. Birthday Sugar Panda refund rate: 6.04% vs 4.32% overall.',
    action:
      'Protect availability and page quality for Original Mr. Fuzzy. Review Panda descriptions, sizing, packaging and batches, then test a clearer pre-purchase checklist.',
    judge:
      'Product-level refund rate, refund value and units sold each month, without a fall in conversion or revenue.',
  },
  {
    short: 'Socialbook audit',
    title: 'Audit Socialbook targeting and landing pages before adding spend',
    evidence:
      'Socialbook: 2.26% of sessions, 3.21% conversion, $2.08 per session. Bsearch: 7.19% conversion, $4.28 per session.',
    action:
      'Audit targeting, creative and landing-page match. Run a small controlled budget test toward the better-converting search segment.',
    judge: 'Conversion and revenue per session by source, with spend recorded and no fall in total orders.',
  },
  {
    short: 'Growth programme',
    title: 'Keep the growth programme, but judge full-month results',
    evidence:
      '2013 to 2014: gross revenue +173.52%, orders +126.40%, sessions +106.97%, average order value $63.80.',
    action:
      'Continue acquisition and conversion work. Evaluate on full-month revenue, orders and conversion, using 2014 seasonality as a planning baseline.',
    judge: 'Full-month revenue, orders, average order value and conversion against the same month a year earlier.',
  },
  {
    short: 'Daypart scheduling',
    title: 'Schedule campaigns and support for weekday late morning and afternoon',
    evidence:
      'Friday 11:00 is the busiest cell with 429 orders. The 11:00 hour has 2,194 orders. Weekends are 15.00% of orders.',
    action:
      'Schedule paid campaigns, email and support cover for weekday late morning and midday. Test weekend activity against a holdout.',
    judge:
      'Orders, conversion and revenue by weekday and hour over 4 to 6 weeks, without shifting weekday demand. Confirm the reporting timezone first.',
  },
];

const IndexRail: React.FC = () => {
  const frame = useCurrentFrame();
  const times = [0, ...RECS.map((_, i) => rel('recs', i + 1)), SEC.recs.dur];
  const introT = easeOut(frame, 0, 16);
  return (
    <Panel
      tone="navy"
      style={{
        width: 470,
        height: 688,
        padding: '26px 22px 22px 22px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ padding: '0 8px' }}>
        <Kicker size={21} color={C.amber}>
          Insights page
        </Kicker>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 38, color: '#F7EFDD', marginTop: 6, lineHeight: 1.12 }}>
          Ordered by business value
        </div>
        <div style={{ height: 1, background: 'rgba(247,239,221,0.16)', margin: '16px 0 14px' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
        {RECS.map((rec, i) => {
          const start = times[i + 1];
          const end = times[i + 2];
          const inT = i === 0 ? introT : easeInOut(frame, start, 10);
          const outT = end >= SEC.recs.dur ? 0 : easeInOut(frame, end, 10);
          const active = Math.max(0, Math.min(1, inT - outT));
          const appear = easeOut(frame, 4 + i * 5, 12);
          return (
            <div
              key={rec.short}
              style={{
                position: 'relative',
                height: 74,
                borderRadius: 14,
                overflow: 'hidden',
                opacity: appear,
                transform: `translateX(${(1 - appear) * -14}px)`,
                background: 'rgba(247,239,221,0.07)',
                border: '1px solid rgba(247,239,221,0.12)',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '0 14px',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(90deg, ${C.amber}, #F0D084)`,
                  opacity: active,
                }}
              />
              <div
                style={{
                  position: 'relative',
                  fontFamily: SERIF,
                  fontWeight: 700,
                  fontSize: 28,
                  color: active > 0.5 ? C.deep : C.amber,
                  minWidth: 42,
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </div>
              <div
                style={{
                  position: 'relative',
                  fontFamily: SANS,
                  fontWeight: 700,
                  fontSize: 28,
                  color: active > 0.5 ? C.deep : '#F7EFDD',
                  lineHeight: 1.15,
                }}
              >
                {rec.short}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          padding: '14px 8px 0 8px',
          fontFamily: SANS,
          fontSize: 23,
          lineHeight: 1.3,
          color: 'rgba(247,239,221,0.68)',
          borderTop: '1px solid rgba(247,239,221,0.16)',
          marginTop: 12,
        }}
      >
        Every action is a proposal for a controlled test. Results are associations, not proof of cause.
      </div>
    </Panel>
  );
};

const IntroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, 6, 16);
  const rule = easeOut(frame, 20, 20);
  return (
    <Panel
      style={{
        flex: 1,
        height: 688,
        padding: '34px 40px',
        display: 'flex',
        flexDirection: 'column',
        opacity: t,
        transform: `translateY(${(1 - t) * 16}px)`,
      }}
    >
      <Kicker size={23}>From findings to action</Kicker>
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 64, lineHeight: 1.1, color: C.navy, marginTop: 14 }}>
        Six recommendations,
        <br />
        ordered by business value
      </div>
      <div
        style={{
          marginTop: 24,
          height: 7,
          width: 240,
          borderRadius: 4,
          background: C.amber,
          transform: `scaleX(${rule})`,
          transformOrigin: 'left center',
        }}
      />
      <div style={{ fontFamily: SANS, fontSize: 31, lineHeight: 1.4, color: C.slate, marginTop: 26, maxWidth: 1080 }}>
        Each recommendation pairs the evidence in the report with a concrete action and a way to judge whether it
        worked.
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 30, flexWrap: 'wrap' }}>
        {['Evidence', 'Action', 'How to judge success'].map((label, i) => {
          const d = easeOut(frame, 28 + i * 8, 12);
          return (
            <div
              key={label}
              style={{
                opacity: d,
                transform: `translateY(${(1 - d) * 10}px)`,
                borderRadius: 999,
                border: '1px solid rgba(23,50,77,0.16)',
                background: '#FFFFFF',
                padding: '12px 24px',
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 29,
                color: C.navy,
              }}
            >
              <span style={{ color: C.gold, marginRight: 10 }}>{i + 1}</span>
              {label}
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

const RecCard: React.FC<{ rec: Rec; index: number }> = ({ rec, index }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, 0, 14);
  const labelIn = (d: number) => easeOut(frame, d, 12);

  return (
    <Panel
      style={{
        flex: 1,
        height: 688,
        padding: '26px 36px 24px 36px',
        display: 'flex',
        flexDirection: 'column',
        opacity: t,
        transform: `translateY(${(1 - t) * 16}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Kicker size={23}>
          Recommendation {String(index + 1).padStart(2, '0')} / 06
        </Kicker>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 23,
            fontWeight: 600,
            color: C.slate,
            background: 'rgba(23,50,77,0.06)',
            borderRadius: 999,
            padding: '6px 16px',
          }}
        >
          Subject: {rec.short}
        </div>
      </div>

      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 46,
          lineHeight: 1.12,
          color: C.navy,
          letterSpacing: '-0.008em',
          marginTop: 10,
          minHeight: 52,
        }}
      >
        {rec.title}
      </div>

      {/* evidence */}
      <div
        style={{
          marginTop: 16,
          display: 'flex',
          gap: 16,
          alignItems: 'flex-start',
          background: '#EAF4F1',
          border: '1px solid rgba(42,157,143,0.3)',
          borderRadius: 16,
          padding: '13px 20px',
          opacity: labelIn(4),
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 21,
            letterSpacing: '0.1em',
            color: C.tealDark,
            paddingTop: 5,
            minWidth: 112,
          }}
        >
          EVIDENCE
        </div>
        <div style={{ fontFamily: SANS, fontSize: 28, lineHeight: 1.32, color: C.deep, fontWeight: 500 }}>
          {rec.evidence}
        </div>
      </div>

      {/* action */}
      <div style={{ marginTop: 18, opacity: labelIn(10) }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 21, letterSpacing: '0.12em', color: C.gold }}>
          ACTION
        </div>
        <div style={{ fontFamily: SANS, fontSize: 31, lineHeight: 1.34, color: C.navy, fontWeight: 600, marginTop: 6 }}>
          {rec.action}
        </div>
      </div>

      {/* judge */}
      <div
        style={{
          marginTop: 'auto',
          borderTop: '1px solid rgba(23,50,77,0.12)',
          paddingTop: 14,
          opacity: labelIn(18),
        }}
      >
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 21, letterSpacing: '0.12em', color: C.gold }}>
          HOW TO JUDGE SUCCESS
        </div>
        <div style={{ fontFamily: SANS, fontSize: 28, lineHeight: 1.34, color: C.slate, marginTop: 6 }}>{rec.judge}</div>
      </div>
    </Panel>
  );
};

export const RecsScene: React.FC = () => {
  const introEnd = rel('recs', 1);
  const total = SEC.recs.dur;
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 32, width: '100%', height: '100%' }}>
        <IndexRail />
        <div style={{ flex: 1, height: 688, position: 'relative' }}>
          <Sequence from={0} durationInFrames={introEnd}>
            <IntroCard />
          </Sequence>
          {RECS.map((rec, i) => {
            const from = rel('recs', i + 1);
            const to = i === RECS.length - 1 ? total : rel('recs', i + 2);
            return (
              <Sequence key={rec.short} from={from} durationInFrames={to - from}>
                <RecCard rec={rec} index={i} />
              </Sequence>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};
