import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoundEngine } from './audio';
import { BOSS_DIALOGUES, CIVILIAN_DIALOGUES, HACITE_LINES, pickRandom } from './dialogues';
import {
  buildBasketballCourt,
  buildBench,
  buildBicycle,
  buildBillboard,
  buildBusStop,
  buildCar,
  buildCharacter,
  buildFountain,
  buildFurnitureMesh,
  buildHouseExterior,
  buildIndustrialDepot,
  buildLaundryLine,
  buildMarketStall,
  buildMosque,
  buildMotorcycle,
  buildParkGazebo,
  buildPigeon,
  buildPigeonCoop,
  buildPlanter,
  buildPlayground,
  buildPondPier,
  buildScenicOverlook,
  buildSemaverStand,
  buildShopBuilding,
  buildShopInterior,
  buildSignpost,
  buildSimitCart,
  buildSoccerField,
  buildSolarHeater,
  buildStreetLight,
  buildTeaTable,
  buildTrashContainer,
  buildTree,
  CharacterRig,
  attachWeaponMesh,
  getRoofTileTex,
} from './models';
import {
  createAsphaltTexture,
  createBuildingFacadeTexture,
  createCobbleTexture,
  createGrassTexture,
  createLightPoolTexture,
  createSidewalkTexture,
  createSkyGradientTexture,
} from './textures';
import {
  ActiveJob,
  CameraMode,
  ContextPrompt,
  DialoguePayload,
  EmoteId,
  FURNITURE_CATALOG,
  FurnitureId,
  GANGS,
  GangId,
  GameSettings,
  HOUSES,
  HudSnapshot,
  INITIAL_SAVE,
  MinimapBlip,
  OUTFITS,
  OutfitId,
  PlacedFurniture,
  ROBBERY_LOOT_POOL,
  RobberyModalState,
  SaveState,
  SHOP_ITEMS,
  SHOP_LABELS,
  ShopId,
  WEAPONS,
  WeaponId,
  WORLD_HALF,
  formatGameTime,
  formatZhr,
  isMemoNightTime,
  isRobberyWindowTime,
} from './types';
import {
  BIKE_SPAWNS,
  BoxCollider,
  buildInitialNpcs,
  buildStaticColliders,
  DECOR_BUILDINGS,
  FOUNTAIN_POS,
  NpcSpawn,
  OUTER_ROAD_LOOP,
  ROBBERY_HOUSES,
  SHOP_PLACEMENTS,
  STREETLIGHT_POSITIONS,
  TREE_POSITIONS,
  WIDE_ROAD_LOOP,
} from './worldData';

const SAVE_KEY = 'hirtistan_simulator_save_v1';

interface LiveNpc {
  spawn: NpcSpawn;
  rig: CharacterRig;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  hostile: boolean;
  isPolice?: boolean;
  attackCd: number;
  wanderTimer: number;
  wanderDirX: number;
  wanderDirZ: number;
  homeX: number;
  homeZ: number;
  hitFlash: number;
  knockVx?: number;
  knockVz?: number;
  dyingTimer?: number;
}

interface LiveVehicle {
  kind: 'car' | 'moto' | 'police';
  group: THREE.Group;
  wheels: THREE.Mesh[];
  loop: Array<[number, number]>;
  segIdx: number;
  t: number;
  speed: number;
  x: number;
  z: number;
  yaw: number;
  lightBarR?: THREE.Mesh;
  lightBarB?: THREE.Mesh;
}

interface LiveBike {
  id: string;
  group: THREE.Group;
  wheelF: THREE.Mesh;
  wheelB: THREE.Mesh;
  x: number;
  z: number;
  yaw: number;
  occupied: boolean;
}

interface TracerShot {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  fromPlayer: boolean;
  damage: number;
}

interface DustParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

const _vec3 = new THREE.Vector3();
const _vec3B = new THREE.Vector3();

function cloneSave(src: SaveState): SaveState {
  return JSON.parse(JSON.stringify(src)) as SaveState;
}

function loadSaveFromStorage(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return cloneSave(INITIAL_SAVE);
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return {
      ...cloneSave(INITIAL_SAVE),
      ...parsed,
      settings: {
        ...INITIAL_SAVE.settings,
        ...(parsed.settings ?? {}),
        showMobileControls:
          parsed.settings?.mobileControlsSet && parsed.settings.showMobileControls !== undefined
            ? parsed.settings.showMobileControls
            : typeof window !== 'undefined' &&
              (Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
                'ontouchstart' in window ||
                navigator.maxTouchPoints > 0 ||
                window.innerWidth <= 960),
      },
      ownedHouses: parsed.ownedHouses ?? {},
      robberies: parsed.robberies ?? [],
      defeatedNpcIds: parsed.defeatedNpcIds ?? [],
      joinedGangs: parsed.joinedGangs ?? [],
      hostileGangs: parsed.hostileGangs ?? [],
      ownedWeapons: parsed.ownedWeapons ?? ['yumruk'],
      ownedOutfits: parsed.ownedOutfits ?? ['hirt_klasik'],
      dayCount: parsed.dayCount ?? 1,
      begDayCount: parsed.begDayCount ?? 0,
      begLastDay: parsed.begLastDay ?? (parsed.dayCount ?? 1),
      beggedNpcTimes: parsed.beggedNpcTimes ?? {},
      chattedNpcDay: parsed.chattedNpcDay ?? {},
      lastTrickTime: parsed.lastTrickTime ?? 0,
    };
  } catch {
    return cloneSave(INITIAL_SAVE);
  }
}

export class HirtistanEngine {
  private container: HTMLElement;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private sound = new SoundEngine();

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private isSoftwareGl = false;
  private frameId = 0;
  private disposed = false;

  // Lighting refs for dynamic day/night
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private fog!: THREE.FogExp2;
  private streetBulbMats: THREE.MeshBasicMaterial[] = [];
  private streetPoolMats: THREE.MeshBasicMaterial[] = [];
  private headlightMats: THREE.MeshBasicMaterial[] = [];
  private stringBulbMats: THREE.MeshBasicMaterial[] = [];
  private stepDustAccum = 0;

  // Groups
  private worldGroup = new THREE.Group();
  private interiorGroup = new THREE.Group();
  private interiorFurnitureGroup = new THREE.Group();
  private shopInteriorGroup = new THREE.Group();
  private interiorWallMats: THREE.MeshStandardMaterial[] = [];
  private interiorFloorMat!: THREE.MeshStandardMaterial;
  private fountainWater!: THREE.Mesh;
  private fountainStreams!: THREE.Group;
  private fountainMist!: THREE.Points;
  private jobBeacon!: THREE.Group;
  private robberyRings: Map<string, THREE.Mesh> = new Map();
  private memoLamp!: THREE.PointLight;
  private memoShopGroup: THREE.Group | null = null;
  private memoWasNight = false;
  private overlookFlag: THREE.Object3D | null = null;

  // Sky & atmosphere refs
  private skyDome!: THREE.Mesh;
  private skyDayTex!: THREE.CanvasTexture;
  private skySunsetTex!: THREE.CanvasTexture;
  private skyNightTex!: THREE.CanvasTexture;
  private sunDisc!: THREE.Mesh;
  private moonDisc!: THREE.Mesh;
  private starsMesh!: THREE.Points;
  private ambientMotes!: THREE.Points;
  private cloudsGroup = new THREE.Group();
  private pigeonsGroup = new THREE.Group();
  private muzzleLight!: THREE.PointLight;
  private muzzleMesh!: THREE.Mesh;
  private muzzleTimer = 0;
  private impactRings: Array<{ mesh: THREE.Mesh; life: number; maxLife: number }> = [];

  // FPS Viewmodel
  private fpsGroup = new THREE.Group();
  private fpsWeaponMount = new THREE.Group();
  private fpsHandMesh!: THREE.Mesh;
  private fpsRecoil = 0;

  // Actors
  private playerRig!: CharacterRig;
  private colliders: BoxCollider[] = [];
  private npcs: LiveNpc[] = [];
  private policeUnits: LiveNpc[] = [];
  private vehicles: LiveVehicle[] = [];
  private bikes: LiveBike[] = [];
  private tracers: TracerShot[] = [];
  private particles: DustParticle[] = [];
  private dyingNpcs: LiveNpc[] = [];

  // Game state
  private save: SaveState;
  private screen: 'title' | 'playing' = 'title';
  private px = 0;
  private py = 0;
  private pz = 12;
  private pvx = 0;
  private pvy = 0;
  private pvz = 0;
  private pYaw = Math.PI; // facing fountain/shops at start
  private camYaw = Math.PI;
  private camPitch = 0.24;
  private onGround = true;
  private walkPhase = 0;
  private attackCd = 0;
  private attackAnim = 0;
  private emote: EmoteId | null = null;
  private emoteTime = 0;
  private onBike: LiveBike | null = null;
  private bikeSpeed = 0;
  private trickPitch = 0;
  private trickSpin = 0;
  private trickTimer = 0;
  private trickCooldown = 0;
  private insideHouseId: string | null = null;
  private insideShopId: ShopId | null = null;
  private shopReturnPos = { x: 0, z: 0 };
  private editingHouse = false;
  private outdoorReturnPos = { x: 0, z: 12 };

  private wantedLevel = 0;
  private wantedTimer = 0;
  private activeJob: ActiveJob | null = null;
  private sweepingTimer = 0;
  private currentPrompt: ContextPrompt | null = null;

  // UI modal states owned by engine for clean sync
  private dialogue: DialoguePayload | null = null;
  private activeShop: ShopId | null = null;
  private robbery: RobberyModalState | null = null;
  private victoryModal = false;
  private deadModal = false;
  private toast: HudSnapshot['toast'] = null;
  private toastUntil = 0;
  private trickBanner: HudSnapshot['trickBanner'] = null;
  private trickBannerUntil = 0;
  private toastSeq = 0;

  // Combat feel state
  private punchCombo = 0;
  private shakeAmt = 0;
  private hitMarkerUntil = 0;
  private damageFlashUntil = 0;
  private waypoint: { x: number; z: number; label: string } | null = null;
  private waypointBeacon!: THREE.Group;
  private barberPoleMesh: THREE.Object3D | null = null;

  // Input state
  private keys = new Set<string>();
  private joyX = 0;
  private joyY = 0;
  private draggingLook = false;
  private lookPointerId: number | null = null;
  private pointerDown = false;
  private pointerDownTime = 0;
  private pointerDragDist = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private holdingAttack = false;

  // Timing
  private lastTime = 0;
  private hudEmitAccum = 0;
  private orbitAngle = 0.4;
  private totalGangMembers = 0;
  private camTargetPos = new THREE.Vector3();
  private camCurPos = new THREE.Vector3(0, 12, 28);
  private camCurLook = new THREE.Vector3(0, 2, 0);

  // Callbacks to let React open Notebook/Emotes/Settings/Map via hotkeys
  public onHotkey?: (action: 'settings' | 'notebook' | 'emotes' | 'camera' | 'map' | 'escape') => void;

  constructor(container: HTMLElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.save = loadSaveFromStorage();
    this.sound.setEnabled(this.save.settings.soundEnabled);

    this.initRendererAndScene();
    this.buildWorld();
    this.buildInterior();
    this.buildPlayer();
    this.spawnActors();
    this.bindEvents();

    this.lastTime = performance.now();
    this.emitHud();
    this.tick();
  }

  private initRendererAndScene() {
    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(this.container.clientWidth || window.innerWidth, this.container.clientHeight || window.innerHeight);

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8bc3e8);
    this.fog = new THREE.FogExp2(0x9ecae8, 0.0022);
    this.scene.fog = this.fog;

    // Procedural studio environment for crisp metallic reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(
      62,
      (this.container.clientWidth || window.innerWidth) / Math.max(1, this.container.clientHeight || window.innerHeight),
      0.15,
      600
    );

    // 3-point warm/cool outdoor rig
    this.hemiLight = new THREE.HemisphereLight(0xaad6ff, 0x7a6a53, 0.78);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.55);
    this.sunLight.position.set(55, 85, 42);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 220;
    const d = 78;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const rim = new THREE.DirectionalLight(0x93c5fd, 0.42);
    rim.position.set(-60, 40, -55);
    this.scene.add(rim);

    this.scene.add(this.worldGroup);
    this.interiorGroup.visible = false;
    this.scene.add(this.interiorGroup);
    this.shopInteriorGroup.visible = false;
    this.scene.add(this.shopInteriorGroup);

    // Procedural Sky Dome, Sun Disc, Stars & Clouds
    this.skyDayTex = createSkyGradientTexture('#2563eb', '#60a5fa', '#dbeafe');
    this.skySunsetTex = createSkyGradientTexture('#312e81', '#c2410c', '#fde68a');
    this.skyNightTex = createSkyGradientTexture('#020617', '#0f172a', '#1e293b');
    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(460, 24, 16),
      new THREE.MeshBasicMaterial({ map: this.skyDayTex, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    this.scene.add(this.skyDome);

    this.sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(10.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
    );
    this.scene.add(this.sunDisc);

    this.moonDisc = new THREE.Mesh(
      new THREE.SphereGeometry(7.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false })
    );
    this.moonDisc.visible = false;
    this.scene.add(this.moonDisc);

    // Night stars
    const starPositions = new Float32Array(320 * 3);
    for (let i = 0; i < 320; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 300;
      starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPositions[i * 3 + 1] = Math.cos(phi) * r;
      starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    this.starsMesh = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xf8fafc, size: 2.1, transparent: true, opacity: 0, fog: false })
    );
    this.scene.add(this.starsMesh);

    // Ambient floating dust motes (day) / glowing fireflies (night)
    const moteCount = 140;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 190;
      motePos[i * 3 + 1] = 0.8 + Math.random() * 11.2;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 190;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.ambientMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: 0xfffbeb,
        size: 0.42,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      })
    );
    this.worldGroup.add(this.ambientMotes);

    // Soft drifting low-poly clouds
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, fog: false });
    for (let i = 0; i < 16; i++) {
      const cg = new THREE.Group();
      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(4.8 + p * 1.5, 0), cloudMat);
        puff.scale.set(1.45, 0.55, 1.0);
        puff.position.set((p - 1) * 4.8, (p === 1 ? 1.4 : 0), (p % 2) * 1.2);
        cg.add(puff);
      }
      cg.position.set((Math.random() - 0.5) * 320, 52 + Math.random() * 22, (Math.random() - 0.5) * 320);
      this.cloudsGroup.add(cg);
    }
    this.scene.add(this.cloudsGroup);

    // Muzzle flash light & star burst
    this.muzzleLight = new THREE.PointLight(0xfbbf24, 0, 14, 1.5);
    this.scene.add(this.muzzleLight);
    this.muzzleMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    this.muzzleMesh.visible = false;
    this.worldGroup.add(this.muzzleMesh);

    // FPS Viewmodel (right hand & weapon mounted directly inside camera!)
    this.fpsHandMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xe2b18d, roughness: 0.6 })
    );
    this.fpsHandMesh.position.set(0.28, -0.26, -0.44);
    this.fpsWeaponMount.position.set(0.28, -0.24, -0.52);
    this.fpsWeaponMount.rotation.y = Math.PI;
    this.fpsGroup.add(this.fpsHandMesh, this.fpsWeaponMount);
    this.fpsGroup.visible = false;
    this.camera.add(this.fpsGroup);
    this.scene.add(this.camera);

    // WebGL context loss guard
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private buildWorld() {
    this.colliders = buildStaticColliders();

    // Infinite-feeling grass terrain stretching beyond fog
    const grassTex = createGrassTexture(48, 48);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(840, 840),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.94, metalness: 0.0 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.worldGroup.add(ground);

    // Central Meydan Cobblestone Plaza
    const cobbleTex = createCobbleTexture(8, 8);
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.08, 30),
      new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.85 })
    );
    plaza.position.set(0, 0.02, 2);
    plaza.receiveShadow = true;
    this.worldGroup.add(plaza);

    // Paved Asphalt Road Loops
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: createAsphaltTexture(1, 1),
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const addRoadStrip = (x: number, z: number, w: number, d: number, y = 0.03) => {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, d), asphaltMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(x, y, z);
      strip.receiveShadow = true;
      this.worldGroup.add(strip);

      // Dashed yellow centerline
      const isHoriz = w > d;
      const len = isHoriz ? w : d;
      const count = Math.floor(len / 5);
      const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, polygonOffset: true, polygonOffsetFactor: -2 });
      for (let i = 0; i < count; i++) {
        const off = -len / 2 + 2.5 + i * 5;
        const dash = new THREE.Mesh(
          new THREE.PlaneGeometry(isHoriz ? 2.2 : 0.22, isHoriz ? 0.22 : 2.2),
          dashMat
        );
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(isHoriz ? x + off : x, y + 0.015, isHoriz ? z : z + off);
        this.worldGroup.add(dash);
      }
    };

    // Inner road around Meydan
    addRoadStrip(0, -12, 46, 9);
    addRoadStrip(0, 42, 46, 9);
    addRoadStrip(-18, 15, 9, 62);
    addRoadStrip(18, 15, 9, 62);

    // Outer neighborhood avenue
    addRoadStrip(0, -40, 110, 10);
    addRoadStrip(0, 44, 110, 10);
    addRoadStrip(-50, 2, 10, 94);
    addRoadStrip(50, 2, 10, 94);

    // Expanded outer boulevard ring connecting the 4 new outer zones
    addRoadStrip(0, -90, 210, 10);
    addRoadStrip(0, 92, 210, 10);
    addRoadStrip(-96, 1, 10, 192);
    addRoadStrip(96, 1, 10, 192);

    // Grand outer city boulevard ring (±148) + scenic cross avenues
    addRoadStrip(0, -148, 306, 11);
    addRoadStrip(0, 148, 306, 11);
    addRoadStrip(-148, 0, 11, 306);
    addRoadStrip(148, 0, 11, 306);
    addRoadStrip(0, -119, 10, 60);
    addRoadStrip(0, 120, 10, 56);
    addRoadStrip(-122, 2, 52, 10);
    addRoadStrip(122, 2, 52, 10);

    // Sidewalks along main shops
    const swTex = createSidewalkTexture(6, 2);
    const swMat = new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.85 });
    const addSidewalk = (x: number, z: number, w: number, d: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), swMat);
      m.position.set(x, 0.04, z);
      m.receiveShadow = true;
      this.worldGroup.add(m);
    };
    addSidewalk(0, -19.5, 62, 6);
    addSidewalk(-30, 8, 6, 48);
    addSidewalk(30, 8, 6, 48);

    // Meydan Çeşmesi + sparkling rising mist droplets
    const fountain = buildFountain();
    fountain.group.position.set(FOUNTAIN_POS.x, 0, FOUNTAIN_POS.z);
    this.fountainWater = fountain.waterRing;
    this.fountainStreams = fountain.streamGroup;
    this.worldGroup.add(fountain.group);

    const mistPos = new Float32Array(42 * 3);
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.25 + Math.random() * 1.45;
      mistPos[i * 3] = FOUNTAIN_POS.x + Math.cos(a) * r;
      mistPos[i * 3 + 1] = 1.2 + Math.random() * 2.1;
      mistPos[i * 3 + 2] = FOUNTAIN_POS.z + Math.sin(a) * r;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    this.fountainMist = new THREE.Points(
      mistGeo,
      new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.28, transparent: true, opacity: 0.65, depthWrite: false })
    );
    this.worldGroup.add(this.fountainMist);

    // Zebra Crosswalks around Meydan
    const cwMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, polygonOffset: true, polygonOffsetFactor: -2 });
    const addCrosswalk = (cx: number, cz: number, horiz: boolean) => {
      for (let i = -3; i <= 3; i++) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(horiz ? 0.75 : 3.6, horiz ? 3.6 : 0.75), cwMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(horiz ? cx + i * 1.15 : cx, 0.055, horiz ? cz : cz + i * 1.15);
        this.worldGroup.add(stripe);
      }
    };
    addCrosswalk(0, -12, true);
    addCrosswalk(0, 42, true);
    addCrosswalk(-18, 2, false);
    addCrosswalk(18, 2, false);

    // Turkish Meydan Benches, Çay Ocağı Tables & Flower Planters
    const benchCoords: Array<[number, number, number]> = [
      [-6.5, -5.5, 0],
      [6.5, -5.5, 0],
      [-6.5, 5.5, Math.PI],
      [6.5, 5.5, Math.PI],
    ];
    benchCoords.forEach(([bx, bz, ry]) => {
      const b = buildBench();
      b.position.set(bx, 0, bz);
      b.rotation.y = ry;
      this.worldGroup.add(b);
    });
    const teaCoords: Array<[number, number]> = [
      [-10.5, -2],
      [-10.5, 2.5],
      [10.5, -1.5],
      [10.5, 3],
    ];
    teaCoords.forEach(([tx, tz]) => {
      const t = buildTeaTable();
      t.position.set(tx, 0, tz);
      this.worldGroup.add(t);
    });
    [[-14, -7], [14, -7], [-14, 11], [14, 11], [16, -20], [-17, -20]].forEach(([px, pz]) => {
      const pl = buildPlanter();
      pl.position.set(px, 0, pz);
      this.worldGroup.add(pl);
    });

    // Circling pigeons above Taklacı Güvercinler coop!
    this.pigeonsGroup.position.set(54.5, 9.5, 53.5);
    for (let i = 0; i < 6; i++) {
      const pg = buildPigeon();
      const ang = (i / 6) * Math.PI * 2;
      pg.position.set(Math.cos(ang) * 5.2, Math.sin(i) * 1.2, Math.sin(ang) * 5.2);
      pg.rotation.y = -ang;
      this.pigeonsGroup.add(pg);
    }
    this.worldGroup.add(this.pigeonsGroup);

    // Çay Ocağı copper semaver next to Meydan tea tables + yellow parked Turkish Taxi
    const semaver = buildSemaverStand();
    semaver.position.set(-12.2, 0, 0.2);
    this.worldGroup.add(semaver);

    const taxi = buildCar(0xfacc15, false);
    taxi.group.position.set(14.5, 0, -34.2);
    taxi.group.rotation.y = Math.PI / 2;
    const taxiSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.18, 0.28),
      new THREE.MeshBasicMaterial({ color: 0x111827 })
    );
    taxiSign.position.set(0, 1.74, -0.1);
    taxi.group.add(taxiSign);
    this.worldGroup.add(taxi.group);

    // Basketball court (North-East corridor, clear of shops & roads)
    const court = buildBasketballCourt();
    court.position.set(74, 0, -38);
    this.worldGroup.add(court);

    // Park gazebo & extra benches by Balıklar pond (South-West park)
    const gazebo = buildParkGazebo();
    gazebo.position.set(-64, 0, 40);
    this.worldGroup.add(gazebo);
    const parkBench = buildBench();
    parkBench.position.set(-59, 0, 47);
    parkBench.rotation.y = Math.PI * 0.75;
    this.worldGroup.add(parkBench);

    // Neighborhood trash containers & street billboards
    [[-28, -17], [28, -17], [-31, 20], [31, 20], [-20, 48], [20, 48]].forEach(([cx, cz]) => {
      const bin = buildTrashContainer();
      bin.position.set(cx, 0, cz);
      this.worldGroup.add(bin);
    });

    const bb1 = buildBillboard('PEDMİC 15 PRO', 'Yerli Teknoloji • Meydanda', '#0c4a6e', '#38bdf8');
    bb1.position.set(42, 0, -48);
    bb1.rotation.y = -0.35;
    this.worldGroup.add(bb1);

    const bb2 = buildBillboard('DORİTES PİZZA', 'Sıcak Çıtır • Gece Açık', '#991b1b', '#facc15');
    bb2.position.set(-42, 0, -48);
    bb2.rotation.y = 0.35;
    this.worldGroup.add(bb2);

    // Helpful signposts (including subtle clue toward Dilsiz Memo!)
    const sNorth = buildSignpost('↑ Dükkanlar & Petshop', '#1e293b', '#38bdf8');
    sNorth.position.set(0, 0, -8);
    this.worldGroup.add(sNorth);
    const sSouth = buildSignpost('↓ Evler & Sapkın Mahmut', '#1e293b', '#a855f7');
    sSouth.position.set(-3, 0, 12.5);
    this.worldGroup.add(sSouth);
    const sMemoHint = buildSignpost('↙ Gizli Ara Sokak', '#450a0a', '#ef4444');
    sMemoHint.position.set(-44, 0, 38);
    this.worldGroup.add(sMemoHint);

    // Distant rolling hills framing the grand 420x420 map horizon
    const hillMat1 = new THREE.MeshStandardMaterial({ color: 0x3f6234, roughness: 0.96 });
    const hillMat2 = new THREE.MeshStandardMaterial({ color: 0x4b703d, roughness: 0.96 });
    [
      [-285, -275, 96, 44],
      [0, -315, 120, 54],
      [290, -265, 102, 46],
      [-310, 20, 94, 42],
      [315, 36, 98, 44],
      [-275, 288, 104, 46],
      [280, 292, 110, 48],
      [0, 318, 108, 44],
    ].forEach(([hx, hz, r, h], idx) => {
      const hill = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 9),
        idx % 2 === 0 ? hillMat1 : hillMat2
      );
      hill.position.set(hx, h / 2 - 2, hz);
      this.worldGroup.add(hill);
    });

    // 4 New Outer Expansion Zones (connected by the new outer boulevard!)
    const soccerField = buildSoccerField();
    soccerField.position.set(-118, 0, 2);
    this.worldGroup.add(soccerField);

    const industrialDepot = buildIndustrialDepot();
    industrialDepot.position.set(122, 0, -24);
    industrialDepot.rotation.y = -Math.PI / 2;
    this.worldGroup.add(industrialDepot);
    this.colliders.push({ minX: 112, maxX: 132, minZ: -35, maxZ: -13, label: 'Sanayi Bölgesi' });

    const pondPier = buildPondPier();
    pondPier.position.set(0, 0, 118);
    this.worldGroup.add(pondPier);

    const scenicOverlook = buildScenicOverlook();
    scenicOverlook.position.set(0, 0, -118);
    this.overlookFlag = scenicOverlook.getObjectByName('overlookFlag') ?? null;
    this.worldGroup.add(scenicOverlook);

    // All 11 Shops + Hidden Dilsiz Memo Alley
    for (const shop of SHOP_PLACEMENTS) {
      const sm = buildShopBuilding(shop);
      if (shop.id === 'berber') {
        this.barberPoleMesh = sm.getObjectByName('barberPole') ?? null;
      } else if (shop.id === 'dilsiz_memo') {
        this.memoShopGroup = sm;
      }
      this.worldGroup.add(sm);
    }

    // Extra props for Dilsiz Memo secret alley (red lamp glows only at night 21:00–05:00!)
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 });
    [[-79, 57], [-78, 65], [-71, 65]].forEach(([cx, cz]) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 1.8), crateMat);
      crate.position.set(cx, 0.9, cz);
      crate.castShadow = true;
      this.worldGroup.add(crate);
    });
    this.memoLamp = new THREE.PointLight(0xef4444, 0, 18, 1.4);
    this.memoLamp.position.set(-72, 4.2, 58);
    this.memoLamp.visible = false;
    this.worldGroup.add(this.memoLamp);

    // Purchasable Houses
    for (const h of HOUSES) {
      const built = buildHouseExterior(h.name, formatZhr(h.price), h.exteriorColor, h.roofColor, false);
      built.group.position.set(h.x, 0, h.z);
      built.group.rotation.y = Math.PI; // face north toward Meydan
      this.worldGroup.add(built.group);
    }

    // Robbery Target Houses (glow purple during 23:00–01:00)
    for (const r of ROBBERY_HOUSES) {
      const built = buildHouseExterior(r.name, '', parseInt(r.wallColor.replace('#', ''), 16), r.roofColor, true);
      built.group.position.set(r.x, 0, r.z);
      if (r.x < -40) built.group.rotation.y = Math.PI / 2;
      else if (r.x > 40) built.group.rotation.y = -Math.PI / 2;
      this.robberyRings.set(r.id, built.glowRing);
      this.worldGroup.add(built.group);
    }

    // Background apartment skyline with varied roofs, solar water heaters, and water tanks
    for (const db of DECOR_BUILDINGS) {
      const facTex = createBuildingFacadeTexture(db.color, Math.max(3, Math.round(db.h / 3.2)));
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(db.w, db.h, db.d),
        new THREE.MeshStandardMaterial({ map: facTex, roughness: 0.85 })
      );
      b.position.set(db.x, db.h / 2, db.z);
      b.castShadow = true;
      b.receiveShadow = true;
      this.worldGroup.add(b);

      if (db.roofType === 'pitched') {
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(Math.max(db.w, db.d) * 0.74, 3.2, 4),
          new THREE.MeshStandardMaterial({ map: getRoofTileTex(), roughness: 0.78 })
        );
        roof.position.set(db.x, db.h + 1.6, db.z);
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        this.worldGroup.add(roof);
      } else if (db.roofType === 'terrace') {
        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(db.w + 0.4, 0.5, db.d + 0.4),
          new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 })
        );
        slab.position.set(db.x, db.h + 0.25, db.z);
        const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
        const railF = new THREE.Mesh(new THREE.BoxGeometry(db.w + 0.2, 0.9, 0.22), railMat);
        railF.position.set(db.x, db.h + 0.9, db.z + db.d / 2);
        const railB = railF.clone();
        railB.position.z = db.z - db.d / 2;
        this.worldGroup.add(slab, railF, railB);
      } else {
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(db.w + 0.45, 0.55, db.d + 0.45),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 })
        );
        roof.position.set(db.x, db.h + 0.25, db.z);
        this.worldGroup.add(roof);
      }

      if (db.hasSolar && db.roofType !== 'pitched') {
        const solar = buildSolarHeater();
        solar.position.set(db.x - 1.8, db.h + 0.52, db.z + 1.2);
        this.worldGroup.add(solar);
      }
      if (db.hasWaterTank && db.roofType !== 'pitched') {
        const tank = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.95, 1.8, 12),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 })
        );
        tank.position.set(db.x + 2.4, db.h + 1.4, db.z - 2.1);
        tank.castShadow = true;
        this.worldGroup.add(tank);
      }

      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.12, 0.24, 10),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
      );
      dish.position.set(db.x + 2, db.h + (db.roofType === 'pitched' ? 2.4 : 1.0), db.z - 2);
      dish.rotation.x = 0.85;
      this.worldGroup.add(dish);
    }

    // Diverse Turkish Neighborhood Landmarks
    // 1. Mahalle Camii (east-south plaza)
    const mosque = buildMosque();
    mosque.position.set(72, 0, 60);
    mosque.rotation.y = -Math.PI / 2;
    this.worldGroup.add(mosque);
    this.colliders.push({ minX: 65.5, maxX: 78.5, minZ: 53.5, maxZ: 66.5, label: 'Mahalle Camii' });

    // 2. Classic Simitçi Cart next to Simitçi İbo
    const simitCart = buildSimitCart();
    simitCart.position.set(8.8, 0, -6.5);
    simitCart.rotation.y = 0.35;
    this.worldGroup.add(simitCart);
    this.colliders.push({ minX: 8.0, maxX: 9.6, minZ: -7.1, maxZ: -5.9, label: 'Simit Arabası' });

    // 3. Semt Pazarı stalls along south edge
    const stallSpecs: Array<[number, number, number, number]> = [
      [-24, 52, 0, 0xe11d48],
      [-16, 52, 0, 0x0284c7],
      [20, 52, 0, 0x16a34a],
    ];
    for (const [sx, sz, srot, scol] of stallSpecs) {
      const stall = buildMarketStall(scol);
      stall.position.set(sx, 0, sz);
      stall.rotation.y = srot;
      this.worldGroup.add(stall);
      this.colliders.push({ minX: sx - 1.7, maxX: sx + 1.7, minZ: sz - 0.9, maxZ: sz + 0.9, label: 'Pazar Tezgahı' });
    }

    // 4. Otobüs Durakları
    const busN = buildBusStop();
    busN.position.set(0, 0, -33.5);
    this.worldGroup.add(busN);
    const busS = buildBusStop();
    busS.position.set(0, 0, 50.5);
    busS.rotation.y = Math.PI;
    this.worldGroup.add(busS);

    // 5. Çocuk Parkı (slide + swings)
    const playground = buildPlayground();
    playground.position.set(40, 0, 62);
    this.worldGroup.add(playground);

    // 6. Overhead laundry lines across neighborhood alleys
    const laundrySpecs: Array<[number, number, number, number, number]> = [
      [-17, 6.2, -24, 0, 10],
      [17, 6.2, -24, 0, 10],
      [-36, 6.2, 3, Math.PI / 2, 11],
      [36, 6.2, 3, Math.PI / 2, 11],
    ];
    for (const [lx, ly, lz, lrot, len] of laundrySpecs) {
      const line = buildLaundryLine(len);
      line.position.set(lx, ly, lz);
      line.rotation.y = lrot;
      this.worldGroup.add(line);
    }

    // 7. Outdoor shop props (crates by Bakkal/Market, extra tables by Dorites Pizza)
    const shopCrateMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.86 });
    [
      [-27.2, -19.2], [-26.3, -19.2], [-14.2, -20.8], [-13.4, -20.8],
    ].forEach(([cx, cz]) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.62), shopCrateMat);
      crate.position.set(cx, 0.275, cz);
      crate.castShadow = true;
      this.worldGroup.add(crate);
    });
    const pizzaTable = buildTeaTable();
    pizzaTable.position.set(13.8, 0, -19.2);
    this.worldGroup.add(pizzaTable);

    // Gang Territories (turf markings + thematic props!)
    for (const g of GANGS) {
      const turf = new THREE.Mesh(
        new THREE.CircleGeometry(9.5, 28),
        new THREE.MeshBasicMaterial({
          color: g.colorNum,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
        })
      );
      turf.rotation.x = -Math.PI / 2;
      turf.position.set(g.center[0], 0.05, g.center[1]);
      this.worldGroup.add(turf);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(9.2, 9.6, 28),
        new THREE.MeshBasicMaterial({ color: g.accentNum, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(g.center[0], 0.06, g.center[1]);
      this.worldGroup.add(ring);

      if (g.id === 'taklaci_guvercinler') {
        const coop = buildPigeonCoop();
        coop.position.set(g.center[0] + 4.5, 0, g.center[1] + 5.5);
        this.worldGroup.add(coop);
      } else if (g.id === 'baliklar') {
        const pond = new THREE.Mesh(
          new THREE.CircleGeometry(4.2, 20),
          new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.08, clearcoat: 0.9 })
        );
        pond.rotation.x = -Math.PI / 2;
        pond.position.set(g.center[0] - 5, 0.06, g.center[1] + 5);
        this.worldGroup.add(pond);
      } else if (g.id === 'egzozcular') {
        // Tuned parked car + spare tires by Egzozcular turf
        const car = buildCar(0xb91c1c, false);
        car.group.position.set(g.center[0] + 5, 0, g.center[1] - 6);
        car.group.rotation.y = Math.PI * 0.7;
        this.worldGroup.add(car.group);
        for (let t = 0; t < 3; t++) {
          const tire = new THREE.Mesh(
            new THREE.TorusGeometry(0.42, 0.16, 10, 14),
            new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 })
          );
          tire.rotation.x = Math.PI / 2;
          tire.position.set(g.center[0] - 5.5, 0.16 + t * 0.3, g.center[1] - 5);
          this.worldGroup.add(tire);
        }
      } else if (g.id === 'goriller') {
        // Stacked barrels & iron barbell rack
        const barrelMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
        [[-5, -4], [-3.8, -4.5], [-4.4, -3.2]].forEach(([bx, bz]) => {
          const br = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.25, 12), barrelMat);
          br.position.set(g.center[0] + bx, 0.625, g.center[1] + bz);
          br.castShadow = true;
          this.worldGroup.add(br);
        });
      } else if (g.id === 'leylekler') {
        // Tall stork nest pole landmark!
        const p = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.22, 6.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
        );
        p.position.set(g.center[0] + 4.5, 3.1, g.center[1] - 4.5);
        const nest = new THREE.Mesh(
          new THREE.CylinderGeometry(1.15, 0.65, 0.65, 10),
          new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.95 })
        );
        nest.position.set(g.center[0] + 4.5, 6.2, g.center[1] - 4.5);
        this.worldGroup.add(p, nest);
      }
    }

    // Natural perimeter tree groves with varied Anatolian species & shrubs
    TREE_POSITIONS.forEach(([tx, tz, sc], idx) => {
      const t = buildTree(sc, idx % 4);
      t.position.set(tx, 0, tz);
      this.worldGroup.add(t);
    });

    // Asphalt iron manhole covers across intersections for street authenticity
    const manholeMat = new THREE.MeshStandardMaterial({ color: 0x3f444c, roughness: 0.72, metalness: 0.65 });
    [
      [-18, -12], [18, -12], [-18, 42], [18, 42],
      [0, -40], [0, 44], [-50, 2], [50, 2], [-50, -40], [50, -40],
    ].forEach(([mx, mz]) => {
      const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 14), manholeMat);
      cover.position.set(mx, 0.032, mz);
      this.worldGroup.add(cover);
    });

    // Overhead warm Turkish Meydan string lights connecting the plaza corners!
    const cableMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    const stringCorners: Array<[number, number]> = [
      [-14, -14], [14, -14], [14, 18], [-14, 18],
    ];
    for (let i = 0; i < stringCorners.length; i++) {
      const [ax, az] = stringCorners[i];
      const [bx, bz] = stringCorners[(i + 1) % stringCorners.length];
      const steps = 9;
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const sag = Math.sin(t * Math.PI) * 1.15;
        const lx = ax + (bx - ax) * t;
        const lz = az + (bz - az) * t;
        const ly = 6.1 - sag;
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), bulbMat);
        bulb.position.set(lx, ly, lz);
        this.stringBulbMats.push(bulbMat);
        this.worldGroup.add(bulb);
      }
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz);
      const wire = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, len), cableMat);
      wire.position.set((ax + bx) / 2, 5.55, (az + bz) / 2);
      wire.rotation.y = Math.atan2(dx, dz);
      this.worldGroup.add(wire);
    }

    // Streetlights + soft ground light pools (glow warmly at dusk/night!)
    const poolTex = createLightPoolTexture();
    for (const [lx, lz] of STREETLIGHT_POSITIONS) {
      const sl = buildStreetLight();
      sl.group.position.set(lx, 0, lz);
      this.streetBulbMats.push(sl.bulbMat);
      this.worldGroup.add(sl.group);

      const poolMat = new THREE.MeshBasicMaterial({
        map: poolTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 11.5), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(lx + 0.9, 0.06, lz);
      this.streetPoolMats.push(poolMat);
      this.worldGroup.add(pool);
    }

    // Floating golden delivery/job beacon
    this.jobBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 14, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
    );
    beam.position.y = 7;
    const baseRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.65, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.08;
    this.jobBeacon.add(beam, baseRing);
    this.jobBeacon.visible = false;
    this.worldGroup.add(this.jobBeacon);

    // Interactive GPS Map Waypoint beacon (cyan sky beam)
    this.waypointBeacon = new THREE.Group();
    const wBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 22, 10, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
    );
    wBeam.position.y = 11;
    const wRing = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 1.55, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
    );
    wRing.rotation.x = -Math.PI / 2;
    wRing.position.y = 0.09;
    this.waypointBeacon.add(wBeam, wRing);
    this.waypointBeacon.visible = false;
    this.worldGroup.add(this.waypointBeacon);

    // Pre-warm shaders only on real GPUs
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private buildInterior() {
    // Cozy 3D interior room located in interiorGroup (separate from city)
    this.interiorFloorMat = new THREE.MeshStandardMaterial({ color: 0x92623a, roughness: 0.75 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 10), this.interiorFloorMat);
    floor.position.y = -0.1;
    floor.receiveShadow = true;
    this.interiorGroup.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe8dfd1, roughness: 0.85 });
    this.interiorWallMats = [wallMat];

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 4.4, 0.25), wallMat);
    backWall.position.set(0, 2.2, -5);
    backWall.receiveShadow = true;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 10), wallMat);
    leftWall.position.set(-6, 2.2, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 10), wallMat);
    rightWall.position.set(6, 2.2, 0);
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(12, 4.4, 0.25), wallMat);
    frontWall.position.set(0, 2.2, 5);

    // Window accent on back wall
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.8, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x93c5fd })
    );
    win.position.set(0, 2.5, -4.85);

    // Exit door on front wall
    const exitDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.5, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 })
    );
    exitDoor.position.set(0, 1.25, 4.86);

    const roomLight = new THREE.PointLight(0xfff1d6, 28, 22, 1.2);
    roomLight.position.set(0, 3.8, 0);

    this.interiorGroup.add(backWall, leftWall, rightWall, frontWall, win, exitDoor, roomLight);
    this.interiorGroup.add(this.interiorFurnitureGroup);
  }

  private rebuildInteriorFurniture() {
    while (this.interiorFurnitureGroup.children.length > 0) {
      this.interiorFurnitureGroup.remove(this.interiorFurnitureGroup.children[0]);
    }
    if (!this.insideHouseId) return;
    const hs = this.save.ownedHouses[this.insideHouseId];
    if (!hs) return;

    this.interiorFloorMat.color.setHex(hs.floorColor);
    for (const wm of this.interiorWallMats) wm.color.setHex(hs.wallColor);

    for (const placed of hs.furniture) {
      const def = FURNITURE_CATALOG.find((f) => f.id === placed.id);
      if (!def) continue;
      this.interiorFurnitureGroup.add(buildFurnitureMesh(def, placed));
    }
  }

  private buildPlayer() {
    const outfit = OUTFITS[this.save.equippedOutfit] ?? OUTFITS.hirt_klasik;
    this.playerRig = buildCharacter({
      jacketColor: outfit.jacketColor,
      pantsColor: outfit.pantsColor,
      stripeColor: outfit.stripeColor,
      hairColor: outfit.hairColor,
      hatColor: outfit.hatColor,
      hasHat: Boolean(outfit.hatColor !== null),
      hasChain: outfit.hasChain,
      hasMustache: false,
      hasGlasses: false,
      curlyHair: true,
      hairStyle: 'curly',
      eyeColor: 0x3b2416,
    });
    attachWeaponMesh(this.playerRig.weaponMount, this.save.equippedWeapon);
    attachWeaponMesh(this.fpsWeaponMount, this.save.equippedWeapon);
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.worldGroup.add(this.playerRig.root);
  }

  private applyPlayerOutfit(id: OutfitId) {
    const o = OUTFITS[id];
    if (!o) return;
    this.playerRig.jacketMat.color.setHex(o.jacketColor);
    this.playerRig.pantsMat.color.setHex(o.pantsColor);
    this.playerRig.stripeMat.color.setHex(o.stripeColor);
    this.playerRig.chainMesh.visible = o.hasChain;
    this.playerRig.hatGroup.visible = o.hatColor !== null;
    if (o.hatColor !== null) {
      this.playerRig.hatGroup.children.forEach((child) => {
        if ((child as THREE.Mesh).isMesh) {
          ((child as THREE.Mesh).material as THREE.MeshStandardMaterial).color.setHex(o.hatColor!);
        }
      });
    }
  }

  private spawnActors() {
    // Clear existing if resetting
    for (const n of this.npcs) this.worldGroup.remove(n.rig.root);
    for (const p of this.policeUnits) this.worldGroup.remove(p.rig.root);
    for (const v of this.vehicles) this.worldGroup.remove(v.group);
    for (const b of this.bikes) this.worldGroup.remove(b.group);
    this.npcs = [];
    this.policeUnits = [];
    this.vehicles = [];
    this.headlightMats = [];
    this.bikes = [];
    this.totalGangMembers = 0;

    const spawns = buildInitialNpcs();
    for (const sp of spawns) {
      if (sp.gangId) this.totalGangMembers++;
      // Permanent gang death check: never respawn defeated gang members!
      if (this.save.defeatedNpcIds.includes(sp.id)) continue;

      const gang = sp.gangId ? GANGS.find((g) => g.id === sp.gangId) : undefined;
      const rig = buildCharacter({
        name:
          sp.role === 'hacite'
            ? 'Hacite ♥'
            : sp.role === 'mahmut'
              ? 'Sapkın Mahmut'
              : sp.role === 'memo'
                ? 'Dilsiz Memo'
                : sp.role === 'boss'
                  ? `${gang?.bossName ?? sp.name}`
                  : sp.role === 'gang'
                    ? undefined
                    : sp.name,
        tagBg:
          sp.role === 'hacite'
            ? '#831843'
            : sp.role === 'mahmut'
              ? '#3b0764'
              : sp.role === 'memo'
                ? '#450a0a'
                : '#111827',
        tagBorder:
          sp.role === 'hacite'
            ? '#f472b6'
            : sp.role === 'mahmut'
              ? '#c084fc'
              : sp.role === 'memo'
                ? '#ef4444'
                : gang?.colorHex ?? '#f59e0b',
        jacketColor: sp.jacketColor,
        pantsColor: sp.pantsColor,
        stripeColor: sp.stripeColor,
        skinColor: sp.skinColor,
        hairColor: sp.hairColor,
        hairStyle: sp.hairStyle,
        eyeColor: sp.eyeColor,
        hasHat: sp.hasHat,
        hatStyle: sp.hatStyle,
        hatColor: sp.hatColor,
        hasGlasses: sp.hasGlasses,
        hasBeard: sp.hasBeard,
        hasApron: sp.hasApron,
        apronColor: sp.apronColor,
        hasMustache: sp.hasMustache,
        isFemale: sp.isFemale,
        isBoss: sp.role === 'boss',
        scale: sp.scale ?? 1,
        showHpBar: sp.role === 'gang' || sp.role === 'boss',
      });
      if (sp.weapon) attachWeaponMesh(rig.weaponMount, sp.weapon);
      rig.root.position.set(sp.x, 0, sp.z);
      rig.root.rotation.y = sp.rotY;
      if (sp.role === 'memo') {
        const memoOpen = isMemoNightTime(this.save.gameMinutes);
        rig.root.visible = memoOpen;
        this.memoWasNight = memoOpen;
      }
      this.worldGroup.add(rig.root);

      const isHostile = Boolean(sp.gangId && this.save.hostileGangs.includes(sp.gangId) && !this.save.joinedGangs.includes(sp.gangId));
      this.npcs.push({
        spawn: sp,
        rig,
        x: sp.x,
        z: sp.z,
        yaw: sp.rotY,
        hp: sp.maxHp,
        maxHp: sp.maxHp,
        alive: true,
        hostile: isHostile,
        attackCd: 0.6 + Math.random() * 0.6,
        wanderTimer: 1 + Math.random() * 3,
        wanderDirX: 0,
        wanderDirZ: 0,
        homeX: sp.x,
        homeZ: sp.z,
        hitFlash: 0,
      });
    }

    // Spawn Rideable Bicycles
    for (const bs of BIKE_SPAWNS) {
      const built = buildBicycle(bs.color);
      built.group.position.set(bs.x, 0, bs.z);
      this.worldGroup.add(built.group);
      this.bikes.push({
        id: bs.id,
        group: built.group,
        wheelF: built.wheelF,
        wheelB: built.wheelB,
        x: bs.x,
        z: bs.z,
        yaw: Math.PI / 2,
        occupied: false,
      });
    }

    // Spawn Traffic Cars & Motorcycles cruising the neighborhood! (with night headlight beams)
    const beamTex = createLightPoolTexture();
    const attachHeadlightBeam = (group: THREE.Group, isMoto: boolean) => {
      const mat = new THREE.MeshBasicMaterial({
        map: beamTex,
        color: 0xfff7cc,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const beam = new THREE.Mesh(
        new THREE.PlaneGeometry(isMoto ? 3.2 : 5.4, isMoto ? 6.5 : 8.5),
        mat
      );
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(0, 0.08, isMoto ? 3.8 : 5.4);
      group.add(beam);
      this.headlightMats.push(mat);
    };

    const carColors = [0xf8fafc, 0xdc2626, 0x0284c7, 0xf59e0b, 0x16a34a, 0x334155];
    for (let i = 0; i < 6; i++) {
      const loop = i % 2 === 0 ? OUTER_ROAD_LOOP : WIDE_ROAD_LOOP;
      const car = buildCar(carColors[i % carColors.length], false);
      attachHeadlightBeam(car.group, false);
      this.worldGroup.add(car.group);
      this.vehicles.push({
        kind: 'car',
        group: car.group,
        wheels: car.wheels,
        loop,
        segIdx: i % loop.length,
        t: (i * 0.37) % 1,
        speed: i % 2 === 0 ? 7.5 : 10.5,
        x: 0,
        z: 0,
        yaw: 0,
      });
    }
    const motoColors = [0xef4444, 0x0ea5e9, 0xeab308, 0xa855f7];
    for (let i = 0; i < 4; i++) {
      const loop = i % 2 === 0 ? WIDE_ROAD_LOOP : OUTER_ROAD_LOOP;
      const moto = buildMotorcycle(motoColors[i]);
      attachHeadlightBeam(moto.group, true);
      this.worldGroup.add(moto.group);
      this.vehicles.push({
        kind: 'moto',
        group: moto.group,
        wheels: moto.wheels,
        loop,
        segIdx: (i + 1) % loop.length,
        t: (i * 0.25 + 0.15) % 1,
        speed: 12.5,
        x: 0,
        z: 0,
        yaw: 0,
      });
    }
    // 1 roving police cruiser (flashes only when wanted!)
    const copCar = buildCar(0xffffff, true);
    attachHeadlightBeam(copCar.group, false);
    this.worldGroup.add(copCar.group);
    this.vehicles.push({
      kind: 'police',
      group: copCar.group,
      wheels: copCar.wheels,
      loop: WIDE_ROAD_LOOP,
      segIdx: 2,
      t: 0.4,
      speed: 11.5,
      x: 0,
      z: 0,
      yaw: 0,
      lightBarR: copCar.lightBarR,
      lightBarB: copCar.lightBarB,
    });
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  private handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (!this.save.settings.mobileControlsSet && w <= 960 && !this.save.settings.showMobileControls) {
      this.save.settings.showMobileControls = true;
      this.emitHud();
    }
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (this.screen !== 'playing') return;

    this.keys.add(e.code);

    if (e.code === 'Escape') {
      if (this.dialogue || this.activeShop || this.robbery) {
        this.dialogue = null;
        this.activeShop = null;
        this.robbery = null;
        this.emitHud();
      } else {
        this.onHotkey?.('escape');
      }
      return;
    }

    if (e.code === this.save.settings.settingsKey || e.code === 'ShiftRight') {
      e.preventDefault();
      this.onHotkey?.('settings');
      return;
    }

    if (this.dialogue || this.activeShop || this.robbery || this.deadModal) return;

    if (e.code === 'KeyN') {
      this.onHotkey?.('notebook');
    } else if (e.code === 'KeyM') {
      this.onHotkey?.('map');
    } else if (e.code === 'KeyB') {
      this.onHotkey?.('emotes');
    } else if (e.code === 'KeyV') {
      this.toggleCameraMode();
      this.onHotkey?.('camera');
    } else if (e.code === this.save.settings.jumpKey) {
      e.preventDefault();
      this.triggerJump();
    } else if (e.code === this.save.settings.interactKey) {
      this.triggerInteract();
    } else if (e.code === this.save.settings.attackKey) {
      this.triggerAttack();
    } else if (e.code === 'KeyQ' && this.onBike) {
      this.performBikeTrick('wheelie');
    } else if (e.code === 'KeyR' && this.onBike) {
      this.performBikeTrick('spin');
    } else if (e.code >= 'Digit1' && e.code <= 'Digit6') {
      const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
      const wId = this.save.ownedWeapons[idx];
      if (wId) this.equipWeapon(wId);
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (this.screen !== 'playing' || this.dialogue || this.activeShop || this.robbery) return;
    if (this.lookPointerId !== null && e.pointerType === 'touch') return;
    if (e.button === 0 || e.button === 2 || e.pointerType === 'touch') {
      this.draggingLook = true;
      this.lookPointerId = e.pointerId;
      this.pointerDown = e.button === 0 && e.pointerType !== 'touch';
      this.pointerDownTime = performance.now();
      this.pointerDragDist = 0;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.draggingLook || (this.lookPointerId !== null && e.pointerId !== this.lookPointerId)) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.pointerDragDist += Math.hypot(dx, dy);
    const touchBoost = e.pointerType === 'touch' ? 1.25 : 1;
    const sens = 0.0046 * touchBoost * this.save.settings.mouseSensitivity;
    this.camYaw -= dx * sens;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * sens, -0.35, 0.95);
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (this.lookPointerId !== null && e.pointerId !== this.lookPointerId) return;
    // Short Left Click on canvas = punch or fire immediately!
    const wasQuickClick =
      this.pointerDown &&
      e.button === 0 &&
      this.pointerDragDist < 10 &&
      performance.now() - this.pointerDownTime < 350;
    this.draggingLook = false;
    this.lookPointerId = null;
    this.pointerDown = false;
    if (wasQuickClick && this.screen === 'playing' && !this.dialogue && !this.activeShop && !this.robbery) {
      this.triggerAttack();
    }
  };

  // --- PUBLIC API FOR REACT UI ---
  public setWaypoint(x: number, z: number, label: string) {
    this.waypoint = { x, z, label };
    this.sound.playClick();
    this.showToast(`GPS işaretlendi: ${label}`, 'info');
    this.emitHud();
  }

  public clearWaypoint() {
    this.waypoint = null;
    this.emitHud();
  }

  public startGame() {
    this.screen = 'playing';
    this.sound.playClick();
    this.showToast('Keko olmadığını kimseye belli etme! İş yap, bisikletle hareket çek.', 'gold', 5.5);
    this.emitHud();
  }

  public returnToTitle() {
    this.screen = 'title';
    this.holdingAttack = false;
    this.joyX = 0;
    this.joyY = 0;
    this.keys.clear();
    this.dialogue = null;
    this.activeShop = null;
    this.robbery = null;
    this.editingHouse = false;
    this.emote = null;
    this.sound.stopDanceBeat();
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    this.sound.playClick();
    this.persist();
    this.emitHud();
  }

  public setJoystick(x: number, y: number) {
    this.joyX = THREE.MathUtils.clamp(x, -1, 1);
    this.joyY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public setHoldingAttack(holding: boolean) {
    this.holdingAttack = holding;
    if (holding && this.attackCd <= 0) {
      this.triggerAttack();
    }
  }

  public showToast(text: string, tone: 'info' | 'gold' | 'danger' | 'love' = 'info', seconds = 3.2) {
    this.toast = { id: ++this.toastSeq, text, tone };
    this.toastUntil = performance.now() + seconds * 1000;
    this.emitHud();
  }

  private showTrick(text: string, bonus: string) {
    this.trickBanner = { id: ++this.toastSeq, text, bonus };
    this.trickBannerUntil = performance.now() + 2600;
  }

  public persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch {
      // ignore storage quota errors
    }
  }

  public resetGame() {
    localStorage.removeItem(SAVE_KEY);
    this.save = cloneSave(INITIAL_SAVE);
    this.px = 0;
    this.py = 0;
    this.pz = 12;
    this.camYaw = Math.PI;
    this.pYaw = Math.PI;
    this.wantedLevel = 0;
    this.wantedTimer = 0;
    this.activeJob = null;
    this.onBike = null;
    this.emote = null;
    this.exitHouse();
    this.exitShop();
    this.deadModal = false;
    this.victoryModal = false;
    this.dialogue = null;
    this.activeShop = null;
    this.robbery = null;
    this.applyPlayerOutfit(this.save.equippedOutfit);
    attachWeaponMesh(this.playerRig.weaponMount, this.save.equippedWeapon);
    this.spawnActors();
    this.showToast('Yeni oyun başlatıldı! Cüzdanında 75 ZHR var.', 'gold');
    this.emitHud();
  }

  public respawnAfterDeath() {
    this.save.health = this.save.maxHealth;
    this.save.hunger = Math.max(50, this.save.hunger);
    this.save.thirst = Math.max(50, this.save.thirst);
    this.save.money = Math.max(0, this.save.money - 500);
    this.wantedLevel = 0;
    this.wantedTimer = 0;
    this.clearPoliceUnits();
    // Clear gang aggression and pull chasing gang members back to their own turf!
    this.save.hostileGangs = [];
    for (const n of this.npcs) {
      n.hostile = false;
      n.attackCd = 0.8;
      n.knockVx = 0;
      n.knockVz = 0;
      if (n.alive && n.spawn.gangId && Math.hypot(n.x - n.homeX, n.z - n.homeZ) > 8) {
        n.x = n.homeX;
        n.z = n.homeZ;
        n.rig.root.position.set(n.x, 0, n.z);
      }
    }
    // Remove in-flight enemy bullets
    for (const tr of this.tracers) {
      this.worldGroup.remove(tr.mesh);
    }
    this.tracers = [];
    this.exitHouse();
    this.exitShop();
    this.px = 0;
    this.py = 0;
    this.pz = 12;
    this.onBike = null;
    this.deadModal = false;
    this.showToast('Hastanede ayıldın. Çeteler ve polis peşini bıraktı. (-500 ZHR)', 'danger');
    this.persist();
    this.emitHud();
  }

  public toggleCameraMode() {
    this.save.settings.cameraMode = this.save.settings.cameraMode === 'third' ? 'first' : 'third';
    this.playerRig.root.visible = this.save.settings.cameraMode === 'third' || Boolean(this.onBike);
    this.sound.playClick();
    this.showToast(
      this.save.settings.cameraMode === 'first' ? 'Kamera: 1. Şahıs (FPS)' : 'Kamera: 3. Şahıs (TPS)',
      'info',
      1.8
    );
    this.persist();
    this.emitHud();
  }

  public updateSettings(patch: Partial<GameSettings>) {
    const explicitMobile = patch.showMobileControls !== undefined ? { mobileControlsSet: true } : {};
    this.save.settings = { ...this.save.settings, ...patch, ...explicitMobile };
    this.sound.setEnabled(this.save.settings.soundEnabled);
    this.playerRig.root.visible = this.save.settings.cameraMode === 'third' || Boolean(this.onBike);
    this.persist();
    this.emitHud();
  }

  public skipToNight() {
    this.save.gameMinutes = 23 * 60 + 5; // 23:05!
    this.showToast('Saat 23:05! Sapkın Mahmut ile ev soygunu vakti!', 'gold', 4);
    this.persist();
    this.emitHud();
  }

  public advanceTimeHours(hours: number) {
    const next = this.save.gameMinutes + hours * 60;
    if (next >= 1440) {
      this.save.dayCount = (this.save.dayCount ?? 1) + Math.floor(next / 1440);
      this.save.begDayCount = 0;
      this.save.begLastDay = this.save.dayCount;
    }
    this.save.gameMinutes = next % 1440;
    this.showToast(`Saat ilerletildi: ${formatGameTime(this.save.gameMinutes)} (Gün ${this.save.dayCount})`, 'info', 2.2);
    this.persist();
    this.emitHud();
  }

  public triggerJump() {
    if ((this.insideHouseId || this.insideShopId) && !this.onBike) {
      if (this.onGround) {
        this.pvy = 6.8;
        this.onGround = false;
        this.sound.playJump();
      }
      return;
    }
    if (this.onGround) {
      this.pvy = this.onBike ? 9.2 : 7.8;
      this.onGround = false;
      this.emote = null;
      this.sound.stopDanceBeat();
      this.sound.playJump();
      if (this.onBike && Math.abs(this.bikeSpeed) > 3) {
        this.performBikeTrick('bunny');
      }
    }
  }

  public performBikeTrick(kind: 'wheelie' | 'spin' | 'bunny') {
    if (!this.onBike || this.trickCooldown > 0) return;
    const nowSec = performance.now() * 0.001;
    const sinceLast = nowSec - (this.save.lastTrickTime ?? 0);
    // Diminishing bonus if spamming tricks back-to-back within 12 seconds
    const freshMult = sinceLast < 6 ? 0.35 : sinceLast < 12 ? 0.65 : 1.0;
    this.save.lastTrickTime = nowSec;

    this.trickCooldown = 2.8;
    this.trickTimer = 0.75;
    const modBonus = this.save.charisma >= 30 ? 1.25 : 1;
    let label = 'Tek Teker Show!';
    let zhr = Math.round(80 * modBonus * freshMult);
    if (kind === 'spin') {
      label = '360° Çalık Dönüşü!';
      zhr = Math.round(160 * modBonus * freshMult);
      this.trickSpin = Math.PI * 2;
    } else if (kind === 'bunny') {
      label = 'Bunny Hop!';
      zhr = Math.round(120 * modBonus * freshMult);
      this.trickPitch = -0.35;
    } else {
      this.trickPitch = -0.48;
      if (this.onGround) this.pvy = 4.6;
    }
    this.save.money += zhr;
    if (freshMult >= 0.65) this.save.charisma += 1;
    this.save.kekoSuspicion = Math.max(0, this.save.kekoSuspicion - 2);
    this.save.tricksDone += 1;
    this.sound.playTrick();
    this.showTrick(
      label,
      freshMult < 0.65 ? `+${zhr} ZHR (Millet alıştı, biraz gez!)` : `+${zhr} ZHR · Karizma +1`
    );
    this.persist();
    this.emitHud();
  }

  public triggerEmote(id: EmoteId) {
    if (this.onBike) {
      this.showToast('İfade yapmak için önce bisikletten in (E).', 'info');
      return;
    }
    if (this.emote === id) {
      this.emote = null;
      this.sound.stopDanceBeat();
      this.emitHud();
      return;
    }
    this.emote = id;
    this.emoteTime = 0;
    if (id === 'cuguli' || id === 'halay') {
      this.sound.startDanceBeat();
      this.showToast(
        id === 'cuguli' ? 'Cuguli Dansı! Göbek sallanıyor...' : 'Oyun Havası başladı!',
        'gold',
        2.6
      );
    } else {
      this.sound.stopDanceBeat();
      if (id === 'kelo') this.showToast('Kelo oturuşuna geçildi.', 'info', 2);
    }
    this.emitHud();
  }

  public equipWeapon(id: WeaponId) {
    if (!this.save.ownedWeapons.includes(id)) return;
    this.save.equippedWeapon = id;
    attachWeaponMesh(this.playerRig.weaponMount, id);
    attachWeaponMesh(this.fpsWeaponMount, id);
    this.sound.playClick();
    this.persist();
    this.emitHud();
  }

  public openShop(shopId: ShopId) {
    if (shopId === 'dilsiz_memo') {
      if (!isMemoNightTime(this.save.gameMinutes)) {
        this.showToast('Dilsiz Memo sadece gece 21:00–05:00 arası burada olur!', 'danger', 3.4);
        return;
      }
      this.save.memoDiscovered = true;
    }
    this.activeShop = shopId;
    this.dialogue = null;
    this.sound.playClick();
    this.emitHud();
  }

  public closeShop() {
    this.activeShop = null;
    this.emitHud();
  }

  public closeDialogue() {
    this.dialogue = null;
    this.emitHud();
  }

  public buyItem(itemId: string) {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return;

    if (item.weaponId && this.save.ownedWeapons.includes(item.weaponId)) {
      this.equipWeapon(item.weaponId);
      this.showToast(`${item.name} kuşandı.`, 'info');
      return;
    }
    if (item.outfitId && this.save.ownedOutfits.includes(item.outfitId)) {
      this.save.equippedOutfit = item.outfitId;
      this.applyPlayerOutfit(item.outfitId);
      this.showToast(`${item.name} giyildi!`, 'info');
      this.persist();
      this.emitHud();
      return;
    }

    if (this.save.money < item.price) {
      this.showToast(`Yetersiz bakiye! Gerekli: ${formatZhr(item.price)}`, 'danger');
      return;
    }
    this.save.money -= item.price;

    if (item.hunger) this.save.hunger = THREE.MathUtils.clamp(this.save.hunger + item.hunger, 0, 100);
    if (item.thirst) this.save.thirst = THREE.MathUtils.clamp(this.save.thirst + item.thirst, 0, 100);
    if (item.health) this.save.health = THREE.MathUtils.clamp(this.save.health + item.health, 0, this.save.maxHealth);
    if (item.armor) this.save.armor = THREE.MathUtils.clamp(this.save.armor + item.armor, 0, 100);
    if (item.ammo) this.save.ammo += item.ammo;
    if (item.charisma) this.save.charisma += item.charisma;
    if (item.kekoDisguise) this.save.kekoSuspicion = Math.max(0, this.save.kekoSuspicion - item.kekoDisguise);

    if (item.weaponId) {
      this.save.ownedWeapons.push(item.weaponId);
      this.equipWeapon(item.weaponId);
      this.sound.playCash();
      this.showToast(`${item.name} alındı ve kuşanıldı!`, 'gold');
    } else if (item.outfitId) {
      this.save.ownedOutfits.push(item.outfitId);
      this.save.equippedOutfit = item.outfitId;
      this.applyPlayerOutfit(item.outfitId);
      this.save.kekoSuspicion = Math.max(0, this.save.kekoSuspicion - OUTFITS[item.outfitId].disguiseBonus);
      this.sound.playCash();
      this.showToast(`${item.name} giyildi!`, 'gold');
    } else if (item.category === 'hediye') {
      this.save.flowersCount += 1;
      this.sound.playCash();
      this.showToast(`${item.name} alındı! Hacite’ye hediye edebilirsin.`, 'love');
    } else if (item.category === 'telefon') {
      this.save.hasPhone = true;
      this.save.phoneModel = item.name;
      if (item.giftLove) this.addHaciteLove(item.giftLove);
      this.sound.playCash();
      this.showToast(`${item.name} aktif! Artık zamanı ileri alabilirsin.`, 'gold');
    } else if (item.category === 'pet') {
      this.save.hasPet = true;
      this.save.petName = item.name;
      if (item.giftLove) this.addHaciteLove(item.giftLove);
      this.sound.playLove();
      this.showToast(`${item.name} sahiplenildi! Hacite çok sevindi.`, 'love');
    } else if (item.category === 'yemek') {
      this.sound.playEat();
      if (item.giftLove) this.addHaciteLove(item.giftLove);
      this.showToast(`${item.name} yedin! Afiyet olsun.`, 'gold');
    } else if (item.category === 'icecek') {
      this.sound.playWater();
      this.showToast(`${item.name} içtin! Ferahladın.`, 'info');
    } else {
      this.sound.playCash();
      this.showToast(`${item.name} satın alındı.`, 'gold');
    }

    this.persist();
    this.emitHud();
  }

  private addHaciteLove(delta: number) {
    this.save.haciteLove = THREE.MathUtils.clamp(this.save.haciteLove + delta, 0, 100);
    if (this.save.haciteLove >= 100 && !this.save.haciteIsLover) {
      this.save.haciteIsLover = true;
      this.sound.playVictory();
      this.showToast('Tebrikler! Hacite artık senin sevgilin ♥', 'love', 5);
    }
  }

  public startJob(shopId: ShopId, kind: 'delivery' | 'sweep') {
    const shop = SHOP_PLACEMENTS.find((s) => s.id === shopId);
    if (!shop) return;

    if (kind === 'sweep') {
      this.activeJob = {
        type: 'sweep',
        shopId,
        title: `${SHOP_LABELS[shopId]} — Yeri Süpürme`,
        targetX: shop.doorX,
        targetZ: shop.doorZ,
        targetLabel: SHOP_LABELS[shopId],
        rewardZhr: 650,
        progress: 0,
      };
      this.activeShop = null;
      this.showToast('Dükkanın önünde E tuşuna basıp yeri süpür! (+650 ZHR)', 'gold', 4);
    } else {
      const targets = SHOP_PLACEMENTS.filter((s) => !s.isHidden && s.id !== shopId && !s.isCart);
      const dest = targets[Math.floor(Math.random() * targets.length)];
      this.activeJob = {
        type: 'delivery',
        shopId,
        title: `${SHOP_LABELS[shopId]} → ${SHOP_LABELS[dest.id]} Paket`,
        targetX: dest.doorX,
        targetZ: dest.doorZ,
        targetLabel: SHOP_LABELS[dest.id],
        rewardZhr: 950 + Math.floor(Math.random() * 450),
        progress: 0,
      };
      this.activeShop = null;
      this.showToast(`Paketi ${SHOP_LABELS[dest.id]} kapısına götür!`, 'gold', 4);
    }
    this.emitHud();
  }

  public buyHouse(houseId: string) {
    const house = HOUSES.find((h) => h.id === houseId);
    if (!house) return;
    if (this.save.ownedHouses[houseId]) {
      this.enterHouse(houseId);
      return;
    }
    if (this.save.money < house.price) {
      this.showToast(`Bu ev için ${formatZhr(house.price)} gerekiyor.`, 'danger');
      return;
    }
    this.save.money -= house.price;
    this.save.ownedHouses[houseId] = {
      wallColor: 0xe8dfd1,
      floorColor: 0x92623a,
      furniture: [
        { uid: 'starter_hali', id: 'hali', x: 0, z: 0, rotY: 0 },
        { uid: 'starter_yatak', id: 'yatak', x: -3.6, z: -2.6, rotY: 0 },
      ],
    };
    this.sound.playCash();
    this.showToast(`${house.name} artık senin! İçine girip düzenleyebilirsin.`, 'gold', 4);
    this.persist();
    this.enterHouse(houseId);
  }

  public sellHouse(houseId: string) {
    const house = HOUSES.find((h) => h.id === houseId);
    if (!house || !this.save.ownedHouses[houseId]) return;
    if (this.insideHouseId === houseId) {
      this.exitHouse();
    }
    const refund = Math.round(house.price * 0.75);
    delete this.save.ownedHouses[houseId];
    this.save.money += refund;
    this.sound.playCash();
    this.showToast(`${house.name} satıldı! +${formatZhr(refund)}`, 'gold', 3.5);
    this.persist();
    this.emitHud();
  }

  public decorateHouse(houseId: string) {
    if (!this.save.ownedHouses[houseId]) return;
    this.enterHouse(houseId);
    this.editingHouse = true;
    this.emitHud();
  }

  public enterHouse(houseId: string) {
    if (!this.save.ownedHouses[houseId]) return;
    if (this.onBike) {
      this.onBike.occupied = false;
      this.onBike = null;
    }
    this.outdoorReturnPos = { x: this.px, z: this.pz };
    this.insideHouseId = houseId;
    this.editingHouse = false;
    this.dialogue = null;
    this.activeShop = null;
    this.px = 0;
    this.pz = 3.2;
    this.py = 0;
    this.camYaw = 0;
    this.worldGroup.visible = false;
    this.interiorGroup.visible = true;
    this.interiorGroup.add(this.playerRig.root);
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.rebuildInteriorFurniture();
    this.showToast('Evine hoş geldin! Düzenlemek için "Ev Düzenle" butonunu kullan.', 'gold', 3.5);
    this.emitHud();
  }

  public exitHouse() {
    if (!this.insideHouseId) return;
    this.insideHouseId = null;
    this.editingHouse = false;
    this.interiorGroup.visible = false;
    this.worldGroup.visible = true;
    this.worldGroup.add(this.playerRig.root);
    this.px = this.outdoorReturnPos.x;
    this.pz = this.outdoorReturnPos.z;
    this.py = 0;
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.emitHud();
  }

  public enterShop(shopId: ShopId) {
    const shop = SHOP_PLACEMENTS.find((s) => s.id === shopId);
    if (!shop || shop.isCart || shop.isHidden) {
      this.openShop(shopId);
      return;
    }
    if (this.onBike) {
      this.onBike.occupied = false;
      this.onBike = null;
    }
    this.exitHouse();
    this.shopReturnPos = { x: shop.doorX, z: shop.doorZ };
    this.insideShopId = shopId;
    this.dialogue = null;
    this.activeShop = null;
    this.emote = null;
    this.sound.stopDanceBeat();

    while (this.shopInteriorGroup.children.length > 0) {
      this.shopInteriorGroup.remove(this.shopInteriorGroup.children[0]);
    }
    this.shopInteriorGroup.add(buildShopInterior(shop));
    this.shopInteriorGroup.add(this.playerRig.root);

    this.px = 0;
    this.pz = 3.2;
    this.py = 0;
    this.camYaw = Math.PI;
    this.pYaw = Math.PI;
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.playerRig.root.visible = this.save.settings.cameraMode === 'third';

    this.worldGroup.visible = false;
    this.interiorGroup.visible = false;
    this.shopInteriorGroup.visible = true;
    this.sound.playClick();
    this.showToast(`${SHOP_LABELS[shopId]} içine girdin! Tezgahta E ile alışveriş yap.`, 'info', 2.8);
    this.emitHud();
  }

  public exitShop() {
    if (!this.insideShopId) return;
    this.insideShopId = null;
    this.activeShop = null;
    this.dialogue = null;
    this.shopInteriorGroup.visible = false;
    this.worldGroup.visible = true;
    this.worldGroup.add(this.playerRig.root);
    this.px = this.shopReturnPos.x;
    this.pz = this.shopReturnPos.z;
    this.py = 0;
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.playerRig.root.visible = this.save.settings.cameraMode === 'third';
    this.emitHud();
  }

  public toggleHouseEditor() {
    if (!this.insideHouseId) return;
    this.editingHouse = !this.editingHouse;
    this.emitHud();
  }

  public setHouseColors(wallColor?: number, floorColor?: number) {
    if (!this.insideHouseId) return;
    const hs = this.save.ownedHouses[this.insideHouseId];
    if (!hs) return;
    if (wallColor !== undefined) hs.wallColor = wallColor;
    if (floorColor !== undefined) hs.floorColor = floorColor;
    this.rebuildInteriorFurniture();
    this.persist();
    this.emitHud();
  }

  public addFurniture(id: FurnitureId) {
    if (!this.insideHouseId) return;
    const hs = this.save.ownedHouses[this.insideHouseId];
    const def = FURNITURE_CATALOG.find((f) => f.id === id);
    if (!hs || !def) return;
    if (this.save.money < def.price) {
      this.showToast(`Yetersiz bakiye: ${formatZhr(def.price)}`, 'danger');
      return;
    }
    this.save.money -= def.price;
    hs.furniture.push({
      uid: `f_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      id,
      x: THREE.MathUtils.clamp(this.px, -4.4, 4.4),
      z: THREE.MathUtils.clamp(this.pz - 1.2, -3.6, 3.6),
      rotY: 0,
    });
    this.sound.playCash();
    this.rebuildInteriorFurniture();
    this.persist();
    this.emitHud();
  }

  public moveFurniture(uid: string, dx: number, dz: number, dRot: number) {
    if (!this.insideHouseId) return;
    const hs = this.save.ownedHouses[this.insideHouseId];
    const item = hs?.furniture.find((f) => f.uid === uid);
    if (!item) return;
    item.x = THREE.MathUtils.clamp(item.x + dx, -4.6, 4.6);
    item.z = THREE.MathUtils.clamp(item.z + dz, -3.8, 3.8);
    item.rotY += dRot;
    this.rebuildInteriorFurniture();
    this.persist();
    this.emitHud();
  }

  public removeFurniture(uid: string) {
    if (!this.insideHouseId) return;
    const hs = this.save.ownedHouses[this.insideHouseId];
    if (!hs) return;
    const target = hs.furniture.find((f) => f.uid === uid);
    if (!target) return;
    const def = FURNITURE_CATALOG.find((f) => f.id === target.id);
    hs.furniture = hs.furniture.filter((f) => f.uid !== uid);
    if (def) this.save.money += Math.round(def.price * 0.5);
    this.rebuildInteriorFurniture();
    this.persist();
    this.emitHud();
  }

  public sleepInHouse() {
    this.save.health = this.save.maxHealth;
    this.wantedLevel = 0;
    this.wantedTimer = 0;
    const next = this.save.gameMinutes + 480;
    if (next >= 1440) {
      this.save.dayCount = (this.save.dayCount ?? 1) + Math.floor(next / 1440);
      this.save.begDayCount = 0;
      this.save.begLastDay = this.save.dayCount;
    }
    this.save.gameMinutes = next % 1440;
    this.showToast(`Uyuyup dinlendin! Can doldu. Saat: ${formatGameTime(this.save.gameMinutes)} (Gün ${this.save.dayCount})`, 'gold');
    this.persist();
    this.emitHud();
  }

  public grabRobberyLoot(lootId: string) {
    if (!this.robbery || this.robbery.phase !== 'stealth') return;
    const item = this.robbery.loot.find((l) => l.id === lootId);
    if (!item || item.grabbed) return;
    item.grabbed = true;
    this.robbery.totalEarned += item.value;
    this.sound.playCash();
    if (this.robbery.loot.every((l) => l.grabbed)) {
      this.finishRobbery(false);
    } else {
      this.emitHud();
    }
  }

  public finishRobbery(caught: boolean) {
    if (!this.robbery || this.robbery.phase === 'done') return;
    this.robbery.phase = 'done';
    this.robbery.caught = caught;
    const grabbed = this.robbery.loot.filter((l) => l.grabbed);
    const earned = caught ? Math.round(this.robbery.totalEarned * 0.35) : this.robbery.totalEarned;
    this.robbery.totalEarned = earned;

    if (earned > 0) {
      this.save.money += earned;
      this.save.robberies.unshift({
        id: `rob_${Date.now()}`,
        houseName: this.robbery.houseName,
        items: grabbed.map((g) => g.name),
        earnedZhr: earned,
        gameTime: formatGameTime(this.save.gameMinutes),
      });
    }
    if (caught) {
      this.addWanted(2);
      this.showToast('Ev sahibi uyandı! Polis peşinde!', 'danger', 4);
    } else if (earned > 0) {
      this.sound.playVictory();
      this.showToast(`Soygun başarılı! +${formatZhr(earned)} kazanıldı.`, 'gold', 4);
    }
    this.persist();
    this.emitHud();
  }

  public closeRobbery() {
    this.robbery = null;
    this.emitHud();
  }

  public closeVictory() {
    this.victoryModal = false;
    this.emitHud();
  }

  public handleDialogueOption(optionId: string) {
    if (!this.dialogue) return;
    const d = this.dialogue;

    if (optionId === 'close') {
      this.dialogue = null;
      this.emitHud();
      return;
    }

    // Hacite romance dialogue
    if (d.npcId === 'npc_hacite') {
      if (optionId === 'open_petshop') {
        this.openShop('petshop');
        return;
      }
      if (optionId === 'flirt') {
        const chattedToday = this.save.chattedNpcDay?.npc_hacite === this.save.dayCount;
        if (!chattedToday) {
          this.addHaciteLove(8);
          this.save.chattedNpcDay = { ...(this.save.chattedNpcDay ?? {}), npc_hacite: this.save.dayCount };
        } else {
          this.addHaciteLove(1);
        }
        this.sound.playLove();
        this.dialogue = {
          npcId: 'npc_hacite',
          speaker: 'Hacite',
          role: 'Petshop Çalışanı',
          text: this.save.haciteIsLover
            ? pickRandom(HACITE_LINES.greetingsLover)
            : pickRandom(HACITE_LINES.flirtReplies),
          options: [
            { id: 'pets', label: 'Hayvanlardan konuş' },
            { id: 'gift_flower', label: `Çiçek Hediye Et (${this.save.flowersCount})`, accent: 'rose' },
            { id: 'promise', label: 'Vallahi efendi adamım', accent: 'amber' },
            { id: 'open_petshop', label: 'Petshop Alışverişi' },
            { id: 'close', label: 'Sonra görüşürüz' },
          ],
        };
      } else if (optionId === 'pets') {
        this.dialogue = {
          npcId: 'npc_hacite',
          speaker: 'Hacite',
          role: 'Petshop Çalışanı',
          text: pickRandom(HACITE_LINES.petReplies),
          options: [
            { id: 'flirt', label: 'Tatlı konuş', accent: 'rose' },
            { id: 'gift_flower', label: `Çiçek Hediye Et (${this.save.flowersCount})`, accent: 'amber' },
            { id: 'open_petshop', label: 'Petshop Alışverişi' },
            { id: 'close', label: 'Kapat' },
          ],
        };
      } else if (optionId === 'gift_flower') {
        if (this.save.flowersCount > 0) {
          this.save.flowersCount -= 1;
          this.addHaciteLove(22);
          this.sound.playLove();
          this.dialogue = {
            npcId: 'npc_hacite',
            speaker: 'Hacite',
            role: 'Petshop Çalışanı',
            text: 'Ay çok güzeller Çalık! Teşekkür ederim, bütün dükkan mis gibi koktu ♥ (+22 Sevgi)',
            options: [
              { id: 'open_petshop', label: 'Petshop Alışverişi' },
              { id: 'close', label: 'Rica ederim ♥' },
            ],
          };
        } else {
          this.dialogue = {
            npcId: 'npc_hacite',
            speaker: 'Hacite',
            role: 'Petshop Çalışanı',
            text: 'Elinde çiçek yok ki! Gül Çiçekçi’den bir buket alırsan çok sevinirim.',
            options: [
              { id: 'open_petshop', label: 'Petshop Alışverişi' },
              { id: 'close', label: 'Tamam alayım' },
            ],
          };
        }
      } else if (optionId === 'promise') {
        const gain = this.save.charisma >= 25 ? 6 : 2;
        this.addHaciteLove(gain);
        this.dialogue = {
          npcId: 'npc_hacite',
          speaker: 'Hacite',
          role: 'Petshop Çalışanı',
          text:
            this.save.charisma >= 25
              ? 'Gerçekten efendi görünüyorsun Çalık, karizman yerinde! (+6 Sevgi)'
              : 'İnanmak istiyorum ama biraz daha efendi giyinip şov yap bakalım. (+2 Sevgi)',
          options: [
            { id: 'open_petshop', label: 'Petshop Alışverişi' },
            { id: 'close', label: 'Görüşürüz' },
          ],
        };
      }
      this.persist();
      this.emitHud();
      return;
    }

    // Dilsiz Memo silent gesture dialogue
    if (d.npcId === 'npc_memo') {
      if (optionId === 'open_memo_shop') {
        this.openShop('dilsiz_memo');
        return;
      }
    }

    // Sapkın Mahmut robbery dialogue
    if (d.npcId === 'npc_mahmut') {
      if (optionId === 'skip_night') {
        this.skipToNight();
        this.dialogue = null;
      } else if (optionId === 'start_robbery') {
        this.dialogue = null;
        this.showToast('Haritada mor ışıklı evlere git (E ile gir)!', 'gold', 4.5);
      } else if (optionId === 'ask_memo') {
        this.save.memoDiscovered = true;
        this.dialogue = {
          npcId: 'npc_mahmut',
          speaker: 'Sapkın Mahmut',
          role: 'Gece Rehberi',
          text: 'Dilsiz Memo’yu soruyorsan Taşçı’nın arka sokağında, kırmızı lambanın altında bekler. Konuşmaz ama tezgahı sağlamdır, haritada işaretledim.',
          options: [{ id: 'close', label: 'Eyvallah Mahmut' }],
        };
      }
      this.persist();
      this.emitHud();
      return;
    }

    // Gang Boss dialogue
    if (d.npcId.startsWith('boss_')) {
      const gangId = d.npcId.replace('boss_', '') as GangId;
      const gang = GANGS.find((g) => g.id === gangId);
      const bossLines = BOSS_DIALOGUES[gangId];
      if (!gang) return;

      if (optionId === 'boss_info') {
        this.dialogue = {
          npcId: d.npcId,
          speaker: gang.bossName,
          role: `${gang.name} Başkanı · ${gang.threatLabel}`,
          text: bossLines?.infoReply ?? 'Bu sokakta herkes kendi işine bakar.',
          options: [
            ...(!this.save.joinedGangs.includes(gang.id) && gang.joinable
              ? [{ id: 'join_gang', label: `Çeteye Katıl (${formatZhr(gang.joinCost)})`, accent: 'emerald' as const }]
              : []),
            { id: 'provoke', label: 'Meydan oku (Saldır)', accent: 'red' },
            { id: 'close', label: 'Uzaklaş' },
          ],
        };
      } else if (optionId === 'join_gang') {
        if (this.save.money < gang.joinCost) {
          this.dialogue = {
            npcId: d.npcId,
            speaker: gang.bossName,
            role: `${gang.name} Başkanı`,
            text: `Aidat ${formatZhr(gang.joinCost)} genç. Cebini doldurup öyle gel!`,
            options: [{ id: 'close', label: 'Tamam' }],
          };
        } else {
          this.save.money -= gang.joinCost;
          if (!this.save.joinedGangs.includes(gangId)) this.save.joinedGangs.push(gangId);
          this.save.hostileGangs = this.save.hostileGangs.filter((g) => g !== gangId);
          this.npcs.forEach((n) => {
            if (n.spawn.gangId === gangId) n.hostile = false;
          });
          this.sound.playCash();
          this.showToast(`${gang.name} çetesine katıldın! Artık sana dokunmazlar.`, 'gold', 4);
          this.dialogue = null;
        }
      } else if (optionId === 'provoke') {
        this.triggerGangHostile(gangId);
        this.dialogue = null;
      }
      this.persist();
      this.emitHud();
      return;
    }

    // Pedestrian unique multi-turn conversations & strict anti-spam para isteme
    const profile = CIVILIAN_DIALOGUES[d.speaker];
    const totalNow = (this.save.dayCount - 1) * 1440 + this.save.gameMinutes;
    const lastAsked = this.save.beggedNpcTimes?.[d.npcId] ?? -9999;
    const npcOnCooldown = totalNow - lastAsked < 240; // 4 in-game hours per NPC
    const dailyCapReached = (this.save.begLastDay === this.save.dayCount ? this.save.begDayCount : 0) >= 3;

    if (optionId === 'chat') {
      const firstChatToday = this.save.chattedNpcDay?.[d.npcId] !== this.save.dayCount;
      if (firstChatToday) {
        this.save.chattedNpcDay = { ...(this.save.chattedNpcDay ?? {}), [d.npcId]: this.save.dayCount };
        this.save.charisma += 1;
        this.save.kekoSuspicion = Math.max(0, this.save.kekoSuspicion - 1);
      }
      this.dialogue = {
        npcId: d.npcId,
        speaker: d.speaker,
        role: profile?.role ?? 'Mahalle Sakini',
        text: (profile?.chatReply ?? 'Mahalle sakin, herkes işinde gücünde.') + (firstChatToday ? ' (+1 Karizma)' : ''),
        options: [
          { id: 'gossip', label: 'Dedikodu / İpucu sor' },
          {
            id: 'beg',
            label: npcOnCooldown
              ? 'Para iste (Az önce sordun)'
              : dailyCapReached
                ? 'Para iste (Bugünlük sınır doldu)'
                : 'Biraz ZHR iste',
            accent: 'amber',
            disabled: npcOnCooldown || dailyCapReached,
          },
          { id: 'close', label: 'Eyvallah, görüşürüz' },
        ],
      };
      this.persist();
      this.emitHud();
      return;
    }

    if (optionId === 'gossip') {
      if (profile?.gossip.includes('Dilsiz Memo')) {
        this.save.memoDiscovered = true;
      }
      this.dialogue = {
        npcId: d.npcId,
        speaker: d.speaker,
        role: profile?.role ?? 'Mahalle Sakini',
        text: profile?.gossip ?? 'Dükkanlar paket işi veriyor, dolaşırken bir bak.',
        options: [
          { id: 'chat', label: 'Sohbete dön' },
          { id: 'close', label: 'Sağ olasın!' },
        ],
      };
      this.persist();
      this.emitHud();
      return;
    }

    if (optionId === 'beg') {
      if (npcOnCooldown) {
        this.dialogue = {
          npcId: d.npcId,
          speaker: d.speaker,
          role: profile?.role ?? 'Mahalle Sakini',
          text: profile ? pickRandom(profile.alreadyAskedLines) : 'Az önce zaten sormuştun.',
          options: [{ id: 'close', label: 'Kusura bakma' }],
        };
        this.emitHud();
        return;
      }
      if (dailyCapReached) {
        this.dialogue = {
          npcId: d.npcId,
          speaker: d.speaker,
          role: profile?.role ?? 'Mahalle Sakini',
          text: 'Bugün mahallede herkesten para istedin Çalık! Git biraz iş yap ya da bisikletle şov yap.',
          options: [{ id: 'close', label: 'Haklısın...' }],
        };
        this.emitHud();
        return;
      }

      if (this.save.begLastDay !== this.save.dayCount) {
        this.save.begLastDay = this.save.dayCount;
        this.save.begDayCount = 0;
      }
      this.save.beggedNpcTimes = { ...(this.save.beggedNpcTimes ?? {}), [d.npcId]: totalNow };

      const npc = this.npcs.find((n) => n.spawn.id === d.npcId);
      const roll = Math.random();
      if (roll < 0.48) {
        const gain = 40 + Math.floor(Math.random() * 120);
        this.save.money += gain;
        this.save.begDayCount += 1;
        this.sound.playCash();
        this.dialogue = {
          npcId: d.npcId,
          speaker: d.speaker,
          role: profile?.role ?? 'Mahalle Sakini',
          text: `${profile ? pickRandom(profile.giveLines) : 'Al bakalım kardeşim.'} (+${gain} ZHR · Günlük: ${this.save.begDayCount}/3)`,
          options: [{ id: 'close', label: 'Teşekkürler' }],
        };
      } else if (roll < 0.85) {
        this.dialogue = {
          npcId: d.npcId,
          speaker: d.speaker,
          role: profile?.role ?? 'Mahalle Sakini',
          text: profile ? pickRandom(profile.refuseLines) : 'Bende de yok vallahi, çalış kazan!',
          options: [{ id: 'close', label: 'Canın sağ olsun' }],
        };
      } else {
        this.save.kekoSuspicion = Math.min(100, this.save.kekoSuspicion + 8);
        if (npc && Math.random() < 0.35) this.addWanted(1);
        this.dialogue = {
          npcId: d.npcId,
          speaker: d.speaker,
          role: profile?.role ?? 'Mahalle Sakini',
          text: profile ? pickRandom(profile.angryLines) : 'Heyy keko musun sen, yürü git!',
          options: [{ id: 'close', label: 'Pardon...' }],
        };
      }
      this.persist();
      this.emitHud();
    }
  }

  public triggerInteract() {
    if (this.insideHouseId) {
      if (this.pz > 3.6 && Math.abs(this.px) < 1.9) {
        this.exitHouse();
      } else {
        this.toggleHouseEditor();
      }
      return;
    }

    if (this.insideShopId) {
      if (this.pz > 3.2 && Math.abs(this.px) < 2.2) {
        this.exitShop();
      } else if (this.insideShopId === 'petshop') {
        this.dialogue = {
          npcId: 'npc_hacite',
          speaker: 'Hacite',
          role: 'Petshop Çalışanı',
          text: this.save.haciteIsLover
            ? pickRandom(HACITE_LINES.greetingsLover)
            : pickRandom(HACITE_LINES.greetingsNew),
          options: [
            { id: 'flirt', label: 'Tatlı konuş', accent: 'rose' },
            { id: 'pets', label: 'Hayvanlardan konuş' },
            { id: 'gift_flower', label: `Çiçek Hediye Et (${this.save.flowersCount})`, accent: 'amber' },
            { id: 'open_petshop', label: 'Petshop Alışverişi' },
            { id: 'close', label: 'Kapat' },
          ],
        };
        this.emitHud();
      } else {
        this.openShop(this.insideShopId);
      }
      return;
    }

    if (this.onBike) {
      this.onBike.occupied = false;
      this.onBike = null;
      this.bikeSpeed = 0;
      this.playerRig.root.visible = this.save.settings.cameraMode === 'third';
      this.showToast('Bisikletten indin.', 'info', 1.4);
      this.emitHud();
      return;
    }

    const p = this.currentPrompt;
    if (!p) return;

    if (p.actionType === 'fountain') {
      this.save.thirst = 100;
      this.save.health = Math.min(this.save.maxHealth, this.save.health + 12);
      this.sound.playWater();
      this.showToast('Meydan Çeşmesi’nden kana kana buz gibi su içtin! (Su %100)', 'info', 2.8);
      this.persist();
      this.emitHud();
      return;
    }

    if (p.actionType === 'bike') {
      const b = this.bikes.find((bk) => bk.id === p.refId);
      if (b) {
        this.onBike = b;
        b.occupied = true;
        this.emote = null;
        this.sound.stopDanceBeat();
        this.px = b.x;
        this.pz = b.z;
        this.pYaw = b.yaw;
        this.playerRig.root.visible = true;
        this.showToast('Bisiklete bindin! Q: Tek Teker, R: 360 Dönüş, Space: Bunny Hop', 'gold', 3.8);
        this.emitHud();
      }
      return;
    }

    if (p.actionType === 'job_dropoff' && this.activeJob?.type === 'delivery') {
      this.save.money += this.activeJob.rewardZhr;
      this.save.jobsDone += 1;
      this.save.charisma += 3;
      this.save.kekoSuspicion = Math.max(0, this.save.kekoSuspicion - 4);
      this.sound.playCash();
      this.showToast(`Paket teslim edildi! +${formatZhr(this.activeJob.rewardZhr)}`, 'gold', 3.5);
      this.activeJob = null;
      this.persist();
      this.emitHud();
      return;
    }

    if (p.actionType === 'job_sweep' && this.activeJob?.type === 'sweep') {
      this.sweepingTimer = 2.8;
      if (this.playerRig.broomProp) this.playerRig.broomProp.visible = true;
      this.showToast('Süpürülüyor...', 'info', 2.6);
      return;
    }

    if (p.actionType === 'shop') {
      const sh = SHOP_PLACEMENTS.find((s) => s.id === p.refId);
      if (sh && !sh.isCart && !sh.isHidden) {
        this.enterShop(sh.id);
      } else {
        this.openShop(p.refId as ShopId);
      }
      return;
    }
    if (p.actionType === 'memo') {
      if (!isMemoNightTime(this.save.gameMinutes)) {
        this.showToast('Dilsiz Memo sadece gece 21:00–05:00 arasında gelir!', 'danger', 3.2);
        return;
      }
      this.openShop(p.refId as ShopId);
      return;
    }

    if (p.actionType === 'house') {
      const house = HOUSES.find((h) => h.id === p.refId);
      if (!house) return;
      if (this.save.ownedHouses[house.id]) {
        this.enterHouse(house.id);
      } else {
        this.buyHouse(house.id);
      }
      return;
    }

    if (p.actionType === 'robbery') {
      if (!isRobberyWindowTime(this.save.gameMinutes)) {
        this.showToast('Soygun sadece 23:00 ile 01:00 arasında yapılabilir!', 'info');
        return;
      }
      const rh = ROBBERY_HOUSES.find((r) => r.id === p.refId);
      if (!rh) return;
      const shuffled = [...ROBBERY_LOOT_POOL].sort(() => Math.random() - 0.5).slice(0, 4);
      this.robbery = {
        houseId: rh.id,
        houseName: rh.name,
        phase: 'stealth',
        timeLeft: 18,
        loot: shuffled.map((l) => ({
          id: l.id,
          name: l.name,
          value: l.min + Math.floor(Math.random() * (l.max - l.min)),
          grabbed: false,
        })),
        totalEarned: 0,
        caught: false,
      };
      this.emitHud();
      return;
    }

    if (p.actionType === 'npc') {
      const npc = this.npcs.find((n) => n.spawn.id === p.refId);
      if (!npc) return;

      if (npc.spawn.role === 'hacite') {
        this.dialogue = {
          npcId: 'npc_hacite',
          speaker: 'Hacite',
          role: 'Petshop Çalışanı',
          text: this.save.haciteIsLover
            ? pickRandom(HACITE_LINES.greetingsLover)
            : pickRandom(HACITE_LINES.greetingsNew),
          options: [
            { id: 'flirt', label: 'Tatlı konuş', accent: 'rose' },
            { id: 'pets', label: 'Hayvanlardan konuş' },
            { id: 'gift_flower', label: `Çiçek Hediye Et (${this.save.flowersCount})`, accent: 'amber' },
            { id: 'open_petshop', label: 'Petshop Alışverişi' },
            { id: 'close', label: 'Kapat' },
          ],
        };
      } else if (npc.spawn.role === 'mahmut') {
        const isNight = isRobberyWindowTime(this.save.gameMinutes);
        this.dialogue = {
          npcId: 'npc_mahmut',
          speaker: 'Sapkın Mahmut',
          role: 'Gece Soygunu Ortağı',
          text: isNight
            ? 'Tam vaktindesin Çalık! Saat 23:00–01:00 arası. Mor halkalı evlere gir, sessizce eşyaları topla, ZHR’leri kırışalım.'
            : 'Soygun işi 23:00 ile 01:00 arasında olur kardeşim. İstersen geceyi bekleyelim ya da Dilsiz Memo’dan hazırlık yap.',
          options: isNight
            ? [
                { id: 'start_robbery', label: 'Soygun evlerini göster', accent: 'amber' },
                { id: 'ask_memo', label: 'Dilsiz Memo nerede?' },
                { id: 'close', label: 'Sonra' },
              ]
            : [
                { id: 'skip_night', label: 'Saati 23:05 yap (Geceye geç)', accent: 'amber' },
                { id: 'ask_memo', label: 'Dilsiz Memo nerede?' },
                { id: 'close', label: 'Kapat' },
              ],
        };
      } else if (npc.spawn.role === 'memo') {
        this.dialogue = {
          npcId: 'npc_memo',
          speaker: 'Dilsiz Memo',
          role: 'Gizli Silah Ustası',
          text: '*Konuşmaz. Elindeki küçük not kağıdına tek bir cümle yazar:* "Paran varsa seç, sessiz ol, adımı kimseye anma."',
          options: [
            { id: 'open_memo_shop', label: 'Tezgahı Aç (Silah & Mermi)', accent: 'red' },
            { id: 'close', label: 'Sessizce uzaklaş' },
          ],
        };
      } else if (npc.spawn.role === 'boss' && npc.spawn.gangId) {
        const gang = GANGS.find((g) => g.id === npc.spawn.gangId)!;
        const alreadyJoined = this.save.joinedGangs.includes(gang.id);
        const bossLines = BOSS_DIALOGUES[gang.id];
        this.dialogue = {
          npcId: npc.spawn.id,
          speaker: `${gang.bossName}`,
          role: `${gang.name} Başkanı · ${gang.threatLabel}`,
          text: alreadyJoined
            ? bossLines?.joinedGreeting ?? 'Artık bizdensin Çalık.'
            : bossLines?.greeting ?? `Burası ${gang.name} bölgesi.`,
          options: [
            { id: 'boss_info', label: 'Mahalle hakkında sor' },
            ...(!alreadyJoined && gang.joinable
              ? [{ id: 'join_gang', label: `Çeteye Katıl (${formatZhr(gang.joinCost)})`, accent: 'emerald' as const }]
              : []),
            { id: 'provoke', label: 'Meydan oku (Saldır)', accent: 'red' },
            { id: 'close', label: 'Uzaklaş' },
          ],
        };
      } else {
        const profile = CIVILIAN_DIALOGUES[npc.spawn.name];
        const totalNow = (this.save.dayCount - 1) * 1440 + this.save.gameMinutes;
        const lastAsked = this.save.beggedNpcTimes?.[npc.spawn.id] ?? -9999;
        const npcOnCooldown = totalNow - lastAsked < 240;
        const dailyCapReached = (this.save.begLastDay === this.save.dayCount ? this.save.begDayCount : 0) >= 3;
        this.dialogue = {
          npcId: npc.spawn.id,
          speaker: npc.spawn.name,
          role: profile?.role ?? 'Mahalle Sakini',
          text: profile ? pickRandom(profile.greetings) : 'Selam genç, hayırdır bir şey mi lazım?',
          options: [
            { id: 'chat', label: 'Sohbet Et' },
            { id: 'gossip', label: 'Dedikodu / İpucu Sor' },
            {
              id: 'beg',
              label: npcOnCooldown
                ? 'Para iste (Az önce sordun)'
                : dailyCapReached
                  ? 'Para iste (Günlük limit 3/3)'
                  : 'Biraz ZHR iste',
              accent: 'amber',
              disabled: npcOnCooldown || dailyCapReached,
            },
            { id: 'close', label: 'Görüşürüz' },
          ],
        };
      }
      this.emitHud();
    }
  }

  public triggerAttack() {
    if (this.screen !== 'playing' || this.dialogue || this.activeShop || this.robbery || this.insideHouseId || this.insideShopId || this.deadModal) return;
    if (this.attackCd > 0) return;

    const w = WEAPONS[this.save.equippedWeapon];
    if (!w.isMelee && this.save.ammo < w.ammoPerShot) {
      this.showToast('Mermi bitti! Dilsiz Memo’dan mermi al veya Yumruk’a geç.', 'danger');
      return;
    }

    this.emote = null;
    this.sound.stopDanceBeat();
    this.attackCd = w.cooldown;
    this.attackAnim = 0.28;
    this.punchCombo = (this.punchCombo + 1) % 2;
    this.fpsRecoil = w.isMelee ? 0.35 : w.id === 'pompali' ? 0.52 : 0.22;

    // Face aim direction instantly so player visibly punches/shoots straight ahead
    this.pYaw = this.camYaw;

    if (w.isMelee) {
      this.sound.playPunch();
      this.shakeAmt = Math.max(this.shakeAmt, 0.14);
      // Slight forward lunge for punch feel
      const lx = this.px + Math.sin(this.pYaw) * 0.22;
      const lz = this.pz + Math.cos(this.pYaw) * 0.22;
      [this.px, this.pz] = this.resolveCollisions(lx, lz, 0.55);

      const targets = [...this.npcs, ...this.policeUnits];
      let bestTarget: LiveNpc | null = null;
      let bestDist = w.range + 1.1;
      for (const npc of targets) {
        if (!npc.alive) continue;
        const dx = npc.x - this.px;
        const dz = npc.z - this.pz;
        const dist = Math.hypot(dx, dz);
        if (dist < bestDist) {
          bestDist = dist;
          bestTarget = npc;
        }
      }
      if (bestTarget) {
        this.damageNpc(bestTarget, w.damage, true);
        // Knockback away from player!
        const kdx = bestTarget.x - this.px;
        const kdz = bestTarget.z - this.pz;
        const kd = Math.max(0.1, Math.hypot(kdx, kdz));
        bestTarget.knockVx = (kdx / kd) * 6.5;
        bestTarget.knockVz = (kdz / kd) * 6.5;
        this.hitMarkerUntil = performance.now() + 200;
        this.shakeAmt = Math.max(this.shakeAmt, 0.24);
      } else {
        this.spawnBurst(this.px + Math.sin(this.pYaw) * 1.15, 1.32, this.pz + Math.cos(this.pYaw) * 1.15, 0xe5e7eb, 4);
      }
    } else {
      this.save.ammo -= w.ammoPerShot;
      const soundKind = w.id === 'pompali' ? 'pompali' : w.id === 'taramali' ? 'taramali' : 'tabanca';
      this.sound.playShot(soundKind);
      this.shakeAmt = Math.max(this.shakeAmt, w.id === 'pompali' ? 0.34 : 0.16);

      // Soft aim-assist toward nearest enemy roughly near crosshair for crisp PC & mobile shooting!
      let aimYaw = this.camYaw;
      let bestAimScore = 0.24; // ~13 deg cone
      const fx = Math.sin(this.camYaw);
      const fz = Math.cos(this.camYaw);
      for (const n of [...this.npcs, ...this.policeUnits]) {
        if (!n.alive) continue;
        const dx = n.x - this.px;
        const dz = n.z - this.pz;
        const dist = Math.hypot(dx, dz);
        if (dist > 1.2 && dist < w.range) {
          const dot = (dx * fx + dz * fz) / dist;
          const ang = Math.acos(THREE.MathUtils.clamp(dot, -1, 1));
          if (ang < bestAimScore) {
            bestAimScore = ang;
            aimYaw = Math.atan2(dx, dz);
          }
        }
      }

      // Muzzle flash right at barrel!
      const mx = this.px + Math.sin(aimYaw) * 1.05;
      const mz = this.pz + Math.cos(aimYaw) * 1.05;
      this.muzzleLight.position.set(mx, 1.45, mz);
      this.muzzleLight.intensity = 22;
      this.muzzleMesh.position.set(mx, 1.42, mz);
      this.muzzleMesh.scale.setScalar(w.id === 'pompali' ? 1.55 : 0.95);
      this.muzzleMesh.visible = true;
      this.muzzleTimer = 0.065;

      const pellets = w.pellets ?? 1;
      for (let i = 0; i < pellets; i++) {
        const spreadYaw = aimYaw + (Math.random() - 0.5) * (w.spread ?? 0.018);
        const dirX = Math.sin(spreadYaw);
        const dirZ = Math.cos(spreadYaw);
        const shotMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.11, 0.95),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        shotMesh.position.set(mx, 1.38, mz);
        shotMesh.rotation.y = spreadYaw;
        this.worldGroup.add(shotMesh);
        this.tracers.push({
          mesh: shotMesh,
          vx: dirX * 56,
          vy: 0,
          vz: dirZ * 56,
          life: 0.68,
          fromPlayer: true,
          damage: w.damage,
        });
      }
      this.addWanted(1);
    }
    this.emitHud();
  }

  private damageNpc(npc: LiveNpc, dmg: number, fromPlayer: boolean) {
    if (!npc.alive) return;
    npc.hp -= dmg;
    npc.hitFlash = 0.24;
    this.spawnBurst(npc.x, 1.35, npc.z, 0xf87171, 8);
    this.spawnBurst(npc.x, 1.4, npc.z, 0xfef08a, 4);
    this.spawnImpactRing(npc.x, 1.25, npc.z, 0xfacc15);

    if (fromPlayer) {
      this.hitMarkerUntil = performance.now() + 180;
      if (npc.spawn.gangId) {
        this.triggerGangHostile(npc.spawn.gangId);
      } else if (npc.spawn.role === 'civilian' || npc.isPolice || npc.spawn.role === 'hacite') {
        this.addWanted(npc.isPolice ? 2 : 1);
        if (npc.spawn.role === 'hacite') {
          this.save.haciteLove = Math.max(0, this.save.haciteLove - 25);
          this.showToast('Hacite’ye vurma!! Sevgi düştü!', 'danger');
        }
      }
    }

    if (npc.hp <= 0) {
      npc.alive = false;
      npc.dyingTimer = 1.4;
      if (npc.rig.hpBarBg) npc.rig.hpBarBg.visible = false;
      if (npc.rig.hpBarFill) npc.rig.hpBarFill.visible = false;
      this.dyingNpcs.push(npc);
      this.spawnBurst(npc.x, 1.1, npc.z, 0xfca5a5, 10);

      if (npc.spawn.gangId) {
        if (!this.save.defeatedNpcIds.includes(npc.spawn.id)) {
          this.save.defeatedNpcIds.push(npc.spawn.id);
        }
        const lootZhr = npc.spawn.role === 'boss' ? 1800 : 420;
        this.save.money += lootZhr;
        this.sound.playCash();
        this.showToast(
          `${npc.spawn.name} etkisiz hale getirildi! (Kalıcı) +${formatZhr(lootZhr)}`,
          'gold',
          3.2
        );
        this.checkVictory();
        this.persist();
      } else if (npc.isPolice) {
        this.addWanted(1);
        this.showToast('Polis memuru devre dışı!', 'danger', 2);
      } else if (npc.spawn.role === 'civilian') {
        this.save.money += 120;
        this.addWanted(1);
        this.showToast(`${npc.spawn.name} yere serildi! Polis yolda!`, 'danger');
      }
      this.emitHud();
    }
  }

  private triggerGangHostile(gangId: GangId) {
    this.save.joinedGangs = this.save.joinedGangs.filter((g) => g !== gangId);
    if (!this.save.hostileGangs.includes(gangId)) {
      this.save.hostileGangs.push(gangId);
      const gang = GANGS.find((g) => g.id === gangId);
      this.showToast(`DİKKAT! ${gang?.name ?? gangId} çetesinin tüm üyeleri sana saldırıyor!`, 'danger', 4);
    }
    for (const n of this.npcs) {
      if (n.alive && n.spawn.gangId === gangId) {
        n.hostile = true;
      }
    }
  }

  private addWanted(amount: number) {
    const prev = this.wantedLevel;
    this.wantedLevel = Math.min(5, Math.max(this.wantedLevel, prev) + amount);
    this.wantedTimer = 28;
    if (this.wantedLevel > 0 && prev === 0) {
      this.showToast('Polis çağrıldı! Arama seviyesi yükseldi.', 'danger', 3.5);
    }
    this.sound.startSiren();
    this.ensurePoliceCount();
  }

  private ensurePoliceCount() {
    const needed = Math.min(4, this.wantedLevel);
    while (this.policeUnits.filter((p) => p.alive).length < needed) {
      const ang = Math.random() * Math.PI * 2;
      const sx = THREE.MathUtils.clamp(this.px + Math.cos(ang) * 26, -WORLD_HALF + 8, WORLD_HALF - 8);
      const sz = THREE.MathUtils.clamp(this.pz + Math.sin(ang) * 26, -WORLD_HALF + 8, WORLD_HALF - 8);
      const rig = buildCharacter({
        name: 'Polis',
        tagBg: '#1e3a8a',
        tagBorder: '#ef4444',
        jacketColor: 0x1d4ed8,
        pantsColor: 0x0f172a,
        stripeColor: 0x38bdf8,
        isPolice: true,
        showHpBar: true,
      });
      attachWeaponMesh(rig.weaponMount, this.wantedLevel >= 2 ? 'tabanca' : 'sopa');
      rig.root.position.set(sx, 0, sz);
      this.worldGroup.add(rig.root);
      this.policeUnits.push({
        spawn: {
          id: `cop_${Date.now()}_${Math.random()}`,
          name: 'Polis',
          role: 'gang',
          x: sx,
          z: sz,
          rotY: 0,
          jacketColor: 0x1d4ed8,
          pantsColor: 0x0f172a,
          stripeColor: 0x38bdf8,
          skinColor: 0xe2b18d,
          hairColor: 0x171717,
          weapon: this.wantedLevel >= 2 ? 'tabanca' : 'sopa',
          maxHp: 90,
        },
        rig,
        x: sx,
        z: sz,
        yaw: 0,
        hp: 90,
        maxHp: 90,
        alive: true,
        hostile: true,
        isPolice: true,
        attackCd: 1.0,
        wanderTimer: 0,
        wanderDirX: 0,
        wanderDirZ: 0,
        homeX: sx,
        homeZ: sz,
        hitFlash: 0,
      });
    }
  }

  private clearPoliceUnits() {
    for (const p of this.policeUnits) {
      this.worldGroup.remove(p.rig.root);
    }
    this.policeUnits = [];
    this.sound.stopSiren();
  }

  private checkVictory() {
    const rem = this.getRemainingGangCount();
    if (rem === 0 && !this.save.victoryShown) {
      this.save.victoryShown = true;
      this.victoryModal = true;
      this.sound.playVictory();
      this.showToast('Tüm çeteler temizlendi! Hırtistan artık iyi insanların!', 'gold', 6);
    }
  }

  private getRemainingGangCount(): number {
    return this.npcs.filter((n) => n.alive && n.spawn.gangId).length;
  }

  private spawnBurst(x: number, y: number, z: number, color: number, count: number) {
    const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.worldGroup.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 5,
        vy: 1.5 + Math.random() * 3.5,
        vz: (Math.random() - 0.5) * 5,
        life: 0.45,
        maxLife: 0.45,
      });
    }
  }

  private spawnImpactRing(x: number, y: number, z: number, color: number) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.34, 16),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false })
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(this.camera.position);
    this.worldGroup.add(mesh);
    this.impactRings.push({ mesh, life: 0.28, maxLife: 0.28 });
  }

  private resolveCollisions(nx: number, nz: number, radius = 0.55): [number, number] {
    let x = THREE.MathUtils.clamp(nx, -WORLD_HALF + 4, WORLD_HALF - 4);
    let z = THREE.MathUtils.clamp(nz, -WORLD_HALF + 4, WORLD_HALF - 4);

    if (this.insideHouseId) {
      return [THREE.MathUtils.clamp(x, -5.2, 5.2), THREE.MathUtils.clamp(z, -4.3, 4.3)];
    }
    if (this.insideShopId) {
      return [THREE.MathUtils.clamp(x, -5.2, 5.2), THREE.MathUtils.clamp(z, -1.0, 4.3)];
    }

    // Fountain circular collision
    const fx = x - FOUNTAIN_POS.x;
    const fz = z - FOUNTAIN_POS.z;
    const fdist = Math.hypot(fx, fz);
    if (fdist < FOUNTAIN_POS.radius + radius && fdist > 0.001) {
      x = FOUNTAIN_POS.x + (fx / fdist) * (FOUNTAIN_POS.radius + radius);
      z = FOUNTAIN_POS.z + (fz / fdist) * (FOUNTAIN_POS.radius + radius);
    }

    for (const c of this.colliders) {
      if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ) {
        const dLeft = Math.abs(x + radius - c.minX);
        const dRight = Math.abs(c.maxX - (x - radius));
        const dTop = Math.abs(z + radius - c.minZ);
        const dBot = Math.abs(c.maxZ - (z - radius));
        const min = Math.min(dLeft, dRight, dTop, dBot);
        if (min === dLeft) x = c.minX - radius;
        else if (min === dRight) x = c.maxX + radius;
        else if (min === dTop) z = c.minZ - radius;
        else z = c.maxZ + radius;
      }
    }
    return [x, z];
  }

  private updateDayNight() {
    const m = ((this.save.gameMinutes % 1440) + 1440) % 1440;
    const hour = m / 60;

    // 0..24 daylight curve
    let dayFactor = 0;
    if (hour >= 6 && hour <= 18) dayFactor = Math.sin(((hour - 6) / 12) * Math.PI);
    const sunsetFactor =
      (hour >= 17 && hour <= 20.2 ? 1 - Math.abs(hour - 18.6) / 1.6 : 0) +
      (hour >= 5 && hour <= 7.5 ? 1 - Math.abs(hour - 6.25) / 1.25 : 0);

    const skyColor = new THREE.Color(0x0b1220).lerp(new THREE.Color(0x8bc3e8), Math.min(1, dayFactor * 1.25));
    if (sunsetFactor > 0) skyColor.lerp(new THREE.Color(0xf59e62), sunsetFactor * 0.6);

    (this.scene.background as THREE.Color).copy(skyColor);
    this.fog.color.copy(skyColor);

    // Update sky dome position, texture, sun disc, stars!
    if (this.skyDome) {
      this.skyDome.position.set(this.px, 0, this.pz);
      const mat = this.skyDome.material as THREE.MeshBasicMaterial;
      const targetTex = dayFactor < 0.16 ? this.skyNightTex : sunsetFactor > 0.3 ? this.skySunsetTex : this.skyDayTex;
      if (mat.map !== targetTex) {
        mat.map = targetTex;
        mat.needsUpdate = true;
      }
    }
    const sunAng = ((hour - 6) / 12) * Math.PI;
    if (this.sunDisc) {
      this.sunDisc.visible = dayFactor > 0.05;
      this.sunDisc.position.set(this.px + Math.cos(sunAng) * 230, Math.max(10, Math.sin(sunAng) * 205), this.pz + 75);
    }
    if (this.moonDisc) {
      this.moonDisc.visible = dayFactor <= 0.14;
      const moonAng = ((hour + 6) / 12) * Math.PI;
      this.moonDisc.position.set(this.px + Math.cos(moonAng) * 220, Math.max(24, Math.abs(Math.sin(moonAng)) * 150), this.pz - 95);
    }
    if (this.starsMesh) {
      (this.starsMesh.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - dayFactor * 4);
    }

    // Realistic sunlight color curve: golden dawn -> warm sunlit day -> rich sunset -> cool moonlight
    const sunCol = new THREE.Color(0x7da2d4).lerp(new THREE.Color(0xffeed4), Math.min(1, dayFactor * 1.3));
    if (sunsetFactor > 0) sunCol.lerp(new THREE.Color(0xff9244), sunsetFactor * 0.72);
    this.sunLight.color.copy(sunCol);

    this.sunLight.intensity = 0.34 + dayFactor * 1.38;
    this.hemiLight.intensity = 0.32 + dayFactor * 0.58;
    // Dynamic shadow camera follows Çalık across the whole map!
    this.sunLight.position.set(this.px + Math.cos(sunAng) * 58, Math.max(24, Math.sin(sunAng) * 78), this.pz + 38);
    this.sunLight.target.position.set(this.px, 0, this.pz);

    const nightAmt = Math.max(0, Math.min(1, (0.35 - dayFactor) / 0.35));
    const nightGlow = nightAmt > 0.2 ? 0xfef08a : 0xd1d5db;
    for (const bm of this.streetBulbMats) bm.color.setHex(nightGlow);
    for (const pm of this.streetPoolMats) pm.opacity = nightAmt * 0.68;
    for (const hm of this.headlightMats) hm.opacity = nightAmt * 0.62;
    for (const sm of this.stringBulbMats) {
      sm.color.setHex(nightAmt > 0.15 ? 0xfef08a : 0xe2e8f0);
    }

    // Ambient motes: soft golden dust by day, glowing fireflies by night
    if (this.ambientMotes) {
      const mm = this.ambientMotes.material as THREE.PointsMaterial;
      if (nightAmt > 0.45) {
        mm.color.setHex(0xfde047);
        mm.size = 0.62;
        mm.opacity = 0.85 * nightAmt;
      } else {
        mm.color.setHex(0xfffbeb);
        mm.size = 0.38;
        mm.opacity = 0.26;
      }
    }

    // Dilsiz Memo only appears at night (21:00–05:00)!
    const memoActive = isMemoNightTime(this.save.gameMinutes);
    if (this.memoLamp) {
      this.memoLamp.visible = memoActive;
      this.memoLamp.intensity = memoActive ? 22 + Math.sin(performance.now() * 0.006) * 4 : 0;
    }
    if (this.memoShopGroup) {
      this.memoShopGroup.visible = memoActive;
    }
    for (const n of this.npcs) {
      if (n.spawn.role === 'memo') {
        n.rig.root.visible = memoActive;
      }
    }
    if (memoActive && !this.memoWasNight && this.save.memoDiscovered && this.screen === 'playing') {
      this.showToast('Gece oldu — Dilsiz Memo gizli sokakta tezgahını açtı!', 'gold', 4.2);
    }
    this.memoWasNight = memoActive;

    // Update robbery house door markers
    const robActive = isRobberyWindowTime(this.save.gameMinutes);
    this.robberyRings.forEach((ring) => {
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = robActive ? 0.55 + Math.sin(performance.now() * 0.008) * 0.3 : 0;
    });
  }

  private updatePlayer(dt: number) {
    if (this.screen !== 'playing' || this.deadModal) return;

    this.attackCd = Math.max(0, this.attackCd - dt);
    this.attackAnim = Math.max(0, this.attackAnim - dt);
    this.trickCooldown = Math.max(0, this.trickCooldown - dt);

    // Auto-fire while holding attack key (F) or holding Mouse0 on rapid-fire SMG
    if (
      !this.dialogue &&
      !this.activeShop &&
      !this.robbery &&
      !this.insideHouseId &&
      !this.insideShopId &&
      (this.keys.has(this.save.settings.attackKey) || this.holdingAttack) &&
      this.attackCd <= 0
    ) {
      this.triggerAttack();
    }

    // Robbery stealth countdown timer
    if (this.robbery && this.robbery.phase === 'stealth') {
      this.robbery.timeLeft = Math.max(0, this.robbery.timeLeft - dt);
      if (this.robbery.timeLeft <= 0) {
        this.finishRobbery(true);
      }
    }

    // Active sweeping animation
    if (this.sweepingTimer > 0) {
      this.sweepingTimer -= dt;
      this.playerRig.rightArm.rotation.x = -0.9 + Math.sin(performance.now() * 0.015) * 0.4;
      if (Math.random() < 0.2) this.spawnBurst(this.px + Math.sin(this.pYaw), 0.15, this.pz + Math.cos(this.pYaw), 0xd6d3d1, 1);
      if (this.sweepingTimer <= 0 && this.activeJob?.type === 'sweep') {
        if (this.playerRig.broomProp) this.playerRig.broomProp.visible = false;
        this.save.money += this.activeJob.rewardZhr;
        this.save.jobsDone += 1;
        this.save.kekoSuspicion = Math.max(0, this.save.kekoSuspicion - 5);
        this.sound.playCash();
        this.showToast(`Tertemiz oldu! +${formatZhr(this.activeJob.rewardZhr)}`, 'gold', 3.5);
        this.activeJob = null;
        this.persist();
        this.emitHud();
      }
      return;
    }

    const pausedForUi = Boolean(this.dialogue || this.activeShop || this.robbery);
    let moveX = this.joyX;
    let moveY = this.joyY;
    if (!pausedForUi) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveY += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveY -= 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    }

    const mag = Math.hypot(moveX, moveY);
    if (mag > 1) {
      moveX /= mag;
      moveY /= mag;
    }

    // Cancel emote if player walks
    if (mag > 0.12 && this.emote) {
      this.emote = null;
      this.sound.stopDanceBeat();
    }

    const forwardX = Math.sin(this.camYaw);
    const forwardZ = Math.cos(this.camYaw);
    const rightX = -Math.cos(this.camYaw);
    const rightZ = Math.sin(this.camYaw);

    if (this.onBike) {
      const accel = moveY * 22;
      this.bikeSpeed = THREE.MathUtils.clamp(this.bikeSpeed + accel * dt, -6, 17);
      if (Math.abs(moveY) < 0.05) this.bikeSpeed *= Math.pow(0.28, dt);
      if (Math.abs(moveX) > 0.05) {
        this.onBike.yaw -= moveX * 2.4 * dt * (this.bikeSpeed >= -0.2 ? 1 : -1);
        this.camYaw -= moveX * 1.45 * dt;
      }
      const bnx = this.px + Math.sin(this.onBike.yaw) * this.bikeSpeed * dt;
      const bnz = this.pz + Math.cos(this.onBike.yaw) * this.bikeSpeed * dt;
      [this.px, this.pz] = this.resolveCollisions(bnx, bnz, 0.72);
      this.pYaw = this.onBike.yaw;

      // Vertical physics
      this.pvy -= 21 * dt;
      this.py += this.pvy * dt;
      if (this.py <= 0) {
        this.py = 0;
        this.pvy = 0;
        this.onGround = true;
      }

      if (this.trickTimer > 0) {
        this.trickTimer = Math.max(0, this.trickTimer - dt);
        this.trickPitch = THREE.MathUtils.damp(this.trickPitch, 0, 5, dt);
        this.trickSpin = THREE.MathUtils.damp(this.trickSpin, 0, 6, dt);
      } else {
        this.trickPitch = THREE.MathUtils.damp(this.trickPitch, 0, 10, dt);
        this.trickSpin = 0;
      }

      this.onBike.x = this.px;
      this.onBike.z = this.pz;
      this.onBike.group.position.set(this.px, this.py, this.pz);
      this.onBike.group.rotation.set(this.trickPitch, this.onBike.yaw + this.trickSpin, 0);
      this.onBike.wheelF.rotation.x += this.bikeSpeed * dt * 2.8;
      this.onBike.wheelB.rotation.x += this.bikeSpeed * dt * 2.8;

      this.playerRig.root.position.set(this.px, this.py + 0.34, this.pz);
      this.playerRig.root.rotation.set(this.trickPitch * 0.6, this.onBike.yaw + this.trickSpin, 0);
      this.playerRig.leftLeg.rotation.x = -0.65 + Math.sin(performance.now() * 0.015) * (Math.abs(this.bikeSpeed) > 0.5 ? 0.35 : 0);
      this.playerRig.rightLeg.rotation.x = -0.65 - Math.sin(performance.now() * 0.015) * (Math.abs(this.bikeSpeed) > 0.5 ? 0.35 : 0);
      this.playerRig.leftArm.rotation.x = -0.85;
      this.playerRig.rightArm.rotation.x = -0.85;
    } else {
      const speed = 7.4;
      const vx = (forwardX * moveY + rightX * moveX) * speed;
      const vz = (forwardZ * moveY + rightZ * moveX) * speed;
      this.pvx = THREE.MathUtils.damp(this.pvx, vx, 14, dt);
      this.pvz = THREE.MathUtils.damp(this.pvz, vz, 14, dt);

      [this.px, this.pz] = this.resolveCollisions(this.px + this.pvx * dt, this.pz + this.pvz * dt, 0.55);

      this.pvy -= 21 * dt;
      this.py += this.pvy * dt;
      if (this.py <= 0) {
        this.py = 0;
        this.pvy = 0;
        this.onGround = true;
      }

      const hSpeed = Math.hypot(this.pvx, this.pvz);
      if (hSpeed > 0.45) {
        const targetYaw = Math.atan2(this.pvx, this.pvz);
        let diff = targetYaw - this.pYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.pYaw += diff * Math.min(1, dt * 12);
      }

      this.playerRig.root.position.set(this.px, this.py, this.pz);
      this.playerRig.root.rotation.set(0, this.pYaw, 0);

      // Animate walk / idle / emote!
      this.animatePlayerRig(hSpeed, dt);
    }

    // Survival stats & clock
    if (!this.save.settings.timePaused && !pausedForUi) {
      const nextMin = this.save.gameMinutes + dt * 1.15; // ~52s per game hour
      if (nextMin >= 1440) {
        this.save.dayCount = (this.save.dayCount ?? 1) + 1;
        this.save.begDayCount = 0;
        this.save.begLastDay = this.save.dayCount;
      }
      this.save.gameMinutes = nextMin % 1440;
      this.save.hunger = Math.max(0, this.save.hunger - dt * 0.22);
      this.save.thirst = Math.max(0, this.save.thirst - dt * 0.28);
      if (this.save.hunger <= 0 || this.save.thirst <= 0) {
        this.save.health = Math.max(0, this.save.health - dt * 2.2);
      }
      if (this.save.health <= 0 && !this.deadModal) {
        this.deadModal = true;
        this.sound.stopDanceBeat();
        this.sound.stopSiren();
        this.emitHud();
      }
    }

    // Wanted cooldown
    if (this.wantedLevel > 0) {
      this.wantedTimer -= dt;
      if (this.wantedTimer <= 0) {
        this.wantedLevel = 0;
        this.clearPoliceUnits();
        this.showToast('Polis izini kaybetti! Arama seviyesi sıfırlandı.', 'info');
      }
    }

    // Refresh contextual prompt
    this.computeContextPrompt();
  }

  private animatePlayerRig(speed: number, dt: number) {
    const r = this.playerRig;
    r.belly.position.x = 0;
    r.belly.scale.set(1.05, 0.88, 0.85);
    r.bodyPivot.position.y = 0.92;
    r.bodyPivot.rotation.set(0, 0, 0);
    r.head.rotation.set(0, 0, 0);
    // Natural eye blink on player
    if (r.eyelids.length) {
      const phase = (performance.now() * 0.001) % 4.2;
      const lidScale = phase < 0.12 ? 1.0 : 0.05;
      for (const lid of r.eyelids) lid.scale.y = lidScale;
    }

    if (this.emote) {
      this.emoteTime += dt;
      const t = this.emoteTime;
      if (this.emote === 'kelo') {
        // Kelo Oturuşu: classic squat!
        r.bodyPivot.position.y = 0.52;
        r.leftLeg.rotation.x = -1.15;
        r.rightLeg.rotation.x = -1.15;
        r.leftLeg.rotation.z = -0.25;
        r.rightLeg.rotation.z = 0.25;
        r.leftArm.rotation.x = -0.75;
        r.rightArm.rotation.x = -0.75;
        r.bodyPivot.rotation.x = 0.25;
        r.head.rotation.y = Math.sin(t * 1.4) * 0.2;
      } else if (this.emote === 'cuguli') {
        // Cuguli Dansı: hands holding belly, shaking belly side-to-side!
        r.bodyPivot.position.y = 0.88 + Math.abs(Math.sin(t * 7)) * 0.08;
        r.bodyPivot.rotation.z = Math.sin(t * 7) * 0.16;
        r.bodyPivot.rotation.x = -0.1;
        r.belly.position.x = Math.sin(t * 14) * 0.08;
        r.belly.scale.set(1.22 + Math.sin(t * 14) * 0.12, 0.92, 1.15 + Math.cos(t * 14) * 0.14);
        r.leftArm.rotation.set(-0.7, 0, 0.55);
        r.rightArm.rotation.set(-0.7, 0, -0.55);
        r.leftLeg.rotation.set(Math.sin(t * 7) * 0.15, 0, -0.12);
        r.rightLeg.rotation.set(-Math.sin(t * 7) * 0.15, 0, 0.12);
        r.head.rotation.z = -Math.sin(t * 7) * 0.14;
      } else if (this.emote === 'halay') {
        r.bodyPivot.position.y = 0.88 + Math.abs(Math.sin(t * 8.5)) * 0.1;
        r.leftArm.rotation.set(-1.35, 0, 0.65 + Math.sin(t * 8.5) * 0.25);
        r.rightArm.rotation.set(-1.35, 0, -0.65 - Math.sin(t * 8.5) * 0.25);
        r.leftLeg.rotation.set(Math.sin(t * 8.5) * 0.35, 0, 0);
        r.rightLeg.rotation.set(-Math.sin(t * 8.5) * 0.35, 0, 0);
      } else if (this.emote === 'cekirdek') {
        r.bodyPivot.position.y = 0.72;
        r.leftArm.rotation.set(-1.0, 0, 0.3);
        r.rightArm.rotation.set(-1.3 + Math.sin(t * 5) * 0.25, 0, -0.2);
        r.leftLeg.rotation.set(-0.35, 0, -0.08);
        r.rightLeg.rotation.set(-0.35, 0, 0.08);
      } else if (this.emote === 'salla') {
        r.rightArm.rotation.set(-2.5, 0, -0.4 + Math.sin(t * 10) * 0.35);
        r.leftArm.rotation.set(0, 0, 0.08);
        r.leftLeg.rotation.set(0, 0, 0);
        r.rightLeg.rotation.set(0, 0, 0);
      } else if (this.emote === 'kas') {
        r.leftArm.rotation.set(-1.2, 0, 1.05);
        r.rightArm.rotation.set(-1.2, 0, -1.05);
        r.bodyPivot.rotation.x = -0.12;
        r.leftLeg.rotation.set(0, 0, -0.16);
        r.rightLeg.rotation.set(0, 0, 0.16);
      }
      return;
    }

    if (speed > 0.35) {
      this.walkPhase += dt * (speed * 1.45);
      const sw = Math.sin(this.walkPhase) * 0.58;
      r.leftLeg.rotation.set(sw, 0, 0);
      r.rightLeg.rotation.set(-sw, 0, 0);
      r.leftArm.rotation.set(-sw * 0.85, 0, 0);
      r.rightArm.rotation.set(sw * 0.85, 0, 0);
    } else {
      r.leftLeg.rotation.set(0, 0, 0);
      r.rightLeg.rotation.set(0, 0, 0);
      r.leftArm.rotation.set(0, 0, 0.05);
      r.rightArm.rotation.set(0, 0, -0.05);
    }

    if (this.attackAnim > 0) {
      const swing = Math.sin((this.attackAnim / 0.28) * Math.PI);
      const isMelee = WEAPONS[this.save.equippedWeapon].isMelee;
      if (isMelee && this.punchCombo === 0) {
        r.leftArm.rotation.x = -1.75 * swing;
        r.bodyPivot.rotation.y = 0.28 * swing;
      } else {
        r.rightArm.rotation.x = isMelee ? -1.85 * swing : -1.52;
        r.bodyPivot.rotation.y = isMelee ? -0.28 * swing : 0;
      }
    }
  }

  private computeContextPrompt() {
    if (this.insideHouseId) {
      if (this.pz > 3.5 && Math.abs(this.px) < 2.2) {
        this.currentPrompt = { label: 'Dışarı Çık', actionType: 'house', refId: this.insideHouseId };
      } else {
        this.currentPrompt = { label: 'Ev Düzenle', actionType: 'house', refId: this.insideHouseId };
      }
      return;
    }

    if (this.insideShopId) {
      if (this.pz > 3.2 && Math.abs(this.px) < 2.2) {
        this.currentPrompt = { label: 'Dışarı Çık', actionType: 'shop', refId: this.insideShopId };
      } else {
        this.currentPrompt = {
          label: this.insideShopId === 'petshop' ? 'Hacite ile Konuş & Alışveriş ♥' : `${SHOP_LABELS[this.insideShopId]} — Alışveriş / İşler`,
          subLabel: 'Tezgahı aç',
          actionType: 'shop',
          refId: this.insideShopId,
        };
      }
      return;
    }

    if (this.onBike) {
      this.currentPrompt = {
        label: 'Bisikletten İn',
        subLabel: 'Q: Tek Teker · R: 360°',
        actionType: 'bike',
        refId: this.onBike.id,
      };
      return;
    }

    // Active delivery dropoff check
    if (this.activeJob && this.activeJob.type === 'delivery') {
      const d = Math.hypot(this.px - this.activeJob.targetX, this.pz - this.activeJob.targetZ);
      if (d < 4.5) {
        this.currentPrompt = {
          label: `Paketi Teslim Et (+${formatZhr(this.activeJob.rewardZhr)})`,
          subLabel: this.activeJob.targetLabel,
          actionType: 'job_dropoff',
          refId: this.activeJob.shopId,
        };
        return;
      }
    }
    if (this.activeJob && this.activeJob.type === 'sweep') {
      const d = Math.hypot(this.px - this.activeJob.targetX, this.pz - this.activeJob.targetZ);
      if (d < 4.5) {
        this.currentPrompt = {
          label: `Yeri Süpür (+${formatZhr(this.activeJob.rewardZhr)})`,
          subLabel: this.activeJob.targetLabel,
          actionType: 'job_sweep',
          refId: this.activeJob.shopId,
        };
        return;
      }
    }

    // Meydan Çeşmesi (water)
    if (Math.hypot(this.px - FOUNTAIN_POS.x, this.pz - FOUNTAIN_POS.z) < 5.6) {
      this.currentPrompt = { label: 'Meydan Çeşmesi’nden Su İç', actionType: 'fountain', refId: 'fountain' };
      return;
    }

    // Bikes
    for (const bk of this.bikes) {
      if (!bk.occupied && Math.hypot(this.px - bk.x, this.pz - bk.z) < 2.8) {
        this.currentPrompt = { label: 'Bisiklete Bin', subLabel: 'Havalı hareket yap, ZHR kazan!', actionType: 'bike', refId: bk.id };
        return;
      }
    }

    // Key NPCs (Hacite, Sapkın Mahmut, Dilsiz Memo [night only], Bosses, Civilians)
    const memoOpen = isMemoNightTime(this.save.gameMinutes);
    let bestNpc: LiveNpc | null = null;
    let bestNpcD = 3.8;
    for (const n of this.npcs) {
      if (!n.alive || n.hostile) continue;
      if (n.spawn.role === 'memo' && !memoOpen) continue;
      const d = Math.hypot(this.px - n.x, this.pz - n.z);
      if (d < bestNpcD) {
        bestNpcD = d;
        bestNpc = n;
      }
    }
    if (bestNpc) {
      const lbl =
        bestNpc.spawn.role === 'memo'
          ? 'Dilsiz Memo (Silah Al)'
          : bestNpc.spawn.role === 'hacite'
            ? 'Hacite ile Konuş ♥'
            : `${bestNpc.spawn.name} ile Konuş`;
      this.currentPrompt = {
        label: lbl,
        actionType: bestNpc.spawn.role === 'memo' ? 'memo' : 'npc',
        refId: bestNpc.spawn.role === 'memo' ? 'dilsiz_memo' : bestNpc.spawn.id,
      };
      return;
    }

    // Shops
    for (const sh of SHOP_PLACEMENTS) {
      if (Math.hypot(this.px - sh.doorX, this.pz - sh.doorZ) < 4.0) {
        if (sh.id === 'dilsiz_memo' && !memoOpen) {
          this.currentPrompt = {
            label: 'Dilsiz Memo (Kapalı — 21:00’de gelir)',
            subLabel: 'Sadece gece 21:00–05:00 arası açık',
            actionType: 'memo',
            refId: sh.id,
          };
          return;
        }
        this.currentPrompt = {
          label: sh.isCart || sh.isHidden ? `${SHOP_LABELS[sh.id]}’ı Aç` : `${SHOP_LABELS[sh.id]}’a Gir`,
          subLabel: sh.subtitle,
          actionType: 'shop',
          refId: sh.id,
        };
        return;
      }
    }

    // Buyable Houses
    for (const h of HOUSES) {
      if (Math.hypot(this.px - h.doorX, this.pz - h.doorZ) < 4.2) {
        const owned = Boolean(this.save.ownedHouses[h.id]);
        this.currentPrompt = {
          label: owned ? `${h.name} (Eve Gir)` : `${h.name} Satın Al (${formatZhr(h.price)})`,
          actionType: 'house',
          refId: h.id,
        };
        return;
      }
    }

    // Robbery target houses (23:00 - 01:00)
    if (isRobberyWindowTime(this.save.gameMinutes)) {
      for (const rh of ROBBERY_HOUSES) {
        if (Math.hypot(this.px - rh.doorX, this.pz - rh.doorZ) < 4.4) {
          this.currentPrompt = {
            label: `Soyguna Gir: ${rh.name}`,
            subLabel: 'Sapkın Mahmut gözcülük yapıyor',
            actionType: 'robbery',
            refId: rh.id,
          };
          return;
        }
      }
    }

    this.currentPrompt = null;
  }

  private updateNpcs(dt: number) {
    if (this.insideHouseId || this.insideShopId || this.screen !== 'playing') return;

    const all = [...this.npcs, ...this.policeUnits];
    for (const n of all) {
      if (!n.alive) continue;
      if (n.spawn.role === 'memo' && !n.rig.root.visible) continue;

      if (n.knockVx || n.knockVz) {
        [n.x, n.z] = this.resolveCollisions(n.x + (n.knockVx ?? 0) * dt, n.z + (n.knockVz ?? 0) * dt, 0.5);
        n.knockVx = (n.knockVx ?? 0) * Math.pow(0.06, dt);
        n.knockVz = (n.knockVz ?? 0) * Math.pow(0.06, dt);
        if (Math.hypot(n.knockVx, n.knockVz) < 0.2) {
          n.knockVx = 0;
          n.knockVz = 0;
        }
      }

      if (n.hitFlash > 0) {
        n.hitFlash -= dt;
        n.rig.jacketMat.emissive.setHex(0xdc2626);
        n.rig.jacketMat.emissiveIntensity = 0.85;
      } else {
        n.rig.jacketMat.emissive.setHex(0x000000);
        n.rig.jacketMat.emissiveIntensity = 0;
      }

      if (n.rig.hpBarBg && n.rig.hpBarFill) {
        const damaged = n.hp < n.maxHp || n.hostile;
        n.rig.hpBarBg.visible = damaged;
        n.rig.hpBarFill.visible = damaged;
        if (damaged) {
          const ratio = Math.max(0.01, n.hp / n.maxHp);
          n.rig.hpBarFill.scale.x = ratio;
          n.rig.hpBarBg.lookAt(this.camera.position);
          n.rig.hpBarFill.lookAt(this.camera.position);
        }
      }

      const dx = this.px - n.x;
      const dz = this.pz - n.z;
      const dist = Math.hypot(dx, dz);

      if (n.hostile && !this.deadModal) {
        n.yaw = Math.atan2(dx, dz);
        const w = WEAPONS[n.spawn.weapon ?? 'yumruk'];
        const idealDist = w.isMelee ? 1.9 : 11;

        if (dist > idealDist && dist < 55) {
          const spd = n.isPolice ? 5.1 : 4.2;
          const nx = n.x + (dx / Math.max(0.01, dist)) * spd * dt;
          const nz = n.z + (dz / Math.max(0.01, dist)) * spd * dt;
          [n.x, n.z] = this.resolveCollisions(nx, nz, 0.5);
          const sw = Math.sin(performance.now() * 0.01 + n.x) * 0.52;
          n.rig.leftLeg.rotation.x = sw;
          n.rig.rightLeg.rotation.x = -sw;
          n.rig.leftArm.rotation.x = -sw * 0.72;
          n.rig.rightArm.rotation.x = sw * 0.45;
          n.rig.bodyPivot.position.y = 0.92 + Math.abs(Math.sin(performance.now() * 0.01 + n.x)) * 0.04;
        } else {
          n.rig.leftLeg.rotation.x = 0;
          n.rig.rightLeg.rotation.x = 0;
          n.rig.leftArm.rotation.x = 0;
          n.rig.rightArm.rotation.x = 0;
          n.rig.bodyPivot.position.y = 0.92 + Math.sin(performance.now() * 0.003 + n.homeX) * 0.015;
        }

        n.attackCd -= dt;
        if (n.attackCd <= 0 && dist < (w.isMelee ? 2.6 : 26)) {
          n.attackCd = w.isMelee ? 1.05 : 1.35 + Math.random() * 0.6;
          if (w.isMelee) {
            this.damagePlayer(n.isPolice ? 8 : 10);
          } else {
            const dirX = dx / Math.max(0.01, dist);
            const dirZ = dz / Math.max(0.01, dist);
            const m = new THREE.Mesh(
              new THREE.BoxGeometry(0.11, 0.11, 0.5),
              new THREE.MeshBasicMaterial({ color: 0xf87171 })
            );
            m.position.set(n.x + dirX * 0.8, 1.35, n.z + dirZ * 0.8);
            m.rotation.y = Math.atan2(dirX, dirZ);
            this.worldGroup.add(m);
            this.tracers.push({
              mesh: m,
              vx: dirX * 32,
              vy: 0,
              vz: dirZ * 32,
              life: 0.9,
              fromPlayer: false,
              damage: n.spawn.gangId === 'egzozcular' ? 10 : 7,
            });
            this.sound.playShot('tabanca');
          }
        }
      } else if (n.spawn.role === 'civilian') {
        n.wanderTimer -= dt;
        if (n.wanderTimer <= 0) {
          n.wanderTimer = 2.5 + Math.random() * 3.5;
          const a = Math.random() * Math.PI * 2;
          n.wanderDirX = Math.cos(a) * 1.4;
          n.wanderDirZ = Math.sin(a) * 1.4;
          if (Math.hypot(n.x - n.homeX, n.z - n.homeZ) > 10) {
            n.wanderDirX = (n.homeX - n.x) * 0.15;
            n.wanderDirZ = (n.homeZ - n.z) * 0.15;
          }
        }
        [n.x, n.z] = this.resolveCollisions(n.x + n.wanderDirX * dt, n.z + n.wanderDirZ * dt, 0.45);
        n.yaw = Math.atan2(n.wanderDirX, n.wanderDirZ);
        const sw = Math.sin(performance.now() * 0.005 + n.x) * 0.3;
        n.rig.leftLeg.rotation.x = sw;
        n.rig.rightLeg.rotation.x = -sw;
        n.rig.leftArm.rotation.x = -sw * 0.65;
        n.rig.rightArm.rotation.x = sw * 0.65;
        n.rig.bodyPivot.position.y = 0.92 + Math.abs(sw) * 0.05;
      } else {
        // Gentle idle breathing so every NPC feels alive
        n.rig.bodyPivot.position.y = 0.92 + Math.sin(performance.now() * 0.0028 + n.homeX + n.homeZ) * 0.018;
      }

      // Natural eyelid blink per NPC
      if (n.rig.eyelids.length) {
        const seed = Math.abs(n.homeX * 0.13 + n.homeZ * 0.19);
        const period = 3.5 + (seed % 1.8);
        const phase = (performance.now() * 0.001 + seed) % period;
        const lidScale = phase < 0.12 ? 1.0 : 0.05;
        for (const lid of n.rig.eyelids) lid.scale.y = lidScale;
      }

      n.rig.root.position.set(n.x, 0, n.z);
      n.rig.root.rotation.y = n.yaw;
    }
  }

  private damagePlayer(dmg: number) {
    if (this.save.armor > 0) {
      const absorb = Math.min(this.save.armor, dmg * 0.7);
      this.save.armor -= absorb;
      dmg -= absorb;
    }
    this.save.health = Math.max(0, this.save.health - dmg);
    this.damageFlashUntil = performance.now() + 260;
    this.shakeAmt = Math.max(this.shakeAmt, 0.28);
    this.sound.playHitPlayer();
    if (this.save.health <= 0 && !this.deadModal) {
      this.deadModal = true;
      this.sound.stopSiren();
      this.sound.stopDanceBeat();
      this.emitHud();
    }
  }

  private updateTraffic(dt: number) {
    const flash = Math.floor(performance.now() / 160) % 2 === 0;
    for (const v of this.vehicles) {
      const p0 = v.loop[v.segIdx];
      const p1 = v.loop[(v.segIdx + 1) % v.loop.length];
      const segLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      v.t += (v.speed * dt) / Math.max(1, segLen);
      if (v.t >= 1) {
        v.t -= 1;
        v.segIdx = (v.segIdx + 1) % v.loop.length;
      }
      const a = v.loop[v.segIdx];
      const b = v.loop[(v.segIdx + 1) % v.loop.length];
      v.x = a[0] + (b[0] - a[0]) * v.t;
      v.z = a[1] + (b[1] - a[1]) * v.t;
      v.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
      v.group.position.set(v.x, 0, v.z);
      v.group.rotation.y = v.yaw;
      for (const w of v.wheels) w.rotation.x += v.speed * dt * 1.9;

      if (v.kind === 'police' && v.lightBarR && v.lightBarB) {
        const wanted = this.wantedLevel > 0;
        (v.lightBarR.material as THREE.MeshBasicMaterial).color.setHex(wanted && flash ? 0xff0000 : 0x450a0a);
        (v.lightBarB.material as THREE.MeshBasicMaterial).color.setHex(wanted && !flash ? 0x3b82f6 : 0x172554);
      }
    }
  }

  private distToSegSq(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 0.0001) return (px - ax) * (px - ax) + (pz - az) * (pz - az);
    const t = THREE.MathUtils.clamp(((px - ax) * abx + (pz - az) * abz) / lenSq, 0, 1);
    const cx = ax + t * abx;
    const cz = az + t * abz;
    return (px - cx) * (px - cx) + (pz - cz) * (pz - cz);
  }

  private updateProjectilesAndParticles(dt: number) {
    // Muzzle flash decay
    if (this.muzzleTimer > 0) {
      this.muzzleTimer -= dt;
      if (this.muzzleTimer <= 0) {
        this.muzzleMesh.visible = false;
        this.muzzleLight.intensity = 0;
      }
    }

    // Dying NPC collapse animation (fall backward onto ground then remove)
    for (let i = this.dyingNpcs.length - 1; i >= 0; i--) {
      const dn = this.dyingNpcs[i];
      dn.dyingTimer = (dn.dyingTimer ?? 0) - dt;
      dn.rig.root.rotation.x = THREE.MathUtils.damp(dn.rig.root.rotation.x, -Math.PI / 2, 10, dt);
      dn.rig.root.position.y = THREE.MathUtils.damp(dn.rig.root.position.y, 0.14, 10, dt);
      if ((dn.dyingTimer ?? 0) <= 0) {
        this.worldGroup.remove(dn.rig.root);
        this.dyingNpcs.splice(i, 1);
      }
    }

    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const s = this.tracers[i];
      s.life -= dt;
      const ax = s.mesh.position.x;
      const az = s.mesh.position.z;
      const bx = ax + s.vx * dt;
      const bz = az + s.vz * dt;
      s.mesh.position.set(bx, s.mesh.position.y + s.vy * dt, bz);

      let remove = s.life <= 0;
      if (s.fromPlayer) {
        const targets = [...this.npcs, ...this.policeUnits];
        for (const n of targets) {
          if (!n.alive) continue;
          // Continuous segment-to-circle hit check -> zero bullet tunneling!
          if (this.distToSegSq(n.x, n.z, ax, az, bx, bz) <= 1.15 * 1.15) {
            this.damageNpc(n, s.damage, true);
            const len = Math.max(0.01, Math.hypot(s.vx, s.vz));
            n.knockVx = (s.vx / len) * 4.2;
            n.knockVz = (s.vz / len) * 4.2;
            remove = true;
            break;
          }
        }
      } else if (this.distToSegSq(this.px, this.pz, ax, az, bx, bz) <= 0.85 * 0.85) {
        this.damagePlayer(s.damage);
        remove = true;
      }

      if (remove) {
        this.worldGroup.remove(s.mesh);
        this.tracers.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vy -= 12 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(Math.max(0.01, p.life / p.maxLife));
      if (p.life <= 0) {
        this.worldGroup.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.impactRings.length - 1; i >= 0; i--) {
      const r = this.impactRings[i];
      r.life -= dt;
      const t = 1 - Math.max(0, r.life / r.maxLife);
      r.mesh.scale.setScalar(1 + t * 3.4);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.88;
      if (r.life <= 0) {
        this.worldGroup.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        r.mesh.geometry.dispose();
        this.impactRings.splice(i, 1);
      }
    }
  }

  private updateCamera(dt: number) {
    if (this.screen === 'title') {
      this.orbitAngle += dt * 0.16;
      const r = 30;
      this.camera.position.set(Math.sin(this.orbitAngle) * r, 13.5, Math.cos(this.orbitAngle) * r - 4);
      this.camera.lookAt(0, 2.2, -6);
      return;
    }

    if (this.insideHouseId && this.editingHouse) {
      _vec3.set(0, 9.2, 8.2);
      this.camCurPos.lerp(_vec3, Math.min(1, dt * 6));
      this.camera.position.copy(this.camCurPos);
      this.camera.lookAt(0, 0.8, 0);
      return;
    }

    this.fpsRecoil = THREE.MathUtils.damp(this.fpsRecoil, 0, 14, dt);
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 1.4);
    const sx = (Math.random() - 0.5) * this.shakeAmt * 0.45;
    const sy = (Math.random() - 0.5) * this.shakeAmt * 0.35;

    const isFirst = this.save.settings.cameraMode === 'first' && !this.insideHouseId && !this.insideShopId;
    this.fpsGroup.visible = isFirst && !this.onBike && !this.dialogue && !this.activeShop;
    if (this.fpsGroup.visible) {
      const bob = Math.hypot(this.pvx, this.pvz) > 0.4 ? Math.sin(this.walkPhase) * 0.018 : 0;
      this.fpsHandMesh.position.set(0.28, -0.26 + bob, -0.44 - this.fpsRecoil * 0.25);
      this.fpsWeaponMount.position.set(0.28, -0.24 + bob, -0.52 + this.fpsRecoil * 0.14);
      this.fpsWeaponMount.rotation.x = this.fpsRecoil * 0.55;
    }

    if (this.save.settings.cameraMode === 'first' && !this.insideShopId) {
      const eyeY = this.py + (this.onBike ? 1.85 : 1.66);
      this.camera.position.set(this.px + sx, eyeY + sy, this.pz);
      _vec3.set(
        this.px + Math.sin(this.camYaw) * Math.cos(this.camPitch) * 10,
        eyeY - Math.sin(this.camPitch) * 10,
        this.pz + Math.cos(this.camYaw) * Math.cos(this.camPitch) * 10
      );
      this.camera.lookAt(_vec3);
      return;
    }

    // 3rd person silky damped chase camera with micro-shake
    const dist = this.onBike ? 7.8 : this.insideHouseId || this.insideShopId ? 5.2 : 6.6;
    const height = this.onBike ? 3.4 : this.insideHouseId || this.insideShopId ? 3.1 : 3.1;
    this.camTargetPos.set(
      this.px - Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist,
      this.py + height + Math.sin(this.camPitch) * dist * 0.65,
      this.pz - Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist
    );
    this.camCurPos.lerp(this.camTargetPos, 1 - Math.exp(-10 * dt));
    _vec3B.set(this.px, this.py + 1.55, this.pz);
    this.camera.position.set(this.camCurPos.x + sx, this.camCurPos.y + sy, this.camCurPos.z);
    this.camCurLook.lerp(_vec3B, 1 - Math.exp(-14 * dt));
    // Footstep dust puffs when moving fast on pavement
    const curSpd = Math.hypot(this.pvx, this.pvz);
    if (this.onGround && curSpd > 3.2 && !this.insideHouseId && !this.insideShopId) {
      this.stepDustAccum += dt * (this.onBike ? 2.4 : 1.4);
      if (this.stepDustAccum >= 0.24) {
        this.stepDustAccum = 0;
        this.spawnBurst(this.px, 0.08, this.pz, 0xd6cfc2, 1);
      }
    }

    // Subtle dynamic FOV kick for real speed sensation on bicycle/sprint
    const targetFov = this.onBike ? 62 + Math.min(8, curSpd * 0.52) : curSpd > 5.5 ? 64.5 : 62;
    if (Math.abs(this.camera.fov - targetFov) > 0.08) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 6));
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(this.camCurLook);
  }

  private emitHud() {
    const now = performance.now();
    if (this.toast && now > this.toastUntil) this.toast = null;
    if (this.trickBanner && now > this.trickBannerUntil) this.trickBanner = null;

    const blips: MinimapBlip[] = [];
    const memoOpen = isMemoNightTime(this.save.gameMinutes);
    for (const sh of SHOP_PLACEMENTS) {
      if (sh.isHidden && !this.save.memoDiscovered) continue;
      blips.push({
        x: sh.x,
        z: sh.z,
        color: sh.isHidden ? (memoOpen ? '#ef4444' : '#64748b') : sh.id === 'petshop' ? '#f472b6' : '#f59e0b',
        kind: sh.isHidden ? 'memo' : sh.id === 'petshop' ? 'hacite' : 'shop',
        label: sh.isHidden && !memoOpen ? 'Memo (21:00)' : SHOP_LABELS[sh.id],
      });
    }
    for (const g of GANGS) {
      const alive = this.npcs.some((n) => n.alive && n.spawn.gangId === g.id);
      if (alive) {
        blips.push({ x: g.center[0], z: g.center[1], color: g.colorHex, kind: 'gang', label: g.name });
      }
    }
    for (const p of this.policeUnits) {
      if (p.alive) blips.push({ x: p.x, z: p.z, color: '#3b82f6', kind: 'police' });
    }
    if (this.activeJob) {
      blips.push({ x: this.activeJob.targetX, z: this.activeJob.targetZ, color: '#facc15', kind: 'job' });
    }
    if (isRobberyWindowTime(this.save.gameMinutes)) {
      for (const r of ROBBERY_HOUSES) {
        blips.push({ x: r.x, z: r.z, color: '#a855f7', kind: 'robbery' });
      }
    }
    for (const h of HOUSES) {
      blips.push({ x: h.x, z: h.z, color: this.save.ownedHouses[h.id] ? '#22c55e' : '#86efac', kind: 'house' });
    }

    const rem = this.getRemainingGangCount();
    this.onHudUpdate({
      screen: this.screen,
      money: this.save.money,
      health: this.save.health,
      maxHealth: this.save.maxHealth,
      armor: this.save.armor,
      hunger: this.save.hunger,
      thirst: this.save.thirst,
      charisma: this.save.charisma,
      kekoSuspicion: this.save.kekoSuspicion,
      wantedLevel: this.wantedLevel,
      wantedTimer: this.wantedTimer,
      gameMinutes: this.save.gameMinutes,
      isRobberyWindow: isRobberyWindowTime(this.save.gameMinutes),
      equippedWeapon: this.save.equippedWeapon,
      ownedWeapons: [...this.save.ownedWeapons],
      ammo: this.save.ammo,
      cameraMode: this.save.settings.cameraMode,
      onBike: Boolean(this.onBike),
      bikeSpeed: Math.abs(this.bikeSpeed),
      activeEmote: this.emote,
      insideHouseId: this.insideHouseId,
      insideShopId: this.insideShopId,
      editingHouse: this.editingHouse,
      prompt: this.currentPrompt,
      activeJob: this.activeJob ? { ...this.activeJob } : null,
      totalGangMembers: this.totalGangMembers,
      remainingGangMembers: rem,
      defeatedGangMembers: this.totalGangMembers - rem,
      joinedGangs: [...this.save.joinedGangs],
      hostileGangs: [...this.save.hostileGangs],
      haciteLove: this.save.haciteLove,
      haciteIsLover: this.save.haciteIsLover,
      flowersCount: this.save.flowersCount,
      hasPhone: this.save.hasPhone,
      phoneModel: this.save.phoneModel,
      hasPet: this.save.hasPet,
      memoDiscovered: this.save.memoDiscovered,
      playerX: this.px,
      playerZ: this.pz,
      playerYaw: this.camYaw,
      blips,
      toast: this.toast,
      trickBanner: this.trickBanner,
      dialogue: this.dialogue,
      activeShop: this.activeShop,
      robbery: this.robbery ? { ...this.robbery, loot: this.robbery.loot.map((l) => ({ ...l })) } : null,
      victoryModal: this.victoryModal,
      deadModal: this.deadModal,
      settings: { ...this.save.settings },
      robberies: [...this.save.robberies],
      defeatedNpcIds: [...this.save.defeatedNpcIds],
      ownedHouses: JSON.parse(JSON.stringify(this.save.ownedHouses)),
      ownedOutfits: [...this.save.ownedOutfits],
      equippedOutfit: this.save.equippedOutfit,
      tricksDone: this.save.tricksDone,
      jobsDone: this.save.jobsDone,
      hitMarker: now < this.hitMarkerUntil,
      damageFlash: now < this.damageFlashUntil,
      waypoint: this.waypoint,
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // Gentle animated fountain water, mist droplets, drifting clouds, waving flag, and floating motes!
    if (this.fountainWater) {
      this.fountainWater.rotation.y += dt * 0.4;
      this.fountainStreams.rotation.y += dt * 0.08;
    }
    if (this.fountainMist) {
      const pos = this.fountainMist.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * (0.9 + (i % 3) * 0.25);
        if (y > 3.5) y = 1.1;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
    if (this.ambientMotes) {
      this.ambientMotes.rotation.y += dt * 0.015;
      this.ambientMotes.position.y = Math.sin(now * 0.0008) * 0.35;
    }
    if (this.overlookFlag) {
      this.overlookFlag.rotation.y = Math.sin(now * 0.0032) * 0.14;
    }
    this.cloudsGroup.children.forEach((c, idx) => {
      c.position.x += dt * (1.2 + (idx % 3) * 0.45);
      if (c.position.x > 250) c.position.x = -250;
    });
    this.pigeonsGroup.rotation.y += dt * 0.72;
    this.pigeonsGroup.children.forEach((pg, idx) => {
      const flap = Math.sin(now * 0.018 + idx) * 0.55;
      const wL = pg.getObjectByName('wingL');
      const wR = pg.getObjectByName('wingR');
      if (wL) wL.rotation.z = flap;
      if (wR) wR.rotation.z = -flap;
    });

    // Active job beacon pulse
    if (this.activeJob && !this.insideHouseId && !this.insideShopId) {
      this.jobBeacon.visible = true;
      this.jobBeacon.position.set(this.activeJob.targetX, 0, this.activeJob.targetZ);
      this.jobBeacon.rotation.y += dt * 1.4;
    } else {
      this.jobBeacon.visible = false;
    }

    // Spinning barber pole outside Makas Berber
    if (this.barberPoleMesh) {
      this.barberPoleMesh.rotation.y += dt * 2.2;
    }

    // GPS Waypoint beacon (auto-clears when reached!)
    if (this.waypoint && !this.insideHouseId && !this.insideShopId) {
      this.waypointBeacon.visible = true;
      this.waypointBeacon.position.set(this.waypoint.x, 0, this.waypoint.z);
      this.waypointBeacon.rotation.y -= dt * 1.6;
      if (Math.hypot(this.px - this.waypoint.x, this.pz - this.waypoint.z) < 4.5) {
        this.showToast(`Hedefe ulaştın: ${this.waypoint.label}`, 'gold');
        this.waypoint = null;
      }
    } else {
      this.waypointBeacon.visible = false;
    }

    this.updateDayNight();
    this.updatePlayer(dt);
    this.updateNpcs(dt);
    this.updateTraffic(dt);
    this.updateProjectilesAndParticles(dt);
    this.updateCamera(dt);

    this.renderer.render(this.scene, this.camera);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.14) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('contextmenu', this.handleContextMenu);
    this.sound.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
