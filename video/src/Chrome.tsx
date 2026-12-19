import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { ALL_CAPTIONS, SECTIONS, TOTAL_FRAMES, type Caption, type Section } from './data';
import { C, CLAMP, SANS, SERIF, easeOut } from './kit';

/** Warm paper field with a faint dot grid and soft light, shared by every frame. */
export const Background: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: C.cream,
      backgroundImage: [
        'radial-gradient(1200px 700px at 18% 8%, rgba(255,250,238,0.95), transparent 70%)',
        'radial-gradient(1000px 700px at 92% 92%, rgba(233,196,106,0.13), transparent 70%)',
        'radial-gradient(rgba(23,50,77,0.065) 1.15px, transparent 1.3px)',
      ].join(','),
      backgroundSize: 'auto, auto, 34px 34px',
      backgroundPosition: 'center, center, 0 0',
    }}
  >
    {children}
  </AbsoluteFill>
);

export const Chrome: React.FC<{ section: Section }> = ({ section }) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, frame / (TOTAL_FRAMES - 1)));
  const orderLabel = `${String(section.order + 1).padStart(2, '0')} / ${String(SECTIONS.length).padStart(2, '0')}`;
  return (
    <>
      {/* top bar */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          top: 30,
          height: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 15, height: 15, background: C.amber, borderRadius: 3 }} />
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: '0.13em',
              color: C.navy,
            }}
          >
            MAVEN FUZZY FACTORY
          </span>
          <span style={{ width: 2, height: 22, background: 'rgba(23,50,77,0.22)', margin: '0 4px' }} />
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 20,
              letterSpacing: '0.1em',
              color: C.slate,
            }}
          >
            NATHAN OKELLO · ANALYSTLAB AFRICA · WEEK 2 · TRACK 2
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: '0.08em',
              color: C.gold,
            }}
          >
            {orderLabel}
          </span>
          <span style={{ width: 2, height: 20, background: 'rgba(23,50,77,0.22)' }} />
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 21,
              letterSpacing: '0.11em',
              color: C.navy,
              textTransform: 'uppercase',
            }}
          >
            {section.label}
          </span>
        </div>
      </div>

      {/* progress rail with section ticks */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 96,
          width: 1792,
          height: 6,
          borderRadius: 3,
          background: 'rgba(23,50,77,0.13)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: 6,
            width: `${progress * 100}%`,
            borderRadius: 3,
            background: `linear-gradient(90deg, ${C.gold} 0%, ${C.amber} 100%)`,
          }}
        />
        {SECTIONS.map((s) => (
          <div
            key={s.id}
            style={{
              position: 'absolute',
              left: `${(s.from / (TOTAL_FRAMES - 1)) * 100}%`,
              top: -3,
              width: 2,
              height: 12,
              background: 'rgba(23,50,77,0.28)',
            }}
          />
        ))}
      </div>
    </>
  );
};

/** Narration strip: full narration sentence, large serif type on deep navy. */
export const CaptionBand: React.FC = () => {
  const frame = useCurrentFrame();
  const active: Caption | undefined = ALL_CAPTIONS.find((c) => frame >= c.from && frame < c.to);
  if (!active) return null;
  const local = frame - active.from;
  const fadeIn = easeOut(local, 0, 7);
  const fadeOut = interpolate(local, [active.dur - 7, active.dur], [1, 0], CLAMP);
  const opacity = Math.min(fadeIn, fadeOut);
  const lift = (1 - fadeIn) * 12;
  const capProgress = Math.max(0, Math.min(1, local / active.dur));

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        top: 826,
        width: 1792,
        height: 238,
        borderRadius: 22,
        background: `linear-gradient(120deg, ${C.deep} 0%, #1A3A58 62%, ${C.navy} 100%)`,
        boxShadow: '0 20px 40px rgba(16,38,59,0.22), inset 0 1px 0 rgba(255,255,255,0.06)',
        overflow: 'hidden',
      }}
    >
      {/* subtle corner glow */}
      <div
        style={{
          position: 'absolute',
          right: -120,
          top: -160,
          width: 520,
          height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(233,196,106,0.16), transparent 68%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 26,
          top: 30,
          bottom: 30,
          width: 8,
          borderRadius: 4,
          background: `linear-gradient(180deg, ${C.amber}, ${C.gold})`,
          opacity: fadeIn,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 62,
          right: 44,
          top: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          opacity,
          transform: `translateY(${lift}px)`,
        }}
      >
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: 56,
            lineHeight: 1.18,
            color: '#F7EFDD',
            letterSpacing: '0.002em',
            width: '100%',
          }}
        >
          {active.text}
        </div>
      </div>
      {/* reading-pace hairline */}
      <div
        style={{
          position: 'absolute',
          left: 62,
          right: 44,
          bottom: 13,
          height: 3,
          background: 'rgba(247,239,221,0.12)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${capProgress * 100}%`,
            height: 3,
            background: `linear-gradient(90deg, ${C.gold}, ${C.amber})`,
            opacity: 0.9,
          }}
        />
      </div>
    </div>
  );
};
