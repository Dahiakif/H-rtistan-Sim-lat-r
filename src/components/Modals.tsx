import { useState } from 'react';
import {
  Briefcase,
  Check,
  Heart,
  Home,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  EMOTES,
  EmoteId,
  FURNITURE_CATALOG,
  FurnitureId,
  GANGS,
  GameSettings,
  HOUSES,
  HudSnapshot,
  SHOP_ITEMS,
  SHOP_LABELS,
  ShopId,
  formatGameTime,
  formatZhr,
  isMemoNightTime,
} from '../game/types';

/* ------------------- SHOP / MARKET CATALOG ------------------- */
export function ShopModal({
  snap,
  shopId,
  onSelectShop,
  onBuy,
  onStartJob,
  onClose,
}: {
  snap: HudSnapshot;
  shopId: ShopId;
  onSelectShop: (id: ShopId) => void;
  onBuy: (itemId: string) => void;
  onStartJob: (shopId: ShopId, kind: 'delivery' | 'sweep') => void;
  onClose: () => void;
}) {
  const availableShops: ShopId[] = [
    'bakkal',
    'market',
    'doritos_pizza',
    'karpuzcu',
    'petshop',
    'cicekci',
    'berber',
    'kiyafetci',
    'pedmic',
    'tamirci',
    'tasci',
    ...(snap.memoDiscovered && isMemoNightTime(snap.gameMinutes)
      ? (['dilsiz_memo'] as ShopId[])
      : shopId === 'dilsiz_memo'
        ? (['dilsiz_memo'] as ShopId[])
        : []),
  ];
  const items = SHOP_ITEMS.filter((i) => i.shop === shopId);
  const canJob = shopId !== 'dilsiz_memo';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65 pointer-events-auto">
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-xl bg-[#101622] border border-white/15 text-stone-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display font-bold text-lg leading-tight">{SHOP_LABELS[shopId]}</h2>
              <p className="text-xs text-stone-400 tabular-nums">Cüzdan: {formatZhr(snap.money)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shop switcher tabs */}
        <div className="flex gap-1.5 px-4 py-2.5 border-b border-white/10 overflow-x-auto hirt-scroll bg-[#0b1019]">
          {availableShops.map((id) => (
            <button
              key={id}
              onClick={() => onSelectShop(id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition ${
                id === shopId
                  ? id === 'dilsiz_memo'
                    ? 'bg-red-600 text-white'
                    : 'bg-amber-500 text-stone-950 font-semibold'
                  : 'bg-white/5 text-stone-300 hover:bg-white/10'
              }`}
            >
              {SHOP_LABELS[id]}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto hirt-scroll p-4 space-y-4">
          {canJob && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-400/30">
              <div className="flex items-center gap-2 text-xs text-amber-200">
                <Briefcase className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Bu dükkandan iş alıp para (ZHR) kazanabilirsin:</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onStartJob(shopId, 'delivery')}
                  className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Paket Götürme İşi
                </button>
                <button
                  onClick={() => onStartJob(shopId, 'sweep')}
                  className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Yeri Süpürme (+650 ZHR)
                </button>
              </div>
            </div>
          )}

          {shopId === 'dilsiz_memo' && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">
              Dilsiz Memo konuşmadan bir not uzatır: <em>&quot;Parayı bırak, istediğini al. Sessiz ol.&quot;</em>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {items.map((item) => {
              const ownedWeapon = item.weaponId && snap.ownedWeapons.includes(item.weaponId);
              const ownedOutfit = item.outfitId && snap.ownedOutfits.includes(item.outfitId);
              const isEquipped =
                (item.weaponId && snap.equippedWeapon === item.weaponId) ||
                (item.outfitId && snap.equippedOutfit === item.outfitId);

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2.5 p-3.5 rounded-lg bg-[#161e2e] border border-white/10"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-sm text-white">{item.name}</h3>
                      <span className="text-xs font-mono font-bold text-amber-400 whitespace-nowrap tabular-nums">
                        {formatZhr(item.price)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-400">{item.desc}</p>
                    <div className="mt-1.5 flex flex-wrap gap-x-2 text-[11px] text-emerald-300">
                      {item.hunger ? <span>Tokluk +{item.hunger}</span> : null}
                      {item.thirst ? <span>Su +{item.thirst}</span> : null}
                      {item.health ? <span>Can +{item.health}</span> : null}
                      {item.armor ? <span>Zırh +{item.armor}</span> : null}
                      {item.giftLove ? <span className="text-pink-300">Hacite +{item.giftLove}%</span> : null}
                      {item.charisma ? <span className="text-sky-300">Karizma +{item.charisma}</span> : null}
                    </div>
                  </div>

                  <button
                    onClick={() => onBuy(item.id)}
                    className={`w-full py-2 rounded-md text-xs font-semibold cursor-pointer transition ${
                      isEquipped
                        ? 'bg-emerald-700/60 text-emerald-100'
                        : ownedWeapon || ownedOutfit
                          ? 'bg-sky-600 hover:bg-sky-500 text-white'
                          : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                    }`}
                  >
                    {isEquipped
                      ? 'Kullanımda'
                      : ownedWeapon || ownedOutfit
                        ? 'Kuşan / Giy'
                        : `Satın Al (${formatZhr(item.price)})`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------- NOTEBOOK (NOT DEFTERİ) ------------------- */
export function NotebookModal({
  snap,
  onClose,
}: {
  snap: HudSnapshot;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'ceteler' | 'mahalle' | 'soygun' | 'ipuclari'>('ceteler');

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65 pointer-events-auto">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-xl bg-[#16130f] border border-amber-500/35 text-stone-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-amber-500/20">
          <div>
            <h2 className="font-display font-bold text-lg text-amber-300">Çalık’ın Not Defteri</h2>
            <p className="text-xs text-stone-400">
              Çeteler · Mahalleli · Soygunlar · İlerleme ({snap.defeatedGangMembers}/{snap.totalGangMembers})
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-1 px-4 py-2 border-b border-white/10 bg-[#100e0b]">
          {[
            { id: 'ceteler', label: 'Çeteler (6)' },
            { id: 'mahalle', label: 'Mahalleli' },
            { id: 'soygun', label: `Soygunlar (${snap.robberies.length})` },
            { id: 'ipuclari', label: 'İpuçları' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                tab === t.id ? 'bg-amber-500 text-stone-950 font-semibold' : 'text-stone-300 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto hirt-scroll p-4 space-y-2.5">
          {tab === 'ceteler' &&
            GANGS.map((g) => {
              const bossDead = snap.defeatedNpcIds.includes(`boss_${g.id}`);
              const deadCount =
                (bossDead ? 1 : 0) +
                snap.defeatedNpcIds.filter((id) => id.startsWith(`gang_${g.id}_`)).length;
              const total = g.memberCount + 1;
              const joined = snap.joinedGangs.includes(g.id);
              const hostile = snap.hostileGangs.includes(g.id);
              return (
                <div
                  key={g.id}
                  className="p-3 rounded-lg bg-[#201c16] border border-white/10 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.colorHex }} />
                      <span className="font-semibold text-sm text-white">{g.name}</span>
                      <span className="text-[11px] text-stone-400">· {g.threatLabel}</span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-amber-300">
                      {deadCount}/{total} Temizlendi
                    </span>
                  </div>
                  <div className="text-xs text-stone-300">
                    Başkan: <strong className="text-white">{g.bossName}</strong>
                    {bossDead ? ' (Yenildi)' : ''} · Bölge: {g.zoneLabel} ·{' '}
                    {joined ? 'Üyesin' : hostile ? 'Düşman!' : g.joinable ? 'Katılınabilir' : 'Katılım Kapalı'}
                  </div>
                  <p className="text-[11px] text-stone-400">{g.description}</p>
                </div>
              );
            })}

          {tab === 'mahalle' && (
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-lg bg-[#2a1220] border border-pink-400/30">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-pink-200 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 fill-pink-400 text-pink-400" />
                    Hacite (Petshop Çalışanı)
                  </span>
                  <span className="tabular-nums text-pink-300">%{Math.round(snap.haciteLove)} Sevgi</span>
                </div>
                <p className="mt-1 text-stone-300">
                  {snap.haciteIsLover
                    ? 'Artık sevgilisiniz! Petshop’ta seni hep bekliyor.'
                    : 'Gül Çiçekçi’den çiçek alıp hediye edebilir veya Petshop’ta sohbet edebilirsin.'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#201c16] border border-white/10">
                <div className="font-semibold text-purple-300">Sapkın Mahmut</div>
                <p className="mt-1 text-stone-300">
                  Meydanın güney köşesinde bekler. Saat <strong>23:00 – 01:00</strong> arasında ev soygunları için onunla konuş.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#201c16] border border-white/10">
                <div className="font-semibold text-red-300">Dilsiz Memo (Gizli Silahçı)</div>
                <p className="mt-1 text-stone-300">
                  {snap.memoDiscovered
                    ? 'Keşfedildi! Taşçı’nın arka güneybatı sokağında, kırmızı lambanın altında.'
                    : 'Gizli bölgede saklanıyor. İpucu: Taşçı’nın güneybatı arka sokağını kontrol et veya Mahmut’a sor.'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#201c16] border border-white/10">
                <div className="font-semibold text-amber-300">Çalık’ın İtibar Notu</div>
                <p className="mt-1 text-stone-300 tabular-nums">
                  Karizma: {snap.charisma} · Keko Şüphesi: %{Math.round(snap.kekoSuspicion)} · Telefon: {snap.phoneModel} · İş: {snap.jobsDone} · Bisiklet Hareketi: {snap.tricksDone}
                </p>
              </div>
            </div>
          )}

          {tab === 'soygun' &&
            (snap.robberies.length === 0 ? (
              <div className="py-10 text-center text-xs text-stone-400">
                Henüz soygun yapmadın. Saat 23:00–01:00 arası Sapkın Mahmut ile evlere gir!
              </div>
            ) : (
              snap.robberies.map((r) => (
                <div key={r.id} className="p-3 rounded-lg bg-[#201c16] border border-white/10 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-purple-200">{r.houseName}</span>
                    <span className="font-mono text-amber-400 tabular-nums">+{formatZhr(r.earnedZhr)}</span>
                  </div>
                  <div className="mt-1 text-stone-400">
                    Saat {r.gameTime} · Çalınanlar: {r.items.join(', ') || 'Hiçbiri'}
                  </div>
                </div>
              ))
            ))}

          {tab === 'ipuclari' && (
            <div className="space-y-2 text-xs text-stone-300 leading-relaxed">
              <div className="p-3 rounded-lg bg-[#201c16] border border-white/10">
                <strong>Ana Hikaye:</strong> Keko olmadığını kimseye belli etme. Para kazanmak için dükkanlardan paket/süpürme işi al veya bisiklette <strong>Q / R / Space</strong> ile havalı hareketler yap.
              </div>
              <div className="p-3 rounded-lg bg-[#201c16] border border-white/10">
                <strong>Büyük Amaç:</strong> 6 çetedeki tüm üyeleri etkisiz hale getirip mahalleyi iyi insanların yap. Çete üyeleri asla yeniden doğmaz!
              </div>
              <div className="p-3 rounded-lg bg-[#201c16] border border-white/10">
                <strong>Susuzluk ve Yemek:</strong> Meydan Çeşmesi’nden ücretsiz su içebilir, Bakkal/Market/Seyyar Komagene/Dorites Pizza’dan yemek alabilirsin.
              </div>
              <div className="p-3 rounded-lg bg-[#201c16] border border-white/10">
                <strong>Evler:</strong> Meydanın güneyindeki {HOUSES.map((h) => h.name).join(', ')} evlerini satın alıp içini döşeyebilirsin.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------- SETTINGS (SHIFT) ------------------- */
export function SettingsModal({
  snap,
  onUpdate,
  onSkipToNight,
  onAdvanceTime,
  onReset,
  onClose,
}: {
  snap: HudSnapshot;
  onUpdate: (patch: Partial<GameSettings>) => void;
  onSkipToNight: () => void;
  onAdvanceTime: (h: number) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const s = snap.settings;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65 pointer-events-auto">
      <div className="w-full max-w-md rounded-xl bg-[#101622] border border-amber-400/35 text-stone-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div>
            <h2 className="font-display font-bold text-lg">Ayarlar</h2>
            <p className="text-xs text-stone-400">Hızlı erişim tuşu: Shift</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Camera Perspective 3rd -> 1st */}
          <div>
            <label className="block text-stone-300 font-semibold mb-1.5">Kamera Açısı (V)</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdate({ cameraMode: 'third' })}
                className={`py-2.5 rounded-lg font-semibold cursor-pointer border ${
                  s.cameraMode === 'third'
                    ? 'bg-amber-500 text-stone-950 border-amber-400'
                    : 'bg-white/5 text-stone-300 border-white/10'
                }`}
              >
                3. Şahıs (TPS)
              </button>
              <button
                onClick={() => onUpdate({ cameraMode: 'first' })}
                className={`py-2.5 rounded-lg font-semibold cursor-pointer border ${
                  s.cameraMode === 'first'
                    ? 'bg-amber-500 text-stone-950 border-amber-400'
                    : 'bg-white/5 text-stone-300 border-white/10'
                }`}
              >
                1. Şahıs (FPS)
              </button>
            </div>
          </div>

          {/* Mouse sensitivity */}
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-stone-300 font-semibold">Bakış Hassasiyeti</span>
              <span className="tabular-nums text-amber-300">{s.mouseSensitivity.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.2}
              step={0.1}
              value={s.mouseSensitivity}
              onChange={(e) => onUpdate({ mouseSensitivity: parseFloat(e.target.value) })}
              className="w-full accent-amber-500"
            />
          </div>

          {/* Toggles */}
          <div className="space-y-2">
            <label className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 cursor-pointer">
              <span>Oyun Sesleri & Dans Müziği</span>
              <input
                type="checkbox"
                checked={s.soundEnabled}
                onChange={(e) => onUpdate({ soundEnabled: e.target.checked })}
                className="w-4 h-4 accent-amber-500"
              />
            </label>
            <label className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 cursor-pointer">
              <span>Mobil Dokunmatik Tuşları Göster</span>
              <input
                type="checkbox"
                checked={s.showMobileControls}
                onChange={(e) => onUpdate({ showMobileControls: e.target.checked })}
                className="w-4 h-4 accent-amber-500"
              />
            </label>
          </div>

          {/* Time controls */}
          <div className="p-3 rounded-lg bg-[#161e2e] border border-white/10 space-y-2">
            <div className="flex justify-between text-stone-300">
              <span>Oyun Saati</span>
              <span className="font-mono text-amber-300">{formatGameTime(snap.gameMinutes)}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onSkipToNight}
                className="flex-1 py-2 rounded-md bg-purple-600 hover:bg-purple-500 text-white font-semibold cursor-pointer"
              >
                Soygun Saatine Git (23:05)
              </button>
              <button
                onClick={() => onAdvanceTime(4)}
                className="px-3 py-2 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer"
              >
                +4 Saat
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              onClick={() => {
                onReset();
                onClose();
              }}
              className="text-red-400 hover:text-red-300 font-medium cursor-pointer"
            >
              Oyunu Sıfırla
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold cursor-pointer"
            >
              Tamam
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------- EMOTES (İFADELER) ------------------- */
export function EmotesModal({
  activeEmote,
  onTrigger,
  onClose,
}: {
  activeEmote: EmoteId | null;
  onTrigger: (id: EmoteId) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 w-[min(420px,92vw)] rounded-xl bg-[#101622]/96 border border-pink-400/40 text-stone-100 shadow-2xl p-4 pointer-events-auto">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-pink-400" />
          <h3 className="font-display font-bold text-sm">İfadeler & Danslar (B)</h3>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/10 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {EMOTES.map((em) => {
          const active = activeEmote === em.id;
          return (
            <button
              key={em.id}
              onClick={() => {
                onTrigger(em.id);
                onClose();
              }}
              className={`p-2.5 rounded-lg text-left cursor-pointer border transition ${
                active
                  ? 'bg-pink-600/40 border-pink-400 text-white'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-stone-100'
              }`}
            >
              <div className="text-xs font-semibold">{em.name}</div>
              <div className="text-[10px] text-stone-400">{em.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------- DIALOGUE ------------------- */
export function DialogueModal({
  snap,
  onOption,
  onClose,
}: {
  snap: HudSnapshot;
  onOption: (id: string) => void;
  onClose: () => void;
}) {
  const d = snap.dialogue;
  if (!d) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[min(560px,94vw)] rounded-xl bg-[#0e131d]/96 border border-amber-400/50 text-stone-100 shadow-2xl p-4 pointer-events-auto">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <h3 className="font-display font-bold text-base text-amber-300">{d.speaker}</h3>
          <p className="text-[11px] text-stone-400">{d.role}</p>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/10 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-sm text-stone-100 leading-relaxed mb-3">&quot;{d.text}&quot;</p>
      <div className="flex flex-wrap gap-2">
        {d.options.map((opt) => (
          <button
            key={opt.id}
            disabled={opt.disabled}
            onClick={() => !opt.disabled && onOption(opt.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              opt.disabled
                ? 'bg-white/5 text-stone-500 border border-white/10 cursor-not-allowed'
                : opt.accent === 'rose'
                  ? 'bg-pink-600 hover:bg-pink-500 text-white cursor-pointer'
                  : opt.accent === 'amber'
                    ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 cursor-pointer'
                    : opt.accent === 'emerald'
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                      : opt.accent === 'red'
                        ? 'bg-red-600 hover:bg-red-500 text-white cursor-pointer'
                        : 'bg-white/10 hover:bg-white/20 text-stone-100 cursor-pointer'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------- HOUSE INTERIOR EDITOR DOCK ------------------- */
export function HouseEditorDock({
  snap,
  onAddFurniture,
  onMoveFurniture,
  onRemoveFurniture,
  onSetColors,
  onClose,
}: {
  snap: HudSnapshot;
  onAddFurniture: (id: FurnitureId) => void;
  onMoveFurniture: (uid: string, dx: number, dz: number, dRot: number) => void;
  onRemoveFurniture: (uid: string) => void;
  onSetColors: (wall?: number, floor?: number) => void;
  onClose: () => void;
}) {
  if (!snap.insideHouseId || !snap.editingHouse) return null;
  const hs = snap.ownedHouses[snap.insideHouseId];
  if (!hs) return null;

  const wallPresets = [0xe8dfd1, 0xcbd5e1, 0xfde68a, 0xfbcfe8, 0xd1fae5];
  const floorPresets = [0x92623a, 0x475569, 0x57534e, 0x78350f];

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(780px,96vw)] max-h-[44vh] flex flex-col rounded-xl bg-[#0e131d]/96 border border-emerald-400/50 text-stone-100 shadow-2xl pointer-events-auto overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Home className="w-4 h-4 text-emerald-400" />
          <span className="font-display font-bold text-sm">Ev İçi Düzenleme</span>
          <span className="text-xs text-amber-300 tabular-nums">{formatZhr(snap.money)}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1">
            <span className="text-[10px] text-stone-400">Duvar:</span>
            {wallPresets.map((c) => (
              <button
                key={c}
                onClick={() => onSetColors(c, undefined)}
                className="w-4 h-4 rounded-full border border-white/40 cursor-pointer"
                style={{ backgroundColor: `#${c.toString(16).padStart(6, '0')}` }}
              />
            ))}
          </div>
          <div className="hidden sm:flex items-center gap-1">
            <span className="text-[10px] text-stone-400">Zemin:</span>
            {floorPresets.map((c) => (
              <button
                key={c}
                onClick={() => onSetColors(undefined, c)}
                className="w-4 h-4 rounded-full border border-white/40 cursor-pointer"
                style={{ backgroundColor: `#${c.toString(16).padStart(6, '0')}` }}
              />
            ))}
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hirt-scroll p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Buy furniture */}
        <div>
          <div className="text-[11px] font-semibold text-stone-400 mb-1.5">Eşya Satın Al & Ekle</div>
          <div className="grid grid-cols-2 gap-1.5">
            {FURNITURE_CATALOG.map((f) => (
              <button
                key={f.id}
                onClick={() => onAddFurniture(f.id)}
                className="p-2 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-left cursor-pointer"
              >
                <div className="text-[11px] font-semibold truncate">{f.name}</div>
                <div className="text-[10px] text-amber-300 tabular-nums">{formatZhr(f.price)}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Placed items controls */}
        <div>
          <div className="text-[11px] font-semibold text-stone-400 mb-1.5">
            Evdeki Eşyalar ({hs.furniture.length})
          </div>
          <div className="space-y-1.5">
            {hs.furniture.map((pl) => {
              const def = FURNITURE_CATALOG.find((f) => f.id === pl.id);
              return (
                <div key={pl.uid} className="flex items-center justify-between gap-1 p-1.5 rounded bg-white/5 text-[11px]">
                  <span className="truncate font-medium">{def?.name ?? pl.id}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => onMoveFurniture(pl.uid, -0.5, 0, 0)} className="px-1.5 py-0.5 bg-white/10 rounded cursor-pointer">←</button>
                    <button onClick={() => onMoveFurniture(pl.uid, 0.5, 0, 0)} className="px-1.5 py-0.5 bg-white/10 rounded cursor-pointer">→</button>
                    <button onClick={() => onMoveFurniture(pl.uid, 0, -0.5, 0)} className="px-1.5 py-0.5 bg-white/10 rounded cursor-pointer">↑</button>
                    <button onClick={() => onMoveFurniture(pl.uid, 0, 0.5, 0)} className="px-1.5 py-0.5 bg-white/10 rounded cursor-pointer">↓</button>
                    <button onClick={() => onMoveFurniture(pl.uid, 0, 0, Math.PI / 4)} className="p-1 bg-white/10 rounded cursor-pointer"><RotateCw className="w-3 h-3" /></button>
                    <button onClick={() => onRemoveFurniture(pl.uid)} className="p-1 bg-red-600/70 rounded cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------- ROBBERY MINI-GAME (23:00 - 01:00) ------------------- */
export function RobberyModal({
  snap,
  onGrab,
  onFinish,
  onClose,
}: {
  snap: HudSnapshot;
  onGrab: (id: string) => void;
  onFinish: (caught: boolean) => void;
  onClose: () => void;
}) {
  const r = snap.robbery;
  if (!r) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75 pointer-events-auto">
      <div className="w-full max-w-md rounded-xl bg-[#160c24] border border-purple-400/50 text-stone-100 p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-purple-200">{r.houseName}</h2>
            <p className="text-xs text-stone-400">Sapkın Mahmut dışarıda gözcülük yapıyor</p>
          </div>
          {r.phase === 'stealth' && (
            <span className="font-mono font-bold text-lg text-amber-400 tabular-nums">
              {Math.ceil(r.timeLeft)}s
            </span>
          )}
        </div>

        {r.phase === 'stealth' ? (
          <>
            <p className="mt-3 text-xs text-stone-300">Ev sahibi uyanmadan eşyaları hızlıca topla ve kaç!</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {r.loot.map((l) => (
                <button
                  key={l.id}
                  disabled={l.grabbed}
                  onClick={() => onGrab(l.id)}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                    l.grabbed
                      ? 'bg-emerald-900/40 border-emerald-500/40 text-emerald-200 cursor-default'
                      : 'bg-white/5 hover:bg-purple-600/30 border-white/15 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                    <span>{l.name}</span>
                    {l.grabbed && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <div className="mt-1 text-[11px] font-mono text-amber-300 tabular-nums">
                    {formatZhr(l.value)}
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-mono text-amber-300 tabular-nums">
                Toplam: {formatZhr(r.totalEarned)}
              </span>
              <button
                onClick={() => onFinish(false)}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs cursor-pointer"
              >
                Ganimetle Kaç
              </button>
            </div>
          </>
        ) : (
          <div className="mt-4 space-y-3 text-center">
            <div className={`font-display font-bold text-xl ${r.caught ? 'text-red-400' : 'text-emerald-400'}`}>
              {r.caught ? 'Ev Sahibi Uyandı!' : 'Temiz Soygun!'}
            </div>
            <p className="text-sm text-stone-200 tabular-nums">
              Kazanılan: <strong className="text-amber-400">+{formatZhr(r.totalEarned)}</strong>
            </p>
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm cursor-pointer"
            >
              Sokağa Dön
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------- VICTORY & DEATH MODALS ------------------- */
export function VictoryModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 pointer-events-auto">
      <div className="w-full max-w-md rounded-xl bg-[#111827] border border-amber-400/70 p-6 text-center text-stone-100 shadow-2xl">
        <h2 className="font-display font-bold text-3xl text-amber-400">Hırtistan Kurtuldu!</h2>
        <p className="mt-3 text-sm text-stone-200 leading-relaxed">
          6 çetedeki tüm üyeleri etkisiz hale getirip mahalleyi iyi insanların yurdu yaptın. Artık Hacite ile huzurla gezebilir ve evini dilediğin gibi döşeyebilirsin.
        </p>
        <button
          onClick={onClose}
          className="mt-5 px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-display font-bold cursor-pointer"
        >
          Mahallede Gezmeye Devam Et
        </button>
      </div>
    </div>
  );
}

export function DeadModal({ onRespawn }: { onRespawn: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 pointer-events-auto">
      <div className="w-full max-w-sm rounded-xl bg-[#1b0f12] border border-red-500/60 p-6 text-center text-stone-100 shadow-2xl">
        <h2 className="font-display font-bold text-3xl text-red-400">Bayıldın!</h2>
        <p className="mt-2 text-sm text-stone-300">
          Hastanede gözlerini açmaya hazır mısın? (-500 ZHR tedavi)
        </p>
        <button
          onClick={onRespawn}
          className="mt-5 w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold cursor-pointer"
        >
          Meydan’da Ayıl
        </button>
      </div>
    </div>
  );
}
