import React from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import { rel, SEC } from '../data';
import {
  C,
  CheckIcon,
  Chip,
  Kicker,
  MONO,
  Panel,
  SANS,
  SERIF,
  Stage,
  easeOut,
} from '../kit';

const LIMITS = [
  { n: '01', title: 'No data dictionary', note: 'Field meanings were documented from names, units and cross-table checks.' },
  { n: '02', title: 'Truncated pageviews', note: 'Pageviews stop on 16 Jan 2015; 50,915 sessions have no pageview coverage.' },
  { n: '03', title: 'Unknown timezone', note: 'Hour-of-day patterns need the reporting timezone confirmed.' },
  { n: '04', title: 'Incomplete attribution', note: '83,328 sessions are direct/unknown; some marketing fields are missing.' },
  { n: '05', title: 'Different launch dates', note: 'Products launched at different times, so refund rates are descriptive.' },
  { n: '06', title: 'Only four products', note: 'Product-level rank tests have very little statistical power.' },
];

const Limitations: React.FC = () => {
  const frame = useCurrentFrame();
  const notesAt = rel('close', 1) - rel('close', 0) + 6;
  const notesT = easeOut(frame, notesAt, 16);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <Kicker size={23}>Limitations · read before acting</Kicker>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 42, color: C.navy, marginTop: 4 }}>
            Six limits shape how far these findings go
          </div>
        </div>
        <div style={{ fontFamily: SANS, fontSize: 26, color: C.slate, paddingBottom: 6 }}>
          Every limit is recorded in the report and cleaning log
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 14,
          marginTop: 16,
        }}
      >
        {LIMITS.map((l, i) => {
          const t = easeOut(frame, 10 + i * 7, 13);
          return (
            <div
              key={l.n}
              style={{
                height: 158,
                boxSizing: 'border-box',
                background: '#FFFFFF',
                borderRadius: 18,
                border: '1px solid rgba(23,50,77,0.11)',
                boxShadow: '0 10px 22px rgba(16,38,59,0.07)',
                padding: '16px 20px',
                display: 'flex',
                gap: 14,
                opacity: t,
                transform: `translateY(${(1 - t) * 14}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: SERIF,
                  fontWeight: 700,
                  fontSize: 30,
                  color: C.gold,
                  minWidth: 42,
                  paddingTop: 2,
                }}
              >
                {l.n}
              </div>
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 29, color: C.navy, lineHeight: 1.18 }}>
                  {l.title}
                </div>
                <div style={{ fontFamily: SANS, fontSize: 24, lineHeight: 1.3, color: C.slate, marginTop: 5 }}>
                  {l.note}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 16, marginTop: 16, opacity: notesT, transform: `translateY(${(1 - notesT) * 14}px)` }}>
        <div
          style={{
            flex: 1,
            height: 122,
            boxSizing: 'border-box',
            borderRadius: 18,
            background: '#FBF0E9',
            border: '1px solid rgba(231,111,81,0.45)',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: '#9C3F26', whiteSpace: 'nowrap' }}>Not a profit analysis</div>
          <div style={{ fontFamily: SANS, fontSize: 26, lineHeight: 1.3, color: '#7C4A38' }}>
            Operating costs are absent from the supplied tables, so revenue is not profit.
          </div>
        </div>
        <div
          style={{
            flex: 1,
            height: 122,
            boxSizing: 'border-box',
            borderRadius: 18,
            background: '#FBF6E8',
            border: '1px solid rgba(181,133,42,0.42)',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: C.navy, whiteSpace: 'nowrap' }}>Associations only</div>
          <div style={{ fontFamily: SANS, fontSize: 26, lineHeight: 1.3, color: '#5B4A2A' }}>
            Observed relationships do not establish cause and effect.
          </div>
        </div>
      </div>
    </div>
  );
};

const Reproducibility: React.FC = () => {
  const frame = useCurrentFrame();
  const a = easeOut(frame, 2, 14);
  const b = easeOut(frame, 14, 14);
  const checks = [
    'Notebook executes top to bottom',
    '10 figures rebuild deterministically',
    'Headline numbers recomputed from source tables',
  ];
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <Kicker size={23}>Reproducibility</Kicker>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 42, color: C.navy, marginTop: 4 }}>
            Built to rerun from raw inputs to published results
          </div>
        </div>
        <Chip bg="#EAF4F1" color={C.tealDark} border="rgba(42,157,143,0.35)" size={25}>
          <CheckIcon size={24} /> Code and checks in the repository
        </Chip>
      </div>

      <div style={{ display: 'flex', gap: 24, marginTop: 20, height: 408 }}>
        <Panel
          style={{
            flex: 1,
            height: '100%',
            padding: '26px 30px',
            display: 'flex',
            flexDirection: 'column',
            opacity: a,
            transform: `translateY(${(1 - a) * 16}px)`,
          }}
        >
          <Kicker size={22}>Notebook</Kicker>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 50, color: C.navy, lineHeight: 1.12, marginTop: 8 }}>
            Runs top to bottom
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 22 }}>
            {[
              ['21', 'code cells'],
              ['10', 'figures'],
              ['0', 'errors'],
            ].map(([v, l]) => (
              <div
                key={l}
                style={{
                  flex: 1,
                  borderRadius: 16,
                  background: '#F1EBDD',
                  padding: '16px 18px',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 58, color: C.navy, lineHeight: 1 }}>{v}</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 27, color: C.slate, marginTop: 6 }}>{l}</div>
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: 'auto',
              fontFamily: MONO,
              fontSize: 24,
              lineHeight: 1.55,
              color: C.tealDark,
              background: C.deep,
              borderRadius: 14,
              padding: '14px 20px',
            }}
          >
            <span style={{ color: C.amber }}>$</span> python -m nbconvert --to notebook --execute
            <br />
            <span style={{ color: C.amber }}>$</span> python scripts/01_validate.py
          </div>
        </Panel>

        <Panel
          tone="navy"
          style={{
            flex: 1,
            height: '100%',
            padding: '26px 30px',
            display: 'flex',
            flexDirection: 'column',
            opacity: b,
            transform: `translateY(${(1 - b) * 16}px)`,
          }}
        >
          <Kicker size={22} color={C.amber}>
            Validation script
          </Kicker>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 50, color: '#F7EFDD', lineHeight: 1.12, marginTop: 8 }}>
            Recomputes the headline numbers
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 22 }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 84, color: C.amber, lineHeight: 1 }}>170 / 170</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 29, color: 'rgba(247,239,221,0.86)' }}>checks pass</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
            {checks.map((c, i) => {
              const t = easeOut(frame, 26 + i * 8, 12);
              return (
                <div
                  key={c}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    fontFamily: SANS,
                    fontSize: 27,
                    color: '#F7EFDD',
                    opacity: t,
                    transform: `translateX(${(1 - t) * 12}px)`,
                  }}
                >
                  <CheckIcon size={28} color={C.teal} /> {c}
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
};

const SignOff: React.FC = () => {
  const frame = useCurrentFrame();
  const words = ['Thank', 'you.'];
  const nameT = easeOut(frame, 26, 16);
  const metaT = easeOut(frame, 38, 16);
  const ruleT = easeOut(frame, 16, 22);
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div style={{ opacity: easeOut(frame, 0, 12) }}>
        <Kicker size={28} style={{ letterSpacing: '0.2em', textAlign: 'center' }}>
          ANALYSTLAB AFRICA · WEEK 2 · TRACK 2
        </Kicker>
      </div>
      <div
        style={{
          display: 'flex',
          gap: '0.2em',
          marginTop: 20,
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 126,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          color: C.navy,
        }}
      >
        {words.map((w, i) => {
          const t = easeOut(frame, 4 + i * 8, 14);
          return (
            <span
              key={w}
              style={{
                display: 'inline-block',
                opacity: t,
                transform: `translateY(${(1 - t) * 24}px)`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 20,
          height: 8,
          width: 280,
          borderRadius: 4,
          background: C.amber,
          transform: `scaleX(${ruleT})`,
        }}
      />
      <div
        style={{
          marginTop: 22,
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 70,
          color: C.navy,
          opacity: nameT,
          transform: `translateY(${(1 - nameT) * 12}px)`,
        }}
      >
        Nathan Okello
      </div>
      <div
        style={{
          marginTop: 12,
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 32,
          color: C.slate,
          opacity: metaT,
          transform: `translateY(${(1 - metaT) * 10}px)`,
        }}
      >
        Maven Fuzzy Factory · E-commerce Performance and Customer Behaviour
      </div>
      <div
        style={{
          marginTop: 8,
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 31,
          color: C.tealDark,
          opacity: metaT,
        }}
      >
        19 December 2026
      </div>
    </div>
  );
};

export const CloseScene: React.FC = () => {
  const a = rel('close', 2);
  const b = rel('close', 3);
  const total = SEC.close.dur;
  return (
    <Stage>
      <Sequence from={0} durationInFrames={a}>
        <Limitations />
      </Sequence>
      <Sequence from={a} durationInFrames={b - a}>
        <Reproducibility />
      </Sequence>
      <Sequence from={b} durationInFrames={total - b}>
        <SignOff />
      </Sequence>
    </Stage>
  );
};
