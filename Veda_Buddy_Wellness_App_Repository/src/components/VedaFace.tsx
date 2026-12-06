interface Props {
  mood?: 'chill' | 'hyped' | 'curious' | 'proud';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function VedaFace({
  mood = 'chill',
  size = 'md',
  className = '',
}: Props) {
  const dims =
    size === 'sm'
      ? 'w-9 h-9'
      : size === 'lg'
      ? 'w-[74px] h-[74px] sm:w-[82px] sm:h-[82px]'
      : 'w-14 h-14';

  const gradId = `vedaPeach-${size}-${mood}`;

  return (
    <svg
      viewBox="0 0 104 104"
      className={`${dims} shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFB69E" />
          <stop offset="65%" stopColor="#FF977E" />
          <stop offset="100%" stopColor="#F8836B" />
        </radialGradient>
      </defs>

      {/* Crisp bottom-right crescent black shadow */}
      <circle cx="53.5" cy="54.5" r="42" fill="#18181B" />

      {/* Main coral-peach face with bold ink outline */}
      <circle
        cx="49.5"
        cy="49.5"
        r="41.5"
        fill={`url(#${gradId})`}
        stroke="#18181B"
        strokeWidth="4.5"
      />

      {/* Rosy blush cheeks */}
      <ellipse cx="29.5" cy="55.5" rx="6.2" ry="4.6" fill="#FF6E61" fillOpacity="0.45" />
      <ellipse cx="69.5" cy="55.5" rx="6.2" ry="4.6" fill="#FF6E61" fillOpacity="0.45" />

      {mood === 'curious' ? (
        <>
          <path
            d="M32 47.5 Q37.5 40.5 43 47.5"
            fill="none"
            stroke="#18181B"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="62" cy="46" r="3.6" fill="#18181B" />
          <path
            d="M44 58.5 Q49.5 63.5 55.5 58"
            fill="none"
            stroke="#18181B"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      ) : mood === 'hyped' || mood === 'proud' ? (
        <>
          <path
            d="M31 46.5 Q37 38.5 43 46.5"
            fill="none"
            stroke="#18181B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M56 46.5 Q62 38.5 68 46.5"
            fill="none"
            stroke="#18181B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M40.5 56 Q49.5 66.5 58.5 56"
            fill="none"
            stroke="#18181B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M31.5 47 Q37 40 42.5 47"
            fill="none"
            stroke="#18181B"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M56.5 47 Q62 40 67.5 47"
            fill="none"
            stroke="#18181B"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M42.5 57.5 Q49.5 64 56.5 57.5"
            fill="none"
            stroke="#18181B"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
