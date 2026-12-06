import { useEffect, useState } from 'react';

export default function WellnessBackdrop() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 14;
      const y = (e.clientY / window.innerHeight - 0.5) * 14;
      setOffset({ x, y });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#FAF6EE]"
      style={{
        backgroundImage: 'radial-gradient(rgba(24,24,27,0.14) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
      }}
    >
      {/* Ambient soft pastel glows */}
      <div
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#D4F76E]/35 blur-[90px] animate-drift-a"
        style={{ transform: `translate(${offset.x * 0.7}px, ${offset.y * 0.7}px)` }}
      />
      <div
        className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-[#FFB69E]/35 blur-[95px] animate-drift-b"
        style={{ transform: `translate(${-offset.x * 0.8}px, ${-offset.y * 0.6}px)` }}
      />
      <div
        className="absolute -bottom-28 left-1/3 w-96 h-80 rounded-full bg-[#C9C5FF]/35 blur-[95px] animate-drift-a"
        style={{ transform: `translate(${offset.x * 0.5}px, ${-offset.y * 0.5}px)` }}
      />

      {/* Subtle botanical & cellular line art */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full opacity-55"
      >
        {/* Top-left botanical stem */}
        <g className="animate-sway" stroke="#18181B" strokeWidth="1.2" fill="none" opacity="0.45">
          <path d="M-10 140 Q70 90 140 20" />
          <path d="M40 108 Q68 62 110 72 Q96 112 40 108 Z" fill="#D4F76E" fillOpacity="0.35" />
          <path d="M88 68 Q128 32 162 46 Q142 84 88 68 Z" fill="#E7F9B8" fillOpacity="0.35" />
        </g>

        {/* Top-right breathing wellness rings */}
        <g className="animate-ring-breathe" stroke="#18181B" strokeWidth="1.2" fill="none" opacity="0.35">
          <circle cx="1310" cy="95" r="78" strokeDasharray="6 6" />
          <circle cx="1310" cy="95" r="46" />
          <circle cx="1180" cy="175" r="14" fill="#FFF3C4" fillOpacity="0.5" />
        </g>

        {/* Bottom-left organic curve & rising droplets */}
        <g stroke="#18181B" strokeWidth="1.2" fill="none" opacity="0.35">
          <path d="M-20 820 Q120 710 260 660" strokeDasharray="5 6" />
          <circle cx="190" cy="735" r="16" fill="#FFF3C4" fillOpacity="0.45" className="animate-bubble" />
          <circle cx="80" cy="845" r="12" fill="#FFE4DC" fillOpacity="0.5" className="animate-bubble" />
        </g>

        {/* Bottom-right botanical accent */}
        <g className="animate-sway" stroke="#18181B" strokeWidth="1.2" fill="none" opacity="0.4">
          <path d="M1230 890 Q1310 800 1450 720" />
          <path d="M1320 795 Q1365 735 1410 755 Q1385 815 1320 795 Z" fill="#FFE4DC" fillOpacity="0.45" />
          <circle cx="1160" cy="810" r="11" fill="#D4F76E" fillOpacity="0.4" />
        </g>

        {/* Soft twinkling stars */}
        <path
          d="M310 85 L315 100 L330 105 L315 110 L310 125 L305 110 L290 105 L305 100 Z"
          fill="#FFF3C4"
          stroke="#18181B"
          strokeWidth="1"
          className="animate-twinkle"
          opacity="0.55"
        />
        <path
          d="M1085 265 L1089 277 L1101 281 L1089 285 L1085 297 L1081 285 L1069 281 L1081 277 Z"
          fill="#E9E6FF"
          stroke="#18181B"
          strokeWidth="1"
          className="animate-twinkle"
          opacity="0.5"
        />
      </svg>
    </div>
  );
}
