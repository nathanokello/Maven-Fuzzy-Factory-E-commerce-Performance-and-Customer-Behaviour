import React from 'react';
import { Sequence } from 'remotion';
import { rel, SEC } from '../data';
import { C, FigureCard, Rail, Stage, StatCard, TwoCol } from '../kit';

const Q1Phase: React.FC = () => (
  <TwoCol left={1240}>
    <FigureCard
      file="01_monthly_revenue_orders.png"
      fig="FIGURE 01"
      title="Monthly revenue and orders, March 2012 to March 2015"
    />
    <Rail>
      <StatCard
        value="$144,823.02"
        label="December 2014 · strongest full month"
        sub="2,314 orders. First and last months are partial (*)."
        delay={8}
        valueSize={46}
        labelSize={28}
        subSize={25}
      />
      <StatCard
        value="+173.52%"
        label="Gross revenue, 2013 to 2014"
        sub="$393,247.87 to $1,075,612.19."
        delay={20}
        valueSize={50}
        labelSize={28}
        subSize={25}
        accent={C.teal}
      />
      <StatCard
        value="+126.40%"
        label="Orders, 2013 to 2014"
        sub="Sessions +106.97%. Average order value $52.81 to $63.80."
        delay={32}
        valueSize={50}
        labelSize={28}
        subSize={25}
        accent={C.gold}
      />
    </Rail>
  </TwoCol>
);

const Q2Phase: React.FC = () => (
  <TwoCol left={1240}>
    <FigureCard file="02_top_products_revenue.png" fig="FIGURE 02" title="Top products by gross revenue" />
    <Rail>
      <StatCard
        value="$1,211,057.74"
        label="The Original Mr. Fuzzy"
        sub="Gross revenue from 24,226 units."
        delay={6}
        valueSize={44}
        labelSize={29}
        subSize={26}
      />
      <StatCard
        value="62.47%"
        label="Share of gross revenue"
        sub="60.53% of all units sold."
        delay={16}
        valueSize={52}
        labelSize={29}
        subSize={26}
        accent={C.teal}
      />
      <StatCard
        value="Efficient, and a risk"
        label="Revenue is concentrated"
        sub="A disruption to one product would affect most revenue."
        delay={26}
        valueSize={38}
        labelSize={29}
        subSize={26}
        tone="dark"
      />
    </Rail>
  </TwoCol>
);

export const Q12Scene: React.FC = () => {
  const cut = rel('q12', 4);
  return (
    <Stage>
      <Sequence from={0} durationInFrames={cut}>
        <Q1Phase />
      </Sequence>
      <Sequence from={cut} durationInFrames={SEC.q12.dur - cut}>
        <Q2Phase />
      </Sequence>
    </Stage>
  );
};
