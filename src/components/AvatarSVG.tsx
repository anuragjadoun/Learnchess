import React from 'react';
import { getAvatarById } from '../data/avatars';

interface AvatarSVGProps {
  avatarId: string;
  size?: number;
  className?: string;
}

export const AvatarSVG: React.FC<AvatarSVGProps> = ({ avatarId, size = 44, className = '' }) => {
  const av = getAvatarById(avatarId);
  const gradId = `av_bg_${av.id}_${size}`;
  const isAlt = av.variant === 1;
  const isThird = av.variant === 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`rounded-xl shrink-0 select-none ${className}`}
      aria-label={av.name}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={av.bgFrom} />
          <stop offset="100%" stopColor={av.bgTo} />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="14" fill={`url(#${gradId})`} />
      {/* Subtle geometric frame */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="12"
        fill="none"
        stroke={av.accent}
        strokeWidth="1.2"
        opacity="0.35"
      />
      <circle cx="32" cy="32" r="23" fill="none" stroke={av.secondary} strokeWidth="1" opacity="0.16" />

      {/* 1. Emerald King */}
      {av.motif === 'emerald-king' && (
        <g>
          <path d="M32 9 V18 M27.5 13.5 H36.5" stroke={av.secondary} strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M17 50 H47 L44 42 H20 Z M20 42 C14 33 16 22 24 20 C28 19 31 22 32 25 C33 22 36 19 40 20 C48 22 50 33 44 42 Z"
            fill={av.accent}
            stroke="#111"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="20" r="3.5" fill={av.secondary} stroke="#111" strokeWidth="1" />
          <path d="M25 32 L32 36 L39 32" fill="none" stroke={av.secondary} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* 2. Cyber Samurai */}
      {av.motif === 'cyber-samurai' && (
        <g>
          <path d="M13 26 L32 14 L51 26 L46 33 H18 Z" fill={av.accent} stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M20 18 L12 10 M44 18 L52 10" stroke={av.secondary} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="20" y="30" width="24" height="19" rx="6" fill="#141821" stroke={av.accent} strokeWidth="1.5" />
          <path d="M23 36 H30 M34 36 H41" stroke={av.secondary} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24 44 L32 46 L40 44" stroke={av.accent} strokeWidth="2" fill="none" strokeLinecap="round" />
          {isAlt && <circle cx="32" cy="22" r="2.5" fill={av.secondary} />}
        </g>
      )}

      {/* 3. Hooded Tactician */}
      {av.motif === 'hooded-tactician' && (
        <g>
          <path
            d="M13 52 C13 31 19 11 32 10 C45 11 51 31 51 52 Z"
            fill={av.accent}
            stroke="#111"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M21 52 L25 38 H39 L43 52 Z" fill="#181820" />
          <ellipse cx="32" cy="33" rx="10.5" ry="12" fill="#0F0E13" />
          <path d="M25 31 L30 33.5 M39 31 L34 33.5" stroke={av.secondary} strokeWidth="2.6" strokeLinecap="round" />
          {isAlt && <path d="M32 14 V20" stroke={av.secondary} strokeWidth="2" strokeLinecap="round" />}
        </g>
      )}

      {/* 4. Golden Knight */}
      {av.motif === 'golden-knight' && (
        <g>
          <path
            d="M19 51 L45 51 L43 44 L21 44 Z M23 44 C22 34 25 26 33 22 C34 19 31 16 26 15 C31 11 38 14 40 18 C45 22 48 30 43 36 C40 39 35 38 32 36 C29 38 29 41 29 44 Z M28 24 C22 27 18 32 17 38 C16 40 20 42 22 39 C24 36 26 33 28 30 Z"
            fill={av.accent}
            stroke="#111"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="22" r="2.2" fill={av.secondary} />
          {(isAlt || isThird) && (
            <path d="M29 14 L33 10 L37 14" stroke={av.secondary} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          )}
        </g>
      )}

      {/* 5. Shadow Assassin */}
      {av.motif === 'shadow-assassin' && (
        <g>
          <path d="M16 51 L22 32 L32 27 L42 32 L48 51 Z" fill="#1B1B22" stroke={av.accent} strokeWidth="1.4" />
          <circle cx="32" cy="27" r="13" fill="#121217" stroke={av.accent} strokeWidth="1.5" />
          <path d="M18 24 H46" stroke={av.accent} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M21 31 L32 37 L43 31 L41 40 H23 Z" fill={av.accent} opacity="0.9" />
          <path d="M25 28 L29 29.5 M39 28 L35 29.5" stroke={av.secondary} strokeWidth="2.4" strokeLinecap="round" />
          {isAlt && <path d="M46 24 L53 18" stroke={av.accent} strokeWidth="2.5" strokeLinecap="round" />}
        </g>
      )}

      {/* 6. Neon Visor */}
      {av.motif === 'neon-visor' && (
        <g>
          <path
            d="M17 31 C17 17 47 17 47 31 V43 C47 48 39 51 32 51 C25 51 17 48 17 43 Z"
            fill="#1B222C"
            stroke={av.accent}
            strokeWidth="1.8"
          />
          <path d="M20 27 H44 L41 36 H23 Z" fill={av.accent} />
          <path d="M24 30 H35" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
          <path d="M27 43 H37" stroke={av.secondary} strokeWidth="2.2" strokeLinecap="round" />
          {isThird && <path d="M32 12 L37 20 H27 Z" fill={av.secondary} />}
        </g>
      )}

      {/* 7. Royal Crown */}
      {av.motif === 'royal-crown' && (
        <g>
          <path
            d="M14 44 L12 20 L23 30 L32 14 L41 30 L52 20 L50 44 Z"
            fill={av.accent}
            stroke="#111"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <rect x="14" y="44" width="36" height="7" rx="2.5" fill={av.secondary} stroke="#111" strokeWidth="1.5" />
          <circle cx="32" cy="34" r="4" fill={isAlt ? '#161512' : '#EF4444'} />
          <circle cx="21" cy="36" r="2.2" fill={av.secondary} />
          <circle cx="43" cy="36" r="2.2" fill={av.secondary} />
        </g>
      )}

      {/* 8. Anime Master */}
      {av.motif === 'anime-master' && (
        <g>
          <path d="M18 51 C18 42 24 39 32 39 C40 39 46 42 46 51 Z" fill={av.accent} />
          <circle cx="32" cy="30" r="12.5" fill={av.secondary} stroke="#111" strokeWidth="1.4" />
          <path
            d="M18 28 C17 15 27 11 33 12 C42 12 47 19 46 29 L41 22 L35 26 L30 20 L23 26 Z"
            fill="#171923"
            stroke={av.accent}
            strokeWidth="1.2"
          />
          <path d="M25 30 H29 M35 30 H39" stroke="#111" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M29 36 Q32 38 35 36" stroke="#111" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* 9. Crimson Queen */}
      {av.motif === 'crimson-queen' && (
        <g>
          <circle cx="15" cy="18" r="2.6" fill={av.secondary} />
          <circle cx="23.5" cy="13" r="2.6" fill={av.secondary} />
          <circle cx="32" cy="11" r="3" fill={av.secondary} />
          <circle cx="40.5" cy="13" r="2.6" fill={av.secondary} />
          <circle cx="49" cy="18" r="2.6" fill={av.secondary} />
          <path
            d="M19 48 H45 L47 21 L39 31 L32 15 L25 31 L17 21 Z"
            fill={av.accent}
            stroke="#111"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="20" y="42" width="24" height="5" rx="2" fill={av.secondary} stroke="#111" strokeWidth="1.2" />
        </g>
      )}

      {/* 10. Obsidian Rook */}
      {av.motif === 'obsidian-rook' && (
        <g>
          <path
            d="M19 14 H24.5 V19 H29 V14 H35 V19 H39.5 V14 H45 V24 L41 28 V43 L45 49 H19 L23 43 V28 L19 24 Z"
            fill={av.accent}
            stroke="#111"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="26" y="30" width="12" height="5" rx="2" fill={av.secondary} />
        </g>
      )}

      {/* 11. Frost Bishop */}
      {av.motif === 'frost-bishop' && (
        <g>
          <circle cx="32" cy="12.5" r="3.4" fill={av.secondary} stroke="#111" strokeWidth="1.2" />
          <path
            d="M32 16.5 C22 21 21 32 26 39 L21 48 H43 L38 39 C43 32 42 21 32 16.5 Z"
            fill={av.accent}
            stroke="#111"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M27 24 L37 33" stroke="#111" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="19" y="47" width="26" height="4.5" rx="2" fill={av.secondary} />
        </g>
      )}

      {/* 12. Phoenix Blade */}
      {av.motif === 'phoenix-blade' && (
        <g>
          <path d="M32 10 C25 18 22 27 32 35 C42 27 39 18 32 10 Z" fill={av.secondary} />
          <path
            d="M11 23 C15 35 23 41 32 45 C41 41 49 35 53 23 C45 25 38 30 32 36 C26 30 19 25 11 23 Z"
            fill={av.accent}
            stroke="#111"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M26 50 L32 41 L38 50 Z" fill={av.secondary} />
        </g>
      )}

      {/* 13. Cyber Wolf */}
      {av.motif === 'cyber-wolf' && (
        <g>
          <path
            d="M16 14 L24 24 L32 22 L40 24 L48 14 L47 36 L32 51 L17 36 Z"
            fill={av.secondary}
            stroke="#111"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M22 31 L29 33.5 L25 36 Z M42 31 L35 33.5 L39 36 Z" fill={av.accent} />
          <path d="M28 42 L32 46 L36 42 Z" fill="#141414" />
        </g>
      )}

      {/* 14. Apex Shogun */}
      {av.motif === 'apex-shogun' && (
        <g>
          <path d="M14 27 L32 16 L50 27 L46 34 H18 Z" fill={av.accent} stroke="#111" strokeWidth="1.6" />
          <path d="M32 17 L24 9 M32 17 L40 9" stroke={av.secondary} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="21" y="32" width="22" height="17" rx="5" fill="#1A1821" stroke={av.secondary} strokeWidth="1.4" />
          <path d="M24 37 H29 M35 37 H40" stroke={av.accent} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M26 44 H38" stroke={av.secondary} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* BOT PORTRAIT 1: Rookie Ronin (400) */}
      {av.motif === 'bot-ronin' && (
        <g>
          <path d="M12 24 L32 13 L52 24 L46 28 H18 Z" fill="#A3E635" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="11" fill="#FDE68A" stroke="#111" strokeWidth="1.4" />
          <path d="M25 34 H29 M35 34 H39" stroke="#111" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M28 41 Q32 44 36 41" stroke="#111" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M18 52 L24 45 H40 L46 52 Z" fill="#3F6212" />
        </g>
      )}

      {/* BOT PORTRAIT 2: Blaze (800) */}
      {av.motif === 'bot-blaze' && (
        <g>
          <path d="M18 28 C18 14 28 10 32 10 C36 10 46 14 46 28 L41 19 L35 23 L32 14 L28 23 L23 19 Z" fill="#F97316" stroke="#111" strokeWidth="1.4" />
          <circle cx="32" cy="35" r="12" fill="#291511" stroke="#FDE047" strokeWidth="1.5" />
          <path d="M24 32 L30 35 M40 32 L34 35" stroke="#FDE047" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M26 42 L32 40 L38 42" stroke="#F97316" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* BOT PORTRAIT 3: Viper (1200) */}
      {av.motif === 'bot-viper' && (
        <g>
          <path d="M15 51 C15 30 21 12 32 12 C43 12 49 30 49 51 Z" fill="#10B981" stroke="#111" strokeWidth="1.6" />
          <ellipse cx="32" cy="34" rx="10" ry="12" fill="#0B1310" />
          <path d="M24 31 L30 34 M40 31 L34 34" stroke="#FDE047" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M28 43 L30 46 L32 43 L34 46 L36 43" stroke="#34D399" strokeWidth="1.6" fill="none" />
        </g>
      )}

      {/* BOT PORTRAIT 4: Nova (1500) */}
      {av.motif === 'bot-nova' && (
        <g>
          <circle cx="32" cy="32" r="17" fill="#162238" stroke="#38BDF8" strokeWidth="1.8" />
          <path d="M19 29 H45 L41 37 H23 Z" fill="#38BDF8" />
          <path d="M25 32 H34" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 11 L35 19 H29 Z" fill="#E0F2FE" />
          <circle cx="48" cy="17" r="2.5" fill="#38BDF8" />
        </g>
      )}

      {/* BOT PORTRAIT 5: Magnus X (1850) */}
      {av.motif === 'bot-magnusx' && (
        <g>
          <path d="M16 25 L22 14 L32 20 L42 14 L48 25 Z" fill="#FBBF24" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="20" y="25" width="24" height="23" rx="8" fill="#1E1A16" stroke="#FBBF24" strokeWidth="1.6" />
          <path d="M25 34 H29 M35 34 H39" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M27 42 H37" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* BOT PORTRAIT 6: Grandmaster Zero (2200) */}
      {av.motif === 'bot-gmzero' && (
        <g>
          <path d="M16 49 L14 21 L25 30 L32 13 L39 30 L50 21 L48 49 Z" fill="#18121B" stroke="#F43F5E" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M22 35 L29 37 M42 35 L35 37" stroke="#F43F5E" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="24" r="3" fill="#FFFFFF" />
          <rect x="19" y="45" width="26" height="5" rx="2" fill="#F43F5E" />
        </g>
      )}
    </svg>
  );
};
