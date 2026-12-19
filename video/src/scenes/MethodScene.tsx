import React from 'react';
import { useCurrentFrame } from 'remotion';
import { rel } from '../data';
import { C, CheckIcon, Chip, Kicker, Panel, SANS, SERIF, Stage, easeOut } from '../kit';

const STEPS = [
  {
    n: '01',
    title: 'Raw files',
    body: 'Supplied CSVs stay read-only. The raw folder is never edited.',
  },
  {
    n: '02',
    title: 'Parse & cast',
    body: 'Timestamps are parsed. Identifiers and flags are cast to integers.',
  },
  {
    n: '03',
    title: 'Label gaps',
    body: 'Missing marketing fields are labelled direct/unknown, not guessed.',
  },
  {
    n: '04',
    title: 'Duplicate check',
    body: 'A duplicate refunds file is byte-identical, so one copy is excluded.',
  },
  {
    n: '05',
    title: 'Answer the brief',
    body: 'Eight questions. Gross revenue means before refunds; net revenue is shown separately.',
  },
];

const QUESTIONS = [
  'Q1 Revenue trend',
  'Q2 Product mix',
  'Q3 Buying patterns',
  'Q4 Channels',
  'Q5 Device',
  'Q6 Conversion',
  'Q7 Refunds',
  'Q8 New vs returning',
];

const StepCard: React.FC<{
  step: (typeof STEPS)[number];
  delay: number;
  accent?: string;
  badge?: string;
}> = ({ step, delay, accent = C.gold, badge }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 14);
  return (
    <div
      style={{
        width: 340,
        height: 212,
        boxSizing: 'border-box',
        background: '#FFFFFF',
        border: `1px solid ${accent === C.gold ? 'rgba(23,50,77,0.12)' : accent}`,
        borderRadius: 20,
        boxShadow: '0 12px 26px rgba(16,38,59,0.08)',
        padding: '16px 20px 12px 20px',
        opacity: t,
        transform: `translateY(${(1 - t) * 18}px)`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: accent,
            color: accent === C.gold ? C.deep : '#F7EFDD',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 22,
          }}
        >
          {step.n}
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.navy }}>{step.title}</div>
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 23,
          lineHeight: 1.28,
          color: C.slate,
          marginTop: 10,
        }}
      >
        {step.body}
      </div>
      {badge ? (
        <div
          style={{
            position: 'absolute',
            left: 20,
            right: 16,
            bottom: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 20,
            color: '#9C3F26',
            opacity: easeOut(frame, delay + 18, 12),
          }}
        >
          <CheckIcon size={22} color={C.coral} /> {badge}
        </div>
      ) : null}
    </div>
  );
};

export const MethodScene: React.FC = () => {
  const frame = useCurrentFrame();
  const tRows = rel('method', 1);
  const tDup = rel('method', 2);
  const tQ = rel('method', 3);

  const leftIn = easeOut(frame, tRows - 8, 16);
  const rightIn = easeOut(frame, tQ - 8, 16);
  const barGrow = easeOut(frame, tRows + 10, 30);
  const stampT = easeOut(frame, tDup + 6, 14);

  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
        <Kicker size={23}>Preparation &amp; method · read-only inputs, no rows dropped</Kicker>
        <div style={{ fontFamily: SANS, fontSize: 25, color: C.slate }}>
          Cleaning keeps every row and labels what is unknown
        </div>
      </div>

      {/* five pipeline steps */}
      <div style={{ display: 'flex', gap: 18, marginTop: 10 }}>
        <StepCard step={STEPS[0]} delay={2} />
        <StepCard step={STEPS[1]} delay={10} />
        <StepCard step={STEPS[2]} delay={18} accent={C.gold} />
        <StepCard
          step={STEPS[3]}
          delay={Math.max(20, tDup - 24)}
          accent={C.coral}
          badge="Byte-identical copy excluded"
        />
        <StepCard step={STEPS[4]} delay={Math.max(28, tQ - 46)} accent={C.teal} />
      </div>

      <div style={{ display: 'flex', gap: 20, marginTop: 16 }}>
        {/* no rows dropped + direct/unknown */}
        <Panel
          style={{
            width: 700,
            height: 410,
            padding: '22px 28px',
            opacity: leftIn,
            transform: `translateY(${(1 - leftIn) * 16}px)`,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 34, color: C.navy, whiteSpace: 'nowrap' }}>
              No rows were dropped
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            <Chip bg="#EAF4F1" color={C.tealDark} border="rgba(42,157,143,0.35)" size={21}>
              <CheckIcon size={20} /> 472,871 sessions retained
            </Chip>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 10 }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: C.navy, lineHeight: 1 }}>17.6%</div>
            <div style={{ fontFamily: SANS, fontSize: 27, color: C.slate, lineHeight: 1.22 }}>
              of sessions have no marketing source
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              height: 54,
              borderRadius: 14,
              overflow: 'hidden',
              display: 'flex',
              background: 'rgba(23,50,77,0.08)',
            }}
          >
            <div
              style={{
                width: `${(389543 / 472871) * 100}%`,
                background: `linear-gradient(90deg, ${C.navy}, ${C.tealDark})`,
                transformOrigin: 'left center',
                transform: `scaleX(${barGrow})`,
                display: 'flex',
                alignItems: 'center',
                paddingLeft: 18,
              }}
            >
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 25, color: '#F7EFDD', whiteSpace: 'nowrap' }}>
                82.4% with a marketing source
              </span>
            </div>
            <div
              style={{
                flex: 1,
                background: `linear-gradient(90deg, ${C.amber}, ${C.gold})`,
                transformOrigin: 'left center',
                transform: `scaleX(${barGrow})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: C.deep, whiteSpace: 'nowrap' }}>
                17.6%
              </span>
            </div>
          </div>
          <div style={{ fontFamily: SANS, fontSize: 25, color: C.slate, marginTop: 10, lineHeight: 1.28 }}>
            <strong style={{ color: C.navy }}>direct/unknown</strong> = 83,328 sessions. The group stays visible rather
            than being guessed into a channel.
          </div>
        </Panel>

        {/* eight questions + revenue definitions */}
        <Panel
          style={{
            flex: 1,
            height: 410,
            padding: '22px 28px',
            opacity: rightIn,
            transform: `translateY(${(1 - rightIn) * 16}px)`,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 34, color: C.navy }}>
              Eight questions, two revenue definitions
            </div>
            <Kicker size={20} color={C.gold}>
              The brief
            </Kicker>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8, marginTop: 12 }}>
            {QUESTIONS.map((q, i) => {
              const t = easeOut(frame, tQ - 4 + i * 4, 12);
              const active = i < 2;
              return (
                <div
                  key={q}
                  style={{
                    opacity: t,
                    transform: `translateY(${(1 - t) * 10}px)`,
                    borderRadius: 11,
                    padding: '7px 10px',
                    background: active ? '#FBF6E8' : 'rgba(23,50,77,0.055)',
                    border: active ? '1px solid rgba(181,133,42,0.35)' : '1px solid transparent',
                    fontFamily: SANS,
                    fontWeight: 600,
                    fontSize: 22,
                    color: C.navy,
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {q}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                background: C.paper,
                border: '1px solid rgba(23,50,77,0.1)',
                borderRadius: 13,
                padding: '9px 14px',
              }}
            >
              <div style={{ width: 8, height: 44, borderRadius: 4, background: C.teal, flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: C.navy, lineHeight: 1.2 }}>
                  Gross revenue
                </div>
                <div style={{ fontFamily: SANS, fontSize: 23, color: C.slate, lineHeight: 1.22 }}>
                  Order revenue before refunds
                </div>
              </div>
              <div style={{ marginLeft: 'auto', fontFamily: SERIF, fontWeight: 700, fontSize: 34, color: C.navy }}>
                $1,938,509.75
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                background: C.paper,
                border: '1px solid rgba(23,50,77,0.1)',
                borderRadius: 13,
                padding: '9px 14px',
              }}
            >
              <div style={{ width: 8, height: 44, borderRadius: 4, background: C.amber, flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: C.navy, lineHeight: 1.2 }}>
                  Net revenue
                </div>
                <div style={{ fontFamily: SANS, fontSize: 23, color: C.slate, lineHeight: 1.22 }}>
                  After refunds, shown separately
                </div>
              </div>
              <div style={{ marginLeft: 'auto', fontFamily: SERIF, fontWeight: 700, fontSize: 34, color: C.navy }}>
                $1,853,171.06
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 23,
              lineHeight: 1.25,
              color: '#9C3F26',
              opacity: stampT,
            }}
          >
            <CheckIcon size={22} color={C.coral} />
            Second refunds file excluded: byte-identical to the main file
          </div>
        </Panel>
      </div>
    </Stage>
  );
};
