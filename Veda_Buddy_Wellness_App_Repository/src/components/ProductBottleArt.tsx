import type { BottleType } from '../data/vedaData';

interface Props {
  type: BottleType;
  className?: string;
}

export default function ProductBottleArt({ type, className = 'w-12 h-14' }: Props) {
  return (
    <svg viewBox="0 0 64 76" className={`${className} shrink-0`} aria-hidden="true">
      {type === 'rollon' && (
        <g>
          <circle cx="32" cy="14" r="9" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" />
          <rect x="20" y="18" width="24" height="50" rx="8" fill="#FFB69E" stroke="#18181B" strokeWidth="2.5" />
          <rect x="24" y="30" width="16" height="22" rx="4" fill="#FAF6EE" stroke="#18181B" strokeWidth="1.8" />
        </g>
      )}
      {type === 'wash' && (
        <g>
          <rect x="25" y="6" width="14" height="10" rx="3" fill="#D4F76E" stroke="#18181B" strokeWidth="2.5" />
          <path d="M18 22 C18 17 24 16 32 16 C40 16 46 17 46 22 L46 66 C46 69 43 70 32 70 C21 70 18 69 18 66 Z" fill="#FFB69E" stroke="#18181B" strokeWidth="2.5" />
          <rect x="23" y="31" width="18" height="24" rx="4" fill="#FAF6EE" stroke="#18181B" strokeWidth="1.8" />
        </g>
      )}
      {type === 'lotion' && (
        <g>
          <path d="M26 10 L40 10 L40 14 L34 14 L34 20 L30 20 L30 14 L26 14 Z" fill="#18181B" />
          <rect x="20" y="20" width="24" height="50" rx="7" fill="#FAF6EE" stroke="#18181B" strokeWidth="2.5" />
          <rect x="24" y="34" width="16" height="22" rx="3" fill="#FFB69E" stroke="#18181B" strokeWidth="1.8" />
        </g>
      )}
      {type === 'cream' && (
        <g>
          <rect x="14" y="26" width="36" height="10" rx="4" fill="#D4F76E" stroke="#18181B" strokeWidth="2.5" />
          <rect x="12" y="36" width="40" height="30" rx="8" fill="#FAF6EE" stroke="#18181B" strokeWidth="2.5" />
          <rect x="18" y="45" width="28" height="12" rx="3" fill="#C9C5FF" stroke="#18181B" strokeWidth="1.8" />
        </g>
      )}
      {type === 'sunscreen' && (
        <g>
          <path d="M18 12 L46 12 L42 56 L22 56 Z" fill="#FFD84D" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="25" y="56" width="14" height="12" rx="3" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" />
          <circle cx="32" cy="30" r="6" fill="#FAF6EE" stroke="#18181B" strokeWidth="1.8" />
        </g>
      )}
      {type === 'serum' && (
        <g>
          <rect x="28" y="6" width="8" height="12" rx="4" fill="#18181B" />
          <rect x="24" y="18" width="16" height="6" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.2" />
          <rect x="19" y="24" width="26" height="44" rx="7" fill="#C9C5FF" stroke="#18181B" strokeWidth="2.5" />
          <rect x="24" y="36" width="16" height="18" rx="3" fill="#FAF6EE" stroke="#18181B" strokeWidth="1.8" />
        </g>
      )}
      {type === 'gummies' && (
        <g>
          <rect x="18" y="14" width="28" height="10" rx="4" fill="#18181B" />
          <rect x="15" y="24" width="34" height="44" rx="9" fill="#E7F9B8" stroke="#18181B" strokeWidth="2.5" />
          <circle cx="27" cy="44" r="5" fill="#FF977E" stroke="#18181B" strokeWidth="1.8" />
          <circle cx="37" cy="50" r="5" fill="#FFD84D" stroke="#18181B" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
}
