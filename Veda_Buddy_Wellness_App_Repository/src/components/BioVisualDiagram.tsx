import type { TargetZone } from '../data/vedaData';

interface Props {
  activeZone: TargetZone;
}

export default function BioVisualDiagram({ activeZone }: Props) {
  return (
    <div className="rounded-2xl border-2 border-[#18181B] bg-[#FAF6EE] p-3">
      {/* HAIR FALL & SCALP: 3 Simple Friendly Stages */}
      {activeZone === 'hair-scalp' && (
        <svg viewBox="0 0 540 198" className="w-full h-44 sm:h-52 block">
          <rect x="0" y="54" width="540" height="18" fill="#F2DEC8" stroke="#18181B" strokeWidth="1.8" />
          <rect x="0" y="72" width="540" height="126" fill="#F9EFE3" stroke="#18181B" strokeWidth="1.8" />

          <path
            d="M28 148 Q125 138, 170 144 T350 148 T512 146"
            fill="none"
            stroke="#10B981"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="animate-dash"
          />

          {/* Stage 1: Healthy & Growing (Anagen) */}
          <g>
            <rect x="18" y="10" width="156" height="178" rx="16" fill="#E7F9B8" fillOpacity="0.45" stroke="#18181B" strokeWidth="1.8" />
            <path d="M84 54 L84 122 C80 135, 86 144, 96 144 C106 144, 112 135, 108 122 L108 54" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.2" />
            <path d="M96 132 L96 18" stroke="#18181B" strokeWidth="7.5" strokeLinecap="round" />
            <circle cx="96" cy="138" r="7" fill="#10B981" stroke="#18181B" strokeWidth="1.8" className="animate-bio-pulse" />
            <path d="M114 34 L119 26 L124 34" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="animate-growth-lift" />
            <text x="96" y="164" fontSize="11" fontWeight="800" textAnchor="middle" fill="#18181B">
              Healthy &amp; Growing
            </text>
            <text x="96" y="178" fontSize="9" fontWeight="700" textAnchor="middle" fill="#52525B">
              Anagen (active root)
            </text>
          </g>

          {/* Stage 2: Slowing Down (Catagen) */}
          <g>
            <rect x="192" y="10" width="156" height="178" rx="16" fill="#FFF3C4" fillOpacity="0.5" stroke="#18181B" strokeWidth="1.8" />
            <path d="M259 54 L259 104 C257 115, 262 120, 270 120 C278 120, 283 115, 281 104 L281 54" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.2" />
            <path d="M270 112 L270 24" stroke="#18181B" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="270" y1="124" x2="270" y2="134" stroke="#F59E0B" strokeWidth="2" strokeDasharray="2 3" />
            <circle cx="270" cy="140" r="6" fill="#F59E0B" stroke="#18181B" strokeWidth="1.8" />
            <text x="270" y="164" fontSize="11" fontWeight="800" textAnchor="middle" fill="#18181B">
              Slowing Down
            </text>
            <text x="270" y="178" fontSize="9" fontWeight="700" textAnchor="middle" fill="#52525B">
              Catagen (taking a break)
            </text>
          </g>

          {/* Stage 3: Falling Out Early (Telogen) */}
          <g>
            <rect x="366" y="10" width="156" height="178" rx="16" fill="#FFE4DC" fillOpacity="0.6" stroke="#18181B" strokeWidth="1.8" />
            <path d="M434 54 L434 92 C433 102, 438 106, 444 106 C450 106, 455 102, 454 92 L454 54" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.2" />
            <g className="animate-growth-lift">
              <path d="M444 96 L444 22" stroke="#18181B" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="444" cy="96" r="4.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
            </g>
            <circle cx="444" cy="136" r="6" fill="#EF4444" stroke="#18181B" strokeWidth="1.8" className="animate-bio-pulse" />
            <text x="444" y="164" fontSize="11" fontWeight="800" textAnchor="middle" fill="#18181B">
              Falling Out Early
            </text>
            <text x="444" y="178" fontSize="9" fontWeight="700" textAnchor="middle" fill="#B91C1C">
              Telogen (stress alarm)
            </text>
          </g>
        </svg>
      )}

      {/* BODY SKIN: Moisture Shield, Clogged Pore & Calm Repair */}
      {activeZone === 'body-skin' && (
        <svg viewBox="0 0 540 190" className="w-full h-44 sm:h-48 block">
          <rect x="16" y="42" width="508" height="24" rx="8" fill="#D4F76E" stroke="#18181B" strokeWidth="2" />
          <path
            d="M16 66 L242 66 Q270 132 298 66 L524 66 L524 176 L16 176 Z"
            fill="#F7EFE6"
            stroke="#18181B"
            strokeWidth="2"
          />

          <path d="M94 36 L94 14 M114 36 L114 18" stroke="#059669" strokeWidth="3" strokeLinecap="round" className="animate-dash" />
          <rect x="30" y="114" width="150" height="48" rx="12" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.8" />
          <text x="105" y="134" fontSize="11" fontWeight="800" textAnchor="middle" fill="#18181B">
            Moisture Shield
          </text>
          <text x="105" y="150" fontSize="9" fontWeight="700" textAnchor="middle" fill="#52525B">
            Skin barrier (locks water in)
          </text>

          <circle cx="270" cy="78" r="13" fill="#FF8A65" stroke="#18181B" strokeWidth="2.2" className="animate-bio-pulse" />
          <rect x="195" y="114" width="150" height="48" rx="12" fill="#FFE4DC" stroke="#18181B" strokeWidth="1.8" />
          <text x="270" y="134" fontSize="11" fontWeight="800" textAnchor="middle" fill="#18181B">
            Clogged Pore
          </text>
          <text x="270" y="150" fontSize="9" fontWeight="700" textAnchor="middle" fill="#52525B">
            Follicle (trapped oil &amp; sweat)
          </text>

          <circle cx="422" cy="86" r="8" fill="#C9C5FF" stroke="#18181B" strokeWidth="1.8" />
          <circle cx="446" cy="92" r="6" fill="#FFD84D" stroke="#18181B" strokeWidth="1.8" />
          <rect x="360" y="114" width="150" height="48" rx="12" fill="#E9E6FF" stroke="#18181B" strokeWidth="1.8" />
          <text x="435" y="134" fontSize="11" fontWeight="800" textAnchor="middle" fill="#18181B">
            Uneven Spots
          </text>
          <text x="435" y="150" fontSize="9" fontWeight="700" textAnchor="middle" fill="#52525B">
            Melanin (sun &amp; friction marks)
          </text>
        </svg>
      )}

      {/* UNDERARMS: Simple Skin Freshness Balance */}
      {activeZone === 'underarms' && (
        <svg viewBox="0 0 540 184" className="w-full h-40 sm:h-46 block">
          <defs>
            <linearGradient id="phFriendly" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D4F76E" />
              <stop offset="50%" stopColor="#FFD84D" />
              <stop offset="100%" stopColor="#FF8A65" />
            </linearGradient>
          </defs>

          <rect x="28" y="34" width="484" height="24" rx="12" fill="url(#phFriendly)" stroke="#18181B" strokeWidth="2.2" />
          <circle cx="118" cy="46" r="10" fill="#18181B" />
          <circle cx="118" cy="46" r="4" fill="#D4F76E" />
          <circle cx="426" cy="46" r="10" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" className="animate-bio-pulse" />

          <text x="118" y="22" fontSize="10" fontWeight="800" textAnchor="middle" fill="#047857">
            Goal: Fresh &amp; Calm
          </text>
          <text x="426" y="22" fontSize="10" fontWeight="800" textAnchor="middle" fill="#B91C1C">
            Irritated / Odor Zone
          </text>

          <rect x="20" y="84" width="156" height="82" rx="16" fill="#E7F9B8" stroke="#18181B" strokeWidth="2" />
          <text x="98" y="112" fontSize="11.5" fontWeight="800" textAnchor="middle" fill="#18181B">
            Happy Skin Balance
          </text>
          <text x="98" y="131" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#3F3F46">
            Acid mantle (healthy pH)
          </text>
          <text x="98" y="148" fontSize="9" fontWeight="700" textAnchor="middle" fill="#047857">
            Stops odor naturally
          </text>

          <rect x="192" y="84" width="156" height="82" rx="16" fill="#FFF3C4" stroke="#18181B" strokeWidth="2" />
          <text x="270" y="112" fontSize="11.5" fontWeight="800" textAnchor="middle" fill="#18181B">
            Razor &amp; Spray Sting
          </text>
          <text x="270" y="131" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#3F3F46">
            Friction &amp; alcohol sprays
          </text>
          <text x="270" y="148" fontSize="9" fontWeight="700" textAnchor="middle" fill="#92400E">
            Triggers dark shadows
          </text>

          <rect x="364" y="84" width="156" height="82" rx="16" fill="#FFE4DC" stroke="#18181B" strokeWidth="2" />
          <text x="442" y="112" fontSize="11.5" fontWeight="800" textAnchor="middle" fill="#18181B">
            Bacteria Wake-Up
          </text>
          <text x="442" y="131" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#3F3F46">
            High pH + trapped sweat
          </text>
          <text x="442" y="148" fontSize="9" fontWeight="700" textAnchor="middle" fill="#B91C1C">
            Causes midday smell
          </text>
        </svg>
      )}

      {/* SLEEP & STRESS: Friendly Day-to-Night Switch */}
      {activeZone === 'sleep-stress' && (
        <svg viewBox="0 0 540 192" className="w-full h-44 sm:h-48 block">
          <rect x="330" y="16" width="194" height="122" rx="14" fill="#C9C5FF" fillOpacity="0.28" />

          <path
            d="M28 112 C75 34, 130 34, 185 84 C245 128, 305 110, 365 86 C420 68, 470 96, 512 114"
            fill="none"
            stroke="#EF4444"
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          <path
            d="M28 128 C160 128, 280 126, 352 100 C405 72, 445 36, 512 64"
            fill="none"
            stroke="#6366F1"
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          <circle cx="106" cy="52" r="7" fill="#FFD84D" stroke="#18181B" strokeWidth="2" />
          <circle cx="368" cy="86" r="7" fill="#FF8A65" stroke="#18181B" strokeWidth="2" className="animate-bio-pulse" />
          <circle cx="462" cy="48" r="7" fill="#C9C5FF" stroke="#18181B" strokeWidth="2" />

          <rect x="18" y="140" width="158" height="44" rx="12" fill="#FFF3C4" stroke="#18181B" strokeWidth="1.8" />
          <text x="97" y="159" fontSize="10.5" fontWeight="800" textAnchor="middle" fill="#18181B">
            Morning Energy Boost
          </text>
          <text x="97" y="174" fontSize="8.8" fontWeight="700" textAnchor="middle" fill="#52525B">
            Cortisol (helps you wake up)
          </text>

          <rect x="191" y="140" width="158" height="44" rx="12" fill="#FFE4DC" stroke="#18181B" strokeWidth="1.8" />
          <text x="270" y="159" fontSize="10.5" fontWeight="800" textAnchor="middle" fill="#18181B">
            Evening Stress Alarm
          </text>
          <text x="270" y="174" fontSize="8.8" fontWeight="700" textAnchor="middle" fill="#B91C1C">
            Late cortisol (keeps brain wired)
          </text>

          <rect x="364" y="140" width="158" height="44" rx="12" fill="#E9E6FF" stroke="#18181B" strokeWidth="1.8" />
          <text x="443" y="159" fontSize="10.5" fontWeight="800" textAnchor="middle" fill="#18181B">
            Night Sleep Switch
          </text>
          <text x="443" y="174" fontSize="8.8" fontWeight="700" textAnchor="middle" fill="#4338CA">
            Melatonin (deep repair mode)
          </text>
        </svg>
      )}
    </div>
  );
}
