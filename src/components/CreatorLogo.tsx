import React, { useState } from 'react';
import { CREATOR_HANDLE, CREATOR_PROFILE_URL } from '../types';

interface CreatorLogoProps {
  compact?: boolean;
}

export const CreatorLogo: React.FC<CreatorLogoProps> = ({ compact = false }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <a
      href={CREATOR_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      title={`Visit @${CREATOR_HANDLE} on X`}
      aria-label={`Visit creator @${CREATOR_HANDLE} on X`}
      className={`group inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DCD8CE] bg-[#14171F] shadow-[0_1px_2px_rgba(20,23,31,0.08)] transition-all duration-200 hover:scale-105 hover:border-[#1B3B6F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F] ${
        compact ? 'h-8 w-8' : 'h-9 w-9'
      }`}
    >
      {!imgError ? (
        <img
          src="/assets/aistudio/image_80dad78e.png"
          alt={`@${CREATOR_HANDLE} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <span className="font-mono text-[10px] font-medium text-[#F9F8F5]">
          SC
        </span>
      )}
    </a>
  );
};
