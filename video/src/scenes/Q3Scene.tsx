import React from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import { rel, SEC } from '../data';
import {
  C,
  CheckIcon,
  Chip,
  FigureCard,
  Kicker,
  MONO,
  Panel,
  Rail,
  SANS,
  SERIF,
  Stage,
  StatCard,
  TwoCol,
  easeOut,
} from '../kit';

const Q3Phase: React.FC = () => (
  <TwoCol left={1240}>
    <FigureCard file="09_weekday_hour_heatmap.png" fig="FIGURE 09" title="Orders by weekday and hour" />
    <Rail>
      <StatCard
        value="$59.99 mean"
        label="Median order value: $49.99"
        sub="Larger orders pull the mean above the median."
        delay={6}
        valueSize={42}
        labelSize={28}
        subSize={25}
      />
      <StatCard
        value="1.24 items"
        label="Average items per order"
        sub="23.87% of orders are multi-item, averaging $89.25 vs $50.82."
        delay={16}
        valueSize={42}
        labelSize={28}
        subSize={25}
        accent={C.teal}
      />
      <StatCard
        value="429 orders"
        label="Friday at 11:00 · busiest cell"
        sub="Weekends produce 15.00% of orders."
        delay={26}
        valueSize={42}
        labelSize={28}
        subSize={25}
        accent={C.gold}
      />
    </Rail>
  </TwoCol>
);

/* ---------------- demo phase ---------------- */

type Tok = { t: string; c?: 'str' | 'fn' | 'num' | 'punc' | 'key' };
const T = (t: string, c?: Tok['c']): Tok => ({ t, c });

const CODE: Tok[][] = [
  [T('DEMO_ORDER_ID', 'key'), T(' = '), T('1', 'num')],
  [],
  [T('demo', 'key'), T(' = (')],
  [T('    cleaned['), T('"orders"', 'str'), T(']')],
  [T('    .'), T('query', 'fn'), T('('), T('"order_id == @DEMO_ORDER_ID"', 'str'), T(')')],
  [T('    .'), T('merge', 'fn'), T('(')],
  [T('        cleaned['), T('"order_items"', 'str'), T(', on='), T('"order_id"', 'str'), T(',')],
  [T('        suffixes=('), T('"_order"', 'str'), T(', '), T('"_item"', 'str'), T('),')],
  [T('    )')],
  [
    T('    .'), T('merge', 'fn'), T('('), T('cleaned['), T('"products"', 'str'), T(', on='),
    T('"product_id"', 'str'), T(', how='), T('"left"', 'str'), T('),'),
  ],
  [
    T('    .'), T('loc', 'fn'), T('[:, ['), T('"order_id"', 'str'), T(', '),
    T('"created_at_order"', 'str'), T(', '), T('"product_name"', 'str'), T(','),
  ],
  [T('             '), T('"items_purchased"', 'str'), T(', '), T('"price_usd_order"', 'str'), T(']]')],
  [T(')')],
  [T('demo', 'key')],
];

const tokColor = (tok: Tok): string => {
  if (tok.c === 'str') return '#F0CC7A';
  if (tok.c === 'fn') return '#8FD3C7';
  if (tok.c === 'num') return '#F2A48B';
  if (tok.c === 'punc') return '#A9BCCB';
  if (tok.c === 'key') return '#F7EFDD';
  return '#E8E0CF';
};

const CodeLine: React.FC<{ toks: Tok[]; n: number; reveal: number }> = ({ toks, n, reveal }) => {
  const shown = reveal >= n;
  return (
    <div
      style={{
        display: 'flex',
        height: 38,
        alignItems: 'center',
        opacity: shown ? 1 : 0,
        transform: `translateX(${shown ? 0 : -8}px)`,
      }}
    >
      <div
        style={{
          width: 40,
          flexShrink: 0,
          textAlign: 'right',
          paddingRight: 16,
          fontFamily: MONO,
          fontSize: 22,
          color: 'rgba(232,224,207,0.34)',
          userSelect: 'none',
        }}
      >
        {n}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 26, whiteSpace: 'pre', lineHeight: '38px' }}>
        {toks.length === 0 ? ' ' : toks.map((tok, i) => (
          <span key={i} style={{ color: tokColor(tok) }}>
            {tok.t}
          </span>
        ))}
        {reveal === n ? (
          <span
            style={{
              display: 'inline-block',
              width: 13,
              height: 30,
              marginLeft: 2,
              verticalAlign: 'middle',
              background: C.amber,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

const RESULT_ROWS = [
  { field: 'order_id', value: '1' },
  { field: 'created_at_order', value: '2012-03-19 10:42:00' },
  { field: 'product_name', value: 'The Original Mr. Fuzzy' },
  { field: 'items_purchased', value: '1' },
  { field: 'price_usd_order', value: '$49.99' },
];

const CodePanel: React.FC = () => {
  const frame = useCurrentFrame();
  const lineCount = CODE.length;
  // one line every 10 frames, with the first line shown immediately
  const reveal = Math.min(lineCount, Math.floor(frame / 10) + 1);
  const codePanelIn = easeOut(frame, 0, 14);
  return (
    <Panel
      tone="navy"
      style={{
        width: 1010,
        height: 688,
        padding: '20px 26px 16px 22px',
        display: 'flex',
        flexDirection: 'column',
        opacity: codePanelIn,
        transform: `translateY(${(1 - codePanelIn) * 16}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 42 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ width: 13, height: 13, borderRadius: 7, background: '#E76F51' }} />
          <span style={{ width: 13, height: 13, borderRadius: 7, background: C.amber }} />
          <span style={{ width: 13, height: 13, borderRadius: 7, background: C.teal }} />
        </div>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 25, color: '#F4E9D0', marginLeft: 10 }}>
          notebook cell · demo order
        </span>
        <span style={{ marginLeft: 'auto' }}>
          <Chip bg="rgba(233,196,106,0.16)" color={C.amber} border="rgba(233,196,106,0.35)" size={22}>
            PYTHON · pandas
          </Chip>
        </span>
      </div>
      <div style={{ height: 1, background: 'rgba(244,233,208,0.14)', margin: '12px 0 8px' }} />
      <div style={{ flex: 1, paddingTop: 2 }}>
        {CODE.map((toks, i) => (
          <CodeLine key={i} toks={toks} n={i + 1} reveal={reveal} />
        ))}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 24,
          color: 'rgba(244,233,208,0.66)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          opacity: easeOut(frame, 20, 12),
        }}
      >
        <span style={{ width: 9, height: 9, borderRadius: 5, background: C.amber }} />
        Reads only orders, order_items and products. Display columns only.
      </div>
    </Panel>
  );
};

const ResultPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const resultAt = 176;
  const panelIn = easeOut(frame, 0, 16);
  const resultIn = easeOut(frame, resultAt, 14);
  const typed = Math.min(CODE.length, Math.floor(frame / 10) + 1);
  const waiting = typed < CODE.length;

  return (
    <Panel
      tone="white"
      style={{
        flex: 1,
        height: 688,
        padding: '22px 28px',
        display: 'flex',
        flexDirection: 'column',
        opacity: panelIn,
        transform: `translateY(${(1 - panelIn) * 16}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <Kicker size={21}>Query output</Kicker>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 36, color: C.navy, marginTop: 2 }}>
            Joined result · order 1
          </div>
        </div>
        <Chip
          bg={resultIn > 0.5 ? '#EAF4F1' : 'rgba(23,50,77,0.06)'}
          color={resultIn > 0.5 ? C.tealDark : C.slate}
          border={resultIn > 0.5 ? 'rgba(42,157,143,0.35)' : 'transparent'}
          size={22}
        >
          {resultIn > 0.5 ? '5 display columns' : waiting ? 'Typing the cell…' : 'Running the cell…'}
        </Chip>
      </div>

      <div style={{ height: 1, background: 'rgba(23,50,77,0.1)', margin: '12px 0 0' }} />

      {/* waiting state */}
      {resultIn <= 0 ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', gap: 10 }}>
            {[0, 1, 2].map((i) => {
              const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / 6 - i * 0.9));
              return (
                <span
                  key={i}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    background: C.amber,
                    opacity: pulse,
                  }}
                />
              );
            })}
          </div>
          <div style={{ fontFamily: SANS, fontSize: 30, color: C.slate }}>Showing only the display columns</div>
        </div>
      ) : null}

      {/* result state */}
      {resultIn > 0 ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', opacity: resultIn, minHeight: 0 }}>
          <div style={{ marginTop: 6 }}>
            {RESULT_ROWS.map((row, i) => {
              const t = easeOut(frame, resultAt + 2 + i * 4, 12);
              return (
                <div
                  key={row.field}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '10px 4px',
                    borderBottom:
                      i === RESULT_ROWS.length - 1 ? '1px solid rgba(23,50,77,0.1)' : '1px solid rgba(23,50,77,0.07)',
                    opacity: t,
                    transform: `translateY(${(1 - t) * 8}px)`,
                  }}
                >
                  <div style={{ fontFamily: MONO, fontSize: 23, color: C.slate, whiteSpace: 'nowrap' }}>{row.field}</div>
                  <div
                    style={{
                      fontFamily: SERIF,
                      fontWeight: 700,
                      fontSize: 34,
                      color: C.navy,
                      lineHeight: 1.15,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {row.value}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 12,
              borderRadius: 15,
              background: '#FBF6E8',
              border: '1px solid rgba(181,133,42,0.35)',
              padding: '11px 18px',
              opacity: easeOut(frame, resultAt + 24, 14),
            }}
          >
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 21, letterSpacing: '0.1em', color: C.gold }}>
              JOIN PATH
            </div>
            <div style={{ fontFamily: MONO, fontSize: 22, color: C.navy, marginTop: 5, lineHeight: 1.5 }}>
              orders.order_id → order_items.order_id
              <br />
              order_items.product_id → products.product_id
            </div>
          </div>

          <div
            style={{
              marginTop: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              borderRadius: 15,
              background: '#EAF4F1',
              border: '1px solid rgba(42,157,143,0.32)',
              padding: '10px 16px',
              opacity: easeOut(frame, resultAt + 36, 14),
            }}
          >
            <CheckIcon size={32} color={C.tealDark} />
            <div style={{ fontFamily: SANS, fontSize: 24, lineHeight: 1.26, color: C.tealDark, fontWeight: 600 }}>
              Order, timestamp, product, item count and revenue only. No user_id or website_session_id shown.
            </div>
          </div>
        </div>
      ) : null}
    </Panel>
  );
};

const DemoPhase: React.FC = () => (
  <div style={{ display: 'flex', gap: 28, width: '100%', height: '100%' }}>
    <CodePanel />
    <ResultPanel />
  </div>
);

export const Q3Scene: React.FC = () => {
  const cut = rel('q3', 3);
  return (
    <Stage>
      <Sequence from={0} durationInFrames={cut}>
        <Q3Phase />
      </Sequence>
      <Sequence from={cut} durationInFrames={SEC.q3.dur - cut}>
        <DemoPhase />
      </Sequence>
    </Stage>
  );
};
