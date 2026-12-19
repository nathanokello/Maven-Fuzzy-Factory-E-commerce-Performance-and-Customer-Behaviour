import React from 'react';
import { Sequence } from 'remotion';
import { rel, SEC } from '../data';
import { C, FigureCard, Rail, Stage, StatCard, TwoCol } from '../kit';

const QBrief: React.FC<{
  file: string;
  fig: string;
  title: string;
  children: React.ReactNode;
}> = ({ file, fig, title, children }) => (
  <TwoCol left={1240}>
    <FigureCard file={file} fig={fig} title={title} />
    <Rail>{children}</Rail>
  </TwoCol>
);

const Channels: React.FC = () => (
  <QBrief file="03_sessions_conversion_by_channel.png" fig="FIGURE 03" title="Sessions and conversion by marketing channel">
    <StatCard
      value="66.83%"
      label="Gsearch · share of sessions"
      sub="Converts at 6.75% · $4.04 revenue per session."
      delay={6}
      valueSize={46}
      labelSize={28}
      subSize={25}
    />
    <StatCard
      value="7.19%"
      label="Bsearch · conversion rate"
      sub="13.29% of sessions · $4.28 per session. Gsearch: 6.75%."
      delay={16}
      valueSize={46}
      labelSize={28}
      subSize={25}
      accent={C.teal}
    />
    <StatCard
      value="3.21%"
      label="Socialbook · conversion rate"
      sub="2.26% of sessions · $2.08 per session."
      delay={26}
      valueSize={46}
      labelSize={28}
      subSize={25}
      tone="coral"
    />
  </QBrief>
);

const Device: React.FC = () => (
  <QBrief file="04_device_comparison.png" fig="FIGURE 04" title="Desktop and mobile: traffic, conversion and revenue per session">
    <StatCard
      value="30.84%"
      label="Mobile share of sessions"
      sub="145,844 of 472,871 sessions."
      delay={6}
      valueSize={46}
      labelSize={28}
      subSize={25}
    />
    <StatCard
      value="3.09% vs 8.50%"
      label="Conversion · mobile vs desktop"
      sub="A gap of 5.41 percentage points."
      delay={16}
      valueSize={38}
      labelSize={28}
      subSize={25}
      tone="coral"
    />
    <StatCard
      value="$1.87 vs $5.09"
      label="Revenue per session · mobile vs desktop"
      sub="A gap of $3.22 on every mobile session."
      delay={26}
      valueSize={38}
      labelSize={27}
      subSize={25}
      accent={C.teal}
    />
  </QBrief>
);

const Conversion: React.FC = () => (
  <QBrief file="05_conversion_rate_over_time.png" fig="FIGURE 05" title="Monthly conversion rate, March 2012 to March 2015">
    <StatCard
      value="6.83%"
      label="Overall conversion rate"
      sub="32,313 ordering sessions ÷ 472,871 sessions."
      delay={6}
      valueSize={46}
      labelSize={28}
      subSize={25}
      accent={C.teal}
    />
    <StatCard
      value="3.19% → 8.31%"
      label="Monthly conversion trend"
      sub="Partial March 2012 to partial March 2015."
      delay={16}
      valueSize={39}
      labelSize={28}
      subSize={25}
    />
    <StatCard
      value="Mind the edges"
      label="First and last months are partial"
      sub="Read the middle of the trend when judging momentum."
      delay={26}
      valueSize={37}
      labelSize={28}
      subSize={25}
      accent={C.gold}
    />
  </QBrief>
);

export const Q456Scene: React.FC = () => {
  const a = rel('q456', 3);
  const b = rel('q456', 5);
  const total = SEC.q456.dur;
  return (
    <Stage>
      <Sequence from={0} durationInFrames={a}>
        <Channels />
      </Sequence>
      <Sequence from={a} durationInFrames={b - a}>
        <Device />
      </Sequence>
      <Sequence from={b} durationInFrames={total - b}>
        <Conversion />
      </Sequence>
    </Stage>
  );
};
