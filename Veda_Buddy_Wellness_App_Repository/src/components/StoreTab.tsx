import { useState } from 'react';
import { Coins, ExternalLink, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
import ProductBottleArt from './ProductBottleArt';
import {
  STORE_CATALOG,
  TARGET_ZONES,
  getSelectedZones,
  getZoneLabel,
  isMaternityStage,
  type TargetZone,
  type UserProfile,
} from '../data/vedaData';

interface Props {
  profile: UserProfile;
  coins: number;
  onGoToRewards: () => void;
}

export default function StoreTab({ profile, coins, onGoToRewards }: Props) {
  const [zoneFilter, setZoneFilter] = useState<'matched' | 'all' | TargetZone>('matched');
  const [applyCoins, setApplyCoins] = useState(true);

  const maternity = isMaternityStage(profile.pregnancyStatus);
  const selectedZones = getSelectedZones(profile);
  const matchedSummary = selectedZones.map((z) => getZoneLabel(z)).join(' · ');
  const coinRupees = Math.floor(coins * 0.5);

  const safeCatalog = maternity
    ? STORE_CATALOG.filter((item) => item.pregnancySafe)
    : STORE_CATALOG;

  const filtered = safeCatalog.filter((item) => {
    if (zoneFilter === 'matched') return selectedZones.includes(item.zone);
    if (zoneFilter === 'all') return true;
    return item.zone === zoneFilter;
  });

  return (
    <div className="space-y-5">
      <div className="tactile-card rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-extrabold uppercase bg-[#18181B] text-[#D4F76E] px-2.5 py-0.5 rounded-full">
              Be Bodywise Official Store
            </span>
            <span className="text-xs font-extrabold text-zinc-500">
              Age {profile.age} · {matchedSummary}
            </span>
          </div>
          <h2 className="font-display font-extrabold text-2xl leading-tight">
            {maternity ? 'Pregnancy-Safe Be Bodywise Picks' : 'Curated Be Bodywise Store'}
          </h2>
        </div>

        <button
          onClick={() => setApplyCoins((a) => !a)}
          className={`tactile-btn px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 self-start lg:self-auto shrink-0 ${
            applyCoins ? 'bg-[#FFD84D]' : 'bg-white'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>
            {applyCoins
              ? `Balance: ${coins} Coins (−₹${coinRupees} preview)`
              : `Preview ${coins} Coins`}
          </span>
        </button>
      </div>

      {maternity && (
        <div className="bg-[#E7F9B8] border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] rounded-2xl p-4 text-xs sm:text-sm font-bold flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
          <span>
            Showing pregnancy &amp; nursing-friendly Be Bodywise picks only (salicylic acid washes, strong exfoliating acids, and unverified hair-growth serums are automatically hidden). Always double-check new supplements with your doctor.
          </span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setZoneFilter('matched')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 border-[#18181B] flex items-center gap-1.5 transition ${
            zoneFilter === 'matched' ? 'bg-[#D4F76E] shadow-[2px_2px_0px_#18181B]' : 'bg-white'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Matched for You ({selectedZones.length} {selectedZones.length === 1 ? 'Zone' : 'Zones'})</span>
        </button>

        <button
          onClick={() => setZoneFilter('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 border-[#18181B] transition ${
            zoneFilter === 'all' ? 'bg-[#18181B] text-[#D4F76E]' : 'bg-white'
          }`}
        >
          All {maternity ? 'Safe' : 'Be Bodywise'} ({safeCatalog.length})
        </button>

        {TARGET_ZONES.map((z) => (
          <button
            key={z.id}
            onClick={() => setZoneFilter(z.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 border-[#18181B] transition ${
              zoneFilter === z.id ? 'bg-[#18181B] text-[#D4F76E]' : 'bg-[#FAF6EE] hover:bg-white'
            }`}
          >
            {z.shortLabel}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const isMatched = selectedZones.includes(item.zone);
          const maxDiscount =
            item.price !== null ? Math.min(coinRupees, Math.floor(item.price * 0.35)) : 0;
          const previewPrice =
            item.price !== null && applyCoins ? item.price - maxDiscount : item.price;

          return (
            <div
              key={item.id}
              className="tactile-card rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              <div className={`${item.accent} p-4 border-b-2 border-[#18181B] flex items-center justify-between gap-3`}>
                <ProductBottleArt type={item.bottle} className="w-14 h-16" />
                <div className="flex-1 text-right space-y-1.5">
                  <div className="flex items-center justify-end gap-1 flex-wrap">
                    {maternity && item.pregnancySafe && (
                      <span className="text-[10px] font-extrabold bg-[#D4F76E] border border-[#18181B] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Pregnancy-Safe Pick
                      </span>
                    )}
                    {!maternity && isMatched && (
                      <span className="text-[10px] font-extrabold bg-[#D4F76E] border border-[#18181B] px-2 py-0.5 rounded-full">
                        Matched
                      </span>
                    )}
                    <span className="text-[10px] font-extrabold uppercase bg-[#18181B] text-white px-2.5 py-0.5 rounded-full">
                      Be Bodywise
                    </span>
                  </div>
                  <div className="text-[11px] font-extrabold">⏱ {item.weeks}</div>
                </div>
              </div>

              <div className="p-5 space-y-3 bg-white/95 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div>
                    <h3 className="font-display font-extrabold text-lg leading-tight">{item.name}</h3>
                    <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-extrabold bg-[#FAF6EE] border border-[#18181B] px-2.5 py-0.5 rounded-full">
                      <Sparkles className="w-3 h-3 shrink-0" /> {item.actives}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-zinc-700 leading-relaxed">
                    {item.plainWhy}
                  </p>
                </div>

                <div className="pt-3 flex items-center justify-between gap-2 border-t border-zinc-200">
                  <div>
                    {previewPrice !== null ? (
                      <>
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-display font-extrabold text-xl">₹{previewPrice}</span>
                          {item.mrp && (
                            <span className="text-xs text-zinc-400 line-through">₹{item.mrp}</span>
                          )}
                        </div>
                        {applyCoins && maxDiscount > 0 ? (
                          <span className="text-[10px] font-extrabold text-emerald-700">
                            Live ₹{item.price} − ₹{maxDiscount} Coins
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-zinc-500">Verified live price</span>
                        )}
                      </>
                    ) : (
                      <div>
                        <span className="font-display font-extrabold text-sm">
                          {item.priceLabel || 'Live site pricing'}
                        </span>
                        <p className="text-[10px] font-bold text-zinc-500">Official Be Bodywise page</p>
                      </div>
                    )}
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tactile-btn bg-[#D4F76E] px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0"
                  >
                    <span>Shop on Be Bodywise</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          onClick={onGoToRewards}
          className="tactile-btn bg-white px-4 py-2 rounded-xl text-xs font-extrabold"
        >
          Earn Store Coins on Step Counter →
        </button>
      </div>
    </div>
  );
}
