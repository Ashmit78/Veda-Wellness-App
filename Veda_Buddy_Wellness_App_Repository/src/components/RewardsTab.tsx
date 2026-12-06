import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import {
  Footprints,
  Coins,
  Flame,
  Ticket,
  RefreshCw,
  Check,
  Award,
  ShieldCheck,
  Lock,
  Smartphone,
  MapPin,
  Upload,
  AlertCircle,
  Activity,
  Play,
  Square,
  Gift,
  X,
} from 'lucide-react';
import VedaFace from './VedaFace';
import {
  STEP_MILESTONES,
  REWARD_STORE,
  MOVEMENT_MISSIONS,
  getStreakMultiplier,
} from '../data/vedaData';

export interface FitnessConnection {
  provider: 'none' | 'gps-walk' | 'device-sensor' | 'health-export';
  lastSyncedAt?: string;
}

interface Props {
  coins: number;
  verifiedSteps: number;
  streakDays: number;
  highStepDays: number;
  claimedTodayMilestones: string[];
  completedMissionIds: string[];
  importedFileHashes: string[];
  missionOffset: number;
  redeemedCode: string | null;
  fitnessConnection: FitnessConnection;
  showSurpriseBanner: boolean;
  onDismissSurpriseBanner: () => void;
  onVerifiedLiveSteps: (stepsToAdd: number, provider: 'gps-walk' | 'device-sensor') => void;
  onVerifiedFileImport: (dailyHistory: Record<string, number>, fileHash: string) => void;
  onClaimMission: (missionId: string, reward: number) => void;
  onRotateMissions: () => void;
  onRedeem: (cost: number, code: string) => void;
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function hashText(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  }
  return `fallback-${h}-${text.length}`;
}

export default function RewardsTab({
  coins,
  verifiedSteps,
  streakDays,
  highStepDays,
  claimedTodayMilestones,
  completedMissionIds,
  importedFileHashes,
  missionOffset,
  redeemedCode,
  fitnessConnection,
  showSurpriseBanner,
  onDismissSurpriseBanner,
  onVerifiedLiveSteps,
  onVerifiedFileImport,
  onClaimMission,
  onRotateMissions,
  onRedeem,
}: Props) {
  const [statusMsg, setStatusMsg] = useState<{ type: 'info' | 'error' | 'ok'; text: string } | null>(
    null
  );

  const [gpsActive, setGpsActive] = useState(false);
  const [gpsMeters, setGpsMeters] = useState(0);
  const [gpsSpeedKmh, setGpsSpeedKmh] = useState(0);
  const watchIdRef = useRef<number | null>(null);
  const lastGpsRef = useRef<{ lat: number; lon: number; time: number } | null>(null);
  const carryMetersRef = useRef<number>(0);

  const [sensorActive, setSensorActive] = useState(false);
  const [liveMagnitude, setLiveMagnitude] = useState(0);
  const filteredMagRef = useRef<number>(9.81);
  const lastStepTimeRef = useRef<number>(0);
  const rhythmCountRef = useRef<number>(0);
  const gotEventRef = useRef<boolean>(false);

  const onStepRef = useRef(onVerifiedLiveSteps);
  onStepRef.current = onVerifiedLiveSteps;

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const startGpsWalk = () => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setStatusMsg({ type: 'error', text: 'GPS geolocation is unavailable in this browser.' });
      return;
    }

    lastGpsRef.current = null;
    carryMetersRef.current = 0;
    setGpsMeters(0);
    setGpsSpeedKmh(0);
    setGpsActive(true);
    setStatusMsg({
      type: 'info',
      text: 'GPS Walk active — move outdoors. Speeds above 12.6 km/h (cars/bikes) are automatically rejected.',
    });

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (accuracy > 40) {
          setStatusMsg({
            type: 'info',
            text: `Waiting for cleaner GPS lock (current accuracy ±${Math.round(accuracy)}m)...`,
          });
          return;
        }

        const now = pos.timestamp || Date.now();
        const prev = lastGpsRef.current;
        if (!prev) {
          lastGpsRef.current = { lat: latitude, lon: longitude, time: now };
          return;
        }

        const dtSec = (now - prev.time) / 1000;
        if (dtSec < 1.5) return;

        const dist = haversineMeters(prev.lat, prev.lon, latitude, longitude);
        const speedMs = dist / dtSec;
        const speedKmh = speedMs * 3.6;
        setGpsSpeedKmh(Number(speedKmh.toFixed(1)));

        if (dist >= 3 && speedMs <= 3.5 && dist < 120) {
          lastGpsRef.current = { lat: latitude, lon: longitude, time: now };
          carryMetersRef.current += dist;
          setGpsMeters((m) => Math.round(m + dist));

          const newSteps = Math.floor(carryMetersRef.current / 0.762);
          if (newSteps > 0) {
            carryMetersRef.current -= newSteps * 0.762;
            onStepRef.current(newSteps, 'gps-walk');
            setStatusMsg({
              type: 'ok',
              text: `Verified outdoor movement (${speedKmh.toFixed(1)} km/h) — steps crediting live.`,
            });
          }
        } else if (speedMs > 3.5) {
          lastGpsRef.current = { lat: latitude, lon: longitude, time: now };
          setStatusMsg({
            type: 'error',
            text: `Speed ${speedKmh.toFixed(1)} km/h exceeds walking/jogging limit — segment ignored.`,
          });
        }
      },
      (err) => {
        setGpsActive(false);
        setStatusMsg({
          type: 'error',
          text:
            err.code === 1
              ? 'Location permission denied. Allow GPS access in your browser to verify live outdoor walks.'
              : 'Could not get a GPS lock right now. Try moving near a window or outdoors.',
        });
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
    );
  };

  const stopGpsWalk = () => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsActive(false);
    setGpsSpeedKmh(0);
    setStatusMsg({ type: 'info', text: 'GPS walk stopped. All verified steps remain saved.' });
  };

  useEffect(() => {
    if (!sensorActive) return;
    gotEventRef.current = false;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc || (acc.x === null && acc.y === null && acc.z === null)) return;
      gotEventRef.current = true;

      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const rawMag = Math.sqrt(x * x + y * y + z * z);

      filteredMagRef.current = filteredMagRef.current * 0.8 + rawMag * 0.2;
      const delta = Math.abs(rawMag - filteredMagRef.current);
      setLiveMagnitude(Number(delta.toFixed(2)));

      const now = Date.now();
      const sinceLast = now - lastStepTimeRef.current;

      if (delta > 1.6 && delta < 12.0 && sinceLast > 320) {
        if (sinceLast < 1250) {
          rhythmCountRef.current += 1;
        } else {
          rhythmCountRef.current = 1;
        }
        lastStepTimeRef.current = now;

        if (rhythmCountRef.current === 3) {
          onStepRef.current(3, 'device-sensor');
          setStatusMsg({ type: 'ok', text: 'Walking cadence verified — live sensor counting steps.' });
        } else if (rhythmCountRef.current > 3) {
          onStepRef.current(1, 'device-sensor');
        }
      }
    };

    window.addEventListener('devicemotion', handleMotion);

    const timer = window.setTimeout(() => {
      if (!gotEventRef.current) {
        setSensorActive(false);
        setStatusMsg({
          type: 'error',
          text: 'No motion sensor found on this device (laptops lack pedometers). Open this URL on your phone or upload a real .gpx / Apple Health export.',
        });
      }
    }, 2200);

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      window.clearTimeout(timer);
    };
  }, [sensorActive]);

  const startLiveSensor = async () => {
    setStatusMsg(null);
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setStatusMsg({
        type: 'error',
        text: 'Motion sensor API is unavailable here. Open on your phone or upload a .gpx workout export.',
      });
      return;
    }

    const DME = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof DME.requestPermission === 'function') {
      try {
        const perm = await DME.requestPermission();
        if (perm !== 'granted') {
          setStatusMsg({ type: 'error', text: 'Motion permission denied in browser settings.' });
          return;
        }
      } catch {
        setStatusMsg({ type: 'error', text: 'Unable to request motion sensor access.' });
        return;
      }
    }

    rhythmCountRef.current = 0;
    setSensorActive(true);
    setStatusMsg({
      type: 'info',
      text: 'Phone pedometer active — walk steadily (3 rhythmic footsteps confirm real walking).',
    });
  };

  const stopLiveSensor = () => {
    setSensorActive(false);
    setLiveMagnitude(0);
    setStatusMsg({ type: 'info', text: 'Phone sensor paused. Verified steps stay saved.' });
  };

  const handleFileImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setStatusMsg({
        type: 'error',
        text: 'File is larger than 15 MB. Export a single workout .gpx or a recent 14-day Apple Health XML.',
      });
      return;
    }

    try {
      const text = await file.text();
      const fileHash = await hashText(text);

      if (importedFileHashes.includes(fileHash)) {
        setStatusMsg({
          type: 'error',
          text: 'Duplicate workout blocked: this exact file has already been verified and credited.',
        });
        return;
      }

      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'application/xml');
      const dailyHistory: Record<string, number> = {};
      let verifiedPoints = 0;

      const trkpts = Array.from(doc.querySelectorAll('trkpt'));
      if (trkpts.length >= 2) {
        let prevPt: { lat: number; lon: number; timeMs: number } | null = null;
        const metersByDay: Record<string, number> = {};

        for (const pt of trkpts) {
          const lat = parseFloat(pt.getAttribute('lat') || '');
          const lon = parseFloat(pt.getAttribute('lon') || '');
          const timeStr = pt.querySelector('time')?.textContent?.trim() || '';
          const timeMs = Date.parse(timeStr);

          if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(timeMs)) continue;

          if (prevPt) {
            const dtSec = (timeMs - prevPt.timeMs) / 1000;
            const dist = haversineMeters(prevPt.lat, prevPt.lon, lat, lon);
            const speedMs = dtSec > 0 ? dist / dtSec : 99;

            if (dtSec > 0 && dtSec <= 600 && dist > 0.5 && dist < 500 && speedMs <= 4.2) {
              const dayKey = new Date(timeMs).toISOString().slice(0, 10);
              metersByDay[dayKey] = (metersByDay[dayKey] || 0) + dist;
              verifiedPoints += 1;
            }
          }
          prevPt = { lat, lon, timeMs };
        }

        Object.entries(metersByDay).forEach(([day, meters]) => {
          const steps = Math.round(meters / 0.762);
          if (steps > 0) dailyHistory[day] = (dailyHistory[day] || 0) + steps;
        });
      }

      const stepRecords = Array.from(
        doc.querySelectorAll('Record[type="HKQuantityTypeIdentifierStepCount"]')
      );
      if (stepRecords.length > 0) {
        const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
        for (const rec of stepRecords) {
          const start = rec.getAttribute('startDate') || '';
          const val = parseFloat(rec.getAttribute('value') || '0');
          const dayKey = start.slice(0, 10);
          const parsedMs = Date.parse(dayKey);
          if (Number.isFinite(parsedMs) && parsedMs >= cutoff && val > 0 && val < 50000) {
            dailyHistory[dayKey] = (dailyHistory[dayKey] || 0) + Math.round(val);
            verifiedPoints += 1;
          }
        }
      }

      const totalStepsImported = Object.values(dailyHistory).reduce((a, b) => a + b, 0);
      if (verifiedPoints === 0 || totalStepsImported === 0) {
        setStatusMsg({
          type: 'error',
          text: 'No valid timestamped walking data found. Upload a real .gpx workout or recent Apple Health XML.',
        });
        return;
      }

      onVerifiedFileImport(dailyHistory, fileHash);
      setStatusMsg({
        type: 'ok',
        text: `Verified ${totalStepsImported.toLocaleString()} real steps across ${Object.keys(dailyHistory).length} day(s). File hash locked against reuse.`,
      });
    } catch {
      setStatusMsg({
        type: 'error',
        text: 'Could not read that file. Make sure it is a valid .gpx or Apple Health .xml file.',
      });
    }
  };

  const isVerified = fitnessConnection.provider !== 'none';
  const multiplier = getStreakMultiplier(streakDays);
  const stepGoal = 10000;
  const pct = Math.min(100, Math.round((verifiedSteps / stepGoal) * 100));

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const pinnedStreakMission = MOVEMENT_MISSIONS[0];
  const rotatingPool = MOVEMENT_MISSIONS.slice(1);
  const visibleMissions = [
    pinnedStreakMission,
    rotatingPool[missionOffset % rotatingPool.length],
    rotatingPool[(missionOffset + 1) % rotatingPool.length],
  ];

  const sourceLabel =
    fitnessConnection.provider === 'gps-walk'
      ? 'Verified · Live GPS Walk'
      : fitnessConnection.provider === 'device-sensor'
      ? 'Verified · Phone Pedometer'
      : fitnessConnection.provider === 'health-export'
      ? 'Verified · Workout Export'
      : 'Unverified · Start Live Tracking';

  return (
    <div className="space-y-5">
      {/* Celebratory One-Time Welcome Journey Surprise Banner */}
      {showSurpriseBanner && (
        <section className="animate-step-in rounded-2xl border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] bg-gradient-to-r from-[#D4F76E] via-[#F2F27A] to-[#FFE87E] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Gift className="w-5 h-5 shrink-0 text-[#18181B]" />
            <span className="font-display text-[11px] font-bold uppercase bg-[#FF9D82] border-2 border-[#18181B] px-2.5 py-0.5 rounded-full">
              Surprise Unlocked
            </span>
            <h2 className="font-display font-bold text-base sm:text-lg leading-tight text-[#18181B]">
              +25 Welcome Journey Coins unlocked!
            </h2>
            <span className="text-xs text-zinc-800 hidden md:inline">
              Added to your Vault — start a live walk below to hit your first 5k milestone.
            </span>
          </div>

          <button
            type="button"
            onClick={onDismissSurpriseBanner}
            aria-label="Dismiss surprise notice"
            className="p-1.5 rounded-full bg-white/90 border-2 border-[#18181B] hover:bg-white shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </section>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* 100% Free Real Verification Hub */}
          <section className="tactile-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
                  100% Free · Zero Subscription · Anti-Cheat
                </span>
                <h2 className="font-display font-extrabold text-xl leading-tight mt-0.5">
                  Verify Real Movement to Earn Coins
                </h2>
              </div>
              <span
                className={`text-[11px] font-extrabold border-2 border-[#18181B] px-3 py-1 rounded-full flex items-center gap-1.5 ${
                  isVerified ? 'bg-[#D4F76E]' : 'bg-[#FFE4DC]'
                }`}
              >
                {isVerified ? <ShieldCheck className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{sourceLabel}</span>
              </span>
            </div>

            <p className="text-xs font-semibold text-zinc-600 leading-relaxed">
              No manual buttons and no paid fitness APIs. Earn verified Be Bodywise Coins live via GPS walking, your phone&apos;s pedometer sensor, or by importing a timestamped <code className="font-mono">.gpx</code> / Apple Health <code className="font-mono">.xml</code> export.
            </p>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="bg-[#FAF6EE] border-2 border-[#18181B] rounded-2xl p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-display font-extrabold text-sm">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>Live GPS Walk</span>
                  </div>
                  <p className="text-[11px] font-semibold text-zinc-600 mt-1">
                    Measures real outdoor distance with a 12.6 km/h speed cap (blocks cars).
                  </p>
                </div>

                {gpsActive ? (
                  <div className="space-y-2">
                    <div className="bg-white border border-[#18181B] rounded-xl px-2.5 py-1.5 text-[10px] font-extrabold flex justify-between">
                      <span className="text-emerald-700">{gpsMeters}m</span>
                      <span>{gpsSpeedKmh} km/h</span>
                    </div>
                    <button
                      type="button"
                      onClick={stopGpsWalk}
                      className="w-full tactile-btn bg-[#FFE4DC] py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <Square className="w-3.5 h-3.5" /> Stop GPS
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={startGpsWalk}
                    className="w-full tactile-btn bg-[#D4F76E] py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" /> Start Walk
                  </button>
                )}
              </div>

              <div className="bg-[#FAF6EE] border-2 border-[#18181B] rounded-2xl p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-display font-extrabold text-sm">
                    <Smartphone className="w-4 h-4 shrink-0" />
                    <span>Phone Sensor</span>
                  </div>
                  <p className="text-[11px] font-semibold text-zinc-600 mt-1">
                    Reads physical accelerometer gait peaks on mobile (indoor &amp; outdoor).
                  </p>
                </div>

                {sensorActive ? (
                  <div className="space-y-2">
                    <div className="bg-white border border-[#18181B] rounded-xl px-2.5 py-1.5 text-[10px] font-extrabold flex justify-between">
                      <span className="text-emerald-700 flex items-center gap-1">
                        <Activity className="w-3 h-3 animate-pulse" /> Live
                      </span>
                      <span>Δ {liveMagnitude}</span>
                    </div>
                    <button
                      type="button"
                      onClick={stopLiveSensor}
                      className="w-full tactile-btn bg-white py-2 rounded-xl text-xs font-extrabold"
                    >
                      Pause Sensor
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={startLiveSensor}
                    className="w-full tactile-btn bg-[#C9C5FF] py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Activity className="w-3.5 h-3.5" /> Start Sensor
                  </button>
                )}
              </div>

              <div className="bg-[#FAF6EE] border-2 border-[#18181B] rounded-2xl p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-display font-extrabold text-sm">
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>Import Export</span>
                  </div>
                  <p className="text-[11px] font-semibold text-zinc-600 mt-1">
                    Upload <code className="font-mono">.gpx</code> (Garmin/Samsung/Strava) or Apple Health <code className="font-mono">.xml</code>.
                  </p>
                </div>

                <label className="w-full tactile-btn bg-[#FFD84D] py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File</span>
                  <input
                    type="file"
                    accept=".gpx,.xml"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {statusMsg && (
              <div
                className={`border-2 border-[#18181B] rounded-2xl px-3.5 py-2.5 text-xs font-bold flex items-start gap-2 ${
                  statusMsg.type === 'ok'
                    ? 'bg-[#E7F9B8]'
                    : statusMsg.type === 'error'
                    ? 'bg-[#FFE4DC]'
                    : 'bg-[#FFF3C4]'
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{statusMsg.text}</span>
              </div>
            )}
          </section>

          {/* Verified Daily Step Ring & Calendar Streak */}
          <section className="tactile-card rounded-3xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
                <svg className="w-44 h-44 -rotate-90" viewBox="0 0 156 156">
                  <circle cx="78" cy="78" r={radius} fill="#FAF6EE" stroke="#E4E4E7" strokeWidth="12" />
                  <circle
                    cx="78"
                    cy="78"
                    r={radius}
                    fill="none"
                    stroke={verifiedSteps >= 10000 ? '#84CC16' : verifiedSteps >= 5000 ? '#F59E0B' : '#FF8A65'}
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Footprints className="w-5 h-5 mb-0.5" />
                  <span className="font-display font-extrabold text-2xl leading-none">
                    {verifiedSteps.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-500 mt-0.5">
                    {isVerified ? 'verified / 10k' : 'unverified'}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-4 w-full">
                <div className="flex items-center gap-3">
                  <VedaFace mood={verifiedSteps >= 8000 ? 'proud' : isVerified ? 'hyped' : 'curious'} size="md" />
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-[#FFE4DC] border border-[#18181B] px-2.5 py-0.5 rounded-full">
                        <Flame className="w-3 h-3" /> {streakDays}-Day Real Streak
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-[#D4F76E] border border-[#18181B] px-2.5 py-0.5 rounded-full">
                        {multiplier}x Multiplier
                      </span>
                    </div>
                    <h2 className="font-display font-extrabold text-2xl leading-tight mt-1">
                      Daily Step Milestones
                    </h2>
                    {fitnessConnection.lastSyncedAt && (
                      <p className="text-[10px] font-bold text-zinc-500 mt-0.5">
                        Last verified reading: {new Date(fitnessConnection.lastSyncedAt).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  {STEP_MILESTONES.map((m) => {
                    const unlocked = claimedTodayMilestones.includes(m.id);
                    const payout = Math.round(m.baseCoins * multiplier);
                    return (
                      <div
                        key={m.id}
                        className={`py-2.5 px-1.5 rounded-2xl border-2 border-[#18181B] transition ${
                          unlocked
                            ? 'bg-[#D4F76E]'
                            : isVerified
                            ? 'bg-[#FAF6EE]'
                            : 'bg-[#FAF6EE] opacity-60'
                        }`}
                      >
                        <div className="text-[11px] font-extrabold">{m.label}</div>
                        <div className="text-xs font-extrabold text-amber-800 mt-0.5">
                          {unlocked ? `✓ +${payout}` : isVerified ? `+${payout} 🪙` : 'Locked'}
                        </div>
                        <div className="text-[10px] font-bold text-zinc-600 mt-0.5">{m.bioUnlock}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t-2 border-dashed border-[#18181B]/15">
              <div className="flex items-center justify-between text-xs font-extrabold mb-2">
                <span>Streak Multiplier (Requires ≥5k verified steps/day)</span>
                <span className="text-zinc-500">Current: {streakDays}d</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-extrabold">
                {[
                  { label: 'Day 1–2', mult: '1x Base', active: streakDays <= 2 },
                  { label: 'Day 3–4', mult: '1.5x Bonus', active: streakDays >= 3 && streakDays <= 4 },
                  { label: 'Day 5+', mult: '2x Double', active: streakDays >= 5 },
                ].map((tier) => (
                  <div
                    key={tier.label}
                    className={`py-2 px-2 rounded-xl border-2 border-[#18181B] ${
                      tier.active ? 'bg-[#FFD84D] shadow-[2px_2px_0px_#18181B]' : 'bg-[#FAF6EE] opacity-65'
                    }`}
                  >
                    <div>{tier.label}</div>
                    <div className="text-[10px] font-bold">{tier.mult}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Verified Movement Missions */}
          <section className="tactile-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                <h3 className="font-display font-extrabold text-xl">Movement Missions</h3>
              </div>
              <button
                onClick={onRotateMissions}
                className="tactile-btn bg-[#FAF6EE] px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Rotate Missions
              </button>
            </div>

            <div className="space-y-3">
              {visibleMissions.map((m) => {
                const current =
                  m.type === 'streak'
                    ? streakDays
                    : m.type === 'high-days'
                    ? highStepDays
                    : verifiedSteps;
                const progressPct = Math.min(100, Math.round((current / m.target) * 100));
                const isReady = isVerified && current >= m.target;
                const isClaimed = completedMissionIds.includes(m.id);
                const bonusReward = Math.round(m.rewardCoins * multiplier);

                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl border-2 border-[#18181B] transition ${
                      isClaimed ? 'bg-[#E7F9B8]' : 'bg-[#FAF6EE]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-extrabold bg-white border border-[#18181B] px-2 py-0.5 rounded-full">
                            {m.badge}
                          </span>
                          <span className="text-[11px] font-extrabold text-amber-800">
                            +{bonusReward} Coins ({multiplier}x)
                          </span>
                        </div>
                        <p className="font-display font-extrabold text-base leading-tight">{m.title}</p>
                        <p className="text-xs font-semibold text-zinc-600">{m.subtitle}</p>
                      </div>

                      <button
                        disabled={!isReady || isClaimed}
                        onClick={() => onClaimMission(m.id, bonusReward)}
                        className={`tactile-btn px-4 py-2 rounded-xl text-xs font-extrabold shrink-0 flex items-center gap-1 ${
                          isClaimed
                            ? 'bg-[#18181B] text-[#D4F76E] cursor-default'
                            : isReady
                            ? 'bg-[#D4F76E]'
                            : 'bg-white text-zinc-500 cursor-not-allowed opacity-70'
                        }`}
                      >
                        {isClaimed ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Claimed
                          </>
                        ) : !isVerified ? (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Verify First
                          </>
                        ) : isReady ? (
                          'Claim Bonus'
                        ) : (
                          `${Math.min(current, m.target).toLocaleString()} / ${m.target.toLocaleString()}`
                        )}
                      </button>
                    </div>

                    <div className="mt-3 w-full h-2.5 bg-white border border-[#18181B] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#18181B] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Verified Coin Vault */}
        <section className="lg:col-span-5 tactile-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5" />
              <h3 className="font-display font-extrabold text-xl">Be Bodywise Coin Vault</h3>
            </div>
            <span className="text-sm font-extrabold bg-[#FFD84D] border-2 border-[#18181B] px-3.5 py-1 rounded-full shadow-[2px_2px_0px_#18181B] flex items-center gap-1">
              <Coins className="w-4 h-4" /> {coins}
            </span>
          </div>

          {!isVerified && (
            <div className="p-3 rounded-2xl bg-[#FAF6EE] border-2 border-dashed border-[#18181B]/40 text-xs font-bold text-zinc-600 flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Track steps via Live GPS, Phone Sensor, or a workout export to unlock Store vouchers.</span>
            </div>
          )}

          {redeemedCode && (
            <div className="p-3.5 rounded-2xl bg-[#D4F76E] border-2 border-[#18181B] text-xs font-extrabold flex items-center justify-between gap-2">
              <span>Unlocked Voucher:</span>
              <span className="font-mono bg-[#18181B] text-[#D4F76E] px-2.5 py-1 rounded-lg">
                {redeemedCode}
              </span>
            </div>
          )}

          <div className="space-y-3">
            {REWARD_STORE.map((item) => {
              const canAfford = isVerified && coins >= item.cost;
              return (
                <button
                  key={item.id}
                  disabled={!canAfford}
                  onClick={() => onRedeem(item.cost, item.code)}
                  className={`w-full ${item.color} border-2 border-[#18181B] rounded-2xl p-4 text-left flex items-center justify-between gap-3 transition ${
                    canAfford
                      ? 'shadow-[3px_3px_0px_#18181B] hover:-translate-y-0.5'
                      : 'opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-extrabold bg-white border border-[#18181B] px-2 py-0.5 rounded-full">
                      {item.cost} Coins
                    </span>
                    <p className="font-display font-extrabold text-lg leading-tight mt-1.5">
                      {item.title}
                    </p>
                    <p className="text-xs font-semibold text-zinc-700 mt-0.5">{item.subtitle}</p>
                  </div>

                  <span className="shrink-0 bg-[#18181B] text-white text-xs font-extrabold px-3.5 py-2 rounded-xl">
                    {canAfford ? 'Claim' : `Need ${Math.max(0, item.cost - coins)}`}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
