import { useMemo, useState } from 'react';
import { Compass, MapPin, Navigation, X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import {
  GANGS,
  HOUSES,
  HudSnapshot,
  SHOP_LABELS,
  formatZhr,
  isMemoNightTime,
} from '../game/types';
import {
  BIKE_SPAWNS,
  DECOR_BUILDINGS,
  FOUNTAIN_POS,
  ROBBERY_HOUSES,
  SHOP_PLACEMENTS,
} from '../game/worldData';

interface MapModalProps {
  snap: HudSnapshot;
  onSetWaypoint: (x: number, z: number, label: string) => void;
  onClearWaypoint: () => void;
  onClose: () => void;
}

type Category = 'all' | 'shops' | 'gangs' | 'houses' | 'robbery';

interface MapPinItem {
  id: string;
  label: string;
  sub: string;
  x: number;
  z: number;
  color: string;
  cat: Exclude<Category, 'all'> | 'landmark';
  badge?: string;
}

const WORLD_MIN = -212;
const WORLD_SIZE = 424;

function toSvg(x: number, z: number): [number, number] {
  const sx = ((x - WORLD_MIN) / WORLD_SIZE) * 1000;
  const sy = ((z - WORLD_MIN) / WORLD_SIZE) * 1000;
  return [sx, sy];
}

export function MapModal({ snap, onSetWaypoint, onClearWaypoint, onClose }: MapModalProps) {
  const [cat, setCat] = useState<Category>('all');
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<MapPinItem | null>(null);

  const pins = useMemo<MapPinItem[]>(() => {
    const list: MapPinItem[] = [
      {
        id: 'fountain',
        label: 'Meydan Çeşmesi',
        sub: 'Ücretsiz su iç • Şehrin merkezi',
        x: FOUNTAIN_POS.x,
        z: FOUNTAIN_POS.z,
        color: '#38bdf8',
        cat: 'landmark',
      },
      {
        id: 'court',
        label: 'Basketbol Sahası',
        sub: 'Kuzeydoğu mahalle sahası',
        x: 74,
        z: -38,
        color: '#22c55e',
        cat: 'landmark',
      },
      {
        id: 'park',
        label: 'Hırtistan Parkı',
        sub: 'Çardak ve gölet kenarı',
        x: -64,
        z: 40,
        color: '#16a34a',
        cat: 'landmark',
      },
      {
        id: 'soccer',
        label: 'Hırtistan Halı Saha',
        sub: 'Batı yeni bölge • Aydınlatmalı halı saha',
        x: -118,
        z: 2,
        color: '#22c55e',
        cat: 'landmark',
      },
      {
        id: 'industrial',
        label: 'Sanayi Bölgesi',
        sub: 'Doğu depo ve konteyner alanı',
        x: 122,
        z: -24,
        color: '#f97316',
        cat: 'landmark',
      },
      {
        id: 'pond_pier',
        label: 'Gölet İskelesi',
        sub: 'Güney sahil iskelesi ve fenerler',
        x: 0,
        z: 118,
        color: '#0ea5e9',
        cat: 'landmark',
      },
      {
        id: 'overlook',
        label: 'Seyir Tepesi',
        sub: 'Kuzey manzara terası ve bayrak',
        x: 0,
        z: -118,
        color: '#f43f5e',
        cat: 'landmark',
      },
      {
        id: 'mahmut',
        label: 'Sapkın Mahmut',
        sub: '23:00–01:00 arası ev soygunları',
        x: -13.5,
        z: 49,
        color: '#a855f7',
        cat: 'robbery',
      },
    ];

    const memoOpen = isMemoNightTime(snap.gameMinutes);
    for (const sh of SHOP_PLACEMENTS) {
      if (sh.isHidden) {
        list.push({
          id: `shop_${sh.id}`,
          label: snap.memoDiscovered
            ? memoOpen
              ? SHOP_LABELS[sh.id]
              : `${SHOP_LABELS[sh.id]} (Kapalı)`
            : 'Gizli Nokta (?)',
          sub: snap.memoDiscovered
            ? memoOpen
              ? 'Şimdi açık! (21:00–05:00 gizli silah tezgahı)'
              : 'Sadece gece 21:00–05:00 arasında gelir'
            : 'Taşçı arkasındaki ara sokakta gece ara (21:00–05:00)',
          x: sh.x,
          z: sh.z,
          color: memoOpen ? '#ef4444' : '#64748b',
          cat: 'shops',
          badge: snap.memoDiscovered ? (memoOpen ? 'SİLAH' : '21:00') : '?',
        });
      } else {
        list.push({
          id: `shop_${sh.id}`,
          label: SHOP_LABELS[sh.id],
          sub: sh.subtitle,
          x: sh.x,
          z: sh.z,
          color: sh.id === 'petshop' ? '#f472b6' : '#f59e0b',
          cat: 'shops',
        });
      }
    }

    for (const g of GANGS) {
      const total = g.memberCount + 1;
      const defeated = snap.defeatedNpcIds.filter(
        (id) => id === `boss_${g.id}` || id.startsWith(`gang_${g.id}_`)
      ).length;
      const rem = Math.max(0, total - defeated);
      const joined = snap.joinedGangs.includes(g.id);
      list.push({
        id: `gang_${g.id}`,
        label: `${g.name} (${rem}/${total})`,
        sub: `Başkan: ${g.bossName} · ${g.threatLabel}${joined ? ' · Üyesin' : ''}`,
        x: g.center[0],
        z: g.center[1],
        color: rem === 0 ? '#64748b' : g.colorHex,
        cat: 'gangs',
      });
    }

    for (const h of HOUSES) {
      const owned = Boolean(snap.ownedHouses[h.id]);
      list.push({
        id: `house_${h.id}`,
        label: h.name,
        sub: owned ? 'Senin evin (içini düzenleyebilirsin)' : `Satılık · ${formatZhr(h.price)}`,
        x: h.x,
        z: h.z,
        color: owned ? '#22c55e' : '#86efac',
        cat: 'houses',
      });
    }

    for (const r of ROBBERY_HOUSES) {
      list.push({
        id: `rob_${r.id}`,
        label: r.name,
        sub: snap.isRobberyWindow
          ? 'Şimdi soyulabilir! (23:00–01:00)'
          : 'Soygun evi (sadece 23:00–01:00)',
        x: r.x,
        z: r.z,
        color: '#a855f7',
        cat: 'robbery',
      });
    }

    return list;
  }, [snap.defeatedNpcIds, snap.gameMinutes, snap.isRobberyWindow, snap.joinedGangs, snap.memoDiscovered, snap.ownedHouses]);

  const visiblePins = pins.filter((p) => cat === 'all' || p.cat === cat || p.cat === 'landmark');
  const [px, py] = toSvg(snap.playerX, snap.playerZ);

  const viewSize = 1000 / zoom;
  const cx = Math.max(viewSize / 2, Math.min(1000 - viewSize / 2, px));
  const cy = Math.max(viewSize / 2, Math.min(1000 - viewSize / 2, py));
  const viewBox = zoom === 1 ? '0 0 1000 1000' : `${cx - viewSize / 2} ${cy - viewSize / 2} ${viewSize} ${viewSize}`;

  const selectedDist = selected
    ? Math.round(Math.hypot(selected.x - snap.playerX, selected.z - snap.playerZ))
    : 0;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-5 pointer-events-auto">
      <div className="w-full max-w-5xl h-[88vh] flex flex-col bg-[#0d131f] border border-amber-400/35 rounded-xl overflow-hidden shadow-2xl">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#121a29]">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display font-bold text-white text-base sm:text-lg leading-tight">
                Hırtistan Haritası
              </h2>
              <p className="text-[11px] text-stone-300">
                Bir noktaya tıkla ve GPS ile işaretle · Kapatmak için M veya ESC
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
            {([
              ['all', 'Tümü'],
              ['shops', 'Dükkanlar'],
              ['gangs', 'Çeteler'],
              ['houses', 'Evler'],
              ['robbery', 'Soygun'],
            ] as Array<[Category, string]>).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setCat(id)}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition ${
                  cat === id
                    ? 'bg-amber-500 text-stone-950 font-semibold'
                    : 'bg-white/5 text-stone-200 hover:bg-white/12'
                }`}
              >
                {label}
              </button>
            ))}

            <button
              onClick={onClose}
              className="ml-2 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Haritayı Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main SVG Map area */}
        <div className="relative flex-1 bg-[#2b4528] overflow-hidden">
          <svg viewBox={viewBox} className="w-full h-full select-none">
            {/* Soft grass grid rings */}
            <rect x="0" y="0" width="1000" height="1000" fill="#3a5a32" />
            <circle cx="500" cy="500" r="460" fill="#426539" opacity="0.5" />

            {/* Park lawn SW & Pond */}
            {(() => {
              const [gx, gy] = toSvg(-64, 40);
              const [pxp, pyp] = toSvg(-57, 51);
              return (
                <>
                  <circle cx={gx} cy={gy} r="92" fill="#2d6a3e" opacity="0.7" />
                  <circle cx={pxp} cy={pyp} r="22" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="2" />
                </>
              );
            })()}

            {/* Basketball Court NE */}
            {(() => {
              const [bx, by] = toSvg(74 - 7, -38 - 10.5);
              const w = (14 / WORLD_SIZE) * 1000;
              const h = (21 / WORLD_SIZE) * 1000;
              return (
                <g>
                  <rect x={bx} y={by} width={w} height={h} fill="#2d6a4f" stroke="#f8fafc" strokeWidth="2.5" rx="2" />
                  <line x1={bx} y1={by + h / 2} x2={bx + w} y2={by + h / 2} stroke="#f8fafc" strokeWidth="2" />
                </g>
              );
            })()}

            {/* New Outer Expansion Landmarks */}
            {(() => {
              const [sx, sy] = toSvg(-118 - 12, 2 - 8.5);
              const [ix, iy] = toSvg(122 - 11, -24 - 11);
              const [pxp, pyp] = toSvg(0, 118);
              const [ox, oy] = toSvg(0, -118);
              return (
                <g>
                  <rect x={sx} y={sy} width={(24 / WORLD_SIZE) * 1000} height={(17 / WORLD_SIZE) * 1000} fill="#15803d" stroke="#f8fafc" strokeWidth="2.5" rx="2" />
                  <rect x={ix} y={iy} width={(22 / WORLD_SIZE) * 1000} height={(22 / WORLD_SIZE) * 1000} fill="#475569" stroke="#f59e0b" strokeWidth="2" rx="2" />
                  <ellipse cx={pxp} cy={pyp} rx="52" ry="36" fill="#0284c7" stroke="#bae6fd" strokeWidth="2.5" opacity="0.9" />
                  <circle cx={ox} cy={oy} r="32" fill="#a8a29e" stroke="#f43f5e" strokeWidth="2" />
                </g>
              );
            })()}

            {/* Grand Outer City Boulevard (±148) & Cross Avenues */}
            {(() => {
              const [gx1, gy1] = toSvg(-148, -148);
              const [gx2, gy2] = toSvg(148, 148);
              const [cx, cy] = toSvg(0, 0);
              const [nx1, ny1] = toSvg(0, -148);
              const [sx1, sy1] = toSvg(0, 148);
              const [wx1, wy1] = toSvg(-148, 2);
              const [ex1, ey1] = toSvg(148, 2);
              return (
                <g>
                  <line x1={nx1} y1={ny1} x2={cx} y2={toSvg(0, -90)[1]} stroke="#262a31" strokeWidth="18" />
                  <line x1={sx1} y1={sy1} x2={cx} y2={toSvg(0, 92)[1]} stroke="#262a31" strokeWidth="18" />
                  <line x1={wx1} y1={wy1} x2={toSvg(-96, 2)[0]} y2={wy1} stroke="#262a31" strokeWidth="18" />
                  <line x1={ex1} y1={ey1} x2={toSvg(96, 2)[0]} y2={ey1} stroke="#262a31" strokeWidth="18" />
                  <rect
                    x={gx1}
                    y={gy1}
                    width={gx2 - gx1}
                    height={gy2 - gy1}
                    fill="none"
                    stroke="#22262c"
                    strokeWidth="26"
                    strokeLinejoin="round"
                  />
                  <rect
                    x={gx1}
                    y={gy1}
                    width={gx2 - gx1}
                    height={gy2 - gy1}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth="1.8"
                    strokeDasharray="10 10"
                    opacity="0.5"
                  />
                </g>
              );
            })()}

            {/* Expanded Outer Boulevard Ring */}
            {(() => {
              const [x1, y1] = toSvg(-96, -90);
              const [x2, y2] = toSvg(96, 92);
              return (
                <g>
                  <rect
                    x={x1}
                    y={y1}
                    width={x2 - x1}
                    height={y2 - y1}
                    fill="none"
                    stroke="#262a31"
                    strokeWidth="24"
                    strokeLinejoin="round"
                  />
                  <rect
                    x={x1}
                    y={y1}
                    width={x2 - x1}
                    height={y2 - y1}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth="1.6"
                    strokeDasharray="9 9"
                    opacity="0.55"
                  />
                </g>
              );
            })()}

            {/* Outer Road Loop */}
            {(() => {
              const [x1, y1] = toSvg(-50, -40);
              const [x2, y2] = toSvg(50, 44);
              return (
                <g>
                  <rect
                    x={x1}
                    y={y1}
                    width={x2 - x1}
                    height={y2 - y1}
                    fill="none"
                    stroke="#2d3138"
                    strokeWidth="32"
                    strokeLinejoin="round"
                  />
                  <rect
                    x={x1}
                    y={y1}
                    width={x2 - x1}
                    height={y2 - y1}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth="2"
                    strokeDasharray="10 9"
                    opacity="0.7"
                  />
                </g>
              );
            })()}

            {/* Inner Meydan Road Loop */}
            {(() => {
              const [x1, y1] = toSvg(-18, -12);
              const [x2, y2] = toSvg(18, 42);
              return (
                <g>
                  <rect
                    x={x1}
                    y={y1}
                    width={x2 - x1}
                    height={y2 - y1}
                    fill="none"
                    stroke="#2d3138"
                    strokeWidth="36"
                    strokeLinejoin="round"
                  />
                  <rect
                    x={x1}
                    y={y1}
                    width={x2 - x1}
                    height={y2 - y1}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth="2"
                    strokeDasharray="10 9"
                    opacity="0.7"
                  />
                </g>
              );
            })()}

            {/* Meydan Cobblestone Plaza */}
            {(() => {
              const [mx, my] = toSvg(-18, -13);
              const mw = (36 / WORLD_SIZE) * 1000;
              const mh = (30 / WORLD_SIZE) * 1000;
              return <rect x={mx} y={my} width={mw} height={mh} fill="#9a9285" stroke="#d6d3d1" strokeWidth="2" rx="4" />;
            })()}

            {/* Background Apartment Blocks */}
            {DECOR_BUILDINGS.map((d, i) => {
              const [bx, by] = toSvg(d.x - d.w / 2, d.z - d.d / 2);
              return (
                <rect
                  key={`db_${i}`}
                  x={bx}
                  y={by}
                  width={(d.w / WORLD_SIZE) * 1000}
                  height={(d.d / WORLD_SIZE) * 1000}
                  fill="#475569"
                  stroke="#334155"
                  strokeWidth="1.5"
                  rx="2"
                />
              );
            })}

            {/* Gang Territory Rings */}
            {(cat === 'all' || cat === 'gangs') &&
              GANGS.map((g) => {
                const [gx, gy] = toSvg(g.center[0], g.center[1]);
                const total = g.memberCount + 1;
                const defeated = snap.defeatedNpcIds.filter(
                  (id) => id === `boss_${g.id}` || id.startsWith(`gang_${g.id}_`)
                ).length;
                const alive = defeated < total;
                return (
                  <circle
                    key={`zone_${g.id}`}
                    cx={gx}
                    cy={gy}
                    r="44"
                    fill={alive ? g.colorHex : '#64748b'}
                    fillOpacity={alive ? 0.24 : 0.1}
                    stroke={alive ? g.colorHex : '#64748b'}
                    strokeWidth="2.5"
                    strokeDasharray={alive ? '0' : '6 5'}
                  />
                );
              })}

            {/* Bicycles */}
            {BIKE_SPAWNS.map((b) => {
              const [bx, by] = toSvg(b.x, b.z);
              return <circle key={b.id} cx={bx} cy={by} r="6" fill="#06b6d4" stroke="#ffffff" strokeWidth="1.5" />;
            })}

            {/* Active Waypoint Line */}
            {snap.waypoint && (() => {
              const [wx, wy] = toSvg(snap.waypoint.x, snap.waypoint.z);
              return (
                <g>
                  <line x1={px} y1={py} x2={wx} y2={wy} stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="10 7" />
                  <circle cx={wx} cy={wy} r="14" fill="none" stroke="#38bdf8" strokeWidth="3" />
                </g>
              );
            })()}

            {/* Active Job Marker */}
            {snap.activeJob && (() => {
              const [jx, jy] = toSvg(snap.activeJob.targetX, snap.activeJob.targetZ);
              return (
                <g>
                  <circle cx={jx} cy={jy} r="18" fill="#facc15" fillOpacity="0.3" stroke="#facc15" strokeWidth="3" />
                  <text x={jx} y={jy + 32} textAnchor="middle" fill="#fef08a" fontSize="14" fontWeight="bold">
                    İş Hedefi
                  </text>
                </g>
              );
            })()}

            {/* Interactive Pins */}
            {visiblePins.map((p) => {
              const [sx, sy] = toSvg(p.x, p.z);
              const isSel = selected?.id === p.id;
              return (
                <g
                  key={p.id}
                  onClick={() => setSelected(p)}
                  style={{ cursor: 'pointer' }}
                >
                  {isSel && (
                    <circle cx={sx} cy={sy} r="20" fill="none" stroke="#ffffff" strokeWidth="3" />
                  )}
                  <circle
                    cx={sx}
                    cy={sy}
                    r={p.cat === 'gangs' ? 11 : p.cat === 'landmark' ? 9 : 10}
                    fill={p.color}
                    stroke="#0f172a"
                    strokeWidth="2.5"
                  />
                  <text
                    x={sx}
                    y={sy - 14}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize={p.cat === 'shops' || p.cat === 'gangs' ? '13' : '11.5'}
                    fontWeight="700"
                    style={{ paintOrder: 'stroke', stroke: '#0f172a', strokeWidth: 3.5 }}
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}

            {/* Player direction chevron */}
            <g transform={`translate(${px}, ${py}) rotate(${((Math.PI - snap.playerYaw) * 180) / Math.PI})`}>
              <circle r="13" fill="#0f172a" opacity="0.65" />
              <polygon points="0,-13 9,10 0,5 -9,10" fill="#ffffff" stroke="#f59e0b" strokeWidth="2" />
            </g>
          </svg>

          {/* Zoom Controls */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5">
            <button
              onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.4).toFixed(1)))}
              className="p-2 rounded-lg bg-[#0d131f]/90 hover:bg-[#1a2438] border border-white/20 text-white cursor-pointer"
              title="Yakınlaştır"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.4).toFixed(1)))}
              className="p-2 rounded-lg bg-[#0d131f]/90 hover:bg-[#1a2438] border border-white/20 text-white cursor-pointer"
              title="Uzaklaştır"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            {zoom > 1 && (
              <button
                onClick={() => setZoom(1)}
                className="p-2 rounded-lg bg-[#0d131f]/90 hover:bg-[#1a2438] border border-white/20 text-white cursor-pointer"
                title="Sıfırla"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Legend */}
          <div className="hidden sm:flex flex-wrap items-center gap-x-3 gap-y-1 absolute bottom-3 left-3 bg-[#0d131f]/90 border border-white/15 rounded-lg px-3 py-1.5 text-[11px] text-stone-200">
            <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Dükkan</span>
            <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full bg-pink-400 inline-block" /> Petshop (Hacite)</span>
            <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Gizli Silahçı</span>
            <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Ev</span>
            <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" /> Soygun</span>
            <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" /> Çeşme / GPS</span>
          </div>

          {/* Selected Pin Card */}
          {selected && (
            <div className="absolute bottom-3 inset-x-3 sm:left-auto sm:right-3 sm:w-72 bg-[#0d131f]/95 border border-amber-400/50 rounded-lg p-3 shadow-xl text-stone-100">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 shrink-0" style={{ color: selected.color }} />
                  <div>
                    <div className="font-display font-bold text-sm leading-tight">{selected.label}</div>
                    <div className="text-[11px] text-stone-300 mt-0.5">{selected.sub}</div>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="text-stone-400 hover:text-white cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-amber-300 tabular-nums">
                  Mesafe: {selectedDist} m
                </span>
                <button
                  onClick={() => onSetWaypoint(selected.x, selected.z, selected.label)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-stone-950 font-semibold text-xs cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  GPS İşaretle
                </button>
              </div>
            </div>
          )}

          {/* Active Waypoint Clear Chip */}
          {snap.waypoint && !selected && (
            <div className="absolute bottom-3 right-3 flex items-center gap-2 bg-[#0d131f]/95 border border-sky-400/60 rounded-lg px-3 py-2 text-xs text-sky-200">
              <Navigation className="w-3.5 h-3.5 text-sky-400" />
              <span>Hedef: <strong>{snap.waypoint.label}</strong></span>
              <button
                onClick={onClearWaypoint}
                className="ml-1 text-stone-400 hover:text-white cursor-pointer"
                title="GPS'i temizle"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
