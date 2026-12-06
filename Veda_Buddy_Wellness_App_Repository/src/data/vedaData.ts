export type BrandName = 'Be Bodywise';
export type TargetZone = 'hair-scalp' | 'body-skin' | 'underarms' | 'sleep-stress';
export type BodySkinIssue = 'body-acne' | 'strawberry-legs' | 'dry-flaky' | 'tan-pigmentation';
export type PregnancyStatus =
  | 'Not pregnant'
  | 'Trying to conceive'
  | 'Pregnant'
  | 'Postpartum / Breastfeeding';
export type GenderOption = 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say';
export type AgeBracket = '16-25' | '26-35' | '36+';
export type BottleType = 'rollon' | 'wash' | 'lotion' | 'cream' | 'sunscreen' | 'serum' | 'gummies';

export interface UnderarmDiagnostics {
  showerFreq: number;
  geneticOdor: 'yes' | 'unsure' | 'no';
  deoType: 'alcohol-spray' | 'roll-on' | 'none';
  shaveIrritation: 'frequent' | 'occasional' | 'none';
}

export interface BodySkinDiagnostics {
  primaryIssues: BodySkinIssue[];
  exfoliationFreq: 'never' | '1-2x-week' | '3-plus-week';
  hotShowerHabit: 'cool-warm' | 'hot' | 'very-hot';
  sweatHumidity: 'low' | 'moderate' | 'high';
}

export interface HairScalpDiagnostics {
  sleepHours: number;
  stressLevel: number;
  scalpCondition: 'dandruff-itchy' | 'oily-buildup' | 'normal';
  washFreq: '1-2x-week' | '3-4x-week' | 'daily';
  hardWater: 'yes' | 'unsure' | 'no';
}

export interface SleepStressDiagnostics {
  scheduleConsistency: 'consistent' | 'shifts-1-2h' | 'erratic';
  stressLevel: number;
  screenTimeNight: 'under-30m' | '30-90m' | '2h-plus';
  fatigueTension: 'rarely' | 'few-times-week' | 'daily';
}

export interface UserProfile {
  name: string;
  age: number;
  gender: GenderOption;
  pregnancyStatus: PregnancyStatus;
  targetZone: TargetZone;
  targetZones: TargetZone[];
  underarms: UnderarmDiagnostics;
  bodySkin: BodySkinDiagnostics;
  hairScalp: HairScalpDiagnostics;
  sleepStress: SleepStressDiagnostics;
  medsContext: string[];
}

export interface StoreProduct {
  id: string;
  brand: BrandName;
  zone: TargetZone;
  bottle: BottleType;
  name: string;
  price: number | null;
  mrp: number | null;
  priceLabel?: string;
  actives: string;
  focus: string;
  url: string;
  weeks: string;
  plainWhy: string;
  pregnancySafe: boolean;
  isSupplement?: boolean;
  ageFit: AgeBracket[];
  accent: string;
  matchTags: string[];
}

export interface DailyRoutineStep {
  period: 'Morning' | 'Daytime Habit' | 'Night';
  action: string;
}

export interface StepMilestone {
  id: string;
  steps: number;
  label: string;
  baseCoins: number;
  bioUnlock: string;
}

export interface MovementMission {
  id: string;
  title: string;
  subtitle: string;
  type: 'streak' | 'daily-steps' | 'high-days';
  target: number;
  rewardCoins: number;
  badge: string;
}

export interface RewardItem {
  id: string;
  title: string;
  subtitle: string;
  cost: number;
  code: string;
  color: string;
}

export const GENDER_OPTIONS: GenderOption[] = [
  'Female',
  'Male',
  'Non-binary',
  'Prefer not to say',
];

export const PREGNANCY_OPTIONS: Array<{
  value: PregnancyStatus;
  sub: string;
}> = [
  { value: 'Not pregnant', sub: 'Full active ingredients eligible' },
  { value: 'Trying to conceive', sub: 'Gentle, hormone-mindful care' },
  { value: 'Pregnant', sub: 'Strictly pregnancy-safe picks only' },
  { value: 'Postpartum / Breastfeeding', sub: 'Nursing-safe & gentle recovery picks' },
];

export const TARGET_ZONES: Array<{
  id: TargetZone;
  label: string;
  shortLabel: string;
  subtitle: string;
  emoji: string;
  accent: string;
}> = [
  {
    id: 'hair-scalp',
    label: 'Hair Fall & Scalp',
    shortLabel: 'Hair & Scalp',
    subtitle: 'Thinning, shedding, dandruff or hard-water stress',
    emoji: '🪮',
    accent: 'bg-[#E7F9B8]',
  },
  {
    id: 'body-skin',
    label: 'Body Skin',
    shortLabel: 'Body Skin',
    subtitle: 'Body acne, strawberry legs, dryness or tan',
    emoji: '✨',
    accent: 'bg-[#E9E6FF]',
  },
  {
    id: 'underarms',
    label: 'Underarms',
    shortLabel: 'Underarms',
    subtitle: 'Odor control, darkening & shaving irritation',
    emoji: '🌿',
    accent: 'bg-[#FFE4DC]',
  },
  {
    id: 'sleep-stress',
    label: 'Sleep & Stress',
    shortLabel: 'Sleep & Stress',
    subtitle: 'Restless nights, stress tension & low energy',
    emoji: '🌙',
    accent: 'bg-[#FFF3C4]',
  },
];

export const MEDS_CONTEXT_OPTIONS = [
  'Thyroid medication',
  'PCOS / Hormonal support',
  'Iron / Vitamin D / B12',
  'Prenatal vitamins',
  'None right now',
];

export const STORE_CATALOG: StoreProduct[] = [
  // --- HAIR FALL & SCALP ---
  {
    id: 'bw-hair-rollon',
    brand: 'Be Bodywise',
    zone: 'hair-scalp',
    bottle: 'rollon',
    name: 'Hair Growth Serum Roll-On (25 / 50 mL)',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: 'Redensyl, Anagain, Aminexil & Rosemary',
    focus: 'Wakes up sleepy hair roots & reduces thinning',
    url: 'https://bebodywise.com/product/hair-growth-serum-roll-on',
    weeks: '12 wks',
    plainWhy: 'Gently nudges resting hair roots back into growing mode right at your scalp.',
    pregnancySafe: false,
    ageFit: ['26-35', '36+'],
    accent: 'bg-[#DFF4FF]',
    matchTags: ['hair-scalp', 'normal', 'oily-buildup'],
  },
  {
    id: 'bw-biotin-gummies',
    brand: 'Be Bodywise',
    zone: 'hair-scalp',
    bottle: 'gummies',
    name: 'Biotin Hair Gummies (30N)',
    price: 499,
    mrp: 549,
    actives: 'Biotin, Zinc, Vitamins B12 & D',
    focus: 'Everyday hair strength & root nourishment',
    url: 'https://bebodywise.com/product/hair-health-gummies',
    weeks: '8–12 wks',
    plainWhy: 'Feeds your hair roots the everyday building blocks they need to grow back stronger.',
    pregnancySafe: true,
    isSupplement: true,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#E7F9B8]',
    matchTags: ['hair-scalp'],
  },
  {
    id: 'bw-keratin-shampoo',
    brand: 'Be Bodywise',
    zone: 'hair-scalp',
    bottle: 'wash',
    name: 'Keratin Hair Fall Control Shampoo',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: 'Keratin, Argan Oil & Biotin (Gentle Wash)',
    focus: 'Softens fragile strands & cuts wash-day breakage',
    url: 'https://bebodywise.com/product/hair-fall-control-shampoo',
    weeks: '4–6 wks',
    plainWhy: 'Cushions weak strands in the shower so less hair snaps off during washing or brushing.',
    pregnancySafe: true,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#E7F9B8]',
    matchTags: ['hair-scalp', 'hard-water'],
  },
  {
    id: 'bw-keto-shampoo',
    brand: 'Be Bodywise',
    zone: 'hair-scalp',
    bottle: 'wash',
    name: '1% Ketoconazole Anti-Dandruff Shampoo',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: '1% Ketoconazole + ZPTO',
    focus: 'Clears itchy dandruff flakes from the scalp',
    url: 'https://bebodywise.com/product/anti-dandruff-shampoo',
    weeks: '2–4 wks',
    plainWhy: 'Clears stubborn flakes and itchiness so your hair roots have a calm, clean home to grow.',
    pregnancySafe: false,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#DFF4FF]',
    matchTags: ['hair-scalp', 'dandruff-itchy'],
  },

  // --- BODY SKIN ---
  {
    id: 'bw-salicylic-body',
    brand: 'Be Bodywise',
    zone: 'body-skin',
    bottle: 'wash',
    name: '1% Salicylic Acid Body Wash (250 mL)',
    price: 329,
    mrp: 349,
    actives: '1% Salicylic Acid (BHA)',
    focus: 'Clears body acne & sweat-clogged pores',
    url: 'https://bebodywise.com/product/1-salicylic-acid-body-wash',
    weeks: '3–6 wks',
    plainWhy: 'Melts trapped sweat and oil inside pores without harsh scrubbing.',
    pregnancySafe: false,
    ageFit: ['16-25', '26-35'],
    accent: 'bg-[#FFE4DC]',
    matchTags: ['body-skin', 'body-acne'],
  },
  {
    id: 'bw-salicylic-face',
    brand: 'Be Bodywise',
    zone: 'body-skin',
    bottle: 'wash',
    name: '2% Salicylic Acid Face Wash',
    price: 232,
    mrp: 299,
    actives: '2% Salicylic Acid (BHA)',
    focus: 'Mild acne, blackheads & oily T-zone',
    url: 'https://bebodywise.com/product/2-salicylic-acid-face-wash',
    weeks: '3–6 wks',
    plainWhy: 'Keeps oily pores clear and calms recurring breakouts without leaving skin tight.',
    pregnancySafe: false,
    ageFit: ['16-25', '26-35'],
    accent: 'bg-[#E9E6FF]',
    matchTags: ['body-skin', 'body-acne'],
  },
  {
    id: 'bw-aha-bha-wash',
    brand: 'Be Bodywise',
    zone: 'body-skin',
    bottle: 'wash',
    name: '5% AHA BHA Body Wash',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: '5% AHA + BHA Smoothing Complex',
    focus: 'Smooths strawberry legs & bumpy skin texture',
    url: 'https://bebodywise.com/product/aha-bha-body-wash',
    weeks: '4–6 wks',
    plainWhy: 'Gently buffs away tiny rough bumps on arms and legs right in the shower.',
    pregnancySafe: false,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#E9E6FF]',
    matchTags: ['body-skin', 'strawberry-legs'],
  },
  {
    id: 'bw-urea-lotion',
    brand: 'Be Bodywise',
    zone: 'body-skin',
    bottle: 'lotion',
    name: '10% Urea Moisturising Body Lotion',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: '10% Urea + Skin-Soothing Ceramides',
    focus: 'Deep moisture for dry, flaky & stretching skin',
    url: 'https://bebodywise.com/product/10-urea-body-lotion',
    weeks: '2–4 wks',
    plainWhy: 'Locks moisture into dry, tight skin so it stays soft, bouncy, and comfortable all day.',
    pregnancySafe: true,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#FFF3C4]',
    matchTags: ['body-skin', 'dry-flaky', 'strawberry-legs', 'body-acne'],
  },
  {
    id: 'bw-maternity-body-care',
    brand: 'Be Bodywise',
    zone: 'body-skin',
    bottle: 'cream',
    name: 'Gentle Barrier & Stretch-Mark Body Care',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: 'Nourishing Shea, Plant Oils & Vitamin E',
    focus: 'Daily gentle hydration for sensitive & maternity skin',
    url: 'https://bebodywise.com/collections/body-care',
    weeks: 'Daily',
    plainWhy: 'Nourishes sensitive or stretching skin gently with zero harsh exfoliating acids.',
    pregnancySafe: true,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#E7F9B8]',
    matchTags: ['body-skin', 'dry-flaky', 'tan-pigmentation', 'body-acne'],
  },
  {
    id: 'bw-pigment-cream',
    brand: 'Be Bodywise',
    zone: 'body-skin',
    bottle: 'cream',
    name: 'Pigmentation Repair Cream',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: 'Kojic Acid + Alpha Arbutin + Niacinamide',
    focus: 'Fades stubborn dark patches & friction marks',
    url: 'https://bebodywise.com/product/pigmentation-repair-cream',
    weeks: '6–8 wks',
    plainWhy: 'Gradually evens out dark patches on elbows, knees, or neck without harsh bleaching.',
    pregnancySafe: false,
    ageFit: ['26-35', '36+'],
    accent: 'bg-[#FFE4DC]',
    matchTags: ['body-skin', 'tan-pigmentation'],
  },
  {
    id: 'bw-body-spf',
    brand: 'Be Bodywise',
    zone: 'body-skin',
    bottle: 'sunscreen',
    name: 'De-Tan SPF 50+ Body Sunscreen',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: 'Broad-Spectrum SPF 50+ PA++++',
    focus: 'Daily sun shield against tan & dark spots',
    url: 'https://bebodywise.com/product/body-sunscreen-spf-50',
    weeks: 'Daily',
    plainWhy: 'Protects exposed arms and legs from sun darkening so your skin stays even-toned.',
    pregnancySafe: true,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#FFF3C4]',
    matchTags: ['body-skin', 'tan-pigmentation'],
  },

  // --- UNDERARMS ---
  {
    id: 'bw-underarm-rollon',
    brand: 'Be Bodywise',
    zone: 'underarms',
    bottle: 'rollon',
    name: '4% / 6% AHA BHA Underarm Roll-On',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: '4% / 6% AHA + BHA (Alcohol-Free)',
    focus: 'All-day odor freshness & brighter underarms',
    url: 'https://bebodywise.com/product/4-aha-bha-underarm-roll-on',
    weeks: '4–6 wks',
    plainWhy: 'Stops odor-causing bacteria gently and fades dark underarm shadows without alcohol sting.',
    pregnancySafe: false,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#FFE4DC]',
    matchTags: ['underarms'],
  },
  {
    id: 'bw-gentle-underarm-care',
    brand: 'Be Bodywise',
    zone: 'underarms',
    bottle: 'lotion',
    name: 'Gentle Alcohol-Free Skin & Underarm Care',
    price: null,
    mrp: null,
    priceLabel: 'Live site pricing',
    actives: 'Acid-Free Soothing Botanicals & Barrier Care',
    focus: 'Pregnancy-gentle freshness & post-shave calm',
    url: 'https://bebodywise.com/collections/body-care',
    weeks: 'Daily',
    plainWhy: 'Keeps sensitive maternity underarm skin calm and comfortable without strong acids or harsh sprays.',
    pregnancySafe: true,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#E7F9B8]',
    matchTags: ['underarms'],
  },

  // --- SLEEP & STRESS ---
  {
    id: 'bw-magnesium-gummies',
    brand: 'Be Bodywise',
    zone: 'sleep-stress',
    bottle: 'gummies',
    name: 'Magnesium Glycinate Gummies (60N, 2-Mo)',
    price: 1398,
    mrp: 1998,
    actives: 'Magnesium Glycinate, Vitamin D3 & GABA',
    focus: 'Calmer evenings, deeper sleep & relaxed muscles',
    url: 'https://bebodywise.com/product/magnesium-glycinate-gummies-60n-2-months',
    weeks: '2–4 wks',
    plainWhy: 'Helps your body switch off evening tension so you drift into deeper, more refreshing sleep.',
    pregnancySafe: true,
    isSupplement: true,
    ageFit: ['16-25', '26-35', '36+'],
    accent: 'bg-[#FFF3C4]',
    matchTags: ['sleep-stress'],
  },
];

export const STEP_MILESTONES: StepMilestone[] = [
  { id: 'm-5k', steps: 5000, label: '5,000 Steps', baseCoins: 25, bioUnlock: 'Circulation ↑' },
  { id: 'm-8k', steps: 8000, label: '8,000 Steps', baseCoins: 50, bioUnlock: 'Stress ↓' },
  { id: 'm-10k', steps: 10000, label: '10,000 Steps', baseCoins: 80, bioUnlock: 'Full Reset' },
];

export const MOVEMENT_MISSIONS: MovementMission[] = [
  {
    id: 'mis-streak-5',
    title: 'Walk 5 Days in a Row',
    subtitle: 'Unlocks the 2x Streak Coin Multiplier & keeps daily stress steady',
    type: 'streak',
    target: 5,
    rewardCoins: 150,
    badge: 'Multi-Day Streak',
  },
  {
    id: 'mis-8k-day',
    title: 'Stress-Reset Walk (8,000 Steps)',
    subtitle: 'Helps lower daily stress hormones and supports steady energy today',
    type: 'daily-steps',
    target: 8000,
    rewardCoins: 75,
    badge: 'Daily Movement',
  },
  {
    id: 'mis-10k-peak',
    title: 'Full Energy Day (10,000 Steps)',
    subtitle: 'Maximizes your daily habit foundation for glowing results',
    type: 'daily-steps',
    target: 10000,
    rewardCoins: 120,
    badge: 'Peak Mission',
  },
  {
    id: 'mis-3-high-days',
    title: 'Hit 5,000+ Steps on 3 Days',
    subtitle: 'Builds steady movement momentum across your week',
    type: 'high-days',
    target: 3,
    rewardCoins: 110,
    badge: 'Weekly Goal',
  },
  {
    id: 'mis-post-meal',
    title: 'Post-Meal Stroll (6,000 Steps)',
    subtitle: 'Steadies energy and supports calmer skin after meals',
    type: 'daily-steps',
    target: 6000,
    rewardCoins: 60,
    badge: 'Easy Win',
  },
];

export const REWARD_STORE: RewardItem[] = [
  { id: 'r1', title: '₹150 Off Be Bodywise', subtitle: 'Redeemable on any routine pick', cost: 250, code: 'VEDA150', color: 'bg-[#D4F76E]' },
  { id: 'r2', title: '₹350 Off 3-Month Kit', subtitle: 'Stackable on routine combos', cost: 500, code: 'VEDA350', color: 'bg-[#FFD84D]' },
  { id: 'r3', title: 'Free Mini Trial Pack', subtitle: 'Try gentle picks before full-size', cost: 800, code: 'VEDAKIT', color: 'bg-[#C9C5FF]' },
];

export function isMaternityStage(status: PregnancyStatus): boolean {
  return status === 'Pregnant' || status === 'Postpartum / Breastfeeding';
}

export function getAgeBracket(age: number): AgeBracket {
  if (age <= 25) return '16-25';
  if (age <= 35) return '26-35';
  return '36+';
}

export function getStreakMultiplier(streakDays: number): number {
  if (streakDays >= 5) return 2;
  if (streakDays >= 3) return 1.5;
  return 1;
}

export function getZoneLabel(zone: TargetZone): string {
  return TARGET_ZONES.find((z) => z.id === zone)?.label || 'Hair Fall & Scalp';
}

export function getSelectedZones(profile: UserProfile): TargetZone[] {
  return Array.isArray(profile.targetZones) && profile.targetZones.length > 0
    ? profile.targetZones
    : [profile.targetZone];
}

export function getRecommendedProducts(
  profile: UserProfile,
  activeZone: TargetZone
): StoreProduct[] {
  const maternity = isMaternityStage(profile.pregnancyStatus);
  const bracket = getAgeBracket(profile.age);

  const pool = STORE_CATALOG.filter(
    (p) => p.zone === activeZone && (!maternity || p.pregnancySafe)
  );

  const scored = pool.map((p) => {
    let score = p.ageFit.includes(bracket) ? 2 : 0;

    if (activeZone === 'hair-scalp') {
      if (profile.hairScalp.scalpCondition === 'dandruff-itchy' && p.id === 'bw-keto-shampoo') score += 5;
      if (profile.hairScalp.hardWater === 'yes' && p.id === 'bw-keratin-shampoo') score += 4;
      if (!maternity && bracket !== '16-25' && p.id === 'bw-hair-rollon') score += 4;
      if (p.id === 'bw-biotin-gummies') score += 3;
      if (maternity && p.id === 'bw-keratin-shampoo') score += 5;
    } else if (activeZone === 'body-skin') {
      const issues = profile.bodySkin.primaryIssues || ['body-acne'];
      issues.forEach((iss) => {
        if (p.matchTags.includes(iss)) score += 4;
      });
      if (bracket === '36+' && p.id === 'bw-urea-lotion') score += 3;
      if (maternity && p.id === 'bw-urea-lotion') score += 4;
    } else if (activeZone === 'underarms') {
      score += 4;
    } else if (activeZone === 'sleep-stress') {
      score += 4;
    }

    return { product: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 2).map((s) => s.product);
}

export function getEli5Breakdown(
  profile: UserProfile,
  activeZone: TargetZone
): { headline: string; body: string } {
  const maternity = isMaternityStage(profile.pregnancyStatus);
  const bracket = getAgeBracket(profile.age);

  if (activeZone === 'hair-scalp') {
    if (maternity) {
      return {
        headline: 'Your hair roots are riding a natural hormone wave.',
        body: `Think of your hair roots like tiny plants adjusting to big ${profile.pregnancyStatus === 'Pregnant' ? 'pregnancy' : 'postpartum'} hormone shifts. Extra strands can loosen temporarily when sleep runs short, which is totally common at this stage. Be extra gentle in the shower, nourish your roots from within, and they naturally bounce back stronger.`,
      };
    }
    const ageNuance =
      bracket === '16-25'
        ? 'At your age, late nights and exam or work stress are the #1 trigger.'
        : bracket === '26-35'
        ? 'In your late 20s and 30s, daily stress and hormone shifts hit hair roots first.'
        : 'In your late 30s and beyond, roots simply need gentler care and steady nourishment to stay thick.';
    return {
      headline: 'Your hair roots are hitting the pause button too early.',
      body: `Think of your hair roots like tiny plants. When you're stressed or running low on sleep, your body hits a little panic button that tells healthy hair to let go too early. ${ageNuance} Calm that stress signal and feed the roots, and they grow right back stronger.`,
    };
  }

  if (activeZone === 'body-skin') {
    if (maternity) {
      return {
        headline: 'Your skin barrier is working overtime right now.',
        body: 'Picture your skin like a soft brick wall holding moisture inside. During pregnancy and nursing, skin stretches and dries out much faster, making it extra sensitive to hot water or strong acids. Skip harsh scrubs, lock in rich gentle moisture after warm showers, and your skin stays calm and comfortable.',
      };
    }
    const ageNuance =
      bracket === '16-25'
        ? 'Right now your skin produces more natural oil, so sweat and friction clog pores quickly.'
        : bracket === '26-35'
        ? 'Busy days, sweat, and hot showers quietly weaken your moisture shield and leave rough bumps or marks.'
        : 'Skin naturally loses moisture faster now, so sealing in hydration matters just as much as gentle cleansing.';
    return {
      headline: 'Trapped sweat and dry spots are tiring out your skin shield.',
      body: `Think of your top layer of skin like a cozy raincoat that keeps water in and irritation out. ${ageNuance} Switch to lukewarm showers, clear pores gently, and seal in moisture right after you towel off.`,
    };
  }

  if (activeZone === 'underarms') {
    if (maternity) {
      return {
        headline: 'Gentle care beats harsh sprays right now.',
        body: 'Hormone shifts during pregnancy and nursing can make underarm skin more sensitive and prone to sweat odor. Strong alcohol sprays and frequent shaving irritate that delicate skin and cause dark shadows. Keep the area clean, dry, and soothed with gentle alcohol-free care instead.',
      };
    }
    return {
      headline: 'Odor and darkening come from irritated skin, not just sweat.',
      body: 'Sweat itself barely smells — odor only starts when everyday skin bacteria wake up in a warm spot, and alcohol sprays or rough shaving make thin underarm skin turn darker in self-defense. Swap harsh sprays for a gentle alcohol-free roll-on, and both smell and dark shadows fade together.',
    };
  }

  if (maternity) {
    return {
      headline: 'Your body is running on high alert — and deserves gentler rest.',
      body: 'When your body is nurturing a baby or recovering postpartum, interrupted nights keep your daytime alert signal humming even when you want to rest. Dim lights early, take an easy daytime walk, and check with your doctor about gentle evening magnesium support to help your muscles unwind.',
    };
  }
  return {
    headline: 'Your evening stress alarm is drowning out your sleep switch.',
    body: `Think of your body like a dimmer switch: morning light turns energy up, and quiet evenings turn sleep on. At age ${profile.age}, packed schedules and late phone scrolling keep your alert signal switched on past bedtime. A short daily walk and a calm screen-free wind-down flip that sleep switch back smoothly.`,
  };
}

export function getSimpleDailyRoutine(
  profile: UserProfile,
  activeZone: TargetZone
): DailyRoutineStep[] {
  const maternity = isMaternityStage(profile.pregnancyStatus);
  const bracket = getAgeBracket(profile.age);

  if (activeZone === 'hair-scalp') {
    return [
      {
        period: 'Morning',
        action: maternity
          ? 'Wash gently with Keratin Shampoo (lukewarm water) and pat hair dry instead of rough towel rubbing.'
          : profile.hairScalp.scalpCondition === 'dandruff-itchy'
          ? 'Use anti-dandruff wash 2–3× a week to keep flakes away, and take 1 Biotin Hair Gummy after breakfast.'
          : 'Take 1 Biotin Hair Gummy with breakfast and detangle gently with a wide-tooth comb.',
      },
      {
        period: 'Daytime Habit',
        action: 'Take a brisk 20–30 min walk to help lower daily stress hormones and steady blood sugar — both help prevent stress-triggered shedding.',
      },
      {
        period: 'Night',
        action: maternity
          ? 'Give yourself a gentle 2-minute fingertip scalp massage and aim for steady rest whenever you can.'
          : bracket === '16-25'
          ? 'Step away from bright screens 45–60 mins before bed so melatonin rises on time and protects deep overnight sleep.'
          : 'Roll your Hair Growth Serum onto clean scalp spots and aim for 7+ hours of sleep.',
      },
    ];
  }

  if (activeZone === 'body-skin') {
    return [
      {
        period: 'Morning',
        action: maternity
          ? 'Take a warm (not steaming) shower and apply gentle body lotion onto slightly damp skin right away.'
          : 'Rinse with your matched Be Bodywise wash in lukewarm water, then apply De-Tan SPF 50+ on exposed arms.',
      },
      {
        period: 'Daytime Habit',
        action: 'Sip water steadily and change out of sweaty clothes quickly after walks so pores stay clear.',
      },
      {
        period: 'Night',
        action: maternity
          ? 'Smooth nourishing body lotion over dry or stretching areas before bed to lock in overnight comfort.'
          : 'Moisturize dry or rough spots with 10% Urea Lotion and skip hot late-night showers.',
      },
    ];
  }

  if (activeZone === 'underarms') {
    return [
      {
        period: 'Morning',
        action: maternity
          ? 'Pat underarms completely dry after a gentle wash and apply soothing alcohol-free care.'
          : 'Pat underarms completely dry after showering and swipe on your alcohol-free AHA BHA Roll-On.',
      },
      {
        period: 'Daytime Habit',
        action: 'Wear breathable cotton tops during warm hours and skip spraying alcohol perfumes straight onto skin.',
      },
      {
        period: 'Night',
        action: 'Rinse off sweat gently before bed and moisturize if you shaved recently so skin stays smooth.',
      },
    ];
  }

  return [
    {
      period: 'Morning',
      action: 'Step into natural daylight for 5–10 minutes within an hour of waking to set your body clock.',
    },
    {
      period: 'Daytime Habit',
      action: 'Take a steady 5k–8k step walk during the day — movement naturally clears out built-up stress tension.',
    },
    {
      period: 'Night',
      action: maternity
        ? 'Dim screens 45 minutes before bed and stretch lightly (check with your doctor before adding Magnesium Gummies).'
        : 'Take Magnesium Glycinate Gummies 45 minutes before bed and park your phone across the room.',
    },
  ];
}

export function getPlainStarterPrompts(
  profile: UserProfile,
  activeZone: TargetZone
): string[] {
  const maternity = isMaternityStage(profile.pregnancyStatus);

  if (maternity) {
    return [
      'What is safe for me right now?',
      'Why is this happening during this stage?',
      'Give me an easy 2-minute routine',
      'Can walking really help?',
    ];
  }

  if (activeZone === 'hair-scalp') {
    return [
      'Why is my hair falling out?',
      'How long till I see results?',
      'What should I do first?',
      'Does walking really help hair?',
    ];
  }

  if (activeZone === 'body-skin') {
    return [
      'Why do bumps keep coming back?',
      'Are hot showers hurting my skin?',
      'Which product should I start with?',
      'How fast does skin smooth out?',
    ];
  }

  if (activeZone === 'underarms') {
    return [
      'Why do underarms get darker?',
      'Why skip alcohol sprays?',
      'How do roll-ons stop odor?',
      'Can I use it after shaving?',
    ];
  }

  return [
    'Why am I still tired at night?',
    'How do I calm evening stress?',
    'Do magnesium gummies make me groggy?',
    'How do steps help me sleep?',
  ];
}
