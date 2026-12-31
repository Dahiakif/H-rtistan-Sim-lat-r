export type CameraMode = 'third' | 'first';

export type GangId =
  | 'taklaci_guvercinler'
  | 'leylekler'
  | 'goriller'
  | 'baliklar'
  | 'kaptanlar'
  | 'egzozcular';

export type ShopId =
  | 'bakkal'
  | 'market'
  | 'tamirci'
  | 'petshop'
  | 'berber'
  | 'karpuzcu'
  | 'doritos_pizza'
  | 'cicekci'
  | 'tasci'
  | 'kiyafetci'
  | 'pedmic'
  | 'dilsiz_memo';

export type WeaponId = 'yumruk' | 'sopa' | 'caki' | 'tabanca' | 'pompali' | 'taramali';

export type EmoteId = 'kelo' | 'cuguli' | 'salla' | 'cekirdek' | 'halay' | 'kas';

export type OutfitId = 'hirt_klasik' | 'esofman_siyah' | 'keko_gizli_takim' | 'polo_beyaz' | 'deri_ceket' | 'altin_zincir_set';

export type FurnitureId =
  | 'koltuk'
  | 'tv_unitesi'
  | 'hali'
  | 'yatak'
  | 'masa'
  | 'bitki'
  | 'tablo'
  | 'lamba'
  | 'pedmic_stand';

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  desc: string;
  shop: ShopId;
  category: 'yemek' | 'icecek' | 'hediye' | 'silah' | 'mermi' | 'zirh' | 'kiyafet' | 'telefon' | 'stil' | 'pet' | 'hizmet';
  hunger?: number;
  thirst?: number;
  health?: number;
  armor?: number;
  weaponId?: WeaponId;
  ammo?: number;
  outfitId?: OutfitId;
  giftLove?: number;
  charisma?: number;
  kekoDisguise?: number;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  price: number;
  damage: number;
  range: number;
  cooldown: number;
  ammoPerShot: number;
  isMelee: boolean;
  spread?: number;
  pellets?: number;
  color: number;
}

export interface GangDef {
  id: GangId;
  name: string;
  bossName: string;
  threatLabel: string;
  threatRank: number; // 1 = En tehlikesizi, 6 = En tehlikelisi
  joinable: boolean;
  joinCost: number;
  colorHex: string;
  colorNum: number;
  accentNum: number;
  zoneLabel: string;
  center: [number, number];
  memberCount: number; // excludes boss, boss is +1
  armedRatio: number;
  memberWeapon: WeaponId;
  bossWeapon: WeaponId;
  memberHp: number;
  bossHp: number;
  description: string;
}

export interface OutfitDef {
  id: OutfitId;
  name: string;
  price: number;
  jacketColor: number;
  pantsColor: number;
  stripeColor: number;
  hairColor: number;
  hatColor: number | null;
  hasChain: boolean;
  disguiseBonus: number;
  desc: string;
}

export interface FurnitureDef {
  id: FurnitureId;
  name: string;
  price: number;
  color: number;
  size: [number, number, number];
}

export interface PlacedFurniture {
  uid: string;
  id: FurnitureId;
  x: number;
  z: number;
  rotY: number;
}

export interface HouseDef {
  id: string;
  name: string;
  price: number;
  x: number;
  z: number;
  doorX: number;
  doorZ: number;
  exteriorColor: number;
  roofColor: number;
  desc: string;
}

export interface OwnedHouseState {
  wallColor: number;
  floorColor: number;
  furniture: PlacedFurniture[];
}

export interface RobberyRecord {
  id: string;
  houseName: string;
  items: string[];
  earnedZhr: number;
  gameTime: string;
}

export interface ActiveJob {
  type: 'delivery' | 'sweep';
  shopId: ShopId;
  title: string;
  targetX: number;
  targetZ: number;
  targetLabel: string;
  rewardZhr: number;
  progress: number; // 0..1 for sweep
}

export interface DialogueOption {
  id: string;
  label: string;
  accent?: 'amber' | 'rose' | 'emerald' | 'red';
  disabled?: boolean;
}

export interface DialoguePayload {
  npcId: string;
  speaker: string;
  role: string;
  text: string;
  options: DialogueOption[];
}

export interface RobberyModalState {
  houseId: string;
  houseName: string;
  phase: 'stealth' | 'done';
  timeLeft: number;
  loot: Array<{ id: string; name: string; value: number; grabbed: boolean }>;
  totalEarned: number;
  caught: boolean;
}

export interface GameSettings {
  cameraMode: CameraMode;
  mouseSensitivity: number;
  soundEnabled: boolean;
  showMobileControls: boolean;
  mobileControlsSet?: boolean;
  jumpKey: string;
  interactKey: string;
  settingsKey: string;
  attackKey: string;
  timePaused: boolean;
}

export interface SaveState {
  money: number; // ZHR
  health: number;
  maxHealth: number;
  armor: number;
  hunger: number;
  thirst: number;
  charisma: number;
  kekoSuspicion: number; // 0 = gizli, 100 = herkes keko olduğunu anladı
  ownedWeapons: WeaponId[];
  equippedWeapon: WeaponId;
  ammo: number;
  ownedOutfits: OutfitId[];
  equippedOutfit: OutfitId;
  hasPhone: boolean;
  phoneModel: string;
  hasPet: boolean;
  petName: string;
  flowersCount: number;
  haciteLove: number; // 0..100
  haciteIsLover: boolean;
  joinedGangs: GangId[];
  hostileGangs: GangId[];
  defeatedNpcIds: string[]; // permanent! no respawn
  ownedHouses: Record<string, OwnedHouseState>;
  robberies: RobberyRecord[];
  gameMinutes: number; // 0..1440 (starts at 14:30 = 870)
  tricksDone: number;
  jobsDone: number;
  victoryShown: boolean;
  memoDiscovered: boolean;
  dayCount: number;
  begDayCount: number;
  begLastDay: number;
  beggedNpcTimes: Record<string, number>; // npcId -> total gameMinutes when last asked
  chattedNpcDay: Record<string, number>; // npcId -> dayCount when last gained chat bonus
  lastTrickTime: number;
  settings: GameSettings;
}

export interface ContextPrompt {
  label: string;
  subLabel?: string;
  actionType:
    | 'shop'
    | 'fountain'
    | 'npc'
    | 'bike'
    | 'house'
    | 'robbery'
    | 'job_dropoff'
    | 'job_sweep'
    | 'memo'
    | 'bed';
  refId: string;
}

export interface MinimapBlip {
  x: number;
  z: number;
  color: string;
  kind: 'player' | 'shop' | 'gang' | 'boss' | 'police' | 'bike' | 'job' | 'house' | 'robbery' | 'memo' | 'hacite';
  label?: string;
}

export interface HudSnapshot {
  screen: 'title' | 'playing';
  money: number;
  health: number;
  maxHealth: number;
  armor: number;
  hunger: number;
  thirst: number;
  charisma: number;
  kekoSuspicion: number;
  wantedLevel: number; // 0..5
  wantedTimer: number;
  gameMinutes: number;
  isRobberyWindow: boolean;
  equippedWeapon: WeaponId;
  ownedWeapons: WeaponId[];
  ammo: number;
  cameraMode: CameraMode;
  onBike: boolean;
  bikeSpeed: number;
  activeEmote: EmoteId | null;
  insideHouseId: string | null;
  insideShopId: ShopId | null;
  editingHouse: boolean;
  prompt: ContextPrompt | null;
  activeJob: ActiveJob | null;
  totalGangMembers: number;
  remainingGangMembers: number;
  defeatedGangMembers: number;
  joinedGangs: GangId[];
  hostileGangs: GangId[];
  haciteLove: number;
  haciteIsLover: boolean;
  flowersCount: number;
  hasPhone: boolean;
  phoneModel: string;
  hasPet: boolean;
  memoDiscovered: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  blips: MinimapBlip[];
  toast: { id: number; text: string; tone: 'info' | 'gold' | 'danger' | 'love' } | null;
  trickBanner: { id: number; text: string; bonus: string } | null;
  dialogue: DialoguePayload | null;
  activeShop: ShopId | null;
  robbery: RobberyModalState | null;
  victoryModal: boolean;
  deadModal: boolean;
  settings: GameSettings;
  robberies: RobberyRecord[];
  defeatedNpcIds: string[];
  ownedHouses: Record<string, OwnedHouseState>;
  ownedOutfits: OutfitId[];
  equippedOutfit: OutfitId;
  tricksDone: number;
  jobsDone: number;
  hitMarker: boolean;
  damageFlash: boolean;
  waypoint: { x: number; z: number; label: string } | null;
}

export const WORLD_HALF = 210;

export const GANGS: GangDef[] = [
  {
    id: 'baliklar',
    name: 'Balıklar',
    bossName: 'Samet',
    threatLabel: 'En tehlikesizi',
    threatRank: 1,
    joinable: true,
    joinCost: 800,
    colorHex: '#06b6d4',
    colorNum: 0x06b6d4,
    accentNum: 0xe0f2fe,
    zoneLabel: 'Park Kenarı Gölet',
    center: [-52, 46],
    memberCount: 4,
    armedRatio: 0,
    memberWeapon: 'yumruk',
    bossWeapon: 'sopa',
    memberHp: 55,
    bossHp: 90,
    description: 'Sakin takılırlar, suya bakıp düşünürler. Katılmak kolaydır.',
  },
  {
    id: 'taklaci_guvercinler',
    name: 'Taklacı Güvercinler',
    bossName: 'Sedat',
    threatLabel: '2. en tehlikesiz',
    threatRank: 2,
    joinable: true,
    joinCost: 1500,
    colorHex: '#38bdf8',
    colorNum: 0x0284c7,
    accentNum: 0xf8fafc,
    zoneLabel: 'Güvercinlik Parkı',
    center: [50, 48],
    memberCount: 4,
    armedRatio: 0.25,
    memberWeapon: 'sopa',
    bossWeapon: 'tabanca',
    memberHp: 65,
    bossHp: 110,
    description: 'Çatıda güvercin besleyip mahalleyi gözetlerler.',
  },
  {
    id: 'leylekler',
    name: 'Leylekler',
    bossName: 'Kutay',
    threatLabel: 'Vasatın biraz altı',
    threatRank: 3,
    joinable: true,
    joinCost: 2200,
    colorHex: '#10b981',
    colorNum: 0x059669,
    accentNum: 0xd1fae5,
    zoneLabel: 'Kuzeydoğu Sokak',
    center: [62, -16],
    memberCount: 4,
    armedRatio: 0.35,
    memberWeapon: 'caki',
    bossWeapon: 'tabanca',
    memberHp: 75,
    bossHp: 120,
    description: 'Uzun boylu, hızlı koşan mahalle ekibi.',
  },
  {
    id: 'kaptanlar',
    name: 'Kaptanlar',
    bossName: 'Ali',
    threatLabel: 'Orta',
    threatRank: 4,
    joinable: true,
    joinCost: 3500,
    colorHex: '#eab308',
    colorNum: 0x1e3a8a,
    accentNum: 0xfacc15,
    zoneLabel: 'Batı Bulvarı',
    center: [-64, -14],
    memberCount: 5,
    armedRatio: 0.5,
    memberWeapon: 'tabanca',
    bossWeapon: 'pompali',
    memberHp: 90,
    bossHp: 145,
    description: 'Kendilerini mahallenin kaptanı sanarlar, söz dinletmeyi severler.',
  },
  {
    id: 'goriller',
    name: 'Goriller',
    bossName: 'Saniye Mahir',
    threatLabel: '2. en tehlikelisi',
    threatRank: 5,
    joinable: false,
    joinCost: 0,
    colorHex: '#d97706',
    colorNum: 0x92400e,
    accentNum: 0xfbbf24,
    zoneLabel: 'Kuzeybatı Depo',
    center: [-50, -64],
    memberCount: 5,
    armedRatio: 0.65,
    memberWeapon: 'tabanca',
    bossWeapon: 'pompali',
    memberHp: 115,
    bossHp: 190,
    description: 'İri yarı ve sert mizaçlılar. Katılım kabul etmezler.',
  },
  {
    id: 'egzozcular',
    name: 'Egzozcular',
    bossName: 'Nevzat',
    threatLabel: 'En tehlikelisi',
    threatRank: 6,
    joinable: false,
    joinCost: 0,
    colorHex: '#ef4444',
    colorNum: 0xb91c1c,
    accentNum: 0x1f2937,
    zoneLabel: 'Kuzeydoğu Sanayi',
    center: [52, -62],
    memberCount: 6,
    armedRatio: 0.85,
    memberWeapon: 'taramali',
    bossWeapon: 'taramali',
    memberHp: 130,
    bossHp: 230,
    description: 'Abart egzozlu arabaları ve ağır silahlarıyla Hırtistan’ın en belalı çetesi.',
  },
];

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  yumruk: {
    id: 'yumruk',
    name: 'Yumruk',
    price: 0,
    damage: 18,
    range: 2.9,
    cooldown: 0.42,
    ammoPerShot: 0,
    isMelee: true,
    color: 0xd6a57a,
  },
  sopa: {
    id: 'sopa',
    name: 'Beyzbol Sopası',
    price: 1200,
    damage: 34,
    range: 3.4,
    cooldown: 0.52,
    ammoPerShot: 0,
    isMelee: true,
    color: 0x854d0e,
  },
  caki: {
    id: 'caki',
    name: 'Sustalı Çakı',
    price: 2400,
    damage: 42,
    range: 3.0,
    cooldown: 0.34,
    ammoPerShot: 0,
    isMelee: true,
    color: 0x94a3b8,
  },
  tabanca: {
    id: 'tabanca',
    name: 'Tabanca',
    price: 5500,
    damage: 38,
    range: 34,
    cooldown: 0.36,
    ammoPerShot: 1,
    isMelee: false,
    spread: 0.02,
    pellets: 1,
    color: 0x1f2937,
  },
  pompali: {
    id: 'pompali',
    name: 'Pompalı Tüfek',
    price: 9800,
    damage: 24,
    range: 18,
    cooldown: 0.85,
    ammoPerShot: 2,
    isMelee: false,
    spread: 0.14,
    pellets: 5,
    color: 0x374151,
  },
  taramali: {
    id: 'taramali',
    name: 'Taramalı SMG',
    price: 15000,
    damage: 26,
    range: 36,
    cooldown: 0.14,
    ammoPerShot: 1,
    isMelee: false,
    spread: 0.055,
    pellets: 1,
    color: 0x111827,
  },
};

export const OUTFITS: Record<OutfitId, OutfitDef> = {
  hirt_klasik: {
    id: 'hirt_klasik',
    name: 'Klasik Hırt Eşofmanı',
    price: 0,
    jacketColor: 0x1e293b,
    pantsColor: 0x0f172a,
    stripeColor: 0xf59e0b,
    hairColor: 0x171717,
    hatColor: null,
    hasChain: true,
    disguiseBonus: 0,
    desc: 'Çalık’ın efsane çizgili mahalle kombini.',
  },
  esofman_siyah: {
    id: 'esofman_siyah',
    name: 'Tam Siyah Şapkalı',
    price: 2200,
    jacketColor: 0x18181b,
    pantsColor: 0x09090b,
    stripeColor: 0xe5e7eb,
    hairColor: 0x171717,
    hatColor: 0x18181b,
    hasChain: false,
    disguiseBonus: 12,
    desc: 'Gece soygunları için şık ve sade.',
  },
  polo_beyaz: {
    id: 'polo_beyaz',
    name: 'Beyaz Polo Beyefendi',
    price: 3800,
    jacketColor: 0xf1f5f9,
    pantsColor: 0x334155,
    stripeColor: 0x0284c7,
    hairColor: 0x262626,
    hatColor: null,
    hasChain: false,
    disguiseBonus: 35,
    desc: 'Keko olmadığını kanıtlamak için birebir.',
  },
  keko_gizli_takim: {
    id: 'keko_gizli_takim',
    name: 'Lacivert Takım Elbise',
    price: 6500,
    jacketColor: 0x1e3a8a,
    pantsColor: 0x172554,
    stripeColor: 0xf8fafc,
    hairColor: 0x1c1917,
    hatColor: null,
    hasChain: false,
    disguiseBonus: 55,
    desc: 'Polis ve mahalleli seni iş insanı sanar.',
  },
  deri_ceket: {
    id: 'deri_ceket',
    name: 'Asi Deri Ceket',
    price: 5200,
    jacketColor: 0x451a03,
    pantsColor: 0x1f2937,
    stripeColor: 0xd97706,
    hairColor: 0x171717,
    hatColor: null,
    hasChain: true,
    disguiseBonus: 20,
    desc: 'Bisiklet hareketlerinde ekstra hava katar.',
  },
  altin_zincir_set: {
    id: 'altin_zincir_set',
    name: 'Hırtistan Kralı Kırmızısı',
    price: 11000,
    jacketColor: 0x991b1b,
    pantsColor: 0x111827,
    stripeColor: 0xfbbf24,
    hairColor: 0x171717,
    hatColor: 0x7f1d1d,
    hasChain: true,
    disguiseBonus: 40,
    desc: 'Mahallede saygıyı zirveye taşır.',
  },
};

export const FURNITURE_CATALOG: FurnitureDef[] = [
  { id: 'koltuk', name: 'L Köşe Koltuk', price: 3200, color: 0x334155, size: [2.8, 0.85, 1.2] },
  { id: 'tv_unitesi', name: 'Plazma TV Ünitesi', price: 4500, color: 0x1f2937, size: [2.4, 1.5, 0.6] },
  { id: 'hali', name: 'Anadolu Halısı', price: 1400, color: 0x991b1b, size: [3.2, 0.08, 2.2] },
  { id: 'yatak', name: 'Çift Kişilik Yatak', price: 4000, color: 0x1e40af, size: [2.0, 0.7, 2.4] },
  { id: 'masa', name: 'Çay & Yemek Masası', price: 1800, color: 0x78350f, size: [1.5, 0.8, 1.5] },
  { id: 'bitki', name: 'Salon Çiçeği', price: 650, color: 0x15803d, size: [0.65, 1.3, 0.65] },
  { id: 'tablo', name: 'Mahalle Tablosu', price: 900, color: 0xf59e0b, size: [1.6, 1.0, 0.14] },
  { id: 'lamba', name: 'Köşe Lambader', price: 1100, color: 0xfef3c7, size: [0.55, 1.9, 0.55] },
  { id: 'pedmic_stand', name: 'Pedmic Şarj Standı', price: 2500, color: 0x0ea5e9, size: [0.9, 1.1, 0.6] },
];

export const HOUSES: HouseDef[] = [
  {
    id: 'gecekondu',
    name: 'Huzur Gecekondu',
    price: 15000,
    x: -28,
    z: 68,
    doorX: -28,
    doorZ: 62,
    exteriorColor: 0xe7d8c5,
    roofColor: 0x9a3412,
    desc: 'Mütevazı ama sıcak. Kendi köşeni kurmak için ideal.',
  },
  {
    id: 'daire',
    name: 'Meydan Dairesi',
    price: 42000,
    x: 0,
    z: 70,
    doorX: 0,
    doorZ: 64,
    exteriorColor: 0xcbd5e1,
    roofColor: 0x475569,
    desc: 'Meydana yakın ferah ev. Hacite bile buraya bayılır.',
  },
  {
    id: 'kosk',
    name: 'Hırtistan Köşkü',
    price: 95000,
    x: 28,
    z: 68,
    doorX: 28,
    doorZ: 62,
    exteriorColor: 0xfef3c7,
    roofColor: 0x7c2d12,
    desc: 'Tüm mahallenin parmakla göstereceği lüks konak.',
  },
  {
    id: 'gol_villasi',
    name: 'Göl Kenarı Villası',
    price: 135000,
    x: -46,
    z: 126,
    doorX: -46,
    doorZ: 120,
    exteriorColor: 0xe0f2fe,
    roofColor: 0x1e3a8a,
    desc: 'Güney gölet iskelesi yakınında ferah bahçeli villa.',
  },
  {
    id: 'tepe_konak',
    name: 'Seyir Tepesi Konağı',
    price: 185000,
    x: 52,
    z: -124,
    doorX: 52,
    doorZ: -118,
    exteriorColor: 0xf5f5f4,
    roofColor: 0x7f1d1d,
    desc: 'Kuzey tepesinde manzaralı, yüksek tavanlı özel konak.',
  },
  {
    id: 'saray',
    name: 'Hırtistan Sarayı',
    price: 290000,
    x: 0,
    z: -172,
    doorX: 0,
    doorZ: -166,
    exteriorColor: 0xfef9c3,
    roofColor: 0x451a03,
    desc: 'Şehrin zirvesindeki altın detaylı efsane saray.',
  },
];

export const SHOP_LABELS: Record<ShopId, string> = {
  bakkal: 'Bakkal',
  market: 'Hırt Market',
  tamirci: 'Usta Tamirci',
  petshop: 'Petshop (Hacite)',
  berber: 'Makas Berber',
  karpuzcu: 'Seyyar Komagene',
  doritos_pizza: 'Dorites Pizza',
  cicekci: 'Gül Çiçekçi',
  tasci: 'Mermer Taşçı',
  kiyafetci: 'Hırt Kıyafetçi',
  pedmic: 'Pedmic Mağazası',
  dilsiz_memo: 'Dilsiz Memo',
};

export const SHOP_ITEMS: ShopItem[] = [
  // Bakkal
  { id: 'simit', name: 'Taze Simit', price: 35, desc: 'Sıcak susamlı mahalle klasiği.', shop: 'bakkal', category: 'yemek', hunger: 26 },
  { id: 'tost', name: 'Kaşarlı Tost', price: 90, desc: 'Bastırılmış salçalı tost.', shop: 'bakkal', category: 'yemek', hunger: 45, health: 8 },
  { id: 'doner', name: 'Hatay Usulü Döner', price: 160, desc: 'Bol soslu, tok tutar.', shop: 'bakkal', category: 'yemek', hunger: 75, health: 18 },
  { id: 'ayran', name: 'Buz Gibi Ayran', price: 40, desc: 'Çalkalanmış köpüklü ayran.', shop: 'bakkal', category: 'icecek', thirst: 48, hunger: 6 },
  { id: 'su_bakkal', name: 'Şişe Su', price: 20, desc: 'Susuzluğa birebir.', shop: 'bakkal', category: 'icecek', thirst: 65 },
  { id: 'cekirdek_pkt', name: 'Tuzlu Çekirdek', price: 30, desc: 'Kelo oturuşunun vazgeçilmezi.', shop: 'bakkal', category: 'yemek', hunger: 18, charisma: 2 },

  // Market
  { id: 'mkt_ekmek', name: 'Sandviç & Peynir', price: 120, desc: 'Pratik market paketi.', shop: 'market', category: 'yemek', hunger: 55 },
  { id: 'mkt_enerji', name: 'Hırt Enerji İçeceği', price: 85, desc: 'Hem susuzluğu giderir hem can verir.', shop: 'market', category: 'icecek', thirst: 55, health: 22 },
  { id: 'mkt_kola', name: '2.5L Kola', price: 110, desc: 'Mahalle buluşması boyu.', shop: 'market', category: 'icecek', thirst: 80 },
  { id: 'mkt_ilkyardim', name: 'İlk Yardım Kiti', price: 450, desc: 'Canını hızla doldurur.', shop: 'market', category: 'hizmet', health: 85 },
  { id: 'mkt_cikolata', name: 'Fıstıklı Çikolata', price: 65, desc: 'Tatlı krizine ve keyfe iyi gelir.', shop: 'market', category: 'yemek', hunger: 25, health: 10 },

  // Seyyar Komagene (Çiğ Köfteci)
  { id: 'komagene_durum', name: 'Acılı Çiğ Köfte Dürüm', price: 65, desc: 'Bol marul, limon ve nar ekşili klasik dürüm.', shop: 'karpuzcu', category: 'yemek', hunger: 44, health: 8 },
  { id: 'komagene_mega', name: 'Mega Komagene Dürüm', price: 120, desc: 'Çift lavaş, ekstra çiğ köfte, tok tutar.', shop: 'karpuzcu', category: 'yemek', hunger: 78, health: 18 },
  { id: 'komagene_porsiyon', name: 'Komagene Porsiyon Menü', price: 195, desc: 'Nar ekşili aile boyu çiğ köfte ve yeşillik.', shop: 'karpuzcu', category: 'yemek', hunger: 100, health: 30 },
  { id: 'komagene_salgam', name: 'Buzlu Şalgam & Ayran', price: 45, desc: 'Acılı dürümün yanına birebir!', shop: 'karpuzcu', category: 'icecek', thirst: 72, hunger: 6 },

  // Dorites Pizza
  { id: 'doritos_dilim', name: 'Dorites Çıtır Dilim', price: 130, desc: 'Bol peynirli cipsli pizza dilimi.', shop: 'doritos_pizza', category: 'yemek', hunger: 52, health: 10 },
  { id: 'doritos_orta', name: 'Dorites Özel Orta Boy', price: 290, desc: 'Çıtır kenarlı mahalle efsanesi.', shop: 'doritos_pizza', category: 'yemek', hunger: 95, thirst: -5, health: 30 },
  { id: 'doritos_menu', name: 'Dorites Aşk Menüsü', price: 420, desc: 'Hacite’yi de etkiler (+12 sevgi).', shop: 'doritos_pizza', category: 'yemek', hunger: 100, thirst: 50, health: 35, giftLove: 12 },

  // Çiçekçi
  { id: 'gul_demeti', name: 'Kırmızı Gül Demeti', price: 320, desc: 'Hacite’ye hediye edilebilir (+22 sevgi).', shop: 'cicekci', category: 'hediye', giftLove: 22 },
  { id: 'papatya', name: 'Papatya Buketi', price: 180, desc: 'Zarif bir jest (+14 sevgi).', shop: 'cicekci', category: 'hediye', giftLove: 14 },

  // Berber
  { id: 'sac_trasi', name: 'Hırt Fade Saç Kesimi', price: 350, desc: 'Karizma +15, keko şüphesini azaltır.', shop: 'berber', category: 'stil', charisma: 15, kekoDisguise: 25 },
  { id: 'full_bakim', name: 'Saç + Sakal + Maske', price: 700, desc: 'Pırıl pırıl ol, kimse anlamaz!', shop: 'berber', category: 'stil', charisma: 30, kekoDisguise: 45, health: 20 },

  // Kıyafetçi
  { id: 'out_siyah', name: OUTFITS.esofman_siyah.name, price: OUTFITS.esofman_siyah.price, desc: OUTFITS.esofman_siyah.desc, shop: 'kiyafetci', category: 'kiyafet', outfitId: 'esofman_siyah' },
  { id: 'out_polo', name: OUTFITS.polo_beyaz.name, price: OUTFITS.polo_beyaz.price, desc: OUTFITS.polo_beyaz.desc, shop: 'kiyafetci', category: 'kiyafet', outfitId: 'polo_beyaz' },
  { id: 'out_takim', name: OUTFITS.keko_gizli_takim.name, price: OUTFITS.keko_gizli_takim.price, desc: OUTFITS.keko_gizli_takim.desc, shop: 'kiyafetci', category: 'kiyafet', outfitId: 'keko_gizli_takim' },
  { id: 'out_deri', name: OUTFITS.deri_ceket.name, price: OUTFITS.deri_ceket.price, desc: OUTFITS.deri_ceket.desc, shop: 'kiyafetci', category: 'kiyafet', outfitId: 'deri_ceket' },
  { id: 'out_kral', name: OUTFITS.altin_zincir_set.name, price: OUTFITS.altin_zincir_set.price, desc: OUTFITS.altin_zincir_set.desc, shop: 'kiyafetci', category: 'kiyafet', outfitId: 'altin_zincir_set' },

  // Petshop
  { id: 'pet_muhabbet', name: 'Taklacı Muhabbet Kuşu', price: 1400, desc: 'Hacite’nin gözdesi, sevgi kazandırır.', shop: 'petshop', category: 'pet', giftLove: 16, charisma: 10 },
  { id: 'pet_kopek', name: 'Sadık Kangal Yavrusu', price: 3200, desc: 'Sevimli yoldaş ve mahalle havası.', shop: 'petshop', category: 'pet', giftLove: 24, charisma: 18 },
  { id: 'pet_mama', name: 'Premium Kuş/Kedi Maması', price: 180, desc: 'Hacite’ye işinde destek ol (+10 sevgi).', shop: 'petshop', category: 'hediye', giftLove: 10 },

  // Pedmic Telefon Markası
  { id: 'pedmic_lite', name: 'Pedmic Hırt 12 Lite', price: 2400, desc: 'Zamanı ileri sarma özelliği açılır.', shop: 'pedmic', category: 'telefon', charisma: 8 },
  { id: 'pedmic_pro', name: 'Pedmic Pro Max 15', price: 6800, desc: 'Karizma +25, Hacite’ye hava atarsın!', shop: 'pedmic', category: 'telefon', charisma: 25, giftLove: 15 },
  { id: 'pedmic_ultra', name: 'Pedmic Altın Ultra', price: 12500, desc: 'Zirve yerli marka telefon.', shop: 'pedmic', category: 'telefon', charisma: 45, giftLove: 20 },

  // Tamirci
  { id: 'tamir_bisiklet', name: 'Bisiklet Modifiye', price: 950, desc: 'Hareket bonuslarını ve karizmayı artırır.', shop: 'tamirci', category: 'hizmet', charisma: 18 },
  { id: 'tamir_can', name: 'Hızlı Pansuman & Çay', price: 150, desc: 'Tamircide çay içip dinlen.', shop: 'tamirci', category: 'hizmet', health: 55, thirst: 45 },

  // Taşçı
  { id: 'tasci_kolye', name: 'Oltu Taşı Tesbih', price: 480, desc: 'Mahallede ağırlığını artırır.', shop: 'tasci', category: 'stil', charisma: 14 },
  { id: 'tasci_mermer', name: 'Ev İçin Mermer Süs', price: 1100, desc: 'Karizma +12, keko şüphesini düşürür.', shop: 'tasci', category: 'stil', charisma: 12, kekoDisguise: 15 },

  // Dilsiz Memo (Gizli Silahçı)
  { id: 'wpn_sopa', name: 'Beyzbol Sopası', price: WEAPONS.sopa.price, desc: 'Yakın dövüşte sert darbe.', shop: 'dilsiz_memo', category: 'silah', weaponId: 'sopa' },
  { id: 'wpn_caki', name: 'Sustalı Çakı', price: WEAPONS.caki.price, desc: 'Hızlı ve sessiz yakın silah.', shop: 'dilsiz_memo', category: 'silah', weaponId: 'caki' },
  { id: 'wpn_tabanca', name: 'Tabanca', price: WEAPONS.tabanca.price, desc: 'Orta menzil, güçlü vuruş.', shop: 'dilsiz_memo', category: 'silah', weaponId: 'tabanca' },
  { id: 'wpn_pompali', name: 'Pompalı Tüfek', price: WEAPONS.pompali.price, desc: 'Yakından 5 saçma dağıtır.', shop: 'dilsiz_memo', category: 'silah', weaponId: 'pompali' },
  { id: 'wpn_taramali', name: 'Taramalı SMG', price: WEAPONS.taramali.price, desc: 'Seri ateş, çete temizliği için.', shop: 'dilsiz_memo', category: 'silah', weaponId: 'taramali' },
  { id: 'memo_ammo', name: 'Mermi Paketi (+45)', price: 900, desc: 'Tüm ateşli silahlar için.', shop: 'dilsiz_memo', category: 'mermi', ammo: 45 },
  { id: 'memo_armor', name: 'Çelik Yelek (+100)', price: 2200, desc: 'Kurşunlara karşı koruma.', shop: 'dilsiz_memo', category: 'zirh', armor: 100 },
];

export const EMOTES: Array<{ id: EmoteId; name: string; desc: string }> = [
  { id: 'kelo', name: 'Kelo Oturuşu', desc: 'Klasik çömelme duruşu' },
  { id: 'cuguli', name: 'Cuguli Dansı', desc: 'Karnını tutup göbek sallama' },
  { id: 'halay', name: 'Oyun Havası', desc: 'Omuz ve kol sallama' },
  { id: 'cekirdek', name: 'Çekirdek Çitleme', desc: 'Sakin mahalle keyfi' },
  { id: 'salla', name: 'El Sallama', desc: 'Mahalleliye selam ver' },
  { id: 'kas', name: 'Kas Gösterme', desc: 'Çetelere gözdağı ver' },
];

export const ROBBERY_LOOT_POOL = [
  { id: 'tv', name: 'Dev Plazma TV', min: 1400, max: 2600 },
  { id: 'pedmic', name: 'Kutulu Pedmic Telefon', min: 1100, max: 2100 },
  { id: 'altin', name: 'Altın Bilezik Çifti', min: 1800, max: 3200 },
  { id: 'hali', name: 'El Dokuma Halı', min: 900, max: 1650 },
  { id: 'konsol', name: 'Oyun Konsolu', min: 1500, max: 2800 },
  { id: 'caydanlik', name: 'Bakır Çaydanlık', min: 550, max: 980 },
  { id: 'saat', name: 'Gümüş Kol Saati', min: 800, max: 1450 },
  { id: 'hoparlor', name: 'Bluetooth Hoparlör', min: 650, max: 1200 },
];

export const INITIAL_SAVE: SaveState = {
  money: 75, // Başlangıç: 75 ZHR
  health: 100,
  maxHealth: 100,
  armor: 0,
  hunger: 88,
  thirst: 82,
  charisma: 10,
  kekoSuspicion: 35,
  ownedWeapons: ['yumruk'],
  equippedWeapon: 'yumruk',
  ammo: 30,
  ownedOutfits: ['hirt_klasik'],
  equippedOutfit: 'hirt_klasik',
  hasPhone: false,
  phoneModel: 'Tuşlu Mahalle Telefonu',
  hasPet: false,
  petName: '',
  flowersCount: 0,
  haciteLove: 12,
  haciteIsLover: false,
  joinedGangs: [],
  hostileGangs: [],
  defeatedNpcIds: [],
  ownedHouses: {},
  robberies: [],
  gameMinutes: 14 * 60 + 30, // 14:30 afternoon sun
  tricksDone: 0,
  jobsDone: 0,
  victoryShown: false,
  memoDiscovered: false,
  dayCount: 1,
  begDayCount: 0,
  begLastDay: 1,
  beggedNpcTimes: {},
  chattedNpcDay: {},
  lastTrickTime: 0,
  settings: {
    cameraMode: 'third',
    mouseSensitivity: 1.0,
    soundEnabled: true,
    showMobileControls:
      typeof window !== 'undefined' &&
      (Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth <= 960),
    jumpKey: 'Space',
    interactKey: 'KeyE',
    settingsKey: 'ShiftLeft',
    attackKey: 'KeyF',
    timePaused: false,
  },
};

export function formatZhr(amount: number): string {
  return `${Math.floor(amount).toLocaleString('tr-TR')} ZHR`;
}

export function formatGameTime(minutes: number): string {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(m / 60).toString().padStart(2, '0');
  const mm = (m % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export function isRobberyWindowTime(minutes: number): boolean {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  // 23:00 (1380) to 01:00 (60)
  return m >= 23 * 60 || m <= 60;
}

export function isMemoNightTime(minutes: number): boolean {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  // 21:00 (1260) to 05:00 (300)
  return m >= 21 * 60 || m < 5 * 60;
}
