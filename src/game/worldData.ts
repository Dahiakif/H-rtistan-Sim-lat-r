import { GANGS, GangId, HOUSES, ShopId } from './types';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  label?: string;
}

export interface ShopPlacement {
  id: ShopId;
  title: string;
  subtitle: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY: number; // 0 = faces +Z, Math.PI = faces -Z, Math.PI/2 = faces +X, -Math.PI/2 = faces -X
  doorX: number;
  doorZ: number;
  wallColor: string;
  awningColor: number;
  signBg: string;
  signAccent: string;
  isCart?: boolean;
  isHidden?: boolean;
}

export interface RobberyHouseDef {
  id: string;
  name: string;
  x: number;
  z: number;
  doorX: number;
  doorZ: number;
  wallColor: string;
  roofColor: number;
}

export interface NpcSpawn {
  id: string;
  name: string;
  role: 'hacite' | 'mahmut' | 'memo' | 'gang' | 'boss' | 'civilian' | 'shopkeeper';
  x: number;
  z: number;
  rotY: number;
  gangId?: GangId;
  shopId?: ShopId;
  jacketColor: number;
  pantsColor: number;
  stripeColor: number;
  skinColor: number;
  hairColor: number;
  scale?: number;
  hasHat?: boolean;
  hatStyle?: 'cap' | 'kasket' | 'beanie' | 'police';
  hatColor?: number;
  hairStyle?: 'curly' | 'quiff' | 'buzz' | 'long' | 'bun' | 'slick';
  eyeColor?: number;
  hasGlasses?: boolean;
  hasBeard?: boolean;
  hasApron?: boolean;
  apronColor?: number;
  isFemale?: boolean;
  hasMustache?: boolean;
  weapon?: 'yumruk' | 'sopa' | 'caki' | 'tabanca' | 'pompali' | 'taramali';
  maxHp: number;
}

export const FOUNTAIN_POS = { x: 0, z: 0, radius: 3.4 };

export const BIKE_SPAWNS: Array<{ id: string; x: number; z: number; color: number }> = [
  { id: 'bike_meydan', x: 7.5, z: 6.5, color: 0xf59e0b },
  { id: 'bike_market', x: -16, z: 12, color: 0x06b6d4 },
  { id: 'bike_park', x: 34, z: 34, color: 0xef4444 },
];

export const SHOP_PLACEMENTS: ShopPlacement[] = [
  // North side of Meydan (facing +Z toward square)
  {
    id: 'bakkal',
    title: 'BAKKAL',
    subtitle: 'Simit • Tost • Ayran • Su',
    x: -24,
    z: -24,
    w: 9,
    d: 8,
    h: 7.5,
    rotY: 0,
    doorX: -24,
    doorZ: -18.5,
    wallColor: '#e8dccb',
    awningColor: 0xc2410c,
    signBg: '#7c2d12',
    signAccent: '#fbbf24',
  },
  {
    id: 'market',
    title: 'HIRT MARKET',
    subtitle: 'Gıda • İçecek • İlk Yardım',
    x: -10,
    z: -26,
    w: 12,
    d: 9,
    h: 8.5,
    rotY: 0,
    doorX: -10,
    doorZ: -20,
    wallColor: '#dde5ec',
    awningColor: 0x0284c7,
    signBg: '#0c4a6e',
    signAccent: '#38bdf8',
  },
  {
    id: 'doritos_pizza',
    title: 'DORİTES PİZZA',
    subtitle: 'Sıcak Pizza • Paket Servis',
    x: 10,
    z: -25,
    w: 11,
    d: 8.5,
    h: 8,
    rotY: 0,
    doorX: 10,
    doorZ: -19.2,
    wallColor: '#f3d9b1',
    awningColor: 0xdc2626,
    signBg: '#991b1b',
    signAccent: '#facc15',
  },
  {
    id: 'petshop',
    title: 'PETSHOP',
    subtitle: 'Hacite Burada Çalışıyor',
    x: 24,
    z: -24,
    w: 9.5,
    d: 8,
    h: 7.5,
    rotY: 0,
    doorX: 24,
    doorZ: -18.5,
    wallColor: '#e7f0e6',
    awningColor: 0xec4899,
    signBg: '#831843',
    signAccent: '#f9a8d4',
  },

  // West avenue facing +X
  {
    id: 'berber',
    title: 'MAKAS BERBER',
    subtitle: 'Saç • Sakal • Karizma',
    x: -36,
    z: -4,
    w: 8.5,
    d: 8,
    h: 7,
    rotY: Math.PI / 2,
    doorX: -30.5,
    doorZ: -4,
    wallColor: '#d8dee9',
    awningColor: 0x1d4ed8,
    signBg: '#1e3a8a',
    signAccent: '#ef4444',
  },
  {
    id: 'kiyafetci',
    title: 'KIYAFETÇİ',
    subtitle: 'Eşofman • Takım • Stil',
    x: -36,
    z: 10,
    w: 9,
    d: 9,
    h: 8,
    rotY: Math.PI / 2,
    doorX: -30.2,
    doorZ: 10,
    wallColor: '#f0e6d8',
    awningColor: 0x7c3aed,
    signBg: '#3b0764',
    signAccent: '#c4b5fd',
  },
  {
    id: 'tasci',
    title: 'TAŞÇI',
    subtitle: 'Mermer • Tesbih • İş',
    x: -38,
    z: 28,
    w: 9.5,
    d: 8.5,
    h: 6.5,
    rotY: Math.PI / 2,
    doorX: -32.2,
    doorZ: 28,
    wallColor: '#d6d3d1',
    awningColor: 0x57534e,
    signBg: '#292524',
    signAccent: '#d6d3d1',
  },

  // East avenue facing -X
  {
    id: 'pedmic',
    title: 'PEDMİC',
    subtitle: 'Yerli Telefon Markası',
    x: 36,
    z: -4,
    w: 9,
    d: 8.5,
    h: 8.2,
    rotY: -Math.PI / 2,
    doorX: 30.2,
    doorZ: -4,
    wallColor: '#e2e8f0',
    awningColor: 0x0ea5e9,
    signBg: '#0f172a',
    signAccent: '#38bdf8',
  },
  {
    id: 'cicekci',
    title: 'GÜL ÇİÇEKÇİ',
    subtitle: 'Hacite İçin Taze Çiçek',
    x: 36,
    z: 10,
    w: 8.5,
    d: 8.5,
    h: 6.8,
    rotY: -Math.PI / 2,
    doorX: 30.5,
    doorZ: 10,
    wallColor: '#f6ede4',
    awningColor: 0x16a34a,
    signBg: '#14532d',
    signAccent: '#f472b6',
  },
  {
    id: 'tamirci',
    title: 'USTA TAMİRCİ',
    subtitle: 'Bisiklet & Motor Bakım',
    x: 38,
    z: 28,
    w: 10,
    d: 9,
    h: 6.5,
    rotY: -Math.PI / 2,
    doorX: 31.8,
    doorZ: 28,
    wallColor: '#d4ccc4',
    awningColor: 0xd97706,
    signBg: '#1f2937',
    signAccent: '#f59e0b',
  },

  // Mobile Komagene Çiğ Köfte Cart right by Meydan
  {
    id: 'karpuzcu',
    title: 'SEYYAR KOMAGENE',
    subtitle: 'Etsiz Çiğ Köfte • Dürüm • Şalgam',
    x: -9.5,
    z: 8.5,
    w: 3.4,
    d: 2.2,
    h: 2.8,
    rotY: Math.PI / 6,
    doorX: -8.2,
    doorZ: 10.6,
    wallColor: '#b91c1c',
    awningColor: 0xdc2626,
    signBg: '#991b1b',
    signAccent: '#facc15',
    isCart: true,
  },

  // Hidden Alley: Dilsiz Memo (behind Taşçı / West-South alley)
  {
    id: 'dilsiz_memo',
    title: 'DİLSİZ MEMO',
    subtitle: 'Gizli Silah Tezgahı',
    x: -76,
    z: 62,
    w: 6.5,
    d: 5.5,
    h: 4.5,
    rotY: Math.PI / 4,
    doorX: -72,
    doorZ: 58,
    wallColor: '#3f3f46',
    awningColor: 0x27272a,
    signBg: '#09090b',
    signAccent: '#ef4444',
    isHidden: true,
  },
];

// Robbery target houses (accessible 23:00 - 01:00 with Sapkın Mahmut!)
export const ROBBERY_HOUSES: RobberyHouseDef[] = [
  { id: 'rob_1', name: 'Zengin Tüccar Evi', x: -72, z: 16, doorX: -66.5, doorZ: 16, wallColor: '#f1e4d1', roofColor: 0x7c2d12 },
  { id: 'rob_2', name: 'Emekli Müdür Konağı', x: 74, z: 22, doorX: 68.5, doorZ: 22, wallColor: '#d9e3ea', roofColor: 0x334155 },
  { id: 'rob_3', name: 'Müteahhit Villası', x: 0, z: -64, doorX: 0, doorZ: -58.5, wallColor: '#f5efe6', roofColor: 0x991b1b },
  { id: 'rob_4', name: 'Köşe Apartman Dairesi', x: 22, z: -62, doorX: 22, doorZ: -56.5, wallColor: '#e5dcd2', roofColor: 0x475569 },
];

// Decorative background apartment blocks with varied Turkish roof styles & pastel palettes
export const DECOR_BUILDINGS: Array<{
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  roofType?: 'flat' | 'pitched' | 'terrace';
  hasSolar?: boolean;
  hasWaterTank?: boolean;
}> = [
  { x: -92, z: -38, w: 14, d: 14, h: 16, color: '#dfbe9f', roofType: 'flat', hasSolar: true },
  { x: -92, z: -8, w: 14, d: 14, h: 13, color: '#c4d3e3', roofType: 'pitched' },
  { x: -92, z: 32, w: 13, d: 16, h: 15, color: '#e8c4a6', roofType: 'terrace', hasWaterTank: true },
  { x: 92, z: -38, w: 14, d: 14, h: 17, color: '#d9b5a6', roofType: 'flat', hasSolar: true, hasWaterTank: true },
  { x: 92, z: -8, w: 14, d: 14, h: 12, color: '#d4e2d4', roofType: 'pitched' },
  { x: 92, z: 42, w: 14, d: 14, h: 14, color: '#ebd79e', roofType: 'terrace', hasSolar: true },
  { x: -24, z: -68, w: 14, d: 12, h: 15, color: '#e3cfc2', roofType: 'pitched' },
  { x: -60, z: 86, w: 16, d: 12, h: 12, color: '#d6d3cb', roofType: 'flat', hasWaterTank: true },
  { x: 64, z: 86, w: 16, d: 12, h: 13, color: '#cbd8e2', roofType: 'pitched', hasSolar: true },
  { x: -48, z: -82, w: 15, d: 12, h: 14, color: '#e2c9ad', roofType: 'terrace', hasSolar: true },
  { x: 46, z: -82, w: 15, d: 12, h: 16, color: '#c9d6dc', roofType: 'flat', hasWaterTank: true },
  // Outer expanded ring blocks (East industrial, West residential, North & South outskirts)
  { x: -122, z: -64, w: 16, d: 14, h: 15, color: '#d7c3ae', roofType: 'pitched', hasSolar: true },
  { x: -122, z: 58, w: 16, d: 16, h: 18, color: '#bfcdda', roofType: 'flat', hasWaterTank: true },
  { x: 122, z: -64, w: 18, d: 14, h: 13, color: '#cbd5e1', roofType: 'flat', hasSolar: true },
  { x: 122, z: 18, w: 16, d: 16, h: 14, color: '#e3cab2', roofType: 'terrace', hasWaterTank: true },
  { x: 122, z: 66, w: 15, d: 15, h: 17, color: '#d5dfc8', roofType: 'pitched' },
  { x: -96, z: -112, w: 18, d: 14, h: 16, color: '#e0c9b8', roofType: 'flat', hasSolar: true },
  { x: 96, z: -112, w: 18, d: 14, h: 19, color: '#c8d6de', roofType: 'terrace', hasWaterTank: true },
  { x: -96, z: 118, w: 18, d: 14, h: 14, color: '#e5d4b3', roofType: 'pitched' },
  { x: 96, z: 118, w: 18, d: 14, h: 15, color: '#cfd8c7', roofType: 'flat', hasSolar: true },
  // Grand outer ring neighborhood (beyond ±148 boulevard)
  { x: -176, z: -120, w: 18, d: 16, h: 18, color: '#dfd1c0', roofType: 'flat', hasSolar: true },
  { x: -176, z: -30, w: 16, d: 18, h: 15, color: '#cad8e6', roofType: 'pitched' },
  { x: -176, z: 68, w: 18, d: 16, h: 19, color: '#e7ccb2', roofType: 'terrace', hasWaterTank: true },
  { x: 176, z: -115, w: 18, d: 16, h: 20, color: '#cbd5e1', roofType: 'terrace', hasSolar: true },
  { x: 176, z: -10, w: 16, d: 18, h: 14, color: '#dce6d5', roofType: 'pitched' },
  { x: 176, z: 86, w: 18, d: 16, h: 17, color: '#ebdcb2', roofType: 'flat', hasWaterTank: true },
  { x: -118, z: -174, w: 20, d: 16, h: 18, color: '#d8cfc5', roofType: 'pitched', hasSolar: true },
  { x: 118, z: -174, w: 20, d: 16, h: 17, color: '#d0dde8', roofType: 'flat', hasWaterTank: true },
  { x: -120, z: 174, w: 20, d: 16, h: 16, color: '#e2d0bc', roofType: 'terrace', hasSolar: true },
  { x: 120, z: 174, w: 20, d: 16, h: 19, color: '#c8d6d0', roofType: 'pitched' },
  { x: 0, z: 176, w: 22, d: 14, h: 15, color: '#e5dcd0', roofType: 'flat', hasSolar: true },
];

// Continuous rectangular road loop waypoints for cars & motorcycles (two lanes: outer CW, inner CCW)
export const OUTER_ROAD_LOOP: Array<[number, number]> = [
  [-18, -12],
  [18, -12],
  [18, 42],
  [-18, 42],
];

export const WIDE_ROAD_LOOP: Array<[number, number]> = [
  [-50, -40],
  [50, -40],
  [50, 44],
  [-50, 44],
];

export const TREE_POSITIONS: Array<[number, number, number]> = [
  [-11, -7, 1.0],
  [11, -7, 1.1],
  [-11, 14, 0.95],
  [11, 14, 1.05],
  [-45, 58, 1.15],
  [-58, 36, 1.0],
  [-62, 54, 1.2],
  [44, 58, 1.05],
  [60, 56, 1.15],
  [60, 38, 0.95],
  [-70, -44, 1.2],
  [-80, -24, 1.1],
  [78, -28, 1.15],
  [82, -52, 1.25],
  [-14, 56, 0.95],
  [14, 56, 1.0],
  [-42, -50, 1.05],
  [38, -50, 1.1],
  [-82, 46, 1.25],
  [-66, 70, 1.1],
  [-86, 68, 1.2],
  [72, 72, 1.15],
  [86, 62, 1.2],
  [-102, 12, 1.3],
  [102, 12, 1.25],
  [-32, -88, 1.3],
  [0, -88, 1.25],
  [32, -88, 1.35],
  // Outer expanded grove around new zones
  [-24, -112, 1.35], [24, -112, 1.3], [0, -124, 1.4], [-42, -108, 1.25], [42, -108, 1.3],
  [-112, -26, 1.25], [-128, 0, 1.35], [-118, 28, 1.2], [-108, -88, 1.3],
  [108, -28, 1.25], [116, -88, 1.35], [110, 42, 1.2], [114, 92, 1.3],
  [-32, 108, 1.25], [32, 108, 1.3], [-68, 114, 1.2], [68, 114, 1.25],
  [-14, 126, 1.15], [16, 128, 1.25],
  // Grand outer greenbelt trees
  [-62, -162, 1.4], [62, -162, 1.4], [-34, -172, 1.3], [34, -172, 1.3],
  [-160, -76, 1.35], [-160, 22, 1.4], [160, -68, 1.35], [160, 42, 1.4],
  [-72, 162, 1.35], [72, 162, 1.35], [-146, 134, 1.3], [146, 134, 1.35],
];

export const STREETLIGHT_POSITIONS: Array<[number, number]> = [
  [-14, -14],
  [14, -14],
  [-14, 18],
  [14, 18],
  [-14, 40],
  [14, 40],
  [-46, -14],
  [-46, 18],
  [-46, 42],
  [46, -14],
  [46, 18],
  [46, 42],
  [0, -42],
  [0, 56],
  // Outer boulevard streetlights
  [-92, -40], [92, -40], [-92, 44], [92, 44],
  [-50, -90], [50, -90], [-50, 92], [50, 92],
  [0, -98], [0, 98], [-98, 2], [98, 2],
  // Grand outer boulevard streetlights (±148)
  [-144, -144], [144, -144], [-144, 144], [144, 144],
  [-74, -144], [74, -144], [-74, 144], [74, 144],
  [-144, -40], [-144, 44], [144, -40], [144, 44],
];

export function buildInitialNpcs(): NpcSpawn[] {
  const list: NpcSpawn[] = [];

  // Hacite at Petshop!
  list.push({
    id: 'npc_hacite',
    name: 'Hacite',
    role: 'hacite',
    x: 24,
    z: -17.2,
    rotY: 0,
    shopId: 'petshop',
    jacketColor: 0xec4899,
    pantsColor: 0x1e293b,
    stripeColor: 0xfce7f3,
    skinColor: 0xf0c6a8,
    hairColor: 0x3b2314,
    hairStyle: 'long',
    eyeColor: 0x452b16,
    hasApron: true,
    apronColor: 0xfff1f2,
    isFemale: true,
    maxHp: 120,
  });

  // Sapkın Mahmut near South Meydan corner (guides night robberies 23:00-01:00)
  list.push({
    id: 'npc_mahmut',
    name: 'Sapkın Mahmut',
    role: 'mahmut',
    x: -13.5,
    z: 49,
    rotY: Math.PI * 0.8,
    jacketColor: 0x27272a,
    pantsColor: 0x18181b,
    stripeColor: 0xa855f7,
    skinColor: 0xd9a985,
    hairColor: 0x18181b,
    hasHat: true,
    hatStyle: 'beanie',
    hatColor: 0x3b0764,
    hasMustache: true,
    hasBeard: true,
    eyeColor: 0x1f2937,
    maxHp: 160,
  });

  // Dilsiz Memo in the hidden alley!
  list.push({
    id: 'npc_memo',
    name: 'Dilsiz Memo',
    role: 'memo',
    x: -73,
    z: 59,
    rotY: Math.PI / 4,
    shopId: 'dilsiz_memo',
    jacketColor: 0x18181b,
    pantsColor: 0x27272a,
    stripeColor: 0xef4444,
    skinColor: 0xcf9b76,
    hairColor: 0x4b5563,
    hasHat: true,
    hatStyle: 'kasket',
    hatColor: 0x18181b,
    hasMustache: true,
    hasBeard: true,
    maxHp: 220,
  });

  // Pedestrians — rich diverse Turkish mahalle residents!
  const civData: Array<{
    name: string;
    x: number;
    z: number;
    c: number;
    p?: number;
    f?: boolean;
    m?: boolean;
    b?: boolean;
    g?: boolean;
    apron?: number;
    hat?: 'cap' | 'kasket' | 'beanie';
    hair?: 'curly' | 'quiff' | 'buzz' | 'long' | 'bun' | 'slick';
    hairC?: number;
    skin?: number;
  }> = [
    { name: 'Rıza Abi', x: 5, z: -5, c: 0x475569, p: 0x1e293b, m: true, hat: 'kasket', hairC: 0x52525b },
    { name: 'Fatma Teyze', x: -5, z: -6, c: 0x7e22ce, p: 0x312e81, f: true, hair: 'bun', hairC: 0x52525b },
    { name: 'Kamil', x: 8, z: 16, c: 0x0f766e, p: 0x1f2937, hair: 'quiff', g: true },
    { name: 'Zekiye Abla', x: -12, z: 22, c: 0xbe123c, p: 0x1e293b, f: true, hair: 'long', hairC: 0x451a03 },
    { name: 'Turgut', x: 24, z: 14, c: 0x1d4ed8, p: 0x334155, b: true, hair: 'buzz' },
    { name: 'Hüseyin Dayı', x: -24, z: 2, c: 0x78350f, p: 0x292524, m: true, hat: 'kasket', hairC: 0x6b7280, skin: 0xd9a985 },
    { name: 'Merve', x: 22, z: -2, c: 0xdb2777, p: 0x1e293b, f: true, hair: 'long', g: true, hairC: 0x291810 },
    { name: 'Osman', x: 2, z: 28, c: 0x3f6212, p: 0x1f2937, b: true, hair: 'curly', skin: 0xdcaa86 },
    { name: 'Bülent', x: -24, z: 34, c: 0x334155, p: 0x0f172a, m: true, hair: 'slick' },
    { name: 'Nurcan', x: 16, z: 32, c: 0xb45309, p: 0x1c1917, f: true, hair: 'bun', hairC: 0x3b2314 },
    { name: 'Çaycı Cemal', x: -12.6, z: -1.4, c: 0xe2e8f0, p: 0x1e293b, m: true, apron: 0x991b1b, hair: 'buzz', hairC: 0x3f3f46 },
    { name: 'Simitçi İbo', x: 9.2, z: -5.4, c: 0xb91c1c, p: 0x1f2937, hat: 'cap', apron: 0xf8fafc, m: true },
    { name: 'Öğrenci Berk', x: 64, z: -32, c: 0x0284c7, p: 0x1f2937, hair: 'curly', g: true, skin: 0xebbfa0 },
    { name: 'Ayla', x: -26, z: 14, c: 0x059669, p: 0x1e293b, f: true, hair: 'long', hairC: 0x271811 },
    { name: 'Emekli Yaşar', x: -61, z: 39, c: 0x57534e, p: 0x292524, m: true, hat: 'kasket', hairC: 0x9ca3af },
    { name: 'Manav Mustafa', x: -24, z: -15.5, c: 0x15803d, p: 0x1e293b, m: true, b: true, apron: 0x14532d, hair: 'quiff' },
  ];
  civData.forEach((civ, idx) => {
    list.push({
      id: `civ_${idx}`,
      name: civ.name,
      role: 'civilian',
      x: civ.x,
      z: civ.z,
      rotY: Math.random() * Math.PI * 2,
      jacketColor: civ.c,
      pantsColor: civ.p ?? 0x1f2937,
      stripeColor: 0xe5e7eb,
      skinColor: civ.skin ?? 0xe6b896,
      hairColor: civ.hairC ?? (idx % 3 === 0 ? 0x52525b : 0x1c1917),
      hairStyle: civ.hair ?? (civ.f ? 'long' : 'quiff'),
      hasHat: Boolean(civ.hat),
      hatStyle: civ.hat,
      hasGlasses: civ.g,
      hasBeard: civ.b,
      hasApron: Boolean(civ.apron),
      apronColor: civ.apron,
      isFemale: civ.f,
      hasMustache: civ.m,
      maxHp: 65,
    });
  });

  // 6 Gangs — Boss + Permanent Members (no respawn!)
  const memberFirstNames: Record<GangId, string[]> = {
    baliklar: ['Hamsi', 'Lüfer', 'Sazan', 'Kefal'],
    taklaci_guvercinler: ['Kanat', 'Maviş', 'Takla', 'Boz'],
    leylekler: ['Gaga', 'Uzun', 'Çatı', 'Bacak'],
    kaptanlar: ['Dümen', 'Reis', 'Pruva', 'Tayfa', 'Çapa'],
    goriller: ['Kas', 'Demir', 'Balyoz', 'Kıran', 'Ayı'],
    egzozcular: ['Turbo', 'Duman', 'Subap', 'Rölanti', 'Karter', 'Nitro'],
  };

  const bossStyles: Record<
    GangId,
    { hat?: 'cap' | 'kasket' | 'beanie'; hair: 'curly' | 'quiff' | 'buzz' | 'slick'; beard?: boolean; eye?: number }
  > = {
    baliklar: { hat: 'kasket', hair: 'buzz', beard: false, eye: 0x0ea5e9 },
    taklaci_guvercinler: { hat: 'cap', hair: 'quiff', beard: true, eye: 0x3b82f6 },
    leylekler: { hair: 'slick', beard: false, eye: 0x16a34a },
    kaptanlar: { hat: 'kasket', hair: 'slick', beard: true, eye: 0x1e3a8a },
    goriller: { hair: 'buzz', beard: true, eye: 0x451a03 },
    egzozcular: { hat: 'cap', hair: 'quiff', beard: true, eye: 0x18181b },
  };
  const memberHairs: Array<'curly' | 'quiff' | 'buzz' | 'slick'> = ['curly', 'quiff', 'buzz', 'slick'];

  for (const gang of GANGS) {
    const [cx, cz] = gang.center;
    const bs = bossStyles[gang.id];
    // Boss
    list.push({
      id: `boss_${gang.id}`,
      name: `${gang.bossName} (Başkan)`,
      role: 'boss',
      gangId: gang.id,
      x: cx,
      z: cz,
      rotY: 0,
      jacketColor: gang.colorNum,
      pantsColor: 0x111827,
      stripeColor: gang.accentNum,
      skinColor: gang.id === 'goriller' ? 0xd29d76 : 0xdfb08c,
      hairColor: gang.id === 'kaptanlar' ? 0x374151 : 0x171717,
      hairStyle: bs.hair,
      eyeColor: bs.eye,
      scale: gang.id === 'goriller' ? 1.24 : 1.12,
      hasHat: Boolean(bs.hat),
      hatStyle: bs.hat,
      hatColor: gang.colorNum,
      hasBeard: bs.beard,
      hasMustache: gang.id === 'goriller' || gang.id === 'egzozcular' || gang.id === 'kaptanlar',
      weapon: gang.bossWeapon,
      maxHp: gang.bossHp,
    });

    // Regular members in ring around boss
    const names = memberFirstNames[gang.id];
    for (let i = 0; i < gang.memberCount; i++) {
      const ang = (i / gang.memberCount) * Math.PI * 2 + 0.4;
      const rad = 5.4 + (i % 2) * 2.2;
      const isArmed = i / gang.memberCount < gang.armedRatio;
      const hatType = i % 3 === 0 ? 'cap' : i % 3 === 1 ? 'beanie' : undefined;
      list.push({
        id: `gang_${gang.id}_${i}`,
        name: `${gang.name.split(' ')[0]} ${names[i % names.length]}`,
        role: 'gang',
        gangId: gang.id,
        x: cx + Math.cos(ang) * rad,
        z: cz + Math.sin(ang) * rad,
        rotY: -ang,
        jacketColor: gang.colorNum,
        pantsColor: 0x1f2937,
        stripeColor: gang.accentNum,
        skinColor: i % 2 === 0 ? 0xe3b692 : 0xd5a47f,
        hairColor: i % 4 === 0 ? 0x3b2314 : 0x1f2937,
        hairStyle: memberHairs[i % memberHairs.length],
        scale: gang.id === 'goriller' ? 1.1 : 1.0,
        hasHat: Boolean(hatType),
        hatStyle: hatType,
        hatColor: i % 2 === 0 ? gang.colorNum : 0x18181b,
        hasBeard: i % 3 === 1,
        hasMustache: i % 4 === 2,
        weapon: isArmed ? gang.memberWeapon : 'yumruk',
        maxHp: gang.memberHp,
      });
    }
  }

  return list;
}

export function buildStaticColliders(): BoxCollider[] {
  const cols: BoxCollider[] = [];

  for (const s of SHOP_PLACEMENTS) {
    if (s.isCart) {
      cols.push({ minX: s.x - 1.8, maxX: s.x + 1.8, minZ: s.z - 1.3, maxZ: s.z + 1.3, label: s.title });
      continue;
    }
    const rot = Math.abs(Math.sin(s.rotY)) > 0.5;
    const hw = (rot ? s.d : s.w) / 2;
    const hd = (rot ? s.w : s.d) / 2;
    cols.push({ minX: s.x - hw, maxX: s.x + hw, minZ: s.z - hd, maxZ: s.z + hd, label: s.title });
  }

  for (const h of HOUSES) {
    cols.push({ minX: h.x - 5.2, maxX: h.x + 5.2, minZ: h.z - 4.4, maxZ: h.z + 4.4, label: h.name });
  }

  for (const r of ROBBERY_HOUSES) {
    cols.push({ minX: r.x - 4.6, maxX: r.x + 4.6, minZ: r.z - 4.0, maxZ: r.z + 4.0, label: r.name });
  }

  for (const d of DECOR_BUILDINGS) {
    cols.push({ minX: d.x - d.w / 2, maxX: d.x + d.w / 2, minZ: d.z - d.d / 2, maxZ: d.z + d.d / 2 });
  }

  return cols;
}
