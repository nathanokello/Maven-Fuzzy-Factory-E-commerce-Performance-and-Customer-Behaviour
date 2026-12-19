import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { rel } from '../data';
import { C, Chip, CLAMP, easeInOut, easeOut, Kicker, Panel, Rule, SANS, SERIF, Stage, StatCard } from '../kit';

const QUESTIONS = ['Website performance', 'Customer behaviour', 'Marketing sources', 'Refunds'];

const FINDINGS = [
  { n: '01', title: 'Mobile gap', line: '30.84% of sessions, 3.09% conversion' },
  { n: '02', title: 'Thin repeat buying', line: 'Only 1.91% of orders are later orders' },
  { n: '03', title: 'Product concentration', line: 'Original Mr. Fuzzy: 62.47% of revenue' },
  { n: '04', title: 'Socialbook', line: '3.21% conversion, below the 6.83% overall' },
  { n: '05', title: 'Growth', line: '2013 to 2014 revenue up 173.52%' },
  { n: '06', title: 'Daypart', line: 'Friday 11:00 busiest: 429 orders' },
];

const TITLE = 'Maven Fuzzy Factory'.split(' ');

export const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const toBrief = rel('opening', 2); // 16.5 s: brief + stats + findings
  const toQuestions = rel('opening', 1); // 9.5 s: four business questions

  // ---------- title phase ----------
  const titleFade = 1 - easeInOut(frame, toBrief - 14, 14);
  const underline = easeOut(frame, 44, 26);
  const subT = easeOut(frame, 52, 16);
  const authorT = easeOut(frame, 66, 16);

  // ---------- brief phase ----------
  const briefIn = easeOut(frame, toBrief + 6, 16);

  return (
    <Stage>
      {/* ===== Title ===== */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: titleFade,
          transform: `translateY(${-10 * (1 - titleFade)}px)`,
        }}
      >
        <div style={{ opacity: easeOut(frame, 0, 12) }}>
          <Kicker size={27} style={{ letterSpacing: '0.2em', textAlign: 'center' }}>
            ANALYSTLAB AFRICA · WEEK 2 · TRACK 2
          </Kicker>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '0.24em',
            marginTop: 26,
            fontFamily: SERIF,
            fontWeight: 600,
            fontSize: 134,
            lineHeight: 1.05,
            letterSpacing: '-0.018em',
            color: C.navy,
          }}
        >
          {TITLE.map((word, i) => {
            const start = 6 + i * 8;
            const soft = easeOut(frame, start, 14);
            const t = interpolate(frame, [start, start + 13], [0, 1], CLAMP);
            return (
              <span
                key={word}
                style={{
                  display: 'inline-block',
                  opacity: soft,
                  transform: `translateY(${(1 - soft) * 26}px) scale(${1.12 - 0.12 * soft})`,
                  filter: `blur(${(1 - t) * 6}px)`,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        <div style={{ marginTop: 24, opacity: easeOut(frame, 34, 12) }}>
          <Rule delay={44} width={300} height={8} color={C.amber} style={{ transform: `scaleX(${underline})` }} />
        </div>

        <div
          style={{
            marginTop: 26,
            fontFamily: SERIF,
            fontSize: 43,
            color: C.slate,
            opacity: subT,
            transform: `translateY(${(1 - subT) * 10}px)`,
            letterSpacing: '0.005em',
          }}
        >
          E-commerce Performance and Customer Behaviour
        </div>

        <div
          style={{
            marginTop: 22,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            opacity: authorT,
            transform: `translateY(${(1 - authorT) * 10}px)`,
          }}
        >
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: C.navy }}>Nathan Okello</span>
          <span style={{ width: 7, height: 7, borderRadius: 4, background: C.gold }} />
          <span style={{ fontFamily: SANS, fontWeight: 500, fontSize: 32, color: C.slate }}>19 December 2026</span>
          <span style={{ width: 7, height: 7, borderRadius: 4, background: C.gold }} />
          <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: C.tealDark }}>6 findings</span>
        </div>

        {/* four business questions */}
        <div style={{ display: 'flex', gap: 16, marginTop: 38 }}>
          {QUESTIONS.map((q, i) => {
            const t = easeOut(frame, toQuestions + 10 + i * 7, 14);
            return (
              <div
                key={q}
                style={{
                  opacity: t,
                  transform: `translateY(${(1 - t) * 16}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 24px',
                  borderRadius: 999,
                  background: C.paper,
                  border: '1px solid rgba(23,50,77,0.16)',
                  boxShadow: '0 10px 24px rgba(16,38,59,0.08)',
                  fontFamily: SANS,
                  fontWeight: 600,
                  fontSize: 30,
                  color: C.navy,
                }}
              >
                <span style={{ width: 11, height: 11, borderRadius: 6, background: C.amber }} />
                {q}
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== Brief + stats + findings ===== */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          gap: 32,
          opacity: briefIn,
          transform: `translateY(${(1 - briefIn) * 18}px)`,
        }}
      >
        <div style={{ width: 712, display: 'flex', flexDirection: 'column' }}>
          <Kicker size={24}>The brief · six supplied tables in Python</Kicker>
          <div
            style={{
              fontFamily: SERIF,
              fontWeight: 600,
              fontSize: 54,
              lineHeight: 1.1,
              color: C.navy,
              marginTop: 10,
              letterSpacing: '-0.01em',
            }}
          >
            What the data covers
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
              marginTop: 22,
            }}
          >
            <StatCard value="472,871" label="Sessions" sub="19 Mar 2012 to 19 Mar 2015" delay={10} valueSize={56} labelSize={30} subSize={25} />
            <StatCard value="32,313" label="Orders" sub="32,313 ordering sessions" delay={18} valueSize={56} labelSize={30} subSize={25} accent={C.teal} />
            <StatCard value="1,731" label="Refunds" sub="$85,338.69 in refund value" delay={26} valueSize={56} labelSize={30} subSize={25} accent={C.coral} />
            <StatCard value="$1,938,509.75" label="Gross revenue" sub="$1,853,171.06 net of refunds" delay={34} valueSize={40} labelSize={30} subSize={25} accent={C.gold} />
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: SANS,
              fontSize: 27,
              color: C.slate,
              lineHeight: 1.3,
              opacity: easeOut(frame, toBrief + 46, 14),
            }}
          >
            No rows are dropped. Pageview truncation is handled before any rate is calculated.
          </div>
        </div>

        <Panel style={{ flex: 1, padding: '26px 28px', display: 'flex', flexDirection: 'column' }} tone="paper">
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 44, color: C.navy }}>
              Six practical findings
            </div>
            <Kicker size={21} color={C.tealDark}>
              Highlights of the report
            </Kicker>
          </div>
          <div style={{ height: 1, background: 'rgba(23,50,77,0.12)', margin: '16px 0 18px' }} />
          <div
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gridTemplateRows: '1fr 1fr 1fr',
              gap: 14,
            }}
          >
            {FINDINGS.map((f, i) => {
              const t = easeOut(frame, toBrief + 14 + i * 8, 14);
              return (
                <div
                  key={f.n}
                  style={{
                    opacity: t,
                    transform: `translateY(${(1 - t) * 14}px)`,
                    border: '1px solid rgba(23,50,77,0.11)',
                    borderRadius: 16,
                    background: '#FFFFFF',
                    padding: '13px 18px 12px 18px',
                    display: 'flex',
                    gap: 14,
                    alignItems: 'flex-start',
                    boxShadow: '0 8px 18px rgba(16,38,59,0.05)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: SANS,
                      fontWeight: 800,
                      fontSize: 24,
                      color: C.gold,
                      letterSpacing: '0.04em',
                      paddingTop: 5,
                      minWidth: 40,
                    }}
                  >
                    {f.n}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 31, color: C.navy, lineHeight: 1.15 }}>
                      {f.title}
                    </div>
                    <div style={{ fontFamily: SANS, fontSize: 26, color: C.slate, lineHeight: 1.25, marginTop: 4 }}>
                      {f.line}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </Stage>
  );
};
