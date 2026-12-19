import React from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import { rel, SEC } from '../data';
import { C, Kicker, Panel, SANS, SERIF, Stage, easeInOut, easeOut } from '../kit';

const ROWS = [
  {
    n: '01',
    title: 'Distribution of four measures',
    stat: 'Skewness: order value 1.34 · items per order 1.23 · sessions per day 5.28 · pageviews per session 1.20',
    read: 'All four descriptive measures are right-skewed. Use medians where skew is heavy.',
  },
  {
    n: '02',
    title: 'Daily sessions and daily orders',
    stat: 'Spearman 0.953 · Pearson 0.956 · n = 1,096 days · p below 0.001',
    read: 'Strong association, not causation: both series trend upward over time.',
  },
  {
    n: '03',
    title: 'Daily revenue, 2013 vs 2014',
    stat: 'Mann-Whitney U = 10,063.5 · p below 0.001 · rank-biserial −0.849 · n = 365 days each year',
    read: '2013 tends to be lower. The test does not adjust for trend, seasonality or product launches.',
  },
  {
    n: '04',
    title: 'Units sold vs refund rate',
    stat: 'Spearman rho = −0.200 · p = 0.80 · n = 4 products',
    read: 'With four products there is no reliable monotonic pattern.',
  },
];

const PHASE_RANGES = (): [number, number][] => {
  const total = SEC.stats.dur;
  const p1 = rel('stats', 2);
  const p2 = rel('stats', 4);
  const p3 = rel('stats', 7);
  return [
    [0, p1],
    [p1, p2],
    [p2, p3],
    [p3, total],
  ];
};

const TableRow: React.FC<{
  row: (typeof ROWS)[number];
  index: number;
  frame: number;
  ranges: [number, number][];
}> = ({ row, index, frame, ranges }) => {
  const [start, end] = ranges[index];
  const total = SEC.stats.dur;
  const inT = start === 0 ? 1 : easeInOut(frame, start, 10);
  const outT = end >= total ? 0 : easeInOut(frame, end, 10);
  const active = Math.max(0, Math.min(1, inT - outT));
  const appear = easeOut(frame, 8 + index * 6, 14);
  return (
    <div
      style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '58px 1fr 372px',
        columnGap: 16,
        alignItems: 'center',
        padding: '10px 18px 10px 16px',
        borderRadius: 16,
        background: `rgba(251,246,232,${0.95 * active})`,
        border: `1px solid rgba(181,133,42,${0.4 * active})`,
        boxShadow: `0 ${8 * active}px ${18 * active}px rgba(16,38,59,${0.07 * active})`,
        opacity: appear * (0.58 + 0.42 * active),
        transform: `translateX(${(1 - appear) * 14}px)`,
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 10,
          bottom: 10,
          width: 6,
          borderRadius: 3,
          background: C.amber,
          opacity: active,
        }}
      />
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 32,
          color: active > 0.5 ? C.gold : C.slate,
          textAlign: 'center',
        }}
      >
        {row.n}
      </div>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 27, color: C.navy, lineHeight: 1.2 }}>
          {row.title}
        </div>
        <div style={{ fontFamily: SANS, fontSize: 24, color: C.slate, lineHeight: 1.3, marginTop: 4 }}>
          {row.stat}
        </div>
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 24,
          lineHeight: 1.3,
          color: active > 0.5 ? C.navy : C.slate,
        }}
      >
        {row.read}
      </div>
    </div>
  );
};

/* ------------------------- focus panels ------------------------- */

const FocusShell: React.FC<{ n: string; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <Panel
    tone="navy"
    style={{
      flex: 1,
      height: 688,
      padding: '24px 28px 22px 28px',
      display: 'flex',
      flexDirection: 'column',
      color: '#F7EFDD',
    }}
  >
    <Kicker size={22} color={C.amber}>
      Focus · check {n}
    </Kicker>
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 38, lineHeight: 1.14, color: '#F7EFDD', marginTop: 8 }}>
      {title}
    </div>
    {children}
  </Panel>
);

const FocusTile: React.FC<{
  value: string;
  label: string;
  valueSize?: number;
  accent?: string;
  delay?: number;
}> = ({ value, label, valueSize = 40, accent = C.amber, delay = 0 }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 12);
  return (
    <div
      style={{
        background: 'rgba(247,239,221,0.08)',
        border: '1px solid rgba(247,239,221,0.16)',
        borderRadius: 16,
        padding: '10px 14px',
        opacity: t,
        transform: `translateY(${(1 - t) * 10}px)`,
      }}
    >
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: valueSize, color: accent, lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontFamily: SANS, fontSize: 24, lineHeight: 1.22, color: 'rgba(247,239,221,0.86)', marginTop: 3 }}>
        {label}
      </div>
    </div>
  );
};

const FocusCaveat: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 14);
  return (
    <div
      style={{
        marginTop: 'auto',
        borderTop: '1px solid rgba(247,239,221,0.18)',
        paddingTop: 16,
        display: 'flex',
        gap: 14,
        alignItems: 'flex-start',
        opacity: t,
      }}
    >
      <span
        style={{
          display: 'inline-block',
          marginTop: 5,
          width: 14,
          height: 14,
          borderRadius: 3,
          background: C.coral,
          flexShrink: 0,
        }}
      />
      <div style={{ fontFamily: SANS, fontSize: 27, lineHeight: 1.34, color: '#F7EFDD' }}>{children}</div>
    </div>
  );
};

const SkewFocus: React.FC = () => (
  <FocusShell n="01" title="Right-skewed measures">
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 22 }}>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 88, color: C.amber, lineHeight: 1 }}>5.28</div>
    </div>
    <div style={{ fontFamily: SANS, fontSize: 28, color: 'rgba(247,239,221,0.86)', marginTop: 6 }}>
      Skewness of daily sessions. Mean 431 vs median 338.
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 22 }}>
      <FocusTile value="1.34" label="Order value" valueSize={36} delay={6} accent="#F7EFDD" />
      <FocusTile value="1.23" label="Items per order" valueSize={36} delay={12} accent="#F7EFDD" />
      <FocusTile value="5.28" label="Sessions per day" valueSize={36} delay={18} />
      <FocusTile value="1.20" label="Pageviews per session" valueSize={36} delay={24} accent="#F7EFDD" />
    </div>
    <FocusCaveat delay={34}>All four skew values exceed 1. Where skew is heavy, medians describe the typical day better than the mean.</FocusCaveat>
  </FocusShell>
);

const CorrFocus: React.FC = () => (
  <FocusShell n="02" title="Sessions vs orders per day">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 22 }}>
      <FocusTile value="0.953" label="Spearman rank correlation" valueSize={52} delay={4} />
      <FocusTile value="0.956" label="Pearson correlation" valueSize={52} delay={10} />
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
      <FocusTile value="1,096" label="Days, 19 Mar 2012 to 19 Mar 2015" valueSize={40} delay={16} accent="#F7EFDD" />
      <FocusTile value="p < 0.001" label="For both coefficients" valueSize={40} delay={22} accent="#F7EFDD" />
    </div>
    <FocusCaveat delay={32}>
      A strong association. It is not evidence of causation, because both series trend upward over time.
    </FocusCaveat>
  </FocusShell>
);

const MannFocus: React.FC = () => (
  <FocusShell n="03" title="Revenue · 2013 vs 2014">
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 20 }}>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 76, color: C.amber, lineHeight: 1 }}>U 10,063.5</div>
    </div>
    <div style={{ fontFamily: SANS, fontSize: 27, color: 'rgba(247,239,221,0.86)', marginTop: 6 }}>
      Mann-Whitney U test · p below 0.001
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 20 }}>
      <FocusTile value="−0.849" label="Rank-biserial effect: 2013 tends lower" valueSize={40} delay={6} accent="#F7EFDD" />
      <FocusTile value="365 + 365" label="Days in 2013 and in 2014" valueSize={40} delay={12} accent="#F7EFDD" />
      <FocusTile value="$1,009.80" label="Median daily revenue, 2013" valueSize={38} delay={18} accent="#F7EFDD" />
      <FocusTile value="$2,855.39" label="Median daily revenue, 2014" valueSize={38} delay={24} accent="#F7EFDD" />
    </div>
    <FocusCaveat delay={34}>
      Chosen because daily revenue is skewed with outliers. It does not adjust for trend, seasonality or product launches.
    </FocusCaveat>
  </FocusShell>
);

const RhoFocus: React.FC = () => (
  <FocusShell n="04" title="Units sold vs refund rate">
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 22 }}>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 88, color: C.amber, lineHeight: 1 }}>−0.200</div>
    </div>
    <div style={{ fontFamily: SANS, fontSize: 28, color: 'rgba(247,239,221,0.86)', marginTop: 6 }}>
      Spearman rho · p = 0.80 · n = 4 products
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 22 }}>
      <FocusTile value="4" label="Products in the test" valueSize={40} delay={6} accent="#F7EFDD" />
      <FocusTile value="p = 0.80" label="No evidence of a monotonic link" valueSize={36} delay={12} accent="#F7EFDD" />
    </div>
    <FocusCaveat delay={22}>
      With only four products, the test has very low power. There is no reliable monotonic pattern.
    </FocusCaveat>
  </FocusShell>
);

export const StatsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const ranges = PHASE_RANGES();
  const total = SEC.stats.dur;
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 32, width: '100%', height: '100%' }}>
        <Panel style={{ width: 1180, height: 688, padding: '22px 24px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px' }}>
            <div>
              <Kicker size={21}>Statistical checks · output tables</Kicker>
              <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 36, color: C.navy, marginTop: 4 }}>
                Four checks, read in plain language
              </div>
            </div>
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 23,
                color: C.tealDark,
                background: '#EAF4F1',
                border: '1px solid rgba(42,157,143,0.35)',
                borderRadius: 999,
                padding: '8px 16px',
              }}
            >
              Observational data · associations only
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, marginTop: 12 }}>
            {ROWS.map((row, i) => (
              <TableRow key={row.n} row={row} index={i} frame={frame} ranges={ranges} />
            ))}
          </div>
        </Panel>

        <div style={{ width: 580, height: 688, position: 'relative' }}>
          <Sequence from={ranges[0][0]} durationInFrames={ranges[0][1] - ranges[0][0]}>
            <SkewFocus />
          </Sequence>
          <Sequence from={ranges[1][0]} durationInFrames={ranges[1][1] - ranges[1][0]}>
            <CorrFocus />
          </Sequence>
          <Sequence from={ranges[2][0]} durationInFrames={ranges[2][1] - ranges[2][0]}>
            <MannFocus />
          </Sequence>
          <Sequence from={ranges[3][0]} durationInFrames={ranges[3][1] - ranges[3][0]}>
            <RhoFocus />
          </Sequence>
        </div>
      </div>
    </Stage>
  );
};
