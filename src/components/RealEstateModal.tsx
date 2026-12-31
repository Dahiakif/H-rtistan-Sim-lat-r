import {
  Building2,
  CheckCircle2,
  DoorOpen,
  Home,
  Navigation,
  Paintbrush,
  Tag,
  Wallet,
  X,
} from 'lucide-react';
import { HOUSES, HudSnapshot, formatZhr } from '../game/types';

interface RealEstateModalProps {
  snap: HudSnapshot;
  onBuy: (houseId: string) => void;
  onSell: (houseId: string) => void;
  onEnter: (houseId: string) => void;
  onDecorate: (houseId: string) => void;
  onSetWaypoint: (x: number, z: number, label: string) => void;
  onClose: () => void;
}

export function RealEstateModal({
  snap,
  onBuy,
  onSell,
  onEnter,
  onDecorate,
  onSetWaypoint,
  onClose,
}: RealEstateModalProps) {
  const ownedCount = HOUSES.filter((h) => Boolean(snap.ownedHouses[h.id])).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-black/70 pointer-events-auto">
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-xl bg-[#0e1420] border border-emerald-400/35 text-stone-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-[#121a29]">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg leading-tight">
                Hırtistan Emlak & Evler
              </h2>
              <p className="text-[11px] sm:text-xs text-stone-300 tabular-nums">
                Sahip olduğun ev: <strong className="text-emerald-300">{ownedCount}/{HOUSES.length}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-[#0a0f18] border border-amber-400/30 rounded-lg px-3 py-1.5 text-xs font-display font-bold text-amber-400 tabular-nums">
              <Wallet className="w-3.5 h-3.5" />
              {formatZhr(snap.money)}
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* House grid */}
        <div className="flex-1 overflow-y-auto hirt-scroll p-3.5 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {HOUSES.map((h) => {
            const owned = Boolean(snap.ownedHouses[h.id]);
            const canAfford = snap.money >= h.price;
            const sellValue = Math.round(h.price * 0.75);
            const dist = Math.round(Math.hypot(h.x - snap.playerX, h.z - snap.playerZ));
            const colorHex = `#${h.exteriorColor.toString(16).padStart(6, '0')}`;
            const roofHex = `#${h.roofColor.toString(16).padStart(6, '0')}`;

            return (
              <div
                key={h.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                  owned
                    ? 'bg-emerald-950/35 border-emerald-400/45'
                    : 'bg-[#141c2b] border-white/12 hover:border-amber-400/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-10 h-10 rounded-lg border border-white/20 flex items-center justify-center shrink-0 relative overflow-hidden"
                        style={{ backgroundColor: colorHex }}
                      >
                        <div
                          className="absolute inset-x-0 top-0 h-3"
                          style={{ backgroundColor: roofHex }}
                        />
                        <Home className="w-4 h-4 text-stone-900 mt-1.5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm sm:text-base text-white leading-tight">
                          {h.name}
                        </h3>
                        <div className="text-[11px] text-stone-400 tabular-nums">
                          Mesafe: {dist} m
                        </div>
                      </div>
                    </div>

                    {owned ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-semibold whitespace-nowrap">
                        <CheckCircle2 className="w-3 h-3" />
                        Senin
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-mono font-bold tabular-nums whitespace-nowrap">
                        {formatZhr(h.price)}
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-xs text-stone-300 leading-relaxed">
                    {h.desc}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="mt-3.5 pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                  {owned ? (
                    <>
                      <button
                        onClick={() => {
                          onEnter(h.id);
                          onClose();
                        }}
                        className="flex-1 min-w-[96px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-semibold text-xs cursor-pointer"
                      >
                        <DoorOpen className="w-3.5 h-3.5" />
                        Eve Gir
                      </button>
                      <button
                        onClick={() => {
                          onDecorate(h.id);
                          onClose();
                        }}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 font-semibold text-xs cursor-pointer"
                      >
                        <Paintbrush className="w-3.5 h-3.5" />
                        Düzenle
                      </button>
                      <button
                        onClick={() => onSell(h.id)}
                        className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 font-medium text-[11px] cursor-pointer"
                        title={`%75 iade: ${formatZhr(sellValue)}`}
                      >
                        <Tag className="w-3 h-3" />
                        Sat ({formatZhr(sellValue)})
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => onBuy(h.id)}
                        disabled={!canAfford}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold text-xs transition ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 cursor-pointer'
                            : 'bg-white/10 text-stone-400 cursor-not-allowed'
                        }`}
                      >
                        <Home className="w-3.5 h-3.5" />
                        {canAfford ? 'Satın Al' : 'Yetersiz ZHR'}
                      </button>
                      <button
                        onClick={() => {
                          onSetWaypoint(h.doorX, h.doorZ, h.name);
                          onClose();
                        }}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-stone-200 font-medium text-xs cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5 text-sky-400" />
                        GPS
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
