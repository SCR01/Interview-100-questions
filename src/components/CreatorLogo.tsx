import React from 'react';
import { CREATOR_HANDLE, CREATOR_PROFILE_URL } from '../types';

interface CreatorLogoProps {
  compact?: boolean;
}

export const CreatorLogo: React.FC<CreatorLogoProps> = ({ compact = false }) => {
  return (
    <a
      href={CREATOR_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      title={`Visit @${CREATOR_HANDLE} on X`}
      aria-label={`Visit creator @${CREATOR_HANDLE} on X`}
      className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#E2DFD7] bg-white px-2.5 py-1 text-[#14171F] transition-colors hover:border-[#1B3B6F] hover:text-[#1B3B6F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
    >
      <span
        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14171F] text-[#F9F8F5] transition-colors group-hover:bg-[#1B3B6F]"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
          <path
            d="M5 7.5L9.2 12L5 16.5M11.5 16.5H19"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="17.5" cy="7.5" r="1.75" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span className="font-mono text-xs font-medium tracking-tight">
          @{CREATOR_HANDLE}
        </span>
      )}
    </a>
  );
};
