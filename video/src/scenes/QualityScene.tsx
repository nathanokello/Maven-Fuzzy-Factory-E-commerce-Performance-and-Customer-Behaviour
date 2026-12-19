import React from 'react';
import { Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { rel, SEC } from '../data';
import {
  C,
  CLAMP,
  CheckIcon,
  Chip,
  Kicker,
  MONO,
  Panel,
  Rail,
  SANS,
  SERIF,
  Stage,
  StatCard,
  easeOut,
} from '../kit';

const LEFT_W = 1240;
const GAP = 32;

/* ------------------------------------------------------------------ */
/* Phase A: row-count reconciliation                                   */
/* ------------------------------------------------------------------ */

const CountRow: React.FC<{
  tag: string;
  name: string;
  value: string;
  note: string;
  delay: number;
  accent: string;
}> = ({ tag, name, value, note, delay, accent }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 14);
  const count = Math.round(
    interpolate(frame, [delay + 6, delay + 46], [0, 1048575], {
      ...CLAMP,
      easing: Easing.out(Easing.cubic),
    }),
  );
  return (
    <Panel
      tone="white"
      style={{
        height: 196,
        padding: '22px 30px',
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        opacity: t,
        transform: `translateY(${(1 - t) * 16}px)`,
        borderLeft: `8px solid ${accent}`,
      }}
    >
      <div style={{ flex: 1 }}>
        <Kicker size={21} color={C.slate}>
          {tag}
        </Kicker>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 31, color: C.navy, marginTop: 6 }}>{name}</div>
        <div style={{ fontFamily: SANS, fontSize: 26, color: C.slate, marginTop: 5, lineHeight: 1.25 }}>{note}</div>
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 70,
          color: C.navy,
          letterSpacing: '-0.01em',
          minWidth: 390,
          textAlign: 'right',
        }}
      >
        {count.toLocaleString('en-US')}
      </div>
    </Panel>
  );
};

const PhaseA: React.FC = () => {
  const frame = useCurrentFrame();
  const stampAt = rel('quality', 2) + 120;
  const stampT = easeOut(frame, stampAt, 14);
  const stampScale = interpolate(frame, [stampAt, stampAt + 16], [1.14, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ display: 'flex', gap: GAP, width: '100%', height: '100%' }}>
      <Panel style={{ width: LEFT_W, height: '100%', padding: '26px 30px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Kicker size={22}>Data quality · check 1</Kicker>
            <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: C.navy, marginTop: 6 }}>
              Row-count reconciliation: pageviews
            </div>
          </div>
          <Chip bg="#EAF4F1" color={C.tealDark} border="rgba(42,157,143,0.35)" size={27}>
            <CheckIcon size={26} /> Counts match
          </Chip>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
          <CountRow
            tag="Spreadsheet ceiling"
            name="Maximum data rows with one header row"
            value="1,048,575"
            note="Excel and similar grid tools stop at 2^20 - 1 data rows"
            delay={rel('quality', 1) - 20}
            accent={C.gold}
          />
          <CountRow
            tag="pandas import"
            name="Data rows loaded from the pageview file"
            value="1,048,575"
            note="The same count as the grid ceiling"
            delay={rel('quality', 1) + 120}
            accent={C.teal}
          />
        </div>

        <div
          style={{
            marginTop: 20,
            minHeight: 128,
            borderRadius: 18,
            background: '#FBF0E9',
            border: '1px solid rgba(231,111,81,0.42)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 28px',
            opacity: stampT,
            transform: `scale(${stampScale})`,
            transformOrigin: 'left center',
          }}
        >
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 33, color: '#9C3F26', letterSpacing: '0.01em' }}>
              Already truncated on disk
            </div>
            <div style={{ fontFamily: SANS, fontSize: 28, color: '#7C4A38', marginTop: 5 }}>
              Not an import cut-off. pandas read every row that existed in the file.
            </div>
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 24,
              letterSpacing: '0.14em',
              color: '#9C3F26',
              border: '3px solid rgba(156,63,38,0.6)',
              borderRadius: 10,
              padding: '10px 16px',
              transform: 'rotate(-3deg)',
              whiteSpace: 'nowrap',
            }}
          >
            CUTOFF KNOWN
          </div>
        </div>
      </Panel>

      <Rail width={1792 - LEFT_W - GAP}>
        <StatCard
          value="2^20 - 1"
          label="Spreadsheet data-row ceiling"
          sub="One header row plus 1,048,575 data rows."
          delay={rel('quality', 1) + 10}
          valueSize={52}
          labelSize={29}
          subSize={26}
          tone="dark"
        />
        <StatCard
          value="Same count"
          label="Grid ceiling and pandas import"
          sub="The import did not lose rows. The source file had already stopped."
          delay={rel('quality', 1) + 150}
          valueSize={46}
          labelSize={29}
          subSize={26}
          accent={C.teal}
        />
        <StatCard
          value="Flag first"
          label="Before any rate or trend"
          sub="The cut-off is documented before pageview-based metrics are calculated."
          delay={rel('quality', 2) + 60}
          valueSize={46}
          labelSize={29}
          subSize={26}
          accent={C.gold}
        />
      </Rail>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Phase B: coverage timeline + sessions bar                           */
/* ------------------------------------------------------------------ */

const PhaseB: React.FC = () => {
  const frame = useCurrentFrame();
  const growA = easeOut(frame, 8, 34);
  const growB = easeOut(frame, 26, 34);
  const timelineT = easeOut(frame, 20, 22);
  const bracketT = easeOut(frame, 72, 18);

  return (
    <div style={{ display: 'flex', gap: GAP, width: '100%', height: '100%' }}>
      <Panel style={{ width: LEFT_W, height: '100%', padding: '26px 30px', display: 'flex', flexDirection: 'column' }}>
        <Kicker size={22}>Data quality · check 2</Kicker>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: C.navy, marginTop: 6 }}>
          Pageview coverage ends two months before orders do
        </div>

        {/* stacked coverage bar */}
        <div style={{ marginTop: 26, fontFamily: SANS, fontWeight: 700, fontSize: 29, color: C.navy }}>
          472,871 sessions split by pageview coverage
        </div>
        <div
          style={{
            marginTop: 12,
            height: 86,
            width: '100%',
            borderRadius: 16,
            overflow: 'hidden',
            display: 'flex',
            background: 'rgba(23,50,77,0.08)',
            boxShadow: 'inset 0 1px 3px rgba(16,38,59,0.12)',
          }}
        >
          <div
            style={{
              width: `${(421956 / 472871) * 100}%`,
              background: `linear-gradient(90deg, ${C.tealDark}, ${C.teal})`,
              transformOrigin: 'left center',
              transform: `scaleX(${growA})`,
              display: 'flex',
              alignItems: 'center',
              paddingLeft: 26,
              overflow: 'hidden',
            }}
          >
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 31, color: '#F7EFDD', whiteSpace: 'nowrap' }}>
              Covered · 421,956 sessions · 89.23%
            </span>
          </div>
          <div
            style={{
              flex: 1,
              background:
                'repeating-linear-gradient(135deg, #E76F51 0px, #E76F51 12px, #F08A6F 12px, #F08A6F 24px)',
              transformOrigin: 'left center',
              transform: `scaleX(${growB})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#3B1A10', whiteSpace: 'nowrap' }}>
              50,915
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, fontSize: 26, color: C.slate }}>
            <span style={{ width: 16, height: 16, borderRadius: 4, background: C.teal }} />
            Pageview file covers 16 Mar 2012 to 16 Jan 2015
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, fontSize: 26, color: C.slate }}>
            <span style={{ width: 16, height: 16, borderRadius: 4, background: C.coral }} />
            No pageview coverage · 10.77%
          </div>
        </div>

        {/* timeline */}
        <div style={{ marginTop: 26, position: 'relative', height: 182, opacity: timelineT }}>
          {/* labels above the rail */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              width: 760,
              textAlign: 'right',
            }}
          >
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: '#9C3F26', lineHeight: 1.25 }}>
              Pageviews stop: 16 Jan 2015
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 27, color: C.tealDark, lineHeight: 1.3 }}>
              Sessions &amp; orders continue to 19 Mar 2015
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 22,
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 27,
              color: C.slate,
            }}
          >
            Start: 19 Mar 2012
          </div>

          {/* rail */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 104,
              height: 10,
              borderRadius: 5,
              background: 'rgba(23,50,77,0.12)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 104,
              height: 10,
              width: `${94.3 * timelineT}%`,
              borderRadius: 5,
              background: `linear-gradient(90deg, ${C.navy}, ${C.tealDark})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '94.3%',
              right: 0,
              top: 104,
              height: 10,
              borderRadius: '0 5px 5px 0',
              background: C.coral,
              opacity: bracketT,
            }}
          />
          {/* markers */}
          <div style={{ position: 'absolute', left: 0, top: 92, width: 4, height: 34, borderRadius: 2, background: C.navy }} />
          <div
            style={{
              position: 'absolute',
              left: '94.3%',
              top: 84,
              width: 4,
              height: 50,
              marginLeft: -2,
              borderRadius: 2,
              background: '#9C3F26',
              opacity: bracketT,
            }}
          />
          {/* uncovered-window note below the rail */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 132,
              textAlign: 'right',
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 27,
              color: '#9C3F26',
              opacity: bracketT,
            }}
          >
            Last 2 months uncovered: 50,915 sessions with no pageview rows
          </div>
        </div>

        <div
          style={{
            marginTop: 'auto',
            background: 'rgba(23,50,77,0.06)',
            borderRadius: 16,
            padding: '16px 22px',
            fontFamily: SANS,
            fontSize: 27,
            lineHeight: 1.32,
            color: C.navy,
            opacity: easeOut(frame, 70, 16),
          }}
        >
          <strong>Rule applied:</strong> keep all sessions in session analysis; limit pageviews-per-session metrics
          to the 421,956 covered sessions.
        </div>
      </Panel>

      <Rail width={1792 - LEFT_W - GAP}>
        <StatCard
          value="421,956"
          label="Sessions with pageview coverage"
          sub="89.23% of all 472,871 sessions."
          delay={14}
          valueSize={52}
          labelSize={29}
          subSize={26}
          accent={C.teal}
        />
        <StatCard
          value="50,915"
          label="Sessions without pageview coverage"
          sub="10.77% of sessions. Kept in session and order analysis."
          delay={28}
          valueSize={52}
          labelSize={29}
          subSize={26}
          tone="coral"
        />
        <StatCard
          value="2.71 vs 2.44"
          label="Pageviews per session"
          sub="Returning vs new, on covered sessions only."
          delay={56}
          valueSize={46}
          labelSize={29}
          subSize={26}
          accent={C.gold}
        />
      </Rail>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Phase C: data dictionary assumptions                                */
/* ------------------------------------------------------------------ */

const AssumptionRow: React.FC<{
  title: string;
  body: string;
  index: string;
  delay: number;
}> = ({ title, body, index, delay }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 14);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 20,
        padding: '18px 22px',
        background: '#FFFFFF',
        borderRadius: 18,
        border: '1px solid rgba(23,50,77,0.11)',
        boxShadow: '0 8px 18px rgba(16,38,59,0.05)',
        opacity: t,
        transform: `translateY(${(1 - t) * 14}px)`,
      }}
    >
      <div
        style={{
          width: 46,
          height: 46,
          borderRadius: 14,
          background: C.amber,
          color: C.deep,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 26,
          flexShrink: 0,
        }}
      >
        {index}
      </div>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 31, color: C.navy, lineHeight: 1.2 }}>{title}</div>
        <div style={{ fontFamily: SANS, fontSize: 27, color: C.slate, lineHeight: 1.3, marginTop: 4 }}>{body}</div>
      </div>
    </div>
  );
};

const PhaseC: React.FC = () => {
  const frame = useCurrentFrame();
  const stampT = easeOut(frame, rel('quality', 8) - rel('quality', 6) + 20, 14);
  return (
    <div style={{ display: 'flex', gap: GAP, width: '100%', height: '100%' }}>
      <Panel style={{ width: LEFT_W, height: '100%', padding: '26px 30px', display: 'flex', flexDirection: 'column' }}>
        <Kicker size={22}>Data quality · check 3</Kicker>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: C.navy, marginTop: 6 }}>
          No data dictionary was supplied
        </div>
        <div style={{ fontFamily: SANS, fontSize: 28, color: C.slate, marginTop: 8 }}>
          Field meanings were inferred from three sources and documented as assumptions.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22 }}>
          <AssumptionRow
            index="1"
            title="File and column names"
            body="sessions, orders, order_items, order_item_refunds and products map to their obvious business entities."
            delay={10}
          />
          <AssumptionRow
            index="2"
            title="Dollar units"
            body="price_usd, cogs_usd and revenue columns are read as US dollars, consistent with the brief."
            delay={24}
          />
          <AssumptionRow
            index="3"
            title="Cross-table checks"
            body="Order revenue equals the sum of its item prices for every one of the 32,313 orders."
            delay={38}
          />
        </div>

        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            borderRadius: 18,
            background: '#FBF6E8',
            border: '1px solid rgba(181,133,42,0.4)',
            padding: '18px 26px',
            opacity: stampT,
            transform: `translateY(${(1 - stampT) * 10}px)`,
          }}
        >
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.navy }}>
              Documented assumption, not a supplied definition
            </div>
            <div style={{ fontFamily: SANS, fontSize: 27, color: C.slate, marginTop: 4 }}>
              Revisit if the original data dictionary becomes available.
            </div>
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 23,
              letterSpacing: '0.12em',
              color: C.gold,
              border: '3px solid rgba(181,133,42,0.65)',
              borderRadius: 10,
              padding: '10px 15px',
              whiteSpace: 'nowrap',
              transform: 'rotate(-2deg)',
            }}
          >
            ASSUMPTION
          </div>
        </div>
      </Panel>

      <Rail width={1792 - LEFT_W - GAP}>
        <StatCard
          value="Not supplied"
          label="Data dictionary"
          sub="Meanings were inferred from names, units and checks."
          delay={8}
          valueSize={46}
          labelSize={29}
          subSize={26}
          tone="dark"
        />
        <StatCard
          value="32,313 / 32,313"
          label="Orders where revenue = sum of item prices"
          sub="The cross-table identity holds for every order."
          delay={36}
          valueSize={42}
          labelSize={29}
          subSize={26}
          accent={C.teal}
        />
        <StatCard
          value="Stated in report"
          label="Assumption is visible, not hidden"
          sub="Limitations and the cleaning log record every inferred meaning."
          delay={54}
          valueSize={40}
          labelSize={29}
          subSize={26}
          accent={C.gold}
        />
      </Rail>
    </div>
  );
};

export const QualityScene: React.FC = () => {
  const aEnd = rel('quality', 3);
  const bEnd = rel('quality', 6);
  const total = SEC.quality.dur;
  return (
    <Stage>
      <Sequence from={0} durationInFrames={aEnd}>
        <PhaseA />
      </Sequence>
      <Sequence from={aEnd} durationInFrames={bEnd - aEnd}>
        <PhaseB />
      </Sequence>
      <Sequence from={bEnd} durationInFrames={total - bEnd}>
        <PhaseC />
      </Sequence>
    </Stage>
  );
};
