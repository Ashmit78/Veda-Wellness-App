import { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';
import VedaFace from './VedaFace';
import WellnessBackdrop from './WellnessBackdrop';
import {
  TARGET_ZONES,
  MEDS_CONTEXT_OPTIONS,
  PREGNANCY_OPTIONS,
  GENDER_OPTIONS,
  type BodySkinIssue,
  type GenderOption,
  type PregnancyStatus,
  type TargetZone,
  type UserProfile,
} from '../data/vedaData';

interface Props {
  onComplete: (profile: UserProfile) => void;
}

type StepId = 'welcome' | 'basics' | 'gender' | 'pregnancy' | 'zones' | 'checkin' | 'meds';

export default function WelcomeGate({ onComplete }: Props) {
  const [step, setStep] = useState<StepId>('welcome');
  const [diagIndex, setDiagIndex] = useState<number>(0);
  const [ageInput, setAgeInput] = useState<string>('');
  const [ageError, setAgeError] = useState<string | null>(null);
  const [genderPicked, setGenderPicked] = useState<boolean>(false);
  const [pregnancyPicked, setPregnancyPicked] = useState<boolean>(false);

  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    age: 24,
    gender: 'Female',
    pregnancyStatus: 'Not pregnant',
    targetZone: 'hair-scalp',
    targetZones: ['hair-scalp'],
    underarms: {
      showerFreq: 1,
      geneticOdor: 'unsure',
      deoType: 'alcohol-spray',
      shaveIrritation: 'occasional',
    },
    bodySkin: {
      primaryIssues: ['body-acne'],
      exfoliationFreq: 'never',
      hotShowerHabit: 'hot',
      sweatHumidity: 'moderate',
    },
    hairScalp: {
      sleepHours: 6,
      stressLevel: 7,
      scalpCondition: 'dandruff-itchy',
      washFreq: '3-4x-week',
      hardWater: 'unsure',
    },
    sleepStress: {
      scheduleConsistency: 'shifts-1-2h',
      stressLevel: 7,
      screenTimeNight: '30-90m',
      fatigueTension: 'few-times-week',
    },
    medsContext: [],
  });

  const flowSteps: StepId[] =
    profile.gender === 'Female'
      ? ['basics', 'gender', 'pregnancy', 'zones', 'checkin', 'meds']
      : ['basics', 'gender', 'zones', 'checkin', 'meds'];

  const currentStepNumber = step === 'welcome' ? 0 : flowSteps.indexOf(step) + 1;
  const totalSteps = flowSteps.length;
  const progressPct = currentStepNumber > 0 ? Math.round((currentStepNumber / totalSteps) * 100) : 0;

  const handleBasicsNext = () => {
    const parsed = parseInt(ageInput.trim(), 10);
    if (!Number.isFinite(parsed) || parsed < 16 || parsed > 80) {
      setAgeError('Please enter a valid age between 16 and 80 so we can tailor your advice safely.');
      return;
    }
    setAgeError(null);
    setProfile((prev) => ({ ...prev, age: parsed }));
    setStep('gender');
  };

  const handleGenderNext = () => {
    if (!genderPicked) return;
    if (profile.gender === 'Female') {
      setStep('pregnancy');
    } else {
      setProfile((prev) => ({ ...prev, pregnancyStatus: 'Not pregnant' }));
      setStep('zones');
    }
  };

  const toggleZone = (zoneId: TargetZone) => {
    setProfile((prev) => {
      const exists = prev.targetZones.includes(zoneId);
      if (exists && prev.targetZones.length === 1) return prev;
      const nextZones = exists
        ? prev.targetZones.filter((z) => z !== zoneId)
        : [...prev.targetZones, zoneId];
      return {
        ...prev,
        targetZones: nextZones,
        targetZone: nextZones[0],
      };
    });
  };

  const toggleBodyIssue = (issue: BodySkinIssue) => {
    setProfile((prev) => {
      const current = prev.bodySkin.primaryIssues;
      const exists = current.includes(issue);
      if (exists && current.length === 1) return prev;
      const next = exists ? current.filter((i) => i !== issue) : [...current, issue];
      return {
        ...prev,
        bodySkin: { ...prev.bodySkin, primaryIssues: next },
      };
    });
  };

  const toggleMed = (label: string) => {
    setProfile((prev) => {
      if (label === 'None right now') {
        return { ...prev, medsContext: ['None right now'] };
      }
      const withoutNone = prev.medsContext.filter((x) => x !== 'None right now');
      const exists = withoutNone.includes(label);
      return {
        ...prev,
        medsContext: exists
          ? withoutNone.filter((x) => x !== label)
          : [...withoutNone, label],
      };
    });
  };

  const finishOnboarding = (skipMeds = false) => {
    onComplete({
      ...profile,
      name: profile.name.trim() || 'Friend',
      pregnancyStatus: profile.gender === 'Female' ? profile.pregnancyStatus : 'Not pregnant',
      targetZone: profile.targetZones[0] || 'hair-scalp',
      medsContext: skipMeds ? [] : profile.medsContext.filter((x) => x !== 'None right now'),
    });
  };

  const activeDiagZone = profile.targetZones[diagIndex] || profile.targetZones[0];
  const hasMoreDiagZones = diagIndex < profile.targetZones.length - 1;

  return (
    <div className="relative min-h-screen w-full text-[#18181B] flex items-center justify-center px-4 sm:px-6 py-4">
      <WellnessBackdrop />

      {/* Compact Framed Showcase Box (~800px wide, fits viewport with zero scroll) */}
      <div className="relative z-10 w-full max-w-[800px] rounded-2xl border-2 border-[#18181B] bg-[#FDFBF5] shadow-[0_20px_50px_rgba(24,24,27,0.11)] overflow-hidden">
        {/* Top Minimal Browser Strip (o o o) */}
        <div className="h-7 px-3.5 bg-[#FAF6EE] border-b-2 border-[#18181B] flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border-[1.5px] border-[#18181B]" />
          <span className="w-2.5 h-2.5 rounded-full border-[1.5px] border-[#18181B]" />
          <span className="w-2.5 h-2.5 rounded-full border-[1.5px] border-[#18181B]" />
        </div>

        {/* Inner App Header */}
        <header className="px-5 sm:px-7 py-2.5 bg-[#FDFBF5] border-b-2 border-[#18181B] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <VedaFace mood={step === 'meds' ? 'proud' : 'chill'} size="sm" />
            <span className="font-display font-bold text-2xl leading-none tracking-tight">
              Veda
            </span>
            {step !== 'welcome' && (
              <span className="font-display text-xs font-semibold bg-[#FFD8C4] text-[#18181B] px-3 py-0.5 rounded-full ml-1">
                Be Bodywise
              </span>
            )}
          </div>

          {step === 'welcome' ? (
            <span className="font-display text-xs sm:text-sm font-semibold bg-[#FFD8C4] text-[#18181B] px-3.5 py-1 rounded-full">
              Be Bodywise
            </span>
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="font-display text-xs font-semibold text-zinc-700">
                Step {currentStepNumber} of {totalSteps}
              </span>
              <div className="w-20 sm:w-24 h-2.5 bg-white border-2 border-[#18181B] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D9FA7A] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </header>

        {/* Inner Canvas with Soft Pastel Glows — Compact Height (~380-420px) */}
        <main className="relative px-4 sm:px-8 py-12 sm:py-14 min-h-[360px] sm:min-h-[390px] flex items-center justify-center overflow-hidden bg-[#FDFBF5]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-[10%] w-52 h-52 rounded-full bg-[#D9FA7A]/45 blur-[55px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 right-[12%] w-48 h-48 rounded-full bg-[#FFBBA3]/38 blur-[58px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-[16%] w-52 h-44 rounded-full bg-[#D2CDFF]/45 blur-[58px]"
          />

          {/* WELCOME */}
          {step === 'welcome' && (
            <section
              key="step-welcome"
              className="animate-step-in relative z-10 w-full max-w-[490px] text-center"
            >
              <div className="relative bg-white rounded-[1.75rem] shadow-[0_18px_42px_rgba(24,24,27,0.09)] px-6 sm:px-10 pt-12 sm:pt-14 pb-10 sm:pb-11">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                  <VedaFace mood="chill" size="lg" className="animate-float" />
                </div>

                <div className="space-y-2.5">
                  <span className="inline-block font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#18181B]/75">
                    Meet Veda
                  </span>

                  <h1 className="font-display text-3xl sm:text-[2.5rem] font-bold leading-[1.14] text-[#18181B]">
                    Your body&apos;s been trying
                    <br />
                    to{' '}
                    <span className="bg-[#D9FA7A] border-2 border-[#18181B] px-2.5 py-0.5 rounded-xl inline-block leading-[1.03] mx-0.5">
                      tell you
                    </span>{' '}
                    something.
                  </h1>

                  <p className="text-sm sm:text-[15px] text-[#18181B]/85 max-w-[360px] mx-auto leading-relaxed pt-0.5">
                    Before guessing another shelf of fixes, let&apos;s understand what&apos;s really going on with your skin, hair, and sleep.
                  </p>
                </div>

                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2">
                  <button
                    onClick={() => setStep('basics')}
                    className="tactile-btn bg-[#D9FA7A] text-[#18181B] font-display font-bold px-6 py-2 rounded-xl inline-flex items-center gap-2 text-sm sm:text-base whitespace-nowrap"
                  >
                    <span>Let&apos;s Decode It</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* STEP 1: Name & Required Age */}
          {step === 'basics' && (
            <section key="step-basics" className="animate-step-in relative z-10 w-full max-w-[500px]">
              <div className="relative bg-white rounded-[1.75rem] shadow-[0_18px_42px_rgba(24,24,27,0.09)] px-6 sm:px-9 pt-12 sm:pt-14 pb-10 space-y-4">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                  <VedaFace mood="chill" size="lg" className="animate-float" />
                </div>

                <div className="text-center space-y-1">
                  <span className="inline-block font-display text-xs font-semibold bg-[#DDF5D5] text-[#18181B] px-3 py-0.5 rounded-full">
                    About You · Required
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                    Let&apos;s start with the basics.
                  </h1>
                  <p className="text-sm text-zinc-600 max-w-sm mx-auto">
                    Your age helps us match gentler habits and the right Be Bodywise picks for your stage of life.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-left">
                  <div>
                    <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      autoFocus
                      placeholder="What should Veda call you?"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full bg-white border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none focus:bg-[#FAF6EE]"
                    />
                  </div>

                  <div>
                    <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                      Your Age <span className="text-red-600">* (16–80)</span>
                    </label>
                    <input
                      type="number"
                      min={16}
                      max={80}
                      inputMode="numeric"
                      placeholder="e.g. 24"
                      value={ageInput}
                      onChange={(e) => {
                        setAgeInput(e.target.value);
                        if (ageError) setAgeError(null);
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleBasicsNext()}
                      className="w-full bg-white border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none focus:bg-[#FAF6EE]"
                    />
                  </div>
                </div>

                {ageError && (
                  <p className="text-xs font-semibold text-red-700 bg-[#FFE4DC] border border-[#18181B] rounded-xl px-3 py-2 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{ageError}</span>
                  </p>
                )}

                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('welcome')}
                    className="tactile-btn bg-white font-display font-bold px-5 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={handleBasicsNext}
                    className="tactile-btn bg-[#D9FA7A] font-display font-bold px-6 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* STEP 2: Gender */}
          {step === 'gender' && (
            <section key="step-gender" className="animate-step-in relative z-10 w-full max-w-[500px]">
              <div className="relative bg-white rounded-[1.75rem] shadow-[0_18px_42px_rgba(24,24,27,0.09)] px-6 sm:px-9 pt-12 sm:pt-14 pb-10 space-y-4">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                  <VedaFace mood="chill" size="lg" className="animate-float" />
                </div>

                <div className="text-center space-y-1">
                  <span className="inline-block font-display text-xs font-semibold bg-[#E9E6FF] text-[#18181B] px-3 py-0.5 rounded-full">
                    Biological Context
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                    What&apos;s your gender{profile.name.trim() ? `, ${profile.name.trim()}` : ''}?
                  </h1>
                  <p className="text-sm text-zinc-600 max-w-sm mx-auto">
                    So we only ask relevant health questions and keep recommendations accurate.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {GENDER_OPTIONS.map((g) => {
                    const active = genderPicked && profile.gender === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setGenderPicked(true);
                          setProfile((prev) => ({
                            ...prev,
                            gender: g as GenderOption,
                            pregnancyStatus: g === 'Female' ? prev.pregnancyStatus : 'Not pregnant',
                          }));
                        }}
                        className={`px-4 py-2.5 rounded-xl border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] font-display font-semibold text-sm flex items-center justify-between transition ${
                          active ? 'bg-[#D9FA7A] -translate-y-0.5' : 'bg-white hover:bg-[#FAF6EE]'
                        }`}
                      >
                        <span className="mx-auto">{g}</span>
                        {active && (
                          <span className="w-5 h-5 rounded-full bg-[#18181B] text-[#D9FA7A] flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('basics')}
                    className="tactile-btn bg-white font-display font-bold px-5 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={!genderPicked}
                    onClick={handleGenderNext}
                    className="tactile-btn bg-[#D9FA7A] font-display font-bold px-6 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* STEP 3 (CONDITIONAL): Pregnancy / Nursing Status */}
          {step === 'pregnancy' && (
            <section key="step-pregnancy" className="animate-step-in relative z-10 w-full max-w-[520px]">
              <div className="relative bg-white rounded-[1.75rem] shadow-[0_18px_42px_rgba(24,24,27,0.09)] px-6 sm:px-9 pt-12 sm:pt-14 pb-10 space-y-4">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                  <VedaFace mood="chill" size="lg" className="animate-float" />
                </div>

                <div className="text-center space-y-1">
                  <span className="inline-flex items-center gap-1 font-display text-xs font-semibold bg-[#DDF5D5] text-[#18181B] px-3 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3" /> Safety First · Required
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                    Are you pregnant or nursing right now?
                  </h1>
                  <p className="text-sm text-zinc-600 max-w-md mx-auto">
                    Some skincare and hair ingredients are best avoided during pregnancy. We automatically filter them out for you.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {PREGNANCY_OPTIONS.map((opt) => {
                    const active = pregnancyPicked && profile.pregnancyStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setPregnancyPicked(true);
                          setProfile({ ...profile, pregnancyStatus: opt.value as PregnancyStatus });
                        }}
                        className={`px-4 py-2.5 rounded-xl border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] font-display font-semibold text-sm flex items-center justify-between gap-2 transition ${
                          active ? 'bg-[#D9FA7A] -translate-y-0.5' : 'bg-white hover:bg-[#FAF6EE]'
                        }`}
                      >
                        <span className={active ? '' : 'mx-auto'}>{opt.value}</span>
                        {active && (
                          <span className="w-5 h-5 rounded-full bg-[#18181B] text-[#D9FA7A] flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('gender')}
                    className="tactile-btn bg-white font-display font-bold px-5 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={!pregnancyPicked}
                    onClick={() => setStep('zones')}
                    className="tactile-btn bg-[#D9FA7A] font-display font-bold px-6 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* FOCUS AREAS */}
          {step === 'zones' && (
            <section key="step-zones" className="animate-step-in relative z-10 w-full max-w-[560px]">
              <div className="relative bg-white rounded-[1.75rem] shadow-[0_18px_42px_rgba(24,24,27,0.09)] px-6 sm:px-8 pt-12 pb-10 space-y-4">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                  <VedaFace mood="chill" size="lg" className="animate-float" />
                </div>

                <div className="text-center space-y-1">
                  <span className="inline-block font-display text-xs font-semibold bg-[#D9FA7A] border border-[#18181B] px-3 py-0.5 rounded-full">
                    Focus Areas · {profile.targetZones.length} selected
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                    What would you love help with?
                  </h1>
                  <p className="text-sm text-zinc-600 max-w-md mx-auto">
                    Pick one or more areas — we&apos;ll keep your plan clear, simple, and tailored to you.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {TARGET_ZONES.map((z) => {
                    const active = profile.targetZones.includes(z.id);
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => toggleZone(z.id)}
                        className={`p-3 rounded-xl border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] text-left transition flex flex-col justify-between gap-1 ${
                          active ? `${z.accent} -translate-y-0.5` : 'bg-white hover:bg-[#FAF6EE]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg leading-none">{z.emoji}</span>
                          <span
                            className={`w-5 h-5 rounded-full border-2 border-[#18181B] flex items-center justify-center transition ${
                              active ? 'bg-[#18181B] text-[#D9FA7A]' : 'bg-white'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                          </span>
                        </div>
                        <div>
                          <p className="font-display font-bold text-base leading-tight">{z.label}</p>
                          <p className="text-xs text-zinc-700 mt-0.5">{z.subtitle}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(profile.gender === 'Female' ? 'pregnancy' : 'gender')}
                    className="tactile-btn bg-white font-display font-bold px-5 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDiagIndex(0);
                      setStep('checkin');
                    }}
                    className="tactile-btn bg-[#D9FA7A] font-display font-bold px-6 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    Continue ({profile.targetZones.length}) <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* QUICK CHECK-IN */}
          {step === 'checkin' && (
            <section
              key={`step-checkin-${activeDiagZone}`}
              className="animate-step-in relative z-10 w-full max-w-[560px]"
            >
              <div className="relative bg-white rounded-[1.75rem] shadow-[0_18px_42px_rgba(24,24,27,0.09)] px-6 sm:px-8 pt-12 pb-10 space-y-4">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                  <VedaFace mood="curious" size="lg" className="animate-float" />
                </div>

                {profile.targetZones.length > 1 && (
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {profile.targetZones.map((zId, idx) => {
                      const meta = TARGET_ZONES.find((z) => z.id === zId);
                      const isCurrent = idx === diagIndex;
                      return (
                        <button
                          key={zId}
                          type="button"
                          onClick={() => setDiagIndex(idx)}
                          className={`px-3 py-0.5 rounded-full font-display text-xs font-semibold border-2 border-[#18181B] transition flex items-center gap-1.5 ${
                            isCurrent
                              ? 'bg-[#18181B] text-[#D9FA7A]'
                              : idx < diagIndex
                              ? 'bg-[#E7F9B8]'
                              : 'bg-white'
                          }`}
                        >
                          <span>{meta?.emoji}</span>
                          <span>{meta?.shortLabel}</span>
                          {idx < diagIndex && <Check className="w-3 h-3" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="text-center space-y-1">
                  <span className="font-display text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Quick Check-In ({diagIndex + 1}/{profile.targetZones.length}) ·{' '}
                    {TARGET_ZONES.find((z) => z.id === activeDiagZone)?.label}
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                    Tell us what day-to-day feels like.
                  </h1>
                </div>

                {activeDiagZone === 'underarms' && (
                  <div className="space-y-3.5">
                    <div>
                      <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                        What do you usually use?
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'alcohol-spray', label: 'Perfume / Spray' },
                          { id: 'roll-on', label: 'Roll-On' },
                          { id: 'none', label: 'Nothing right now' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                underarms: {
                                  ...profile.underarms,
                                  deoType: opt.id as UserProfile['underarms']['deoType'],
                                },
                              })
                            }
                            className={`py-2 px-2 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                              profile.underarms.deoType === opt.id ? 'bg-[#C9C5FF]' : 'bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                        Shaving or Waxing Irritation?
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'frequent', label: 'Often bumpy' },
                          { id: 'occasional', label: 'Sometimes' },
                          { id: 'none', label: 'Rarely / Never' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                underarms: {
                                  ...profile.underarms,
                                  shaveIrritation: opt.id as UserProfile['underarms']['shaveIrritation'],
                                },
                              })
                            }
                            className={`py-2 px-2 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                              profile.underarms.shaveIrritation === opt.id ? 'bg-[#D9FA7A]' : 'bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeDiagZone === 'body-skin' && (
                  <div className="space-y-3.5">
                    <div>
                      <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                        Pick what bothers your skin most (Select all that apply)
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'body-acne' as const, label: 'Body Acne' },
                          { id: 'strawberry-legs' as const, label: 'Strawberry Legs' },
                          { id: 'dry-flaky' as const, label: 'Dry / Flaky Skin' },
                          { id: 'tan-pigmentation' as const, label: 'Tan / Dark Patches' },
                        ].map((opt) => {
                          const active = profile.bodySkin.primaryIssues.includes(opt.id);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => toggleBodyIssue(opt.id)}
                              className={`py-2 px-3 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-between ${
                                active ? 'bg-[#E9E6FF]' : 'bg-white'
                              }`}
                            >
                              <span>{opt.label}</span>
                              {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                        Typical Shower Water Temperature
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'cool-warm', label: 'Cool / Warm' },
                          { id: 'hot', label: 'Hot' },
                          { id: 'very-hot', label: 'Very Hot' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                bodySkin: {
                                  ...profile.bodySkin,
                                  hotShowerHabit: opt.id as UserProfile['bodySkin']['hotShowerHabit'],
                                },
                              })
                            }
                            className={`py-2 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                              profile.bodySkin.hotShowerHabit === opt.id ? 'bg-[#FFE4DC]' : 'bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeDiagZone === 'hair-scalp' && (
                  <div className="space-y-3.5">
                    <div>
                      <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                        How does your scalp usually feel?
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'dandruff-itchy', label: 'Flaky / Itchy' },
                          { id: 'oily-buildup', label: 'Oily Quickly' },
                          { id: 'normal', label: 'Mostly Normal' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                hairScalp: {
                                  ...profile.hairScalp,
                                  scalpCondition: opt.id as UserProfile['hairScalp']['scalpCondition'],
                                },
                              })
                            }
                            className={`py-2 px-2 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                              profile.hairScalp.scalpCondition === opt.id ? 'bg-[#D9FA7A]' : 'bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                        Hard water at home?
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'yes', label: 'Yes' },
                          { id: 'unsure', label: 'Not sure' },
                          { id: 'no', label: 'No, soft water' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                hairScalp: {
                                  ...profile.hairScalp,
                                  hardWater: opt.id as UserProfile['hairScalp']['hardWater'],
                                },
                              })
                            }
                            className={`py-2 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                              profile.hairScalp.hardWater === opt.id ? 'bg-[#FFD84D]' : 'bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeDiagZone === 'sleep-stress' && (
                  <div className="space-y-3.5">
                    <div>
                      <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                        How steady is your bedtime?
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'consistent', label: 'Pretty steady' },
                          { id: 'shifts-1-2h', label: 'Shifts 1–2 hrs' },
                          { id: 'erratic', label: 'All over the place' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                sleepStress: {
                                  ...profile.sleepStress,
                                  scheduleConsistency:
                                    opt.id as UserProfile['sleepStress']['scheduleConsistency'],
                                },
                              })
                            }
                            className={`py-2 px-2 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                              profile.sleepStress.scheduleConsistency === opt.id
                                ? 'bg-[#FFF3C4]'
                                : 'bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                        Phone or laptop right before bed?
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'under-30m', label: 'Rarely' },
                          { id: '30-90m', label: '30–90 mins' },
                          { id: '2h-plus', label: '2+ hours' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                sleepStress: {
                                  ...profile.sleepStress,
                                  screenTimeNight:
                                    opt.id as UserProfile['sleepStress']['screenTimeNight'],
                                },
                              })
                            }
                            className={`py-2 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                              profile.sleepStress.screenTimeNight === opt.id
                                ? 'bg-[#C9C5FF]'
                                : 'bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => (diagIndex > 0 ? setDiagIndex((i) => i - 1) : setStep('zones'))}
                    className="tactile-btn bg-white font-display font-bold px-5 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => (hasMoreDiagZones ? setDiagIndex((i) => i + 1) : setStep('meds'))}
                    className="tactile-btn bg-[#D9FA7A] font-display font-bold px-6 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {hasMoreDiagZones
                      ? `Next: ${TARGET_ZONES.find((z) => z.id === profile.targetZones[diagIndex + 1])?.shortLabel}`
                      : 'Continue'}{' '}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* OPTIONAL MEDS */}
          {step === 'meds' && (
            <section key="step-meds" className="animate-step-in relative z-10 w-full max-w-[500px]">
              <div className="relative bg-white rounded-[1.75rem] shadow-[0_18px_42px_rgba(24,24,27,0.09)] px-6 sm:px-9 pt-12 sm:pt-14 pb-10 space-y-4">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                  <VedaFace mood="proud" size="lg" className="animate-float" />
                </div>

                <div className="text-center space-y-1">
                  <div className="flex items-center justify-center gap-3">
                    <span className="font-display text-xs font-semibold bg-[#FFF3C4] text-[#18181B] px-3 py-0.5 rounded-full">
                      Optional Context
                    </span>
                    <button
                      type="button"
                      onClick={() => finishOnboarding(true)}
                      className="text-xs font-semibold underline text-zinc-500 hover:text-[#18181B]"
                    >
                      Skip for now
                    </button>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                    Taking any daily vitamins or meds?
                  </h1>
                  <p className="text-sm text-zinc-600">
                    Helps Veda keep suggestions thoughtful and safe.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {MEDS_CONTEXT_OPTIONS.filter(
                    (med) => profile.gender === 'Female' || med !== 'Prenatal vitamins'
                  ).map((med) => {
                    const selected = profile.medsContext.includes(med);
                    return (
                      <button
                        key={med}
                        type="button"
                        onClick={() => toggleMed(med)}
                        className={`px-3.5 py-2 rounded-xl font-display text-xs font-semibold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center gap-1.5 transition ${
                          selected ? 'bg-[#D9FA7A]' : 'bg-white hover:bg-[#FAF6EE]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        <span>{med}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDiagIndex(profile.targetZones.length - 1);
                      setStep('checkin');
                    }}
                    className="tactile-btn bg-white font-display font-bold px-5 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => finishOnboarding(false)}
                    className="tactile-btn bg-[#D9FA7A] font-display font-bold px-6 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>See My Plan</span>
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
