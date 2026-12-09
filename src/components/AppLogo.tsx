import React from 'react';

interface AppLogoProps {
  size?: number;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="logoEmerald" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#98CE5E" />
          <stop offset="100%" stopColor="#5B8E2E" />
        </linearGradient>
        <linearGradient id="logoGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="100%" stopColor="#E69F00" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="#262421" />
      <rect x="18" y="18" width="476" height="476" rx="96" fill="none" stroke="#81B64C" strokeWidth="10" opacity="0.45" />
      <path
        d="M174 148 L162 96 L214 126 L256 76 L298 126 L350 96 L338 148 Z"
        fill="url(#logoGold)"
        stroke="#1A1816"
        strokeWidth="10"
        strokeLinejoin="round"
      />
      <rect x="172" y="148" width="168" height="20" rx="8" fill="#F59E0B" stroke="#1A1816" strokeWidth="8" />
      <path
        d="M148 418 L364 418 L348 378 L164 378 Z M174 378 C174 316 206 276 254 252 C230 264 198 282 174 294 C150 304 134 282 146 258 C162 224 194 192 222 178 C222 178 248 168 278 176 C332 190 364 246 358 378 Z"
        fill="url(#logoEmerald)"
        stroke="#1A1816"
        strokeWidth="12"
        strokeLinejoin="round"
      />
      <circle cx="212" cy="224" r="10" fill="#1A1816" />
      <path d="M294 206 C322 232 334 286 332 356" fill="none" stroke="#CBEB9E" strokeWidth="10" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
};
