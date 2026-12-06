import { useState, useEffect, useCallback } from 'react';
import { MessageCircle, ShoppingBag, Footprints, RotateCcw } from 'lucide-react';
import VedaFace from './components/VedaFace';
import WelcomeGate from './components/WelcomeGate';
import VedaLabTab from './components/VedaLabTab';
import StoreTab from './components/StoreTab';
import RewardsTab, { type FitnessConnection } from './components/RewardsTab';
import WellnessBackdrop from './components/WellnessBackdrop';
import {
  STEP_MILESTONES,
  getStreakMultiplier,
  type GenderOption,
  type PregnancyStatus,
  type UserProfile,
} from './data/vedaData';

type TabKey = 'veda' | 'store' | 'steps';

const STORAGE_KEY = 'veda_wellness_state_v7';

interface PersistedState {
  profile: UserProfile | null;
  coins: number;
  dailyHistory: Record<string, number>;
  claimedMilestonesByDate: Record<string, string[]>;
  completedMissionIds: string[];
  importedFileHashes: string[];
  missionOffset: number;
  redeemedCode: string | null;
  welcomeSurpriseClaimed: boolean;
  fitnessConnection: FitnessConnection;
}

const DEFAULT_STATE: PersistedState = {
  profile: null,
  coins: 0,
  dailyHistory: {},
  claimedMilestonesByDate: {},
  completedMissionIds: [],
  importedFileHashes: [],
  missionOffset: 0,
  redeemedCode: null,
  welcomeSurpriseClaimed: false,
  fitnessConnection: { provider: 'none' },
};

function getTodayKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeRealStreak(dailyHistory: Record<string, number>): {
  streakDays: number;
  highStepDays: number;
} {
  const highStepDays = Object.values(dailyHistory).filter((s) => s >= 5000).length;
  let streak = 0;

  const todayHit = (dailyHistory[getTodayKey(0)] || 0) >= 5000;
  let cursorOffset = todayHit ? 0 : -1;

  while ((dailyHistory[getTodayKey(cursorOffset)] || 0) >= 5000) {
    streak += 1;
    cursorOffset -= 1;
  }

  return { streakDays: streak, highStepDays };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (
      parsed.profile &&
      (typeof parsed.profile.age !== 'number' ||
        !parsed.profile.pregnancyStatus ||
        !parsed.profile.gender)
    ) {
      return DEFAULT_STATE;
    }
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<TabKey>('veda');
  const [showSurpriseBanner, setShowSurpriseBanner] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const ingestVerifiedSteps = useCallback(
    (
      incomingHistory: Record<string, number>,
      provider: FitnessConnection['provider'],
      additive: boolean,
      newFileHash?: string
    ) => {
      setState((prev) => {
        const todayKey = getTodayKey(0);
        const nextHistory = { ...prev.dailyHistory };

        Object.entries(incomingHistory).forEach(([day, steps]) => {
          if (additive) {
            nextHistory[day] = (nextHistory[day] || 0) + steps;
          } else {
            nextHistory[day] = Math.max(nextHistory[day] || 0, steps);
          }
        });

        const { streakDays } = computeRealStreak(nextHistory);
        const multiplier = getStreakMultiplier(Math.max(1, streakDays));
        const todaySteps = nextHistory[todayKey] || 0;
        const alreadyClaimed = prev.claimedMilestonesByDate[todayKey] || [];
        const nextClaimed = [...alreadyClaimed];
        let earnedCoins = 0;

        STEP_MILESTONES.forEach((m) => {
          if (todaySteps >= m.steps && !nextClaimed.includes(m.id)) {
            nextClaimed.push(m.id);
            earnedCoins += Math.round(m.baseCoins * multiplier);
          }
        });

        return {
          ...prev,
          dailyHistory: nextHistory,
          coins: prev.coins + earnedCoins,
          claimedMilestonesByDate: {
            ...prev.claimedMilestonesByDate,
            [todayKey]: nextClaimed,
          },
          importedFileHashes: newFileHash
            ? [...prev.importedFileHashes, newFileHash]
            : prev.importedFileHashes,
          fitnessConnection: {
            provider,
            lastSyncedAt: new Date().toISOString(),
          },
        };
      });
    },
    []
  );

  const handleVerifiedLiveSteps = useCallback(
    (stepsToAdd: number, provider: 'gps-walk' | 'device-sensor') => {
      ingestVerifiedSteps({ [getTodayKey(0)]: stepsToAdd }, provider, true);
    },
    [ingestVerifiedSteps]
  );

  const handleVerifiedFileImport = useCallback(
    (dailyHistory: Record<string, number>, fileHash: string) => {
      ingestVerifiedSteps(dailyHistory, 'health-export', true, fileHash);
    },
    [ingestVerifiedSteps]
  );

  if (!state.profile) {
    return (
      <WelcomeGate
        onComplete={(profile) => {
          setState({
            ...DEFAULT_STATE,
            profile,
          });
        }}
      />
    );
  }

  const todayKey = getTodayKey(0);
  const verifiedStepsToday = state.dailyHistory[todayKey] || 0;
  const claimedTodayMilestones = state.claimedMilestonesByDate[todayKey] || [];
  const { streakDays, highStepDays } = computeRealStreak(state.dailyHistory);

  const handleUpdateProfileDetails = (
    age: number,
    gender: GenderOption,
    pregnancyStatus: PregnancyStatus
  ) => {
    setState((prev) => {
      if (!prev.profile) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          age,
          gender,
          pregnancyStatus: gender === 'Female' ? pregnancyStatus : 'Not pregnant',
        },
      };
    });
  };

  const handleUnlockSurpriseToSteps = () => {
    if (!state.welcomeSurpriseClaimed) {
      setState((prev) => ({
        ...prev,
        coins: prev.coins + 25,
        welcomeSurpriseClaimed: true,
      }));
      setShowSurpriseBanner(true);
    }
    setActiveTab('steps');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClaimMission = (missionId: string, reward: number) => {
    if (state.fitnessConnection.provider === 'none') return;
    setState((prev) => {
      if (prev.completedMissionIds.includes(missionId)) return prev;
      return {
        ...prev,
        coins: prev.coins + reward,
        completedMissionIds: [...prev.completedMissionIds, missionId],
      };
    });
  };

  const handleRedeem = (cost: number, code: string) => {
    if (state.fitnessConnection.provider === 'none') return;
    setState((prev) => {
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        redeemedCode: code,
      };
    });
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setShowSurpriseBanner(false);
    setState(DEFAULT_STATE);
    setActiveTab('veda');
  };

  return (
    <div className="relative min-h-screen w-full text-[#18181B] pb-28 sm:pb-12">
      <WellnessBackdrop />

      <header className="sticky top-0 z-20 bg-[#FAF6EE]/85 backdrop-blur-md border-b-2 border-[#18181B]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <VedaFace mood="chill" size="sm" />
            <span className="font-display font-extrabold text-xl tracking-tight">Veda</span>
            <span className="hidden md:inline-block text-[10px] font-extrabold bg-[#FFE4DC] border-2 border-[#18181B] px-2.5 py-0.5 rounded-full">
              Be Bodywise
            </span>
          </div>

          <nav className="hidden sm:flex items-center gap-1.5 bg-white border-2 border-[#18181B] p-1 rounded-full shadow-[2px_2px_0px_#18181B]">
            {[
              { id: 'veda', label: 'Bio Lab & Veda', icon: MessageCircle },
              { id: 'store', label: 'Store', icon: ShoppingBag },
              { id: 'steps', label: 'Step Counter', icon: Footprints },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as TabKey)}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition ${
                    active ? 'bg-[#18181B] text-[#D4F76E]' : 'text-[#18181B] hover:bg-[#FAF6EE]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            onClick={handleReset}
            title="Start Over"
            className="p-2 rounded-full bg-white border-2 border-[#18181B] hover:bg-[#FFE4DC] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-7">
        {activeTab === 'veda' && (
          <VedaLabTab
            profile={state.profile}
            verifiedSteps={verifiedStepsToday}
            streakDays={streakDays}
            welcomeSurpriseClaimed={state.welcomeSurpriseClaimed}
            onUpdateProfileDetails={handleUpdateProfileDetails}
            onUnlockSurpriseToSteps={handleUnlockSurpriseToSteps}
            onGoToStore={() => setActiveTab('store')}
          />
        )}

        {activeTab === 'store' && (
          <StoreTab
            profile={state.profile}
            coins={state.coins}
            onGoToRewards={() => setActiveTab('steps')}
          />
        )}

        {activeTab === 'steps' && (
          <RewardsTab
            coins={state.coins}
            verifiedSteps={verifiedStepsToday}
            streakDays={streakDays}
            highStepDays={highStepDays}
            claimedTodayMilestones={claimedTodayMilestones}
            completedMissionIds={state.completedMissionIds}
            importedFileHashes={state.importedFileHashes}
            missionOffset={state.missionOffset}
            redeemedCode={state.redeemedCode}
            fitnessConnection={state.fitnessConnection}
            showSurpriseBanner={showSurpriseBanner}
            onDismissSurpriseBanner={() => setShowSurpriseBanner(false)}
            onVerifiedLiveSteps={handleVerifiedLiveSteps}
            onVerifiedFileImport={handleVerifiedFileImport}
            onClaimMission={handleClaimMission}
            onRotateMissions={() =>
              setState((p) => ({ ...p, missionOffset: p.missionOffset + 1 }))
            }
            onRedeem={handleRedeem}
          />
        )}
      </main>

      <nav className="sm:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-sm bg-white border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] rounded-full p-1.5 grid grid-cols-3 gap-1">
        {[
          { id: 'veda', label: 'Bio Lab', icon: MessageCircle },
          { id: 'store', label: 'Store', icon: ShoppingBag },
          { id: 'steps', label: 'Steps', icon: Footprints },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as TabKey)}
              className={`py-2 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                active ? 'bg-[#18181B] text-[#D4F76E]' : 'text-[#18181B]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
