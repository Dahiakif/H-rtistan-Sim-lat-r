import { useState } from 'react';
import { Play, Settings, ShoppingBag, BookOpen, ShieldAlert, Wallet, Home, RotateCcw } from 'lucide-react';
import { formatZhr } from '../game/types';

interface TitleScreenProps {
  money: number;
  remainingGangs: number;
  totalGangs: number;
  onStart: () => void;
  onResetGame: () => void;
  onOpenSettings: () => void;
  onOpenShopCatalog: () => void;
  onOpenRealEstate: () => void;
  onOpenNotebook: () => void;
}

export function TitleScreen({
  money,
  remainingGangs,
  totalGangs,
  onStart,
  onResetGame,
  onOpenSettings,
  onOpenShopCatalog,
  onOpenRealEstate,
  onOpenNotebook,
}: TitleScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-8 md:p-12 pointer-events-auto overflow-hidden"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Full-bleed key art backdrop */}
      <img
        src="/hirtistan-cover.jpg"
        alt="Hırtistan Simülatör"
        className="absolute inset-0 w-full h-full object-cover object-center -z-20 select-none pointer-events-none"
      />

      {/* Cinematic atmospheric scrim without WebGL backdrop-blur */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(245,158,11,0.12) 0%, rgba(11,15,23,0.44) 52%, rgba(6,9,15,0.82) 100%)',
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-56 -z-10 bg-gradient-to-t from-[#070a11]/95 via-[#070a11]/55 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 -z-10 bg-gradient-to-b from-[#070a11]/82 to-transparent" />

      {/* Top status strip */}
      <div className="w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 bg-[#0d121d]/75 px-2.5 py-1.5 rounded-xl border border-white/12">
          <img
            src="/pwa-192x192.png"
            alt="Hırtistan"
            className="w-7 h-7 rounded-lg border border-amber-400/40 object-cover"
          />
          <span className="font-display font-bold tracking-[0.2em] text-amber-300 text-xs sm:text-sm uppercase pr-1">
            Hırtistan
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs sm:text-sm text-stone-100 tabular-nums bg-[#0d121d]/82 px-4 py-2 rounded-lg border border-white/12">
          <span className="flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold">{formatZhr(money)}</span>
          </span>
          <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>
              Çete: <strong className="text-white">{remainingGangs}</strong>/{totalGangs}
            </span>
          </span>
        </div>
      </div>

      {/* Center hero lockup */}
      <div className="w-full max-w-3xl mx-auto flex flex-col items-center text-center my-auto px-2">
        <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.24em] uppercase text-amber-300/95 mb-3">
          <span className="h-px w-8 bg-amber-400/70" />
          Mahallede Hayatta Kal
          <span className="h-px w-8 bg-amber-400/70" />
        </div>

        <h1
          className="font-display text-4xl sm:text-6xl md:text-[5.25rem] font-extrabold tracking-tight leading-[0.96] text-white"
          style={{
            textShadow: '0 8px 34px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.75)',
            textWrap: 'balance',
          }}
        >
          Hırtistan{' '}
          <span
            className="text-amber-400"
            style={{ textShadow: '0 0 28px rgba(245,158,11,0.5), 0 6px 26px rgba(0,0,0,0.8)' }}
          >
            Simülatör
          </span>
        </h1>

        <p className="mt-5 text-sm sm:text-base text-stone-100/95 leading-relaxed max-w-xl bg-[#0b101a]/82 px-5 py-3 rounded-xl border border-amber-400/25 shadow-xl">
          Keko olmadığını kimseye belli etme, para kazanmak için mahallede gezerken işte veya bisikletler ile havalı hareketler yap.
        </p>

        {/* Primary CTA cluster */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
          <button
            onClick={onStart}
            className="group relative flex items-center gap-3 px-9 py-4 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-[0.98] text-stone-950 font-display font-extrabold text-lg sm:text-xl transition cursor-pointer shadow-[0_10px_30px_rgba(245,158,11,0.4)] border border-amber-200/60"
          >
            <Play className="w-5 h-5 fill-stone-950 transition-transform group-hover:translate-x-0.5" />
            Oyuna Başla
          </button>

          <button
            onClick={onOpenShopCatalog}
            className="flex items-center gap-2.5 px-6 py-4 rounded-xl bg-[#141b29]/92 hover:bg-[#1d273a] active:scale-[0.98] text-stone-100 font-semibold text-sm sm:text-base border border-white/18 hover:border-amber-400/50 transition cursor-pointer shadow-lg whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            Market & Dükkanlar
          </button>
        </div>

        {/* Secondary links */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={onOpenRealEstate}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-950/82 hover:bg-emerald-900/90 text-xs font-medium text-emerald-200 border border-emerald-400/35 transition cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-emerald-400" />
            Emlak & Evler
          </button>
          <button
            onClick={onOpenNotebook}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0d121d]/82 hover:bg-[#192233] text-xs font-medium text-stone-200 hover:text-amber-300 border border-white/12 transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400/90" />
            Not Defteri
          </button>
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0d121d]/82 hover:bg-[#192233] text-xs font-medium text-stone-200 hover:text-amber-300 border border-white/12 transition cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-amber-400/90" />
            Ayarlar (Shift)
          </button>
          <button
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-950/82 hover:bg-rose-900/90 text-xs font-medium text-rose-200 border border-rose-400/35 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            Yeni Oyun
          </button>
        </div>

        {/* Inline iframe-safe reset confirmation */}
        {confirmReset && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 bg-[#1b0b0e]/95 border border-rose-400/50 rounded-xl px-4 py-3 text-xs text-rose-100 shadow-2xl max-w-md">
            <span className="font-medium">Tüm kayıtlı ilerlemen silinsin mi?</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setConfirmReset(false);
                  onResetGame();
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
              >
                Evet, Sıfırla
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-200 font-medium cursor-pointer"
              >
                Vazgeç
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom concise controls legend (touch hint on mobile, full keys on PC) */}
      <div className="w-full max-w-5xl mx-auto">
        <div className="flex sm:hidden flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-stone-200 bg-[#0b0f18]/84 px-3.5 py-2 rounded-xl border border-white/10 text-center">
          <span><strong className="text-amber-300">Joystick</strong> Yürü</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">Ekranı Sürükle</strong> Bak</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">Sağ Tuşlar</strong> Vur / Zıpla / E</span>
        </div>
        <div className="hidden sm:flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-stone-300 bg-[#0b0f18]/82 px-5 py-2.5 rounded-xl border border-white/10">
          <span><strong className="text-amber-300">WASD</strong> Yürü</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">Fare</strong> Bak</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">Space</strong> Zıpla</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">E</strong> Etkileşim</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">Sol Tık / F</strong> Saldır</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">V</strong> Kamera</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">B</strong> İfadeler</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">N</strong> Notlar</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">M</strong> Harita</span>
          <span className="text-stone-600">·</span>
          <span><strong className="text-amber-300">Shift</strong> Ayarlar</span>
        </div>
      </div>
    </div>
  );
}
