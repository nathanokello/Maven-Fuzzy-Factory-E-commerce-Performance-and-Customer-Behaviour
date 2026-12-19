import React from 'react';
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';

export const C = {
  navy: '#17324D',
  deep: '#10263B',
  ink: '#1D2733',
  cream: '#F3EFE6',
  paper: '#FCFAF4',
  white: '#FFFFFF',
  amber: '#E9C46A',
  gold: '#B5852A',
  teal: '#2A9D8F',
  tealDark: '#2F5D62',
  coral: '#E76F51',
  slate: '#5B6770',
  line: '#D9DEE3',
  pale: '#DDE7EC',
  blue: '#8FB9CF',
};

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Segoe UI", Arial, sans-serif';
export const MONO = 'Consolas, "Courier New", monospace';

export const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0..1 ease-out starting at a local frame. */
export const easeOut = (frame: number, start: number, dur = 14): number =>
  interpolate(frame, [start, start + dur], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

/** 0..1 smooth in-out. */
export const easeInOut = (frame: number, start: number, dur = 14): number =>
  interpolate(frame, [start, start + dur], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });

/** Fade from 1 to 0 at the end of a window (for phase exits). */
export const exitFade = (frame: number, duration: number, tail = 10): number =>
  interpolate(frame, [duration - tail, duration], [1, 0], CLAMP);

/** GSAP-style back ease for small pop reveals. */
export const backOut = (frame: number, start: number, dur = 16): number => {
  const t = interpolate(frame, [start, start + dur], [0, 1], CLAMP);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 64,
      top: 124,
      width: 1792,
      height: 688,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Panel: React.FC<{
  children?: React.ReactNode;
  style?: React.CSSProperties;
  tone?: 'paper' | 'white' | 'navy' | 'tint';
}> = ({ children, style, tone = 'paper' }) => {
  const bg =
    tone === 'navy'
      ? `linear-gradient(140deg, ${C.deep} 0%, ${C.navy} 100%)`
      : tone === 'tint'
        ? '#F1EBDD'
        : tone === 'white'
          ? '#FFFFFF'
          : C.paper;
  return (
    <div
      style={{
        position: 'relative',
        background: bg,
        border: tone === 'navy' ? '1px solid rgba(233,196,106,0.28)' : '1px solid rgba(23,50,77,0.12)',
        borderRadius: 24,
        boxShadow:
          tone === 'navy'
            ? '0 20px 44px rgba(16,38,59,0.24)'
            : '0 18px 40px rgba(16,38,59,0.10), inset 0 1px 0 rgba(255,255,255,0.85)',
        overflow: 'hidden',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Simple entrance: fade + rise; returns style ready to spread. */
export const useEnter = (delay = 0, dur = 14, rise = 18): React.CSSProperties => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, dur);
  return { opacity: t, transform: `translateY(${(1 - t) * rise}px)` };
};

export const Enter: React.FC<{
  delay?: number;
  dur?: number;
  rise?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, dur = 14, rise = 18, children, style }) => {
  const s = useEnter(delay, dur, rise);
  return <div style={{ ...s, ...style }}>{children}</div>;
};

export const Kicker: React.FC<{
  children: React.ReactNode;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, color = C.gold, size = 22, style }) => (
  <div
    style={{
      fontFamily: SANS,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color,
      lineHeight: 1.2,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Accent-coloured figure label + title row used on figure cards. */
export const FigureHeader: React.FC<{
  fig: string;
  title: string;
  right?: React.ReactNode;
}> = ({ fig, title, right }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, minHeight: 44 }}>
    <div
      style={{
        background: C.amber,
        color: C.deep,
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 20,
        letterSpacing: '0.1em',
        padding: '7px 12px',
        borderRadius: 9,
        whiteSpace: 'nowrap',
      }}
    >
      {fig}
    </div>
    <div
      style={{
        fontFamily: SERIF,
        fontWeight: 600,
        fontSize: 29,
        color: C.navy,
        lineHeight: 1.15,
        whiteSpace: 'nowrap',
      }}
    >
      {title}
    </div>
    <div style={{ marginLeft: 'auto' }}>{right}</div>
  </div>
);

/** Paper card that shows one of the real report figures, with a gentle settle. */
export const FigureCard: React.FC<{
  file: string;
  fig: string;
  title: string;
  right?: React.ReactNode;
  delay?: number;
  width?: number | string;
  height?: number | string;
  imagePad?: number;
}> = ({ file, fig, title, right, delay = 0, width = 1240, height = 688, imagePad = 14 }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 16);
  const zoom = interpolate(frame, [delay, delay + 50], [0.992, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <Panel
      style={{
        width,
        height,
        padding: '22px 26px 18px 26px',
        display: 'flex',
        flexDirection: 'column',
        opacity: t,
        transform: `translateY(${(1 - t) * 16}px)`,
      }}
    >
      <FigureHeader fig={fig} title={title} right={right} />
      <div
        style={{
          flex: 1,
          marginTop: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile(`figures/${file}`)}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        />
      </div>
    </Panel>
  );
};

export const Rail: React.FC<{ children: React.ReactNode; width?: number; gap?: number }> = ({
  children,
  width = 520,
  gap = 14,
}) => (
  <div
    style={{
      width,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap,
      justifyContent: 'center',
    }}
  >
    {children}
  </div>
);

export const TwoCol: React.FC<{
  children: React.ReactNode;
  left?: number;
  gap?: number;
}> = ({ children, left = 1240, gap = 32 }) => (
  <div style={{ display: 'flex', gap, height: '100%', width: '100%' }}>
    <div style={{ width: left, height: '100%' }}>{React.Children.toArray(children)[0]}</div>
    <div style={{ width: 1792 - left - gap, height: '100%' }}>{React.Children.toArray(children)[1]}</div>
  </div>
);

export const StatCard: React.FC<{
  value: string;
  label: string;
  sub?: string;
  accent?: string;
  delay?: number;
  valueSize?: number;
  labelSize?: number;
  subSize?: number;
  tone?: 'light' | 'dark' | 'coral' | 'teal';
  style?: React.CSSProperties;
}> = ({
  value,
  label,
  sub,
  accent = C.gold,
  delay = 0,
  valueSize = 50,
  labelSize = 29,
  subSize = 27,
  tone = 'light',
  style,
}) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 14);
  const dark = tone === 'dark';
  const bg = dark
    ? `linear-gradient(140deg, ${C.deep} 0%, ${C.navy} 100%)`
    : tone === 'coral'
      ? '#FBF0E9'
      : tone === 'teal'
        ? '#EAF4F1'
        : C.paper;
  const valueColor = dark ? '#F7EFDD' : tone === 'coral' ? '#9C3F26' : tone === 'teal' ? C.tealDark : C.navy;
  const labelColor = dark ? '#F4E9D0' : C.navy;
  const subColor = dark ? 'rgba(244,233,208,0.82)' : C.slate;
  const bar = dark ? C.amber : accent;
  return (
    <div
      style={{
        position: 'relative',
        background: bg,
        border: dark ? '1px solid rgba(233,196,106,0.28)' : '1px solid rgba(23,50,77,0.12)',
        borderRadius: 20,
        boxShadow: dark
          ? '0 16px 34px rgba(16,38,59,0.22)'
          : '0 12px 28px rgba(16,38,59,0.09), inset 0 1px 0 rgba(255,255,255,0.85)',
        padding: '16px 24px 16px 30px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        opacity: t,
        transform: `translateY(${(1 - t) * 14}px)`,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 7,
          background: bar,
        }}
      />
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: valueSize,
          lineHeight: 1.06,
          color: valueColor,
          letterSpacing: '-0.01em',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: labelSize,
          lineHeight: 1.2,
          color: labelColor,
          marginTop: 5,
        }}
      >
        {label}
      </div>
      {sub ? (
        <div
          style={{
            fontFamily: SANS,
            fontSize: subSize,
            lineHeight: 1.24,
            color: subColor,
            marginTop: 3,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

export const Chip: React.FC<{
  children: React.ReactNode;
  bg?: string;
  color?: string;
  border?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, bg = 'rgba(23,50,77,0.07)', color = C.navy, border = 'transparent', size = 26, style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      background: bg,
      color,
      border: `1px solid ${border}`,
      borderRadius: 999,
      padding: '7px 16px',
      fontFamily: SANS,
      fontWeight: 600,
      fontSize: size,
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Thin underline that grows from the left. */
export const Rule: React.FC<{ delay?: number; width?: number; color?: string; height?: number; style?: React.CSSProperties }> = ({
  delay = 0,
  width = 120,
  color = C.amber,
  height = 5,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, delay, 22);
  return (
    <div
      style={{
        width,
        height,
        borderRadius: height,
        background: color,
        transform: `scaleX(${t})`,
        transformOrigin: 'left center',
        ...style,
      }}
    />
  );
};

export const CheckIcon: React.FC<{ size?: number; color?: string }> = ({ size = 30, color = C.tealDark }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="11" fill={color} />
    <path d="M6.6 12.4l3.5 3.5 7.3-7.6" stroke="#F7EFDD" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowIcon: React.FC<{ size?: number; color?: string }> = ({ size = 30, color = C.gold }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 12h15M13 6l6 6-6 6" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
