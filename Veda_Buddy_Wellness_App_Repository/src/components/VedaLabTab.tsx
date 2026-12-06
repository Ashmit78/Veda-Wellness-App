import { useState, useRef, useEffect } from 'react';
import {
  Send,
  ExternalLink,
  Sparkles,
  ShieldCheck,
  Sun,
  Footprints,
  Moon,
  Gift,
  ArrowRight,
  Pencil,
  X,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import VedaFace from './VedaFace';
import BioVisualDiagram from './BioVisualDiagram';
import ProductBottleArt from './ProductBottleArt';
import {
  TARGET_ZONES,
  PREGNANCY_OPTIONS,
  GENDER_OPTIONS,
  getSelectedZones,
  getZoneLabel,
  getRecommendedProducts,
  getEli5Breakdown,
  getSimpleDailyRoutine,
  getPlainStarterPrompts,
  isMaternityStage,
  type GenderOption,
  type PregnancyStatus,
  type TargetZone,
  type UserProfile,
} from '../data/vedaData';

interface Props {
  profile: UserProfile;
  verifiedSteps: number;
  streakDays: number;
  welcomeSurpriseClaimed: boolean;
  onUpdateProfileDetails: (
    age: number,
    gender: GenderOption,
    pregnancyStatus: PregnancyStatus
  ) => void;
  onUnlockSurpriseToSteps: () => void;
  onGoToStore: () => void;
}

interface ChatMsg {
  id: number;
  sender: 'veda' | 'user';
  text: string;
}

export default function VedaLabTab({
  profile,
  verifiedSteps,
  streakDays,
  welcomeSurpriseClaimed,
  onUpdateProfileDetails,
  onUnlockSurpriseToSteps,
  onGoToStore,
}: Props) {
  const selectedZones = getSelectedZones(profile);
  const [activeZone, setActiveZone] = useState<TargetZone>(selectedZones[0]);

  const [editingProfile, setEditingProfile] = useState(false);
  const [draftAge, setDraftAge] = useState(String(profile.age));
  const [draftGender, setDraftGender] = useState<GenderOption>(profile.gender);
  const [draftPregnancy, setDraftPregnancy] = useState<PregnancyStatus>(profile.pregnancyStatus);
  const [editError, setEditError] = useState<string | null>(null);

  const [mood, setMood] = useState<'chill' | 'hyped' | 'curious' | 'proud'>('chill');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const maternity = isMaternityStage(profile.pregnancyStatus);
  const eli5 = getEli5Breakdown(profile, activeZone);
  const matchedProducts = getRecommendedProducts(profile, activeZone);
  const routine = getSimpleDailyRoutine(profile, activeZone);
  const starterPrompts = getPlainStarterPrompts(profile, activeZone);
  const zoneShortList = selectedZones
    .map((z) => TARGET_ZONES.find((t) => t.id === z)?.shortLabel || getZoneLabel(z))
    .join(', ');

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 1,
      sender: 'veda',
      text: `Hey ${profile.name}! I'm Veda. I've put together a simple plan for your ${zoneShortList.toLowerCase()} (tailored for age ${profile.age}${maternity ? ` and ${profile.pregnancyStatus.toLowerCase()}` : ''}). Ask me literally anything — big or small!`,
    },
  ]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, chatError]);

  const handleSaveProfileEdit = () => {
    const parsed = parseInt(draftAge.trim(), 10);
    if (!Number.isFinite(parsed) || parsed < 16 || parsed > 80) {
      setEditError('Enter an age between 16 and 80.');
      return;
    }
    setEditError(null);
    onUpdateProfileDetails(
      parsed,
      draftGender,
      draftGender === 'Female' ? draftPregnancy : 'Not pregnant'
    );
    setEditingProfile(false);
  };

  const sendMessage = async (textToSend: string, isRetry = false) => {
    const clean = textToSend.trim();
    if (!clean || isTyping) return;

    const historyForRequest: ChatMsg[] = isRetry
      ? messages
      : [...messages, { id: Date.now(), sender: 'user', text: clean }];

    if (!isRetry) {
      setMessages(historyForRequest);
      setInput('');
    }

    setIsTyping(true);
    setChatError(null);
    setLastFailedPrompt(null);
    setMood('curious');

    const selectedDiagnostics: Record<string, unknown> = {};
    if (selectedZones.includes('underarms')) selectedDiagnostics.underarms = profile.underarms;
    if (selectedZones.includes('body-skin')) selectedDiagnostics.bodySkin = profile.bodySkin;
    if (selectedZones.includes('hair-scalp')) selectedDiagnostics.hairScalp = profile.hairScalp;
    if (selectedZones.includes('sleep-stress')) selectedDiagnostics.sleepStress = profile.sleepStress;

    try {
      const res = await fetch('/api/veda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          messages: historyForRequest.map(({ sender, text }) => ({ sender, text })),
          profile: {
            name: profile.name,
            age: profile.age,
            gender: profile.gender,
            pregnancyStatus:
              profile.gender === 'Female' ? profile.pregnancyStatus : 'Not pregnant',
            targetZones: selectedZones.map((z) => getZoneLabel(z)),
            medsContext: profile.medsContext,
            zoneDiagnostics: selectedDiagnostics,
          },
          liveState: {
            verifiedSteps,
            streakDays,
            recommendedProducts: matchedProducts.map((p) => ({
              name: p.name,
              priceText: p.price !== null ? `₹${p.price}` : p.priceLabel || 'Live site pricing',
              reason: p.plainWhy,
              pregnancySafe: p.pregnancySafe,
            })),
          },
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Veda is temporarily unreachable. Please tap Retry.');
      }

      setMood('proud');
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'veda', text: data.reply as string },
      ]);
    } catch (err) {
      setMood('chill');
      setLastFailedPrompt(clean);
      setChatError(
        err instanceof Error
          ? err.message
          : 'Veda is temporarily unreachable. Please try again in a moment.'
      );
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* LEFT 7 COLS: Clean 3-Step Report + Teaser Bridge */}
      <div className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex flex-wrap items-center gap-2 bg-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] rounded-full px-3.5 py-1.5 text-xs font-extrabold">
            <span className="w-2 h-2 rounded-full bg-[#84CC16] border border-[#18181B]" />
            <span>
              Made for {profile.name} · Age {profile.age} ·{' '}
              {maternity ? 'Pregnancy-Safe' : zoneShortList}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftAge(String(profile.age));
              setDraftGender(profile.gender);
              setDraftPregnancy(profile.pregnancyStatus);
              setEditError(null);
              setEditingProfile((v) => !v);
            }}
            className="tactile-btn bg-[#FAF6EE] px-3 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            {editingProfile ? <X className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
            <span>{editingProfile ? 'Close' : 'Edit Profile'}</span>
          </button>
        </div>

        {editingProfile && (
          <section className="tactile-card rounded-3xl p-5 bg-[#FFFDF8] space-y-4 animate-step-in">
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-zinc-500 mb-1.5">
                  Age (16–80)
                </label>
                <input
                  type="number"
                  min={16}
                  max={80}
                  value={draftAge}
                  onChange={(e) => setDraftAge(e.target.value)}
                  className="w-full bg-[#FAF6EE] border-2 border-[#18181B] rounded-xl px-3.5 py-2 text-sm font-bold focus:outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-zinc-500 mb-1.5">
                  Gender
                </label>
                <select
                  value={draftGender}
                  onChange={(e) => {
                    const nextG = e.target.value as GenderOption;
                    setDraftGender(nextG);
                    if (nextG !== 'Female') setDraftPregnancy('Not pregnant');
                  }}
                  className="w-full bg-[#FAF6EE] border-2 border-[#18181B] rounded-xl px-3.5 py-2 text-sm font-bold focus:outline-none focus:bg-white"
                >
                  {GENDER_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              {draftGender === 'Female' && (
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-zinc-500 mb-1.5">
                    Pregnancy / Nursing
                  </label>
                  <select
                    value={draftPregnancy}
                    onChange={(e) => setDraftPregnancy(e.target.value as PregnancyStatus)}
                    className="w-full bg-[#FAF6EE] border-2 border-[#18181B] rounded-xl px-3.5 py-2 text-sm font-bold focus:outline-none focus:bg-white"
                  >
                    {PREGNANCY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {editError && <p className="text-xs font-bold text-red-600">{editError}</p>}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveProfileEdit}
                className="tactile-btn bg-[#D4F76E] px-5 py-2 rounded-xl text-xs font-extrabold"
              >
                Update My Plan
              </button>
            </div>
          </section>
        )}

        {selectedZones.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {selectedZones.map((zId) => {
              const meta = TARGET_ZONES.find((z) => z.id === zId);
              const isCurrent = zId === activeZone;
              return (
                <button
                  key={zId}
                  type="button"
                  onClick={() => setActiveZone(zId)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 border-[#18181B] flex items-center gap-1.5 transition ${
                    isCurrent
                      ? 'bg-[#18181B] text-[#D4F76E]'
                      : 'bg-white hover:bg-[#FAF6EE]'
                  }`}
                >
                  <span>{meta?.emoji}</span>
                  <span>{meta?.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* STEP 1: Light Visual + ELI5 Breakdown */}
        <section className="tactile-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider bg-[#E7F9B8] border border-[#18181B] px-2.5 py-0.5 rounded-full">
              1 · What&apos;s Actually Happening
            </span>
            <span className="text-xs font-extrabold text-zinc-500">
              {getZoneLabel(activeZone)}
            </span>
          </div>

          <BioVisualDiagram activeZone={activeZone} />

          <div className="space-y-1.5 pt-1">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-snug">
              {eli5.headline}
            </h2>
            <p className="text-sm font-medium text-zinc-700 leading-relaxed">
              {eli5.body}
            </p>
          </div>
        </section>

        {/* STEP 2: Your Right-Fit Be Bodywise Product(s) */}
        <section className="tactile-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider bg-[#E9E6FF] border border-[#18181B] px-2.5 py-0.5 rounded-full">
              2 · Your Right-Fit Be Bodywise Pick{matchedProducts.length > 1 ? 's' : ''}
            </span>
            <button
              type="button"
              onClick={onGoToStore}
              className="text-xs font-extrabold underline text-zinc-700 hover:text-[#18181B]"
            >
              See Full Store →
            </button>
          </div>

          {maternity && (
            <div className="bg-[#E7F9B8] border-2 border-[#18181B] rounded-2xl px-4 py-3 text-xs font-bold text-[#18181B] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Chosen with your {profile.pregnancyStatus.toLowerCase()} stage in mind — always double-check new supplements with your doctor.
              </span>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {matchedProducts.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border-2 border-[#18181B] bg-[#FAF6EE] p-4 flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <ProductBottleArt type={item.bottle} className="w-12 h-14" />
                    <div className="min-w-0 flex-1">
                      {maternity && item.pregnancySafe && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-[#D4F76E] border border-[#18181B] px-2 py-0.5 rounded-full mb-1">
                          <ShieldCheck className="w-3 h-3" /> Pregnancy-Safe Pick
                        </span>
                      )}
                      <h3 className="font-display font-extrabold text-base leading-tight">
                        {item.name}
                      </h3>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        {item.price !== null ? (
                          <>
                            <span className="font-display font-extrabold text-lg">₹{item.price}</span>
                            {item.mrp && (
                              <span className="text-xs text-zinc-400 line-through">₹{item.mrp}</span>
                            )}
                          </>
                        ) : (
                          <span className="text-xs font-extrabold text-zinc-600">
                            {item.priceLabel || 'Live site pricing'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-zinc-700 leading-relaxed">
                    {item.plainWhy}
                  </p>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full tactile-btn bg-[#D4F76E] py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <span>Shop on Be Bodywise</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* STEP 3: Your Simple Daily Routine */}
        <section className="tactile-card rounded-3xl p-5 sm:p-6 space-y-4">
          <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider bg-[#FFF3C4] border border-[#18181B] px-2.5 py-0.5 rounded-full">
            3 · Your Simple Daily Routine
          </span>

          <div className="space-y-2.5">
            {routine.map((step) => {
              const Icon =
                step.period === 'Morning'
                  ? Sun
                  : step.period === 'Daytime Habit'
                  ? Footprints
                  : Moon;
              const pillBg =
                step.period === 'Morning'
                  ? 'bg-[#FFF3C4]'
                  : step.period === 'Daytime Habit'
                  ? 'bg-[#E7F9B8]'
                  : 'bg-[#E9E6FF]';

              return (
                <div
                  key={step.period}
                  className="flex items-start gap-3 bg-[#FAF6EE] border-2 border-[#18181B] rounded-2xl p-3.5"
                >
                  <span
                    className={`${pillBg} border-2 border-[#18181B] rounded-xl p-2 shrink-0 mt-0.5`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-display font-extrabold text-sm leading-tight">
                      {step.period}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-zinc-700 mt-0.5 leading-snug">
                      {step.action}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* STEP 4: Creative Teaser Bridge to Step Counter */}
        <section className="rounded-2xl border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] bg-gradient-to-r from-[#F9E67B] via-[#E8F172] to-[#D4F76E] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/80 border-2 border-[#18181B] flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 text-[#18181B]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-bold uppercase text-base sm:text-lg leading-snug tracking-wide text-[#18181B]">
                We&apos;re cheering for you on every step of this journey.
              </h3>
              <p className="text-xs text-zinc-800 mt-0.5 leading-snug">
                Psst... we&apos;ve left a little surprise waiting for you on your Step Counter.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onUnlockSurpriseToSteps}
            className="bg-[#18181B] hover:bg-zinc-800 text-[#FAF6EE] font-display font-semibold px-5 py-2.5 rounded-xl text-sm inline-flex items-center justify-center gap-2 shrink-0 self-start sm:self-center transition"
          >
            <span>{welcomeSurpriseClaimed ? 'Open Step Counter' : 'Unlock My Surprise'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </div>

      {/* RIGHT 5 COLS: Real Embedded AI Chat ("Consult Veda") */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <section className="tactile-card rounded-3xl overflow-hidden flex flex-col h-[560px] sm:h-[620px]">
          <div className="px-4 py-3.5 bg-white/95 border-b-2 border-[#18181B] flex items-center gap-3">
            <VedaFace mood={mood} size="sm" />
            <div>
              <p className="font-display font-extrabold text-base leading-none">Consult Veda</p>
              <p className="text-[11px] font-semibold text-zinc-500 mt-0.5">
                Ask anything · Plain-English wellness buddy
              </p>
            </div>
            <span className="ml-auto text-[10px] font-extrabold bg-[#D4F76E] border border-[#18181B] px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live AI
            </span>
          </div>

          <div className="p-4 space-y-3 flex-1 overflow-y-auto bg-[#FAF6EE]/75">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm font-medium border-2 border-[#18181B] leading-relaxed whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-[#18181B] text-white rounded-br-sm'
                      : 'bg-white shadow-[2px_2px_0px_#18181B] rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] rounded-2xl rounded-bl-sm px-4 py-3 inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#18181B] animate-bounce" />
                  <span
                    className="w-2 h-2 rounded-full bg-[#18181B] animate-bounce"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-[#18181B] animate-bounce"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
              </div>
            )}

            {chatError && (
              <div className="bg-[#FFE4DC] border-2 border-[#18181B] rounded-2xl p-3 text-xs font-bold flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{chatError}</span>
                </div>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => sendMessage(lastFailedPrompt, true)}
                    className="shrink-0 bg-white border border-[#18181B] px-2.5 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Retry
                  </button>
                )}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="px-3.5 py-2.5 bg-white border-t border-zinc-200 flex flex-wrap gap-1.5">
            {starterPrompts.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isTyping}
                onClick={() => sendMessage(q)}
                className="text-[11px] font-extrabold bg-[#FAF6EE] hover:bg-[#FFD84D] border-2 border-[#18181B] px-2.5 py-1 rounded-full transition disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="p-3 bg-white border-t-2 border-[#18181B] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
              placeholder="Ask Veda anything..."
              className="flex-1 min-w-0 bg-[#FAF6EE] border-2 border-[#18181B] rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:bg-white"
            />
            <button
              type="button"
              disabled={isTyping || !input.trim()}
              onClick={() => sendMessage(input)}
              className="tactile-btn bg-[#D4F76E] px-4 rounded-xl flex items-center justify-center disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
