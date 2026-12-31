import { useRef } from 'react';
import {
  Bike,
  BookOpen,
  Crosshair,
  Droplets,
  Eye,
  Gamepad2,
  Heart,
  Home,
  LogOut,
  Map as MapIcon,
  Navigation,
  Settings,
  Shield,
  ShoppingBag,
  Smile,
  Star,
  Utensils,
  Wallet,
} from 'lucide-react';
import {
  HudSnapshot,
  SHOP_LABELS,
  WEAPONS,
  formatGameTime,
  formatZhr,
} from '../game/types';

interface HUDProps {
  snap: HudSnapshot;
  onOpenSettings: () => void;
  onOpenNotebook: () => void;
  onOpenMap: () => void;
  onClearWaypoint: () => void;
  onOpenEmotes: () => void;
  onOpenMarket: () => void;
  onOpenRealEstate: () => void;
  onToggleCamera: () => void;
  onToggleMobileControls: () => void;
  onJump: () => void;
  onInteract: () => void;
  onAttack: () => void;
  onHoldAttack: (holding: boolean) => void;
  onBikeTrick: (kind: 'wheelie' | 'spin') => void;
  onEquipWeapon: (id: HudSnapshot['equippedWeapon']) => void;
  onJoystick: (x: number, y: number) => void;
  onToggleHouseEditor: () => void;
  onExitHouse: () => void;
  onSleepHouse: () => void;
  onExitShop: () => void;
  onOpenCurrentShop: () => void;
  onReturnToTitle: () => void;
}

export function HUD({
  snap,
  onOpenSettings,
  onOpenNotebook,
  onOpenMap,
  onClearWaypoint,
  onOpenEmotes,
  onOpenMarket,
  onOpenRealEstate,
  onToggleCamera,
  onToggleMobileControls,
  onJump,
  onInteract,
  onAttack,
  onHoldAttack,
  onBikeTrick,
  onEquipWeapon,
  onJoystick,
  onToggleHouseEditor,
  onExitHouse,
  onSleepHouse,
  onExitShop,
  onOpenCurrentShop,
  onReturnToTitle,
}: HUDProps) {
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyKnobRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);

  const handleJoyStart = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (joyPointerIdRef.current !== null) return;
    joyPointerIdRef.current = e.pointerId;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    handleJoyMove(e);
  };
  const handleJoyMove = (e: React.PointerEvent) => {
    if (joyPointerIdRef.current !== e.pointerId || !joyBaseRef.current || !joyKnobRef.current) return;
    e.stopPropagation();
    const rect = joyBaseRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    joyKnobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    onJoystick(dx / maxR, -dy / maxR);
  };
  const handleJoyEnd = (e: React.PointerEvent) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerIdRef.current = null;
    if (joyKnobRef.current) joyKnobRef.current.style.transform = 'translate(0px, 0px)';
    onJoystick(0, 0);
  };

  const wDef = WEAPONS[snap.equippedWeapon];

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none">
      {/* Damage edge vignette */}
      {snap.damageFlash && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, rgba(220,38,38,0) 48%, rgba(220,38,38,0.42) 100%)',
          }}
        />
      )}

      {/* Center crosshair & hit marker */}
      {!snap.dialogue && !snap.activeShop && !snap.robbery && !snap.insideHouseId && !snap.insideShopId && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
          {(snap.cameraMode === 'first' || (!wDef.isMelee && !snap.onBike)) && (
            <div className="relative w-6 h-6 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-300 border border-black/70" />
              {snap.cameraMode === 'first' && (
                <>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-1.5 bg-white/85" />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[2px] h-1.5 bg-white/85" />
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] w-1.5 bg-white/85" />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 h-[2px] w-1.5 bg-white/85" />
                </>
              )}
            </div>
          )}

          {snap.hitMarker && (
            <div className="absolute w-7 h-7 flex items-center justify-center">
              <div className="absolute w-2.5 h-[2px] bg-red-500 rotate-45 -translate-x-2 -translate-y-2" />
              <div className="absolute w-2.5 h-[2px] bg-red-500 -rotate-45 translate-x-2 -translate-y-2" />
              <div className="absolute w-2.5 h-[2px] bg-red-500 -rotate-45 -translate-x-2 translate-y-2" />
              <div className="absolute w-2.5 h-[2px] bg-red-500 rotate-45 translate-x-2 translate-y-2" />
            </div>
          )}
        </div>
      )}

      {/* TOP LEFT: Player Stats (compact on narrow mobile phones, safe-area aware) */}
      <div
        className="fixed flex flex-col gap-1.5 max-w-[162px] sm:max-w-[230px]"
        style={{
          top: 'max(0.6rem, env(safe-area-inset-top))',
          left: 'max(0.6rem, env(safe-area-inset-left))',
        }}
      >
        <div className="bg-[#0e131d]/88 border border-white/15 rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 text-stone-100">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-1 font-display font-bold text-amber-400 text-xs sm:text-sm tabular-nums whitespace-nowrap">
              <Wallet className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              {formatZhr(snap.money)}
            </div>
            <span className="text-[10px] sm:text-xs font-mono tabular-nums text-stone-300">
              {formatGameTime(snap.gameMinutes)}
            </span>
          </div>

          {/* Health, Thirst, Hunger */}
          <div className="mt-2 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-[10px]">
              <Heart className="w-3 h-3 text-rose-400 shrink-0" />
              <div className="flex-1 h-2 bg-stone-800 rounded overflow-hidden">
                <div className="h-full bg-rose-500 transition-all duration-150" style={{ width: `${Math.max(0, Math.min(100, snap.health))}%` }} />
              </div>
              <span className="w-6 text-right tabular-nums text-stone-300">{Math.round(snap.health)}</span>
            </div>
            {snap.armor > 0 && (
              <div className="flex items-center gap-1.5 text-[10px]">
                <Shield className="w-3 h-3 text-sky-400 shrink-0" />
                <div className="flex-1 h-1.5 bg-stone-800 rounded overflow-hidden">
                  <div className="h-full bg-sky-400" style={{ width: `${Math.min(100, snap.armor)}%` }} />
                </div>
                <span className="w-6 text-right tabular-nums text-stone-300">{Math.round(snap.armor)}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-[10px]">
              <Utensils className="w-3 h-3 text-amber-400 shrink-0" />
              <div className="flex-1 h-1.5 bg-stone-800 rounded overflow-hidden">
                <div className="h-full bg-amber-400 transition-all duration-150" style={{ width: `${Math.max(0, Math.min(100, snap.hunger))}%` }} />
              </div>
              <span className="w-6 text-right tabular-nums text-stone-300">{Math.round(snap.hunger)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px]">
              <Droplets className="w-3 h-3 text-cyan-400 shrink-0" />
              <div className="flex-1 h-1.5 bg-stone-800 rounded overflow-hidden">
                <div className="h-full bg-cyan-400 transition-all duration-150" style={{ width: `${Math.max(0, Math.min(100, snap.thirst))}%` }} />
              </div>
              <span className="w-6 text-right tabular-nums text-stone-300">{Math.round(snap.thirst)}</span>
            </div>
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[10px] text-stone-300 border-t border-white/10 pt-1">
            <span>Çete: {snap.defeatedGangMembers}/{snap.totalGangMembers}</span>
            <span aria-hidden="true">·</span>
            <span>Hacite: %{Math.round(snap.haciteLove)}</span>
          </div>
        </div>

        {/* Wanted level stars */}
        {snap.wantedLevel > 0 && (
          <div className="flex items-center gap-1 bg-[#1e1b4b]/90 border border-red-500/60 rounded-lg px-2.5 py-1 w-fit">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-3.5 h-3.5 ${s <= snap.wantedLevel ? 'text-amber-400 fill-amber-400' : 'text-stone-600'}`}
              />
            ))}
            <span className="ml-1 text-[10px] font-semibold text-red-200 tabular-nums">
              Polis ({Math.ceil(snap.wantedTimer)}s)
            </span>
          </div>
        )}

        {/* Robbery Night Alert */}
        {snap.isRobberyWindow && (
          <div className="bg-[#3b0764]/90 border border-purple-400/50 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-purple-100">
            Soygun Vakti (23:00–01:00)
          </div>
        )}

        {/* Active Job */}
        {snap.activeJob && (
          <div className="bg-[#0e131d]/90 border border-amber-400/60 rounded-lg px-2.5 py-1.5 text-[11px] text-amber-200">
            <div className="font-semibold">{snap.activeJob.title}</div>
            <div className="text-[10px] text-stone-300">
              Hedef: {snap.activeJob.targetLabel} · {formatZhr(snap.activeJob.rewardZhr)}
            </div>
          </div>
        )}

        {/* Active GPS Waypoint distance chip */}
        {snap.waypoint && (
          <div className="flex items-center justify-between gap-2 bg-[#0c2238]/92 border border-sky-400/60 rounded-lg px-2.5 py-1.5 text-[11px] text-sky-100 pointer-events-auto">
            <div className="flex items-center gap-1.5 min-w-0">
              <Navigation className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate font-medium">{snap.waypoint.label}</span>
              <span className="font-mono text-sky-300 tabular-nums shrink-0">
                {Math.round(Math.hypot(snap.waypoint.x - snap.playerX, snap.waypoint.z - snap.playerZ))}m
              </span>
            </div>
            <button
              onClick={onClearWaypoint}
              className="text-sky-300 hover:text-white text-[11px] font-bold px-1 cursor-pointer"
              title="GPS'i kapat"
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* TOP RIGHT: Compact action buttons (safe-area aware, tight on mobile) */}
      <div
        className="fixed flex flex-wrap justify-end gap-1 sm:gap-1.5 max-w-[54vw] sm:max-w-[380px] pointer-events-auto"
        style={{
          top: 'max(0.6rem, env(safe-area-inset-top))',
          right: 'max(0.6rem, env(safe-area-inset-right))',
        }}
      >
        <button
          onClick={onOpenMap}
          className="flex items-center gap-1 px-2 sm:px-2.5 py-2 rounded-lg bg-[#0e131d]/88 hover:bg-[#1a2232] border border-sky-400/45 text-xs font-semibold text-stone-100 cursor-pointer whitespace-nowrap min-h-[36px]"
          title="Harita (M)"
        >
          <MapIcon className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden sm:inline">Harita</span>
          <span className="hidden sm:inline text-[10px] text-sky-300">M</span>
        </button>

        <button
          onClick={onOpenSettings}
          className="flex items-center gap-1 px-2 sm:px-2.5 py-2 rounded-lg bg-[#0e131d]/88 hover:bg-[#1a2232] border border-amber-400/40 text-xs font-semibold text-stone-100 cursor-pointer whitespace-nowrap min-h-[36px]"
          title="Ayarlar (Shift)"
        >
          <Settings className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Ayarlar</span>
          <span className="hidden sm:inline text-[10px] text-amber-300">Shift</span>
        </button>

        <button
          onClick={onToggleCamera}
          className="flex items-center gap-1 px-2 sm:px-2.5 py-2 rounded-lg bg-[#0e131d]/88 hover:bg-[#1a2232] border border-white/15 text-xs font-medium text-stone-100 cursor-pointer whitespace-nowrap min-h-[36px]"
          title="Kamera (V)"
        >
          <Eye className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-[11px] sm:text-xs">{snap.cameraMode === 'first' ? '1P' : '3P'}</span>
        </button>

        <button
          onClick={onToggleMobileControls}
          className={`flex items-center gap-1 px-2 sm:px-2.5 py-2 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap min-h-[36px] ${
            snap.settings.showMobileControls
              ? 'bg-amber-500/90 border-amber-300 text-stone-950 font-semibold'
              : 'bg-[#0e131d]/88 hover:bg-[#1a2232] border-white/15 text-stone-100'
          }`}
          title="Joystick Aç / Kapat"
        >
          <Gamepad2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Joystick</span>
        </button>

        <button
          onClick={onOpenNotebook}
          className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#0e131d]/88 hover:bg-[#1a2232] border border-white/15 text-xs font-medium text-stone-100 cursor-pointer whitespace-nowrap"
          title="Not Defteri (N)"
        >
          <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Defter</span>
        </button>

        <button
          onClick={onOpenEmotes}
          className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#0e131d]/88 hover:bg-[#1a2232] border border-white/15 text-xs font-medium text-stone-100 cursor-pointer whitespace-nowrap"
          title="İfadeler (B)"
        >
          <Smile className="w-3.5 h-3.5 text-pink-400" />
          <span className="hidden sm:inline">İfadeler</span>
        </button>

        <button
          onClick={onOpenMarket}
          className="flex items-center gap-1 px-2 sm:px-2.5 py-2 rounded-lg bg-[#0e131d]/88 hover:bg-[#1a2232] border border-white/15 text-xs font-medium text-stone-100 cursor-pointer whitespace-nowrap min-h-[36px]"
          title="Market & Dükkanlar"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Market</span>
        </button>

        <button
          onClick={onOpenRealEstate}
          className="flex items-center gap-1 px-2 sm:px-2.5 py-2 rounded-lg bg-[#0e131d]/88 hover:bg-[#1a2232] border border-emerald-400/45 text-xs font-medium text-emerald-100 cursor-pointer whitespace-nowrap min-h-[36px]"
          title="Emlak & Evler"
        >
          <Home className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Emlak</span>
        </button>

        <button
          onClick={onReturnToTitle}
          className="flex items-center gap-1 px-2 sm:px-2.5 py-2 rounded-lg bg-[#1d1215]/90 hover:bg-[#2d181e] border border-rose-400/45 text-xs font-semibold text-rose-100 cursor-pointer whitespace-nowrap min-h-[36px]"
          title="Ana Menüye Dön"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-400" />
          <span className="hidden sm:inline">Ana Menü</span>
        </button>

        {/* TOP RIGHT MINIMAP (moved away from bottom-left joystick for crystal-clear controls!) */}
        {!snap.insideHouseId && !snap.insideShopId && (
          <div className="w-full flex justify-end mt-1">
            <button
              onClick={onOpenMap}
              title="Tam Haritayı Aç (M)"
              className="w-[92px] h-[92px] sm:w-[116px] sm:h-[116px] rounded-xl bg-[#1d2d1f]/92 border-2 border-white/25 hover:border-amber-400/85 overflow-hidden pointer-events-auto cursor-pointer text-left transition shadow-xl"
            >
              <div className="relative w-full h-full">
                {/* Road grid hint */}
                <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-[#2d3138]/90" />
                <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#2d3138]/90" />

                {snap.blips.map((b, i) => {
                  const relX = (b.x - snap.playerX) / 145;
                  const relZ = (b.z - snap.playerZ) / 145;
                  const cx = 50 + Math.max(-46, Math.min(46, relX * 50));
                  const cy = 50 + Math.max(-46, Math.min(46, relZ * 50));
                  return (
                    <div
                      key={`${b.kind}_${i}`}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        left: `${cx}%`,
                        top: `${cy}%`,
                        width: b.kind === 'gang' ? 7 : b.kind === 'job' || b.kind === 'robbery' ? 6 : 5,
                        height: b.kind === 'gang' ? 7 : b.kind === 'job' || b.kind === 'robbery' ? 6 : 5,
                        backgroundColor: b.color,
                      }}
                    />
                  );
                })}

                {/* GPS Waypoint dot on minimap */}
                {snap.waypoint && (() => {
                  const relX = (snap.waypoint.x - snap.playerX) / 145;
                  const relZ = (snap.waypoint.z - snap.playerZ) / 145;
                  const cx = 50 + Math.max(-45, Math.min(45, relX * 50));
                  const cy = 50 + Math.max(-45, Math.min(45, relZ * 50));
                  return (
                    <div
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-sky-400 border-2 border-white"
                      style={{ left: `${cx}%`, top: `${cy}%` }}
                    />
                  );
                })()}

                {/* Player chevron center */}
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[9px] border-b-white"
                  style={{ transform: `translate(-50%, -50%) rotate(${Math.PI - snap.playerYaw}rad)` }}
                />

                <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-[#0e131d]/90 text-[8.5px] font-semibold text-amber-300 border border-white/15">
                  Harita
                </span>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Inside house quick bar */}
      {snap.insideHouseId && (
        <div className="fixed top-16 right-3 flex flex-col gap-1.5 pointer-events-auto">
          <button
            onClick={onToggleHouseEditor}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            {snap.editingHouse ? 'Düzenlemeyi Kapat' : 'Evi Düzenle'}
          </button>
          <button
            onClick={onSleepHouse}
            className="px-3 py-1.5 rounded-lg bg-[#0e131d]/90 hover:bg-[#1a2232] border border-white/15 text-stone-100 text-xs font-medium cursor-pointer"
          >
            Uyu & Dinlen (+8 saat)
          </button>
          <button
            onClick={onExitHouse}
            className="px-3 py-1.5 rounded-lg bg-[#0e131d]/90 hover:bg-[#1a2232] border border-white/15 text-stone-200 text-xs font-medium cursor-pointer"
          >
            Dışarı Çık
          </button>
        </div>
      )}

      {/* Inside shop quick bar */}
      {snap.insideShopId && (
        <div className="fixed top-16 right-3 flex flex-col gap-1.5 pointer-events-auto">
          <button
            onClick={onOpenCurrentShop}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-semibold cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {SHOP_LABELS[snap.insideShopId]} — Alışveriş
          </button>
          <button
            onClick={onExitShop}
            className="px-3 py-1.5 rounded-lg bg-[#0e131d]/90 hover:bg-[#1a2232] border border-white/15 text-stone-200 text-xs font-medium cursor-pointer"
          >
            Dışarı Çık
          </button>
        </div>
      )}

      {/* TOP CENTER: Toast & Trick Banners */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 max-w-[90vw]">
        {snap.trickBanner && (
          <div className="bg-amber-500 text-stone-950 font-display font-bold px-4 py-1.5 rounded-lg shadow-lg text-sm flex items-center gap-2 whitespace-nowrap">
            <Bike className="w-4 h-4" />
            <span>{snap.trickBanner.text}</span>
            <span className="text-xs font-sans font-semibold opacity-90">{snap.trickBanner.bonus}</span>
          </div>
        )}
        {snap.toast && (
          <div
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border shadow-md max-w-md text-center ${
              snap.toast.tone === 'danger'
                ? 'bg-[#450a0a]/92 border-red-400/50 text-red-100'
                : snap.toast.tone === 'gold'
                  ? 'bg-[#1c1917]/92 border-amber-400/60 text-amber-200'
                  : snap.toast.tone === 'love'
                    ? 'bg-[#500724]/92 border-pink-400/60 text-pink-100'
                    : 'bg-[#0e131d]/92 border-white/20 text-stone-100'
            }`}
          >
            {snap.toast.text}
          </div>
        )}
      </div>

      {/* BOTTOM CENTER: Context Prompt + Weapon Quick Switch */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-auto max-w-[92vw] ${
          snap.settings.showMobileControls ? 'bottom-36 sm:bottom-4' : 'bottom-4'
        }`}
      >
        {snap.prompt && !snap.dialogue && !snap.activeShop && !snap.robbery && (
          <button
            onClick={onInteract}
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#0e131d]/92 hover:bg-[#1a2232] active:scale-95 border border-amber-400/70 text-stone-100 shadow-lg cursor-pointer whitespace-nowrap"
          >
            <span className="w-6 h-6 rounded bg-amber-500 text-stone-950 font-display font-bold text-xs flex items-center justify-center shrink-0">
              E
            </span>
            <div className="text-left leading-tight">
              <div className="text-xs font-semibold">{snap.prompt.label}</div>
              {snap.prompt.subLabel && (
                <div className="text-[10px] text-stone-300">{snap.prompt.subLabel}</div>
              )}
            </div>
          </button>
        )}

        {/* Weapon bar (hidden when mobile joystick crowds narrow screens) */}
        {!snap.insideHouseId && !snap.insideShopId && (
          <div className="hidden sm:flex items-center gap-1 bg-[#0e131d]/85 border border-white/15 rounded-lg p-1">
            {snap.ownedWeapons.map((wId, idx) => {
              const wd = WEAPONS[wId];
              const active = wId === snap.equippedWeapon;
              return (
                <button
                  key={wId}
                  onClick={() => onEquipWeapon(wId)}
                  className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition whitespace-nowrap ${
                    active ? 'bg-amber-500 text-stone-950 font-semibold' : 'text-stone-300 hover:bg-white/10'
                  }`}
                >
                  {idx + 1}. {wd.name.split(' ')[0]}
                </button>
              );
            })}
            {!wDef.isMelee && (
              <span className="px-2 text-[11px] font-mono tabular-nums text-amber-300">
                Mermi: {snap.ammo}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Minimap relocated to top-right below toolbar so bottom-left stays 100% open for Joystick */}

      {/* Mobile Touch Controls (safe-area aware, multi-touch safe, hold-to-fire!) */}
      {snap.settings.showMobileControls && !snap.dialogue && !snap.activeShop && !snap.robbery && (
        <>
          {/* Virtual Joystick */}
          <div
            ref={joyBaseRef}
            onPointerDown={handleJoyStart}
            onPointerMove={handleJoyMove}
            onPointerUp={handleJoyEnd}
            onPointerCancel={handleJoyEnd}
            style={{
              bottom: 'max(1rem, env(safe-area-inset-bottom))',
              left: 'max(1rem, env(safe-area-inset-left))',
            }}
            className="fixed z-20 w-[124px] h-[124px] rounded-full bg-[#0e131d]/78 border-2 border-amber-400/55 pointer-events-auto flex items-center justify-center touch-none shadow-2xl"
          >
            <div className="w-20 h-20 rounded-full border border-white/15 pointer-events-none" />
            <span className="absolute top-1.5 text-[9px] text-white/50 pointer-events-none">▲</span>
            <span className="absolute bottom-1.5 text-[9px] text-white/50 pointer-events-none">▼</span>
            <span className="absolute left-2 text-[9px] text-white/50 pointer-events-none">◀</span>
            <span className="absolute right-2 text-[9px] text-white/50 pointer-events-none">▶</span>
            <div
              ref={joyKnobRef}
              className="absolute w-12 h-12 rounded-full bg-amber-400 border-2 border-white/80 shadow-lg pointer-events-none"
            />
          </div>

          {/* Mobile compact weapon switcher strip (above right action cluster) */}
          {!snap.insideHouseId && !snap.insideShopId && !snap.onBike && snap.ownedWeapons.length > 1 && (
            <div
              style={{
                bottom: 'calc(max(1rem, env(safe-area-inset-bottom)) + 132px)',
                right: 'max(0.75rem, env(safe-area-inset-right))',
              }}
              className="fixed flex sm:hidden items-center gap-1 bg-[#0e131d]/88 border border-white/15 rounded-lg p-1 pointer-events-auto max-w-[54vw] overflow-x-auto"
            >
              {snap.ownedWeapons.map((wId) => {
                const wd = WEAPONS[wId];
                const active = wId === snap.equippedWeapon;
                return (
                  <button
                    key={wId}
                    onClick={() => onEquipWeapon(wId)}
                    className={`px-2 py-1 rounded text-[10px] font-semibold whitespace-nowrap ${
                      active ? 'bg-amber-500 text-stone-950' : 'text-stone-200 bg-white/5'
                    }`}
                  >
                    {wd.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          )}

          {/* Right Action Cluster */}
          <div
            style={{
              bottom: 'max(1rem, env(safe-area-inset-bottom))',
              right: 'max(1rem, env(safe-area-inset-right))',
            }}
            className="fixed grid grid-cols-2 gap-2.5 pointer-events-auto"
          >
            {snap.onBike ? (
              <>
                <button
                  onClick={() => onBikeTrick('wheelie')}
                  className="w-[60px] h-[60px] rounded-full bg-amber-500 text-stone-950 font-bold text-[10px] border-2 border-white/35 active:scale-95 shadow-lg"
                >
                  Tek Teker
                </button>
                <button
                  onClick={() => onBikeTrick('spin')}
                  className="w-[60px] h-[60px] rounded-full bg-sky-500 text-white font-bold text-[10px] border-2 border-white/35 active:scale-95 shadow-lg"
                >
                  360°
                </button>
                <button
                  onClick={onJump}
                  className="w-[60px] h-[60px] rounded-full bg-[#1e293b]/92 text-white font-bold text-[10px] border-2 border-white/25 active:scale-95 shadow-lg"
                >
                  Zıpla
                </button>
                <button
                  onClick={onInteract}
                  className="w-[60px] h-[60px] rounded-full bg-rose-600/92 text-white font-bold text-[10px] border-2 border-white/25 active:scale-95 shadow-lg"
                >
                  İn
                </button>
              </>
            ) : (
              <>
                <button
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onHoldAttack(true);
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    onHoldAttack(false);
                  }}
                  onPointerCancel={() => onHoldAttack(false)}
                  onPointerLeave={() => onHoldAttack(false)}
                  className="w-[64px] h-[64px] rounded-full bg-red-600/92 text-white font-bold text-xs flex flex-col items-center justify-center border-2 border-white/30 active:scale-95 shadow-lg touch-none"
                >
                  <Crosshair className="w-5 h-5" />
                  <span className="text-[10px] leading-tight">
                    {wDef.isMelee ? 'Vur' : `Ateş`}
                  </span>
                  {!wDef.isMelee && (
                    <span className="text-[9px] font-mono text-amber-200 leading-none">{snap.ammo}</span>
                  )}
                </button>
                <button
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onJump();
                  }}
                  className="w-[64px] h-[64px] rounded-full bg-[#1e293b]/92 text-white font-bold text-xs border-2 border-white/25 active:scale-95 shadow-lg touch-none"
                >
                  Zıpla
                </button>
                <button
                  onClick={onInteract}
                  className="col-span-2 h-11 rounded-full bg-amber-500/95 text-stone-950 font-bold text-xs border-2 border-white/35 active:scale-95 shadow-lg"
                >
                  {snap.prompt ? snap.prompt.label.slice(0, 18) : 'Etkileşim'}
                </button>
              </>
            )}
          </div>
        </>
      )}

      {/* Desktop Attack button (always visible on foot) */}
      {!snap.onBike &&
        !snap.settings.showMobileControls &&
        !snap.insideHouseId &&
        !snap.insideShopId &&
        !snap.dialogue &&
        !snap.activeShop &&
        !snap.robbery && (
          <div className="fixed bottom-4 right-4 flex items-center gap-2 pointer-events-auto">
            <button
              onClick={onAttack}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-red-600/92 hover:bg-red-500 active:scale-95 text-white border border-white/25 shadow-lg cursor-pointer"
            >
              <Crosshair className="w-4 h-4 shrink-0" />
              <div className="text-left leading-tight">
                <div className="text-xs font-display font-bold tracking-wide">
                  {wDef.isMelee ? 'Vur' : 'Ateş Et'}
                  {!wDef.isMelee && (
                    <span className="ml-1.5 font-mono text-[11px] text-amber-200 tabular-nums">
                      ({snap.ammo})
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-red-100/90">
                  {wDef.name} · Sol Tık / F
                </div>
              </div>
            </button>
          </div>
        )}

      {/* Desktop Bike Trick quick buttons when riding */}
      {snap.onBike && !snap.settings.showMobileControls && (
        <div className="fixed bottom-4 right-4 flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => onBikeTrick('wheelie')}
            className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs cursor-pointer"
          >
            Tek Teker (Q)
          </button>
          <button
            onClick={() => onBikeTrick('spin')}
            className="px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-semibold text-xs cursor-pointer"
          >
            360° Dönüş (R)
          </button>
          <button
            onClick={onJump}
            className="px-3 py-2 rounded-lg bg-[#0e131d]/90 border border-white/20 text-white font-semibold text-xs cursor-pointer"
          >
            Bunny Hop (Space)
          </button>
        </div>
      )}
    </div>
  );
}
