import React from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import { rel, SEC } from '../data';
import { C, FigureCard, Rail, SANS, Stage, StatCard, TwoCol, easeOut } from '../kit';

const Caveat: React.FC<{ delay?: number; children: React.ReactNode }> = ({ delay = 0, children }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 14);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        borderRadius: 16,
        background: '#FBF6E8',
        border: '1px solid rgba(181,133,42,0.4)',
        padding: '12px 18px',
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: 26,
        lineHeight: 1.28,
        color: C.navy,
        opacity: t,
        transform: `translateY(${(1 - t) * 12}px)`,
      }}
    >
      <span style={{ width: 8, height: 40, borderRadius: 4, background: C.gold, flexShrink: 0 }} />
      {children}
    </div>
  );
};

const Refunds: React.FC = () => (
  <TwoCol left={1240}>
    <FigureCard file="06_refund_rate_by_product.png" fig="FIGURE 06" title="Refund rate by product" />
    <Rail gap={12}>
      <StatCard
        value="$85,338.69"
        label="Refund value · 1,731 refunds"
        sub="4.32% of items sold · 4.40% of gross revenue"
        delay={6}
        valueSize={42}
        labelSize={27}
        subSize={25}
      />
      <StatCard
        value="6.04% vs 1.28%"
        label="Refund rate: highest vs lowest"
        sub="Birthday Sugar Panda vs Hudson River Mini bear"
        delay={16}
        valueSize={38}
        labelSize={27}
        subSize={25}
        accent={C.gold}
      />
      <StatCard
        value="72.46%"
        label="Share of refund value"
        sub="Original Mr. Fuzzy, because it sells the most"
        delay={26}
        valueSize={44}
        labelSize={27}
        subSize={25}
        accent={C.teal}
      />
      <Caveat delay={36}>Launch dates differ, so product refund rates are descriptive only.</Caveat>
    </Rail>
  </TwoCol>
);

const Returning: React.FC = () => (
  <TwoCol left={1240}>
    <FigureCard file="08_new_vs_returning_sessions.png" fig="FIGURE 08" title="New vs returning sessions" />
    <Rail gap={12}>
      <StatCard
        value="16.61%"
        label="Returning share of sessions"
        sub="78,553 of 472,871 sessions"
        delay={6}
        valueSize={44}
        labelSize={27}
        subSize={25}
      />
      <StatCard
        value="7.83% vs 6.64%"
        label="Conversion · returning vs new"
        sub="Also 2.71 vs 2.44 pageviews per session"
        delay={16}
        valueSize={39}
        labelSize={27}
        subSize={25}
        accent={C.teal}
      />
      <StatCard
        value="$4.74 vs $3.97"
        label="Revenue per session · returning vs new"
        sub="Returning sessions yield 19.30% more"
        delay={26}
        valueSize={39}
        labelSize={26}
        subSize={25}
        accent={C.gold}
      />
      <StatCard
        value="1.91%"
        label="Later orders · only 617 of 32,313"
        sub="By customer ID. Returning sessions are not repeat buyers."
        delay={40}
        valueSize={43}
        labelSize={27}
        subSize={24}
        tone="coral"
      />
    </Rail>
  </TwoCol>
);

export const Q78Scene: React.FC = () => {
  const cut = rel('q78', 4);
  return (
    <Stage>
      <Sequence from={0} durationInFrames={cut}>
        <Refunds />
      </Sequence>
      <Sequence from={cut} durationInFrames={SEC.q78.dur - cut}>
        <Returning />
      </Sequence>
    </Stage>
  );
};
