import React from 'react';
import { VOLUME_THEMES, type VolumeTheme } from '../lib/trackCovers';
import type { TrackSlug } from '../types';

interface TrackCoverImageProps {
  slug: TrackSlug;
  title: string;
  aspectClass?: string;
  variant?: 'card' | 'masthead' | 'compact';
  className?: string;
}

const VolumeArtwork: React.FC<{ slug: TrackSlug; theme: VolumeTheme }> = ({
  slug,
  theme,
}) => {
  switch (slug) {
    case 'software-engineer':
      // Balanced binary tree & grid lattice motif
      return (
        <svg
          viewBox="0 0 220 150"
          fill="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          <path
            d="M20 30H200M20 75H200M20 120H200M65 15V135M110 15V135M155 15V135"
            stroke={theme.line}
            strokeWidth="0.6"
            strokeDasharray="2 4"
            opacity="0.55"
          />
          <path
            d="M110 34L66 74M110 34L154 74M66 74L44 114M66 74L88 114M154 74L132 114M154 74L176 114"
            stroke={theme.accent}
            strokeWidth="1.25"
            opacity="0.7"
          />
          <circle cx="110" cy="34" r="7" fill={theme.accent} />
          <circle cx="66" cy="74" r="6" fill={theme.surface} stroke={theme.accent} strokeWidth="1.5" />
          <circle cx="154" cy="74" r="6" fill={theme.surface} stroke={theme.accent} strokeWidth="1.5" />
          <circle cx="44" cy="114" r="4.5" fill={theme.surface} stroke={theme.accent} strokeWidth="1.25" />
          <circle cx="88" cy="114" r="4.5" fill={theme.accentSoft} stroke={theme.accent} strokeWidth="1.25" />
          <circle cx="132" cy="114" r="4.5" fill={theme.accentSoft} stroke={theme.accent} strokeWidth="1.25" />
          <circle cx="176" cy="114" r="4.5" fill={theme.surface} stroke={theme.accent} strokeWidth="1.25" />
        </svg>
      );

    case 'backend-engineer':
      // Layered storage cylinders & request routing motif
      return (
        <svg
          viewBox="0 0 220 150"
          fill="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          <rect
            x="28"
            y="50"
            width="42"
            height="50"
            rx="4"
            fill={theme.surface}
            stroke={theme.accent}
            strokeWidth="1.25"
          />
          <path d="M36 66H62M36 76H56M36 86H60" stroke={theme.accent} strokeWidth="1.2" opacity="0.65" />
          <path
            d="M70 75H100M100 75L124 44H142M100 75H142M100 75L124 106H142"
            stroke={theme.accent}
            strokeWidth="1.25"
            opacity="0.7"
          />
          <circle cx="100" cy="75" r="3.5" fill={theme.accent} />
          {/* Three database cylinders */}
          {[32, 63, 94].map((y, idx) => (
            <g key={y} transform={`translate(144, ${y})`}>
              <ellipse
                cx="26"
                cy="6"
                rx="22"
                ry="5.5"
                fill={idx === 1 ? theme.accentSoft : theme.surface}
                stroke={theme.accent}
                strokeWidth="1.2"
              />
              <path
                d="M4 6V20C4 23 14 25.5 26 25.5C38 25.5 48 23 48 20V6"
                fill={idx === 1 ? theme.accentSoft : theme.surface}
                stroke={theme.accent}
                strokeWidth="1.2"
              />
            </g>
          ))}
        </svg>
      );

    case 'ai-engineer':
      // Attention network & vector matrix constellation motif
      return (
        <svg
          viewBox="0 0 220 150"
          fill="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          {/* Subtle attention grid in background */}
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 4 }).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={124 + c * 17}
                y={22 + r * 17}
                width="13"
                height="13"
                rx="2"
                fill={r === c || (r === 1 && c === 2) || (r === 2 && c === 0) ? theme.accent : theme.accentSoft}
                opacity={r === c ? 0.22 : (r + c) % 2 === 0 ? 0.45 : 0.2}
              />
            ))
          )}
          {/* Layered neural graph */}
          {[38, 75, 112].map((y1) =>
            [48, 102].map((y2) => (
              <line
                key={`${y1}-${y2}`}
                x1="44"
                y1={y1}
                x2="100"
                y2={y2}
                stroke={theme.accent}
                strokeWidth="1"
                opacity="0.32"
              />
            ))
          )}
          {[48, 102].map((y2) =>
            [38, 75, 112].map((y3) => (
              <line
                key={`o-${y2}-${y3}`}
                x1="100"
                y1={y2}
                x2="156"
                y2={y3}
                stroke={theme.accent}
                strokeWidth="1"
                opacity="0.26"
              />
            ))
          )}
          <path d="M44 75C72 30 128 30 156 75" stroke={theme.accent} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.55" />
          {[38, 75, 112].map((y) => (
            <circle key={`l1-${y}`} cx="44" cy={y} r="5.5" fill={theme.surface} stroke={theme.accent} strokeWidth="1.4" />
          ))}
          {[48, 102].map((y) => (
            <circle key={`l2-${y}`} cx="100" cy={y} r="6.5" fill={theme.accent} />
          ))}
          {[38, 75, 112].map((y, i) => (
            <circle
              key={`l3-${y}`}
              cx="156"
              cy={y}
              r="5.5"
              fill={i === 1 ? theme.accentSoft : theme.surface}
              stroke={theme.accent}
              strokeWidth="1.4"
            />
          ))}
        </svg>
      );

    case 'fullstack-developer':
      // Dual-plane client/API/database contract bridge
      return (
        <svg
          viewBox="0 0 220 150"
          fill="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          {/* Client frame */}
          <rect x="26" y="28" width="66" height="48" rx="4" fill={theme.surface} stroke={theme.accent} strokeWidth="1.3" />
          <line x1="26" y1="40" x2="92" y2="40" stroke={theme.accent} strokeWidth="1" opacity="0.5" />
          <rect x="35" y="48" width="26" height="18" rx="2" fill={theme.accentSoft} />
          <path d="M67 51H83M67 58H80" stroke={theme.accent} strokeWidth="1.2" opacity="0.65" />
          {/* Bidirectional contract rails */}
          <path d="M92 52H128" stroke={theme.accent} strokeWidth="1.25" />
          <path d="M123 47L129 52L123 57" stroke={theme.accent} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M128 96H92" stroke={theme.accent} strokeWidth="1.25" strokeDasharray="3 3" />
          <path d="M97 91L91 96L97 101" stroke={theme.accent} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          {/* API node */}
          <rect x="130" y="34" width="64" height="36" rx="4" fill={theme.accentSoft} stroke={theme.accent} strokeWidth="1.3" />
          <path d="M142 48H182M142 57H168" stroke={theme.accent} strokeWidth="1.2" opacity="0.7" />
          {/* Shared state / DB */}
          <rect x="130" y="84" width="64" height="36" rx="4" fill={theme.surface} stroke={theme.accent} strokeWidth="1.3" />
          <path d="M142 98H180M142 107H172" stroke={theme.accent} strokeWidth="1.2" opacity="0.6" />
          <path d="M162 70V84" stroke={theme.accent} strokeWidth="1.2" />
          <rect x="26" y="86" width="66" height="32" rx="4" fill={theme.surface} stroke={theme.line} strokeWidth="1.2" />
          <path d="M37 99H78M37 108H66" stroke={theme.accent} strokeWidth="1.1" opacity="0.45" />
        </svg>
      );

    case 'data-engineer':
      // Columnar partitions & streaming DAG pipeline motif
      return (
        <svg
          viewBox="0 0 220 150"
          fill="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          {/* Left streaming tracks */}
          {[36, 75, 114].map((y, idx) => (
            <g key={y}>
              <path
                d={`M22 ${y} C56 ${y}, 68 75, 102 75`}
                stroke={theme.accent}
                strokeWidth={idx === 1 ? 1.5 : 1.15}
                opacity={idx === 1 ? 0.8 : 0.48}
              />
              <circle cx="26" cy={y} r="4.5" fill={idx === 1 ? theme.accent : theme.surface} stroke={theme.accent} strokeWidth="1.3" />
            </g>
          ))}
          {/* Transform node */}
          <rect x="94" y="61" width="28" height="28" rx="4" fill={theme.accent} />
          <path d="M102 75H114M108 69V81" stroke="#F9F8F5" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M122 75H142" stroke={theme.accent} strokeWidth="1.3" />
          {/* Columnar partitions */}
          {[144, 162, 180].map((x, idx) => (
            <g key={x}>
              <rect
                x={x}
                y={26 + (idx === 1 ? 8 : 0)}
                width="13"
                height={96 - (idx === 1 ? 16 : 0)}
                rx="2"
                fill={idx === 1 ? theme.accentSoft : theme.surface}
                stroke={theme.accent}
                strokeWidth="1.2"
              />
              <line x1={x} y1="54" x2={x + 13} y2="54" stroke={theme.accent} strokeWidth="0.9" opacity="0.4" />
              <line x1={x} y1="80" x2={x + 13} y2="80" stroke={theme.accent} strokeWidth="0.9" opacity="0.4" />
            </g>
          ))}
        </svg>
      );

    case 'devops-cloud-engineer':
      // Orchestration cluster ring & service mesh topology
      return (
        <svg
          viewBox="0 0 220 150"
          fill="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          <circle cx="116" cy="75" r="49" stroke={theme.line} strokeWidth="1" strokeDasharray="3 4" />
          <circle cx="116" cy="75" r="28" stroke={theme.accent} strokeWidth="1" opacity="0.32" />
          {[
            [116, 26],
            [162, 58],
            [146, 113],
            [86, 113],
            [70, 58],
          ].map(([cx, cy], idx) => (
            <g key={`${cx}-${cy}`}>
              <line
                x1="116"
                y1="75"
                x2={cx}
                y2={cy}
                stroke={theme.accent}
                strokeWidth="1.15"
                opacity="0.45"
              />
              <circle
                cx={cx}
                cy={cy}
                r={idx === 0 || idx === 2 ? 7 : 5.5}
                fill={idx === 0 ? theme.accent : theme.surface}
                stroke={theme.accent}
                strokeWidth="1.35"
              />
            </g>
          ))}
          <polygon
            points="116,60 129,67.5 129,82.5 116,90 103,82.5 103,67.5"
            fill={theme.accentSoft}
            stroke={theme.accent}
            strokeWidth="1.5"
          />
          <circle cx="116" cy="75" r="3.5" fill={theme.accent} />
        </svg>
      );
  }
};

export const TrackCoverImage: React.FC<TrackCoverImageProps> = ({
  slug,
  title,
  aspectClass = 'aspect-[16/10]',
  variant = 'card',
  className = '',
}) => {
  const theme = VOLUME_THEMES[slug];

  if (variant === 'compact') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden ${aspectClass} ${className}`}
        style={{ backgroundColor: theme.surface }}
        aria-label={`${title} volume cover`}
      >
        <div
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{ backgroundColor: theme.accent }}
        />
        <span
          className="font-serif text-xl font-semibold tracking-tight tabular-nums"
          style={{ color: theme.accent }}
        >
          {theme.number}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden ${aspectClass} ${className}`}
      style={{ backgroundColor: theme.surface }}
      role="img"
      aria-label={`${title} — ${theme.volumeLabel} editorial volume cover`}
    >
      {/* Top editorial spine rule */}
      <div
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ backgroundColor: theme.accent }}
      />

      {/* Right-aligned minimal technical linework */}
      <div className="pointer-events-none absolute -right-4 top-2 bottom-2 w-[66%] opacity-90 transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-hover:scale-[1.03]">
        <VolumeArtwork slug={slug} theme={theme} />
      </div>

      {/* Subtle hairline inner plate frame */}
      <div
        className="pointer-events-none absolute inset-3 rounded-[4px] border"
        style={{ borderColor: theme.borderTint }}
      />

      {/* Typographic composition */}
      <div className="relative z-10 flex h-full flex-col justify-between p-6">
        <div className="flex items-center justify-between gap-2">
          <span
            className="font-mono text-[10px] font-medium tracking-[0.14em]"
            style={{ color: theme.accent }}
          >
            {theme.volumeLabel}
          </span>
          <span
            className="font-mono text-[10px] tracking-[0.08em] opacity-65 tabular-nums"
            style={{ color: theme.ink }}
          >
            2027 ED.
          </span>
        </div>

        <div className="max-w-[68%]">
          <p
            className={`font-serif font-semibold leading-none tracking-[-0.04em] tabular-nums ${
              variant === 'masthead' ? 'text-[3.4rem]' : 'text-[3rem]'
            }`}
            style={{ color: theme.accent }}
          >
            {theme.number}
          </p>
          <p
            className="mt-2 font-mono text-[9.5px] font-medium tracking-[0.12em] opacity-75"
            style={{ color: theme.ink }}
          >
            {theme.shortTag}
          </p>
        </div>
      </div>
    </div>
  );
};
