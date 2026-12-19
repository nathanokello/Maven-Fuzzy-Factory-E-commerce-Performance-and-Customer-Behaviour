export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const TOTAL_SECONDS = 450;

export type SectionId =
  | 'opening'
  | 'quality'
  | 'method'
  | 'q12'
  | 'q3'
  | 'q456'
  | 'q78'
  | 'stats'
  | 'recs'
  | 'close';

export type Caption = {
  text: string;
  /** absolute frame the caption appears */
  from: number;
  /** absolute frame the next caption starts (exclusive end) */
  to: number;
  dur: number;
  /** index inside its section */
  index: number;
};

export type Section = {
  id: SectionId;
  order: number;
  start: number;
  end: number;
  from: number;
  dur: number;
  label: string;
  short: string;
  captions: Caption[];
};

type RawSection = {
  id: SectionId;
  start: number;
  end: number;
  label: string;
  short: string;
  captions: string[];
};

const MIN_CAPTION_FRAMES = 80;

/** Split a section's frame budget across captions proportional to word count,
 * with a floor so short lines stay readable. Returns cumulative integer frames. */
const allocateFrames = (texts: string[], totalFrames: number): number[] => {
  const weights = texts.map((t) => Math.max(1, t.trim().split(/\s+/).length));
  const n = texts.length;
  const fixed = new Array<boolean>(n).fill(false);
  let durations = new Array<number>(n).fill(0);
  let remaining = totalFrames;
  let remainingWeight = weights.reduce((a, b) => a + b, 0);

  for (let guard = 0; guard < n + 1; guard += 1) {
    let changed = false;
    for (let i = 0; i < n; i += 1) {
      if (fixed[i]) continue;
      const share = (weights[i] / remainingWeight) * remaining;
      if (share < MIN_CAPTION_FRAMES) {
        fixed[i] = true;
        durations[i] = MIN_CAPTION_FRAMES;
        remaining -= MIN_CAPTION_FRAMES;
        remainingWeight -= weights[i];
        changed = true;
      }
    }
    if (!changed) break;
  }
  for (let i = 0; i < n; i += 1) {
    if (!fixed[i]) durations[i] = (weights[i] / remainingWeight) * remaining;
  }

  // integer rounding that preserves the exact total
  const floors = durations.map(Math.floor);
  let shortfall = totalFrames - floors.reduce((a, b) => a + b, 0);
  const order = durations
    .map((d, i) => ({ i, frac: d - Math.floor(d) }))
    .sort((a, b) => b.frac - a.frac);
  const out = [...floors];
  let k = 0;
  while (shortfall > 0) {
    out[order[k % n].i] += 1;
    shortfall -= 1;
    k += 1;
  }
  return out;
};

const RAW: RawSection[] = [
  {
    id: 'opening',
    start: 0,
    end: 30,
    label: 'Opening',
    short: 'Opening',
    captions: [
      'Hello. I am Nathan Okello, and this is my AnalystLab Africa Week 2 Track 2 project on Maven Fuzzy Factory.',
      'The company wants to understand website performance, customer behaviour, marketing sources and refunds.',
      'I analysed six supplied tables in Python, covering 472,871 sessions, 32,313 orders and 1,731 refunds. This recording follows my report and highlights six practical findings.',
    ],
  },
  {
    id: 'quality',
    start: 30,
    end: 70,
    label: 'Data quality',
    short: 'Data quality',
    captions: [
      'First, can the files be trusted?',
      'The pageview file has exactly 1,048,575 data rows. That is the maximum a spreadsheet can hold with one header row.',
      'pandas loaded the same count, so the file was not cut off during import. It was already cut off on disk.',
      'Pageviews stop on 16 January 2015, while sessions and orders continue to 19 March 2015.',
      'That leaves 50,915 sessions without pageview coverage.',
      'I kept them in session analysis and limited pageviews per session to the 421,956 covered sessions.',
      'The data dictionary was not in the supplied folder.',
      'I documented field meanings from the file names, dollar units and cross-table checks. Order revenue equals the sum of item prices for every order.',
      'That remains a documented assumption.',
    ],
  },
  {
    id: 'method',
    start: 70,
    end: 105,
    label: 'Preparation & method',
    short: 'Method',
    captions: [
      'I did not edit the raw files. The cleaning code parses timestamps, casts identifiers and flags to integers, and labels missing marketing fields as direct/unknown.',
      'No rows were dropped. About 17.6 percent of sessions have no marketing source, so that group stays visible rather than being guessed.',
      'I excluded a second refunds file because it is byte-identical to the main one.',
      'The analysis follows the eight questions in the brief. Revenue means gross order revenue before refunds; net revenue is shown separately.',
    ],
  },
  {
    id: 'q12',
    start: 105,
    end: 150,
    label: 'Q1 Revenue trend · Q2 Products',
    short: 'Q1 & Q2',
    captions: [
      'Question one: revenue and orders trend upward from March 2012 to March 2015, with month-to-month dips.',
      'December 2014 was the strongest full month at $144,823.02 from 2,314 orders. The first and last months are partial and are marked with a star.',
      'From 2013 to 2014, revenue rose 173.52 percent to $1,075,612.19.',
      'Orders rose 126.40 percent, sessions rose 106.97 percent, and average order value rose from $52.81 to $63.80.',
      'Question two: that revenue is concentrated. Original Mr. Fuzzy generated $1,211,057.74, or 62.47 percent of revenue, from 24,226 units.',
      'That is efficient, and it is also a risk.',
    ],
  },
  {
    id: 'q3',
    start: 150,
    end: 200,
    label: 'Q3 Buying patterns & demo order',
    short: 'Q3 & demo',
    captions: [
      'Question three: average order value is $59.99, but the median is $49.99, so larger orders pull the mean up.',
      'Orders average 1.24 items. Multi-item orders are 23.87 percent of orders and average $89.25, against $50.82 for single-item orders.',
      'Weekends produce 15.00 percent of orders. Friday at 11:00 is the busiest weekday-hour cell with 429 orders.',
      'Here is one order to show how the tables join.',
      'Orders join to order items through order ID, and items join to products through product ID.',
      'I am showing only the order, timestamp, product, item count and revenue. User and session identifiers are left out.',
    ],
  },
  {
    id: 'q456',
    start: 200,
    end: 255,
    label: 'Q4 Channels · Q5 Device · Q6 Conversion',
    short: 'Q4 · Q5 · Q6',
    captions: [
      'Question four: Gsearch brings 66.83 percent of sessions and converts at 6.75 percent.',
      'Bsearch is smaller at 13.29 percent, but converts at 7.19 percent and produces $4.28 per session against $4.04 for Gsearch.',
      'Socialbook brings 2.26 percent of sessions and converts at 3.21 percent.',
      'Question five: mobile is 30.84 percent of sessions but converts at 3.09 percent against 8.50 percent on desktop.',
      'Mobile revenue per session is $1.87 against $5.09. That gap affects almost one in three sessions.',
      'Question six: overall conversion is 32,313 ordering sessions divided by 472,871 sessions, or 6.83 percent.',
      'The monthly trend rose from 3.19 percent in the partial first month to 8.31 percent in the partial final month.',
    ],
  },
  {
    id: 'q78',
    start: 255,
    end: 305,
    label: 'Q7 Refunds · Q8 New vs returning',
    short: 'Q7 & Q8',
    captions: [
      'Question seven: 1,731 refunds were worth $85,338.69, or 4.32 percent of items sold and 4.40 percent of gross revenue.',
      'Original Mr. Fuzzy accounts for 72.46 percent of refund value because it sells the most.',
      'Birthday Sugar Panda has the highest rate at 6.04 percent. Hudson River Mini bear has the lowest at 1.28 percent.',
      'Products launched at different times, so these rates are descriptive.',
      'Question eight: returning sessions are 16.61 percent of traffic, convert at 7.83 percent against 6.64 percent, and produce $4.74 per session against $3.97.',
      'Pageviews per session are 2.71 against 2.44 on covered sessions.',
      'One caution: by customer identifier, only 617 orders, or 1.91 percent, are later orders rather than a first order.',
      'Returning traffic looks valuable, but repeat buying is thin.',
    ],
  },
  {
    id: 'stats',
    start: 305,
    end: 355,
    label: 'Statistical checks',
    short: 'Statistical checks',
    captions: [
      'All four descriptive measures are right-skewed.',
      'Daily sessions have a mean of 431 but a median of 338 and a skewness of 5.28, so I use medians where skew is heavy.',
      'Across 1,096 days, daily sessions and orders have a Spearman correlation of 0.953 and a Pearson correlation of 0.956, both with p below 0.001.',
      'This is a strong association. It is not evidence of causation, because both series trend upward over time.',
      'For 2013 versus 2014 daily revenue, I used a Mann-Whitney U test because daily revenue is skewed with outliers.',
      'U is 10,063.5, p is below 0.001, and the rank-biserial effect is negative 0.849, meaning the 2013 sample tends to be lower.',
      'The test does not adjust for trend, seasonality or product launches.',
      'For units sold versus refund rate across four products, Spearman rho is negative 0.20, p equals 0.80.',
      'With four products, there is no reliable monotonic pattern.',
    ],
  },
  {
    id: 'recs',
    start: 355,
    end: 425,
    label: 'Recommendations',
    short: 'Recommendations',
    captions: [
      'I have six recommendations, ordered by business value.',
      'One: fix the mobile purchase path. Judge it on mobile conversion and revenue per session against a pre-test baseline, with desktop as a guardrail.',
      'Two: build retention through post-purchase and win-back messages. Track returning-session conversion, revenue per session and the share of orders from repeat customers.',
      'Three: protect Original Mr. Fuzzy and investigate Birthday Sugar Panda. Watch product-level refund rates and availability, and test clearer product information.',
      'Four: audit Socialbook targeting and landing pages before adding spend. Use a controlled budget test and compare conversion and revenue per session by source.',
      'Five: keep the growth programme, but judge it on full-month revenue, orders and conversion, not traffic alone.',
      'Six: schedule campaigns and support for weekday late morning and afternoon, test weekend activity against a holdout, and confirm the timezone first.',
    ],
  },
  {
    id: 'close',
    start: 425,
    end: 450,
    label: 'Limitations & close',
    short: 'Limits & close',
    captions: [
      'The main limitations are the missing data dictionary, truncated pageviews, unknown timezone, incomplete attribution, different product exposure periods and only four products.',
      'Operating costs are absent, so this is not a profit analysis. All results are associations.',
      'The notebook runs from top to bottom, and the validation script recomputes the headline numbers independently.',
      'Thank you. My name is Nathan Okello.',
    ],
  },
];

export const TOTAL_FRAMES = TOTAL_SECONDS * FPS;

export const SECTIONS: Section[] = RAW.map((r, order) => {
  const from = r.start * FPS;
  const dur = (r.end - r.start) * FPS;
  const allocations = allocateFrames(r.captions, dur);
  let cursor = from;
  const captions: Caption[] = r.captions.map((text, index) => {
    const c: Caption = {
      text,
      from: cursor,
      to: cursor + allocations[index],
      dur: allocations[index],
      index,
    };
    cursor += allocations[index];
    return c;
  });
  return { ...r, order, from, dur, captions };
});

export const SEC = Object.fromEntries(SECTIONS.map((s) => [s.id, s])) as Record<SectionId, Section>;

/** Caption start, in frames relative to the start of its section. */
export const rel = (id: SectionId, captionIndex: number): number =>
  SEC[id].captions[captionIndex].from - SEC[id].from;

/** Caption start in seconds, for documentation and QA. */
export const captionSeconds = (id: SectionId, captionIndex: number): number =>
  Math.round((SEC[id].captions[captionIndex].from / FPS) * 10) / 10;

export const ALL_CAPTIONS: Caption[] = SECTIONS.flatMap((s) => s.captions);
