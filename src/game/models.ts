import * as THREE from 'three';
import {
  createApronStripeTexture,
  createBarberPoleTexture,
  createBillboardTexture,
  createBuildingFacadeTexture,
  createContactShadowTexture,
  createCourtTexture,
  createFleeceFabricTexture,
  createHairCurlTexture,
  createNameTagSprite,
  createRoofTileTexture,
  createRugTexture,
  createSignTexture,
  createSkinTexture,
  createSneakerTexture,
  createSolarPanelTexture,
  createStripedAwningTexture,
  createWatermelonTexture,
} from './textures';
import { FurnitureDef, PlacedFurniture, WeaponId } from './types';
import { ShopPlacement } from './worldData';

let _contactShadowTex: THREE.CanvasTexture | null = null;
let _fleeceTex: THREE.CanvasTexture | null = null;
let _sneakerTex: THREE.CanvasTexture | null = null;
let _hairCurlTex: THREE.CanvasTexture | null = null;
let _skinTex: THREE.CanvasTexture | null = null;
let _roofTileTex: THREE.CanvasTexture | null = null;
let _solarTex: THREE.CanvasTexture | null = null;

export function getContactShadowTex(): THREE.CanvasTexture {
  if (!_contactShadowTex) _contactShadowTex = createContactShadowTexture();
  return _contactShadowTex;
}
function getFleeceTex(): THREE.CanvasTexture {
  if (!_fleeceTex) _fleeceTex = createFleeceFabricTexture();
  return _fleeceTex;
}
function getSneakerTex(): THREE.CanvasTexture {
  if (!_sneakerTex) _sneakerTex = createSneakerTexture();
  return _sneakerTex;
}
function getHairCurlTex(): THREE.CanvasTexture {
  if (!_hairCurlTex) _hairCurlTex = createHairCurlTexture();
  return _hairCurlTex;
}
function getSkinTex(): THREE.CanvasTexture {
  if (!_skinTex) _skinTex = createSkinTexture();
  return _skinTex;
}
export function getRoofTileTex(): THREE.CanvasTexture {
  if (!_roofTileTex) _roofTileTex = createRoofTileTexture('#a83e22');
  return _roofTileTex;
}
export function getSolarTex(): THREE.CanvasTexture {
  if (!_solarTex) _solarTex = createSolarPanelTexture();
  return _solarTex;
}

export function addContactShadow(parent: THREE.Object3D, radius = 0.8) {
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTex(),
    transparent: true,
    depthWrite: false,
    opacity: 0.6,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  parent.add(mesh);
}

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  torso: THREE.Mesh;
  belly: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  weaponMount: THREE.Group;
  chainMesh: THREE.Mesh;
  hatGroup: THREE.Group;
  eyelids: THREE.Mesh[];
  jacketMat: THREE.MeshStandardMaterial;
  pantsMat: THREE.MeshStandardMaterial;
  stripeMat: THREE.MeshStandardMaterial;
  hpBarBg?: THREE.Mesh;
  hpBarFill?: THREE.Mesh;
  broomProp?: THREE.Group;
}

export interface CharacterOpts {
  name?: string;
  tagBg?: string;
  tagBorder?: string;
  jacketColor: number;
  pantsColor: number;
  stripeColor: number;
  skinColor?: number;
  hairColor?: number;
  hairStyle?: 'curly' | 'quiff' | 'buzz' | 'long' | 'bun' | 'slick';
  eyeColor?: number;
  hasHat?: boolean;
  hatStyle?: 'cap' | 'kasket' | 'beanie' | 'police';
  hatColor?: number | null;
  hasChain?: boolean;
  hasMustache?: boolean;
  hasBeard?: boolean;
  hasGlasses?: boolean;
  hasApron?: boolean;
  apronColor?: number;
  curlyHair?: boolean;
  isFemale?: boolean;
  isPolice?: boolean;
  isBoss?: boolean;
  scale?: number;
  showHpBar?: boolean;
}

export function buildCharacter(opts: CharacterOpts): CharacterRig {
  const root = new THREE.Group();
  const s = opts.scale ?? 1;
  root.scale.setScalar(s);

  addContactShadow(root, 0.76);

  const fleeceMap = getFleeceTex();
  const skinMap = getSkinTex();
  const jacketMat = new THREE.MeshStandardMaterial({
    color: opts.jacketColor,
    map: fleeceMap,
    roughness: 0.82,
    metalness: 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsColor,
    map: fleeceMap,
    roughness: 0.88,
    metalness: 0.03,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: opts.stripeColor,
    roughness: 0.48,
    metalness: 0.16,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinColor ?? 0xe2b18d,
    map: skinMap,
    roughness: 0.56,
    metalness: 0.0,
  });
  const sneakerMat = new THREE.MeshStandardMaterial({
    color: opts.isPolice ? 0x111827 : 0xf8fafc,
    map: opts.isPolice ? undefined : getSneakerTex(),
    roughness: 0.4,
    metalness: 0.06,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: opts.isPolice ? 0x09090b : 0xf1f5f9,
    roughness: 0.62,
  });
  const outsoleMat = new THREE.MeshStandardMaterial({
    color: opts.isPolice ? 0x050507 : 0xd6d3d1,
    roughness: 0.82,
  });
  const trimWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const metalGoldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.18 });
  const metalSilverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.16 });
  const darkBeltMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.25 });

  const resolvedHairStyle =
    opts.hairStyle ?? (opts.curlyHair ? 'curly' : opts.isFemale ? 'long' : 'quiff');
  const resolvedHatStyle = opts.hatStyle ?? (opts.isPolice ? 'police' : 'cap');

  // Raised pivot for sleek athletic-stylized proportions
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.92;
  root.add(bodyPivot);

  // Sculpted LatheGeometry torso (slim tapered waist -> athletic chest -> curved shoulders!)
  const torsoProfile = opts.isFemale
    ? [
        new THREE.Vector2(0.185, 0.02),
        new THREE.Vector2(0.175, 0.12),
        new THREE.Vector2(0.162, 0.26), // fitted waist
        new THREE.Vector2(0.198, 0.42),
        new THREE.Vector2(0.215, 0.55),
        new THREE.Vector2(0.145, 0.64),
        new THREE.Vector2(0.085, 0.66),
      ]
    : [
        new THREE.Vector2(0.196, 0.02),
        new THREE.Vector2(0.205, 0.14),
        new THREE.Vector2(0.202, 0.28),
        new THREE.Vector2(0.228, 0.44), // broad chest
        new THREE.Vector2(0.252, 0.56), // athletic shoulders
        new THREE.Vector2(0.165, 0.65),
        new THREE.Vector2(0.095, 0.67),
      ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 18), jacketMat);
  torso.scale.set(opts.isFemale ? 1.02 : 1.08, 1.0, 0.72);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Ribbed elastic bottom hem band of hoodie/jacket
  const hem = new THREE.Mesh(
    new THREE.CylinderGeometry(opts.isFemale ? 0.192 : 0.208, opts.isFemale ? 0.182 : 0.198, 0.075, 16),
    opts.isPolice ? darkBeltMat : jacketMat
  );
  hem.scale.set(opts.isFemale ? 1.02 : 1.08, 1, 0.73);
  hem.position.y = 0.048;
  bodyPivot.add(hem);

  // Sculpted pelvis/hip block for smooth leg transitions
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.198, 14, 10), pantsMat);
  pelvis.scale.set(opts.isFemale ? 1.12 : 1.06, 0.62, 0.74);
  pelvis.position.y = -0.025;
  bodyPivot.add(pelvis);

  // Subtle belt / waistband line
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.042, 16), darkBeltMat);
  belt.scale.set(1.06, 1, 0.73);
  belt.position.y = 0.01;
  bodyPivot.add(belt);

  if (opts.isPolice) {
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.068, 0.04), metalGoldMat);
    buckle.position.set(0, 0.055, 0.155);
    const holster = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.17, 0.11), darkBeltMat);
    holster.position.set(0.245, -0.02, 0.03);
    const pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.065), darkBeltMat);
    pouchL.position.set(-0.18, 0.035, 0.12);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.02, 7), metalGoldMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(-0.115, 0.48, 0.17);
    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.11, 0.04), darkBeltMat);
    radio.position.set(0.13, 0.56, 0.155);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), darkBeltMat);
    antenna.position.set(0.145, 0.66, 0.155);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.34, 0.022), darkBeltMat);
    tie.position.set(0, 0.42, 0.17);
    bodyPivot.add(buckle, holster, pouchL, badge, radio, antenna, tie);
    [-0.22, 0.22].forEach((ex) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.03, 0.16), metalGoldMat);
      ep.position.set(ex, 0.64, 0);
      bodyPivot.add(ep);
    });
  } else {
    // Sporty side piping along torso
    [-1, 1].forEach((side) => {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.49, 0.064), stripeMat);
      st.position.set(side * (opts.isFemale ? 0.2 : 0.232), 0.34, 0);
      bodyPivot.add(st);
    });
    // Kangaroo pocket pouch + dark side entry slits
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.038), jacketMat);
    pocket.position.set(0, 0.18, 0.148);
    bodyPivot.add(pocket);
    [-0.125, 0.125].forEach((px) => {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.042), darkBeltMat);
      slit.position.set(px, 0.18, 0.149);
      slit.rotation.z = px < 0 ? 0.26 : -0.26;
      bodyPivot.add(slit);
    });

    // Optional Turkish esnaf / Hacite striped apron!
    if (opts.hasApron) {
      const apronHex = `#${(opts.apronColor ?? 0x991b1b).toString(16).padStart(6, '0')}`;
      const apronMat = new THREE.MeshStandardMaterial({
        map: createApronStripeTexture(apronHex),
        roughness: 0.78,
      });
      const bib = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.028), apronMat);
      bib.position.set(0, 0.36, 0.168);
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.034), apronMat);
      skirt.position.set(0, 0.02, 0.165);
      const pocketAp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.02), trimWhiteMat);
      pocketAp.position.set(0, 0.08, 0.182);
      bodyPivot.add(bib, skirt, pocketAp);
    }
  }

  // Center metallic hoodie zipper + pull tab
  if (!opts.isPolice && !opts.hasApron) {
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.56, 0.022), metalSilverMat);
    zip.position.set(0, 0.35, 0.17);
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.048, 0.026), metalSilverMat);
    pull.position.set(0, 0.52, 0.178);
    bodyPivot.add(zip, pull);
  }

  // Sculpted raised hoodie collar + white inner crew undershirt peeking through V-neck!
  if (!opts.isPolice) {
    const hoodBack = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.058, 10, 20, Math.PI * 1.48), jacketMat);
    hoodBack.rotation.x = Math.PI * 0.42;
    hoodBack.rotation.z = Math.PI * 0.76;
    hoodBack.position.set(0, 0.655, -0.04);
    hoodBack.castShadow = true;
    bodyPivot.add(hoodBack);

    const hoodFold = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 10), jacketMat);
    hoodFold.scale.set(1.26, 0.64, 0.85);
    hoodFold.position.set(0, 0.615, -0.145);
    bodyPivot.add(hoodFold);

    // Inner white t-shirt layer peeking subtly at neckline
    const tee = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.105, 0.09, 12), trimWhiteMat);
    tee.position.set(0, 0.625, 0.035);
    bodyPivot.add(tee);

    const neckV = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.125, 8), skinMat);
    neckV.rotation.x = Math.PI;
    neckV.position.set(0, 0.605, 0.132);
    bodyPivot.add(neckV);

    // Hoodie drawstrings with shiny metal aglets
    if (!opts.hasApron) {
      [-0.048, 0.048].forEach((dx) => {
        const ds = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.21, 6), trimWhiteMat);
        ds.position.set(dx, 0.5, 0.178);
        const aglet = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.032, 6), metalSilverMat);
        aglet.position.set(dx, 0.39, 0.178);
        bodyPivot.add(ds, aglet);
      });
    }
  } else {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.038, 8, 16), jacketMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.635;
    bodyPivot.add(collar);
  }

  // Expressive belly for Cuguli dance (slim at rest)
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.186, 14, 12), jacketMat);
  belly.scale.set(0.98, 0.82, 0.72);
  belly.position.set(0, 0.19, 0.068);
  bodyPivot.add(belly);

  // Gold chain (hırt / boss signature)
  const chainMesh = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.019, 8, 22, Math.PI), metalGoldMat);
  chainMesh.rotation.z = Math.PI;
  chainMesh.position.set(0, 0.6, 0.145);
  chainMesh.visible = Boolean(opts.hasChain || opts.isBoss);
  bodyPivot.add(chainMesh);

  // Sculpted neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.092, 0.17, 12), skinMat);
  neck.position.y = 0.715;
  bodyPivot.add(neck);

  // Expressive oversized stylized head with cheekbones, jaw & chin!
  const head = new THREE.Group();
  head.position.y = 0.96;
  bodyPivot.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 20), skinMat);
  cranium.scale.set(0.92, 1.08, 0.96);
  cranium.castShadow = true;
  head.add(cranium);

  // Sculpted jawline + rounded chin
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.088, 0.155, 14), skinMat);
  jaw.scale.set(1.04, 1, 0.92);
  jaw.position.set(0, -0.142, 0.052);
  jaw.rotation.x = 0.14;
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), skinMat);
  chin.scale.set(1.08, 0.78, 0.88);
  chin.position.set(0, -0.21, 0.105);
  head.add(jaw, chin);

  // Subtle sculpted cheekbones for 3/4 silhouette read
  [-0.125, 0.125].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), skinMat);
    cheek.scale.set(0.9, 0.75, 0.65);
    cheek.position.set(cx, -0.04, 0.165);
    head.add(cheek);
  });

  // Sculpted ears with inner hollow (+ gold hoop earrings on females!)
  const earInnerMat = new THREE.MeshStandardMaterial({ color: 0xb98567, roughness: 0.72 });
  [-0.205, 0.205].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), skinMat);
    ear.scale.set(0.46, 1.08, 0.72);
    ear.position.set(ex, 0.0, -0.015);
    const hollow = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), earInnerMat);
    hollow.scale.set(0.32, 0.8, 0.55);
    hollow.position.set(ex + Math.sign(ex) * 0.014, 0.0, -0.005);
    head.add(ear, hollow);

    if (opts.isFemale) {
      const earring = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 6, 14), metalGoldMat);
      earring.position.set(ex + Math.sign(ex) * 0.01, -0.062, -0.01);
      earring.rotation.y = Math.PI / 2;
      head.add(earring);
    }
  });

  // Expressive almond eyes: sclera, colored iris, pupil, double glint, upper lashes & blinking eyelids!
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfefefe, roughness: 0.18 });
  const irisMat = new THREE.MeshStandardMaterial({ color: opts.eyeColor ?? 0x3b2618, roughness: 0.12 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
  const eyelids: THREE.Mesh[] = [];

  [-0.076, 0.076].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), eyeWhiteMat);
    sclera.scale.set(1.22, 0.78, 0.44);
    sclera.position.set(ex, 0.032, 0.194);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), irisMat);
    iris.scale.set(1, 1, 0.44);
    iris.position.set(ex, 0.032, 0.209);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), pupilMat);
    pupil.scale.set(1, 1, 0.42);
    pupil.position.set(ex, 0.032, 0.217);
    const glint1 = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), glintMat);
    glint1.position.set(ex + 0.009, 0.041, 0.223);
    const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 6, 6), glintMat);
    glint2.position.set(ex - 0.008, 0.025, 0.222);

    // Upper lash rim
    const lash = new THREE.Mesh(new THREE.BoxGeometry(opts.isFemale ? 0.098 : 0.088, opts.isFemale ? 0.015 : 0.01, 0.02), lashMat);
    lash.position.set(ex, 0.06, 0.208);

    // Animated eyelid shell (scales Y smoothly to blink!)
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.068, 0.028), skinMat);
    lid.position.set(ex, 0.062, 0.214);
    lid.scale.y = 0.05;
    eyelids.push(lid);

    head.add(sclera, iris, pupil, glint1, glint2, lash, lid);
  });

  // Multi-segment sculpted arched eyebrows
  const browMat = new THREE.MeshStandardMaterial({ color: opts.hairColor ?? 0x171717, roughness: 0.85 });
  [-1, 1].forEach((side) => {
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.055, opts.isFemale ? 0.018 : 0.025, 0.026), browMat);
    inner.position.set(side * 0.058, 0.09, 0.202);
    inner.rotation.z = opts.isBoss ? -side * 0.22 : side * 0.06;
    const outer = new THREE.Mesh(new THREE.BoxGeometry(0.048, opts.isFemale ? 0.014 : 0.021, 0.024), browMat);
    outer.position.set(side * 0.1, 0.085, 0.193);
    outer.rotation.z = -side * 0.22;
    head.add(inner, outer);
  });

  // Multi-part sculpted nose (bridge + rounded tip + nostrils!)
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.082, 0.05), skinMat);
  noseBridge.position.set(0, -0.008, 0.216);
  noseBridge.rotation.x = -0.16;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.031, 10, 8), skinMat);
  noseTip.position.set(0, -0.048, 0.233);
  const nostrilMat = new THREE.MeshStandardMaterial({ color: 0x7c4a35, roughness: 0.9 });
  [-0.015, 0.015].forEach((nx) => {
    const nos = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), nostrilMat);
    nos.position.set(nx, -0.06, 0.225);
    head.add(nos);
  });
  head.add(noseBridge, noseTip);

  // Sculpted upper & lower lips
  const lipColor = opts.isFemale ? 0xc02660 : 0x8c4a3e;
  const mouthMat = new THREE.MeshStandardMaterial({ color: lipColor, roughness: opts.isFemale ? 0.26 : 0.48 });
  const upperLip = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.014, 0.024), mouthMat);
  upperLip.position.set(0, -0.114, 0.198);
  const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.024), mouthMat);
  lowerLip.position.set(0, -0.128, 0.196);
  const smileLine = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.005, 0.025), darkBeltMat);
  smileLine.position.set(0, -0.121, 0.199);
  head.add(upperLip, lowerLip, smileLine);

  if (opts.isFemale) {
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.3 });
    [-0.118, 0.118].forEach((bx) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), blushMat);
      blush.scale.set(1.25, 0.65, 0.28);
      blush.position.set(bx, -0.036, 0.19);
      head.add(blush);
    });
  }

  // Stylish dark rectangular eyeglasses (Çalık signature + intellectuals!)
  if (opts.hasGlasses && !opts.isBoss) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.22, metalness: 0.6 });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.2,
      roughness: 0.04,
      clearcoat: 1.0,
    });
    [-0.078, 0.078].forEach((gx) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.014, 0.018), frameMat);
      top.position.set(gx, 0.064, 0.228);
      const bot = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.012, 0.018), frameMat);
      bot.position.set(gx, -0.002, 0.228);
      const outSide = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.076, 0.018), frameMat);
      outSide.position.set(gx + Math.sign(gx) * 0.053, 0.032, 0.228);
      const inSide = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.072, 0.018), frameMat);
      inSide.position.set(gx - Math.sign(gx) * 0.05, 0.032, 0.228);
      const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.096, 0.058), lensMat);
      lens.position.set(gx, 0.032, 0.226);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.012, 0.23), frameMat);
      arm.position.set(gx + Math.sign(gx) * 0.118, 0.044, 0.12);
      arm.rotation.y = Math.sign(gx) * 0.42;
      head.add(top, bot, outSide, inSide, lens, arm);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.013, 0.018), frameMat);
    bridge.position.set(0, 0.046, 0.23);
    head.add(bridge);
  }

  // Boss dark aviator sunglasses
  if (opts.isBoss) {
    const shadeMat = new THREE.MeshPhysicalMaterial({ color: 0x09090b, roughness: 0.06, metalness: 0.92, clearcoat: 1.0 });
    [-0.078, 0.078].forEach((gx) => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.072, 0.028), shadeMat);
      glass.position.set(gx, 0.034, 0.223);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.124, 0.012, 0.03), metalGoldMat);
      rim.position.set(gx, 0.068, 0.224);
      head.add(glass, rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.018, 0.028), metalGoldMat);
    bridge.position.set(0, 0.048, 0.225);
    head.add(bridge);
  }

  // Hair — 6 distinct sculpted hairstyles!
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairColor ?? 0x171717,
    map: resolvedHairStyle === 'curly' ? getHairCurlTex() : undefined,
    roughness: resolvedHairStyle === 'slick' ? 0.34 : 0.86,
  });

  if (resolvedHairStyle === 'curly') {
    const fade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.218, 0.194, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: opts.hairColor ?? 0x1c1917, roughness: 0.95 })
    );
    fade.position.set(0, 0.12, -0.032);
    head.add(fade);

    // Lush 22-cluster curly crown!
    const puffs: Array<[number, number, number, number]> = [
      [0, 0.27, 0.03, 0.125], [-0.1, 0.26, 0.08, 0.098], [0.1, 0.26, 0.08, 0.098],
      [-0.16, 0.22, 0.0, 0.09], [0.16, 0.22, 0.0, 0.09], [0, 0.3, 0.12, 0.096],
      [-0.08, 0.33, 0.02, 0.098], [0.08, 0.33, 0.02, 0.098], [-0.12, 0.29, -0.08, 0.098],
      [0.12, 0.29, -0.08, 0.098], [0, 0.25, -0.14, 0.104], [0, 0.36, -0.03, 0.095],
      [-0.06, 0.23, 0.155, 0.07], [0.06, 0.23, 0.155, 0.07], [-0.14, 0.28, 0.05, 0.074],
      [0.14, 0.28, 0.05, 0.074], [-0.04, 0.35, 0.08, 0.074], [0.04, 0.35, 0.08, 0.074],
      [-0.11, 0.21, -0.14, 0.08], [0.11, 0.21, -0.14, 0.08], [0, 0.29, -0.17, 0.082],
      [0, 0.37, -0.1, 0.078],
    ];
    for (const [px, py, pz, r] of puffs) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), hairMat);
      puff.position.set(px, py, pz);
      puff.castShadow = true;
      head.add(puff);
    }
  } else {
    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.57),
      hairMat
    );
    hairTop.scale.set(0.95, 1.07, 0.99);
    hairTop.position.set(0, 0.036, -0.014);
    head.add(hairTop);

    if (resolvedHairStyle === 'long') {
      // Flowing layered curved hair locks (not a flat box!)
      for (let i = -2; i <= 2; i++) {
        const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.046, 0.56, 10), hairMat);
        lock.position.set(i * 0.076, -0.1, -0.135 + Math.abs(i) * 0.02);
        lock.rotation.x = 0.09;
        head.add(lock);
      }
      [-0.185, 0.185].forEach((sx) => {
        const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.036, 0.44, 10), hairMat);
        strand.position.set(sx, -0.11, 0.06);
        strand.rotation.z = -Math.sign(sx) * 0.08;
        head.add(strand);
      });
      // Soft side-swept bangs + cute hair clip
      const bangs = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), hairMat);
      bangs.scale.set(1.22, 0.36, 0.58);
      bangs.position.set(-0.04, 0.21, 0.14);
      bangs.rotation.z = 0.18;
      const clip = new THREE.Mesh(
        new THREE.BoxGeometry(0.082, 0.032, 0.036),
        new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.3 })
      );
      clip.position.set(0.145, 0.125, 0.142);
      clip.rotation.z = -0.35;
      head.add(bangs, clip);
    } else if (resolvedHairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), hairMat);
      bun.position.set(0, 0.14, -0.255);
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.076, 0.018, 6, 14),
        new THREE.MeshStandardMaterial({ color: opts.stripeColor, roughness: 0.5 })
      );
      band.position.set(0, 0.14, -0.21);
      head.add(bun, band);
    } else if (resolvedHairStyle === 'quiff') {
      const back = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.195, 0.18, 14), hairMat);
      back.position.set(0, 0.06, -0.04);
      const quiff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.135, 1), hairMat);
      quiff.scale.set(1.42, 0.68, 0.96);
      quiff.position.set(0, 0.25, 0.085);
      quiff.rotation.x = -0.24;
      head.add(back, quiff);
    } else if (resolvedHairStyle === 'slick') {
      const wave = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 10), hairMat);
      wave.scale.set(0.92, 0.55, 1.18);
      wave.position.set(0, 0.22, -0.01);
      head.add(wave);
    }
  }

  // Full trimmed beard option
  if (opts.hasBeard) {
    const beardMat = new THREE.MeshStandardMaterial({ color: opts.hairColor ?? 0x171717, roughness: 0.92 });
    const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), beardMat);
    chinBeard.scale.set(1.02, 0.96, 0.95);
    chinBeard.position.set(0, -0.1, 0.075);
    head.add(chinBeard);
  }

  // Sculpted Turkish mustache
  if (opts.hasMustache) {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.036, 0.042), browMat);
    stache.position.set(0, -0.082, 0.208);
    head.add(stache);
    [-0.084, 0.084].forEach((mx) => {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.046, 0.036), browMat);
      tip.position.set(mx, -0.1, 0.2);
      tip.rotation.z = mx < 0 ? 0.22 : -0.22;
      head.add(tip);
    });
  }

  // 4 Distinct Hat Styles (Cap, Turkish Kasket, Knit Beanie, Police Officer Cap)
  const hatGroup = new THREE.Group();
  const hatColor = opts.isPolice ? 0x1e3a8a : opts.hatColor ?? opts.stripeColor;
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: resolvedHatStyle === 'beanie' ? 0.92 : 0.62 });

  if (resolvedHatStyle === 'beanie') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.244, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
    dome.position.set(0, 0.08, -0.01);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.224, 0.042, 8, 20), hatMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.145, -0.01);
    hatGroup.add(dome, cuff);
  } else if (resolvedHatStyle === 'kasket') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.232, 0.095, 16), hatMat);
    body.scale.set(1.0, 1, 1.15);
    body.position.set(0, 0.215, 0.02);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.026, 0.2), darkBeltMat);
    brim.position.set(0, 0.175, 0.21);
    brim.rotation.x = 0.08;
    hatGroup.add(body, brim);
  } else {
    const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.222, 0.24, 0.145, 16), hatMat);
    capCrown.position.y = 0.245;
    const capBrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.028, 0.24),
      opts.isPolice ? new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.15, metalness: 0.5 }) : hatMat
    );
    capBrim.position.set(0, 0.188, 0.225);
    capBrim.rotation.x = 0.14;
    hatGroup.add(capCrown, capBrim);
    if (opts.isPolice) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.242, 0.242, 0.036, 16), darkBeltMat);
      band.position.y = 0.195;
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 10), metalGoldMat);
      badge.rotation.x = Math.PI / 2;
      badge.position.set(0, 0.25, 0.228);
      hatGroup.add(band, badge);
    } else {
      const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.048, 0.02), trimWhiteMat);
      emblem.position.set(0, 0.245, 0.228);
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), hatMat);
      btn.position.set(0, 0.32, 0);
      hatGroup.add(emblem, btn);
    }
  }
  hatGroup.visible = Boolean(opts.hasHat || opts.isPolice);
  head.add(hatGroup);

  // Boss mini crown accent
  if (opts.isBoss) {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.11, 6), metalGoldMat);
    crown.position.set(0, opts.hasHat ? 0.365 : 0.335, 0);
    head.add(crown);
  }

  // Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Forearm -> Cuff -> Hand w/ Thumb + Fingers)
  const makeArm = (side: -1 | 1) => {
    const g = new THREE.Group();
    g.position.set(side * (opts.isFemale ? 0.268 : 0.302), 0.545, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10), jacketMat);
    g.add(shoulder);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.26, 12), jacketMat);
    upper.position.y = -0.13;
    upper.castShadow = true;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), jacketMat);
    elbow.position.set(0, -0.26, -0.008);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.056, 0.24, 12), jacketMat);
    fore.position.set(0, -0.38, 0.014);
    fore.rotation.x = -0.08;
    fore.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.053, 0.058, 12), jacketMat);
    cuff.position.set(0, -0.495, 0.025);
    g.add(upper, elbow, fore, cuff);
    if (side === -1 && (opts.isBoss || opts.hasChain)) {
      const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.032, 12), metalGoldMat);
      watch.position.set(0, -0.528, 0.028);
      g.add(watch);
    }
    // Sculpted palm + thumb + curved fingers cluster
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), skinMat);
    palm.scale.set(0.84, 1.05, 0.62);
    palm.position.set(0, -0.578, 0.03);
    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.062, 0.042), skinMat);
    fingers.position.set(0, -0.635, 0.032);
    fingers.rotation.x = -0.18;
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.065, 6), skinMat);
    thumb.position.set(-side * 0.05, -0.568, 0.05);
    thumb.rotation.z = side * 0.52;
    g.add(palm, fingers, thumb);
    bodyPivot.add(g);
    return g;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Weapon mount on right hand
  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.56, 0.16);
  rightArm.add(weaponMount);

  // Broom prop (visible during sweeping job)
  const broomProp = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.48, 8),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
  );
  handle.position.set(0, -0.35, 0.25);
  handle.rotation.x = 0.55;
  broomProp.add(handle);
  const bristles = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.22, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.95 })
  );
  bristles.position.set(0, -0.88, 0.62);
  broomProp.add(bristles);
  broomProp.visible = false;
  rightArm.add(broomProp);

  // Articulated Slim Tapered Joggers + Knee Joint + Bare Ankle + Chunky Layered Sneaker
  const makeLeg = (side: -1 | 1) => {
    const g = new THREE.Group();
    g.position.set(side * 0.118, 0.9, 0);

    const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.074, 0.35, 14), pantsMat);
    upperLeg.position.y = -0.175;
    upperLeg.castShadow = true;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), pantsMat);
    knee.position.set(0, -0.35, 0.01);
    const lowerLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.056, 0.3, 14), pantsMat);
    lowerLeg.position.y = -0.495;
    lowerLeg.castShadow = true;
    g.add(upperLeg, knee, lowerLeg);

    const lStripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.56, 0.054), stripeMat);
    lStripe.position.set(side * 0.078, -0.34, 0);
    g.add(lStripe);

    const joggerCuff = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.019, 8, 14), pantsMat);
    joggerCuff.rotation.x = Math.PI / 2;
    joggerCuff.position.y = -0.648;
    g.add(joggerCuff);

    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.105, 12), skinMat);
    ankle.position.y = -0.695;
    g.add(ankle);

    // Chunky multi-layer sneaker (midsole + rubber outsole + stitched leather body + toe bumper + heel tab)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.825, 0.058);
    const outsole = new THREE.Mesh(new THREE.BoxGeometry(0.194, 0.024, 0.342), outsoleMat);
    outsole.position.y = -0.068;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.058, 0.335), soleMat);
    sole.position.y = -0.036;
    sole.castShadow = true;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.106, 0.295), sneakerMat);
    body.position.set(0, 0.032, -0.01);
    body.castShadow = true;
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.089, 14, 10), sneakerMat);
    toeCap.scale.set(0.96, 0.62, 1.06);
    toeCap.position.set(0, 0.018, 0.13);
    const heelCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.086, 0.078, 14), sneakerMat);
    heelCollar.position.set(0, 0.095, -0.095);
    const heelTab = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.048, 0.022), stripeMat);
    heelTab.position.set(0, 0.105, -0.168);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.09, 0.04), sneakerMat);
    tongue.position.set(0, 0.105, 0.038);
    tongue.rotation.x = -0.26;
    shoeGroup.add(outsole, sole, body, toeCap, heelCollar, heelTab, tongue);
    g.add(shoeGroup);

    root.add(g);
    return g;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  if (opts.name) {
    const tag = createNameTagSprite(opts.name, opts.tagBg ?? '#111827', opts.tagBorder ?? '#f59e0b');
    tag.position.y = 2.48;
    root.add(tag);
  }

  let hpBarBg: THREE.Mesh | undefined;
  let hpBarFill: THREE.Mesh | undefined;
  if (opts.showHpBar) {
    hpBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
    );
    hpBarBg.position.y = 2.15;
    hpBarBg.visible = false;
    root.add(hpBarBg);

    hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
    );
    hpBarFill.position.set(0, 2.15, 0.01);
    hpBarFill.visible = false;
    root.add(hpBarFill);
  }

  return {
    root,
    bodyPivot,
    head,
    torso,
    belly,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weaponMount,
    chainMesh,
    hatGroup,
    eyelids,
    jacketMat,
    pantsMat,
    stripeMat,
    hpBarBg,
    hpBarFill,
    broomProp,
  };
}

export function attachWeaponMesh(mount: THREE.Group, weaponId: WeaponId) {
  while (mount.children.length > 0) {
    mount.remove(mount.children[0]);
  }
  if (weaponId === 'yumruk') return;

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.88, roughness: 0.22 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.68, roughness: 0.38 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a238, metalness: 0.9, roughness: 0.2 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 });

  if (weaponId === 'sopa') {
    const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.028, 0.96, 12), woodMat);
    bat.rotation.x = Math.PI / 2;
    bat.position.set(0, 0, 0.42);
    const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.24, 10), gripMat);
    tape.rotation.x = Math.PI / 2;
    tape.position.set(0, 0, 0.04);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), darkMat);
    knob.position.set(0, 0, -0.07);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.048, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
    );
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0, 0.68);
    mount.add(bat, tape, knob, band);
  } else if (weaponId === 'caki') {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.068, 0.19), darkMat);
    const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.095, 0.03), brassMat);
    bolster.position.z = 0.095;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.048, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.95, roughness: 0.1 })
    );
    blade.position.z = 0.245;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.09, 4), blade.material);
    tip.rotation.x = Math.PI / 2;
    tip.scale.set(0.32, 1, 1);
    tip.position.z = 0.43;
    mount.add(grip, bolster, blade, tip);
  } else if (weaponId === 'tabanca') {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.068, 0.34), metalMat);
    slide.position.set(0, 0.042, 0.13);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.042, 0.3), darkMat);
    frame.position.set(0, 0.0, 0.12);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.08), gripMat);
    grip.position.set(0, -0.075, -0.01);
    grip.rotation.x = 0.18;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.05, 0.075), darkMat);
    guard.position.set(0, -0.042, 0.085);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 10), darkMat);
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, 0.042, 0.31);
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.025), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    sight.position.set(0, 0.082, 0.27);
    mount.add(slide, frame, grip, guard, muzzle, sight);
  } else if (weaponId === 'pompali') {
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.11, 0.3), woodMat);
    stock.position.set(0, -0.02, -0.08);
    stock.rotation.x = -0.08;
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.098, 0.28), darkMat);
    receiver.position.set(0, 0.025, 0.18);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.54, 12), metalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.052, 0.56);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 10), darkMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.008, 0.51);
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.2, 10), woodMat);
    pump.rotation.x = Math.PI / 2;
    pump.position.set(0, 0.005, 0.44);
    const ring = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.03), brassMat);
    ring.position.set(0, 0.04, 0.72);
    mount.add(stock, receiver, barrel, tube, pump, ring);
  } else if (weaponId === 'taramali') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.115, 0.44), darkMat);
    body.position.set(0, 0.025, 0.16);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.15, 0.072), gripMat);
    grip.position.set(0, -0.08, 0.04);
    grip.rotation.x = 0.2;
    const foregrip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 0.06), gripMat);
    foregrip.position.set(0, -0.065, 0.3);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.24, 0.075), metalMat);
    mag.position.set(0, -0.14, 0.19);
    mag.rotation.x = -0.12;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 10), metalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.04, 0.5);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.26), metalMat);
    stock.position.set(0, 0.04, -0.16);
    const optic = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.055, 0.09), darkMat);
    optic.position.set(0, 0.105, 0.14);
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.01), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    dot.position.set(0, 0.105, 0.186);
    mount.add(body, grip, foregrip, mag, barrel, stock, optic, dot);
  }
}

export function buildFountain(): { group: THREE.Group; waterRing: THREE.Mesh; streamGroup: THREE.Group } {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe7e2d8, roughness: 0.42, metalness: 0.08 });
  const darkMarble = new THREE.MeshStandardMaterial({ color: 0x9b9588, roughness: 0.55 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a238, metalness: 0.88, roughness: 0.22 });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
    clearcoat: 1.0,
  });

  // Base platform
  const step = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.9, 0.28, 8), darkMarble);
  step.position.y = 0.14;
  step.receiveShadow = true;
  group.add(step);

  // Basin rim
  const basinWall = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.55, 0.95, 8), marbleMat);
  basinWall.position.y = 0.72;
  basinWall.castShadow = true;
  basinWall.receiveShadow = true;
  group.add(basinWall);

  // Shimmering water surface
  const waterRing = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.08, 16), waterMat);
  waterRing.position.y = 1.12;
  group.add(waterRing);

  // Central carved pillar
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.35, 8), marbleMat);
  pillar.position.y = 1.85;
  pillar.castShadow = true;
  group.add(pillar);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.42, 0.35, 10), marbleMat);
  bowl.position.y = 2.65;
  bowl.castShadow = true;
  group.add(bowl);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), brassMat);
  finial.position.y = 3.15;
  group.add(finial);

  const streamGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), brassMat);
    spout.rotation.z = Math.PI / 2;
    spout.rotation.y = ang;
    spout.position.set(Math.cos(ang) * 0.65, 2.0, -Math.sin(ang) * 0.65);
    group.add(spout);

    const stream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.05, 0.9, 6),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72 })
    );
    stream.position.set(Math.cos(ang) * 0.92, 1.56, -Math.sin(ang) * 0.92);
    stream.rotation.z = -Math.cos(ang) * 0.25;
    stream.rotation.x = Math.sin(ang) * 0.25;
    streamGroup.add(stream);
  }
  group.add(streamGroup);

  const sign = createNameTagSprite('Meydan Çeşmesi (Su İç)', '#0c4a6e', '#38bdf8');
  sign.position.y = 4.35;
  group.add(sign);

  return { group, waterRing, streamGroup };
}

export function buildShopBuilding(shop: ShopPlacement): THREE.Group {
  const group = new THREE.Group();
  group.position.set(shop.x, 0, shop.z);
  group.rotation.y = shop.rotY;

  if (shop.isCart) {
    // Seyyar Komagene (Çiğ Köfteci) composite mobile stand!
    addContactShadow(group, 2.3);
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.4 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.22 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.34, roughness: 0.08 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.25 });

    // Cart body (red & gold Komagene theme)
    const bed = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.9, 1.75), redMat);
    bed.position.y = 0.94;
    bed.castShadow = true;
    group.add(bed);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.14, 1.8), goldMat);
    stripe.position.y = 1.24;
    group.add(stripe);

    // Stainless countertop & glass sneeze guard
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.08, 1.82), steelMat);
    counter.position.y = 1.42;
    group.add(counter);

    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.65, 0.08), glassMat);
    glassFront.position.set(0, 1.78, 0.84);
    const glassTop = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.06, 0.9), glassMat);
    glassTop.position.set(0, 2.1, 0.42);
    group.add(glassFront, glassTop);

    // Push handles
    [-0.55, 0.55].forEach((hz) => {
      const push = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.85, 8), steelMat);
      push.rotation.z = Math.PI / 2;
      push.position.set(-1.92, 1.15, hz);
      group.add(push);
    });

    // Wheels
    [-1.1, 1.1].forEach((wx) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.42, 0.94);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 8), rimMat);
      wheel.add(hub);
      group.add(wheel);
      const wheelB = wheel.clone();
      wheelB.position.z = -0.94;
      group.add(wheelB);
    });

    // Large tray of spicy çiğ köfte mound!
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 0.86), steelMat);
    tray.position.set(-0.72, 1.5, 0.06);
    const kofteMat = new THREE.MeshStandardMaterial({ color: 0x6b1d14, roughness: 0.78 });
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), kofteMat);
    mound.scale.set(1.15, 0.52, 0.82);
    mound.position.set(-0.72, 1.62, 0.06);
    group.add(tray, mound);

    // Fresh lettuce heads (marul) + yellow lemons (limon)
    const lettuceMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.82 });
    const lemonMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.5 });
    [[0.18, -0.15], [0.46, 0.18]].forEach(([lx, lz]) => {
      const marul = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), lettuceMat);
      marul.position.set(lx, 1.6, lz);
      group.add(marul);
    });
    [[0.05, 0.34], [0.22, 0.4], [0.62, -0.25]].forEach(([lx, lz]) => {
      const lim = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), lemonMat);
      lim.scale.set(1.2, 0.85, 0.85);
      lim.position.set(lx, 1.54, lz);
      group.add(lim);
    });

    // Rolled lavaş dürüm stack + nar ekşisi bottle + şalgam/ayran cooler
    const lavashMat = new THREE.MeshStandardMaterial({ color: 0xf3e1b7, roughness: 0.85 });
    for (let i = 0; i < 3; i++) {
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 8), lavashMat);
      wrap.rotation.z = Math.PI / 2;
      wrap.position.set(0.95, 1.52 + (i === 2 ? 0.11 : 0), -0.18 + (i === 1 ? 0.16 : 0));
      group.add(wrap);
    }
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.25, metalness: 0.2 })
    );
    bottle.position.set(0.88, 1.64, 0.42);
    const cooler = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.56, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
    );
    cooler.position.set(1.12, 1.72, -0.5);
    group.add(bottle, cooler);

    // Umbrella pole + red/white striped canopy
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.55, 8), steelMat);
    pole.position.y = 2.22;
    group.add(pole);

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 0.9, 12),
      new THREE.MeshStandardMaterial({ map: createStripedAwningTexture('#b91c1c'), roughness: 0.7 })
    );
    canopy.position.y = 3.5;
    canopy.castShadow = true;
    group.add(canopy);

    const signTex = createSignTexture(shop.title, shop.subtitle, shop.signBg, '#ffffff', shop.signAccent);
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.78, 0.12),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
    );
    signMesh.position.set(0, 2.75, 1.05);
    group.add(signMesh);

    return group;
  }

  // Regular composite Turkish mahalle building
  const facadeTex = createBuildingFacadeTexture(shop.wallColor, Math.max(2, Math.round(shop.h / 2.8)));
  const wallMat = new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.82, metalness: 0.04 });
  const roofMat = new THREE.MeshStandardMaterial({ color: shop.isHidden ? 0x27272a : 0x57534e, roughness: 0.85 });

  const main = new THREE.Mesh(new THREE.BoxGeometry(shop.w, shop.h, shop.d), wallMat);
  main.position.y = shop.h / 2;
  main.castShadow = true;
  main.receiveShadow = true;
  group.add(main);

  // Roof parapet
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(shop.w + 0.35, 0.45, shop.d + 0.35), roofMat);
  parapet.position.y = shop.h + 0.2;
  parapet.castShadow = true;
  group.add(parapet);

  // Ground-floor shopfront band
  const frontMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
  const shopfront = new THREE.Mesh(new THREE.BoxGeometry(shop.w - 0.6, 2.8, 0.22), frontMat);
  shopfront.position.set(0, 1.4, shop.d / 2 + 0.05);
  group.add(shopfront);

  // Door + warm lit interior glass
  const glassMat = new THREE.MeshStandardMaterial({
    color: shop.isHidden ? 0x7f1d1d : 0xfef3c7,
    emissive: shop.isHidden ? 0x450a0a : 0xd97706,
    emissiveIntensity: shop.isHidden ? 0.5 : 0.28,
    roughness: 0.15,
    metalness: 0.1,
  });
  const winL = new THREE.Mesh(new THREE.BoxGeometry(shop.w * 0.28, 1.9, 0.08), glassMat);
  winL.position.set(-shop.w * 0.24, 1.35, shop.d / 2 + 0.17);
  group.add(winL);
  const winR = winL.clone();
  winR.position.x = shop.w * 0.24;
  group.add(winR);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.3, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.3 })
  );
  door.position.set(0, 1.15, shop.d / 2 + 0.18);
  group.add(door);

  // Slanted striped awning (Turkish mahalle vibe!)
  const awningHex = `#${shop.awningColor.toString(16).padStart(6, '0')}`;
  const awningTex = createStripedAwningTexture(awningHex);
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(shop.w - 0.3, 0.18, 1.9),
    new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.72 })
  );
  awning.position.set(0, 2.95, shop.d / 2 + 0.9);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  group.add(awning);

  // Subtle upper balcony + AC unit on taller shops
  if (shop.h >= 7.2 && !shop.isHidden) {
    const balSlab = new THREE.Mesh(
      new THREE.BoxGeometry(shop.w * 0.44, 0.16, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 })
    );
    balSlab.position.set(-shop.w * 0.22, shop.h - 2.35, shop.d / 2 + 0.45);
    const balRail = new THREE.Mesh(
      new THREE.BoxGeometry(shop.w * 0.44, 0.62, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 })
    );
    balRail.position.set(-shop.w * 0.22, shop.h - 1.96, shop.d / 2 + 0.86);
    group.add(balSlab, balRail);

    const acBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.54, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.5 })
    );
    acBox.position.set(shop.w * 0.34, shop.h - 1.85, shop.d / 2 + 0.22);
    const acFan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 })
    );
    acFan.rotation.x = Math.PI / 2;
    acFan.position.set(shop.w * 0.34 - 0.12, shop.h - 1.85, shop.d / 2 + 0.41);
    group.add(acBox, acFan);
  }

  // Crisp Turkish sign board
  const signTex = createSignTexture(shop.title, shop.subtitle, shop.signBg, '#ffffff', shop.signAccent);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(shop.w - 0.8, 1.35, 0.22),
    new THREE.MeshStandardMaterial({
      map: signTex,
      roughness: 0.38,
      emissive: 0xffffff,
      emissiveMap: signTex,
      emissiveIntensity: shop.isHidden ? 0.35 : 0.22,
    })
  );
  signBoard.position.set(0, 3.85, shop.d / 2 + 0.25);
  group.add(signBoard);

  // Interactive glowing marker mat right at doorway
  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.25, 24),
    new THREE.MeshBasicMaterial({
      color: shop.isHidden ? 0xef4444 : 0xf59e0b,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    })
  );
  marker.rotation.x = -Math.PI / 2;
  marker.position.set(0, 0.05, shop.d / 2 + 1.5);
  group.add(marker);

  // Thematic storefront props per Turkish shop!
  if (shop.id === 'berber') {
    const bp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.95, 14),
      new THREE.MeshStandardMaterial({ map: createBarberPoleTexture(), roughness: 0.25 })
    );
    bp.position.set(shop.w / 2 - 0.35, 2.1, shop.d / 2 + 0.45);
    bp.name = 'barberPole';
    group.add(bp);
    const capGeo = new THREE.SphereGeometry(0.15, 10, 8);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 });
    const cTop = new THREE.Mesh(capGeo, capMat);
    cTop.position.set(bp.position.x, 2.6, bp.position.z);
    const cBot = cTop.clone();
    cBot.position.y = 1.6;
    group.add(cTop, cBot);
  } else if (shop.id === 'cicekci') {
    const colors = [0xf43f5e, 0xfacc15, 0xa855f7, 0xfb923c];
    for (let i = 0; i < 4; i++) {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.18, 0.42, 10),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
      );
      const px = -shop.w * 0.36 + i * 0.95;
      pot.position.set(px, 0.21, shop.d / 2 + 0.85);
      const fl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.26, 0),
        new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.65 })
      );
      fl.position.set(px, 0.56, shop.d / 2 + 0.85);
      group.add(pot, fl);
    }
  } else if (shop.id === 'tamirci') {
    [-1.4, -0.8].forEach((tx, idx) => {
      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.14, 10, 16),
        new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 })
      );
      tire.position.set(shop.w * 0.36 + (idx === 0 ? 0 : 0.2), 0.48 + idx * 0.05, shop.d / 2 + 0.72);
      tire.rotation.y = 0.25;
      group.add(tire);
    });
  } else if (shop.id === 'pedmic') {
    const phoneDisplay = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.95, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    phoneDisplay.position.set(-shop.w * 0.24, 1.35, shop.d / 2 + 0.24);
    group.add(phoneDisplay);
  }

  // Rooftop satellite dish on taller mahalle buildings
  if (shop.h >= 7.5 && !shop.isHidden) {
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.1, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 })
    );
    dish.position.set(shop.w * 0.28, shop.h + 0.9, -shop.d * 0.18);
    dish.rotation.x = 0.9;
    dish.rotation.z = -0.35;
    group.add(dish);
  }

  return group;
}

export function buildHouseExterior(
  name: string,
  priceLabel: string,
  wallColor: number,
  roofColor: number,
  isRobbery = false
): { group: THREE.Group; glowRing: THREE.Mesh } {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.72 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(9.2, 5.2, 7.6), wallMat);
  body.position.y = 2.6;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.8, 4), roofMat);
  roof.position.y = 6.55;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.4, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 })
  );
  door.position.set(0, 1.2, 3.84);
  group.add(door);

  const winMat = new THREE.MeshStandardMaterial({
    color: isRobbery ? 0x1e293b : 0xfef3c7,
    emissive: isRobbery ? 0x0f172a : 0xf59e0b,
    emissiveIntensity: isRobbery ? 0.1 : 0.25,
    roughness: 0.2,
  });
  [-2.6, 2.6].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 0.12), winMat);
    w.position.set(wx, 2.5, 3.83);
    group.add(w);
  });

  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 1.45, 24),
    new THREE.MeshBasicMaterial({
      color: isRobbery ? 0xa855f7 : 0x22c55e,
      transparent: true,
      opacity: isRobbery ? 0 : 0.78,
      side: THREE.DoubleSide,
    })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.set(0, 0.06, 5.2);
  group.add(glowRing);

  const tag = createNameTagSprite(
    isRobbery ? name : `${name} (${priceLabel})`,
    isRobbery ? '#3b0764' : '#064e3b',
    isRobbery ? '#a855f7' : '#34d399'
  );
  tag.position.y = 8.4;
  group.add(tag);

  return { group, glowRing };
}

export function buildCar(color: number, isPolice = false): {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  lightBarR?: THREE.Mesh;
  lightBarB?: THREE.Mesh;
} {
  const group = new THREE.Group();
  addContactShadow(group, 2.5);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: isPolice ? 0xf8fafc : color,
    roughness: 0.28,
    metalness: 0.45,
    clearcoat: 0.8,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: isPolice ? 0x1e3a8a : 0x1f2937, roughness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.68, 4.35), bodyMat);
  chassis.position.y = 0.66;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Sculpted hood & rear bumper trims
  const bumpF = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.2, 0.2), trimMat);
  bumpF.position.set(0, 0.42, 2.2);
  const bumpB = bumpF.clone();
  bumpB.position.z = -2.2;
  group.add(bumpF, bumpB);

  const plateMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.04), plateMat);
  plateF.position.set(0, 0.48, 2.31);
  const plateB = plateF.clone();
  plateB.position.z = -2.31;
  group.add(plateF, plateB);

  // Cabin with distinct roof panel and side mirrors
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.62, 2.2), glassMat);
  cabin.position.set(0, 1.28, -0.15);
  cabin.castShadow = true;
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 1.95), bodyMat);
  roof.position.set(0, 1.61, -0.15);
  group.add(roof);

  [-0.98, 0.98].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.14), bodyMat);
    mirror.position.set(mx, 1.05, 0.72);
    group.add(mirror);
  });

  // Exhaust pipe
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 8), rimMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(-0.62, 0.36, -2.24);
  group.add(exhaust);

  if (isPolice) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.24, 4.38), trimMat);
    stripe.position.y = 0.66;
    group.add(stripe);
  }

  // Headlights & Taillights
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  [-0.68, 0.68].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.08), hlMat);
    hl.position.set(lx, 0.72, 2.19);
    group.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.2, 0.08), tlMat);
    tl.position.set(lx, 0.72, -2.19);
    group.add(tl);
  });

  // Wheels
  const wheels: THREE.Mesh[] = [];
  const wheelCoords: Array<[number, number]> = [
    [-1.02, 1.35],
    [1.02, 1.35],
    [-1.02, -1.35],
    [1.02, -1.35],
  ];
  for (const [wx, wz] of wheelCoords) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.36, wz);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.28, 8), rimMat);
    w.add(rim);
    group.add(w);
    wheels.push(w);
  }

  let lightBarR: THREE.Mesh | undefined;
  let lightBarB: THREE.Mesh | undefined;
  if (isPolice) {
    lightBarR = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.16, 0.28),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    lightBarR.position.set(-0.34, 1.72, -0.1);
    group.add(lightBarR);

    lightBarB = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.16, 0.28),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    lightBarB.position.set(0.34, 1.72, -0.1);
    group.add(lightBarB);
  }

  return { group, wheels, lightBarR, lightBarB };
}

export function buildMotorcycle(color: number): { group: THREE.Group; wheels: THREE.Mesh[] } {
  const group = new THREE.Group();
  addContactShadow(group, 1.35);

  const frameMat = new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.3 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.45, 1.45), frameMat);
  body.position.y = 0.72;
  body.castShadow = true;
  group.add(body);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.75), darkMat);
  seat.position.set(0, 0.96, -0.18);
  group.add(seat);

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), darkMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.15, 0.55);
  group.add(bar);

  const wheels: THREE.Mesh[] = [];
  [-0.72, 0.72].forEach((wz) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 14), darkMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(0, 0.34, wz);
    group.add(w);
    wheels.push(w);
  });

  // Rider silhouette
  const rider = buildCharacter({
    jacketColor: 0x1f2937,
    pantsColor: 0x0f172a,
    stripeColor: color,
    hasHat: true,
    hatColor: 0x111827,
    scale: 0.9,
  });
  rider.root.position.set(0, 0.36, -0.15);
  rider.leftLeg.rotation.x = -0.65;
  rider.rightLeg.rotation.x = -0.65;
  rider.leftArm.rotation.x = -0.9;
  rider.rightArm.rotation.x = -0.9;
  group.add(rider.root);

  return { group, wheels };
}

export function buildBicycle(color: number): { group: THREE.Group; wheelF: THREE.Mesh; wheelB: THREE.Mesh } {
  const group = new THREE.Group();
  addContactShadow(group, 1.0);

  const frameMat = new THREE.MeshStandardMaterial({ color, metalness: 0.65, roughness: 0.25 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 });

  const makeWheel = (z: number) => {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 20), tireMat);
    w.rotation.y = Math.PI / 2;
    w.position.set(0, 0.38, z);
    w.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 8), metalMat);
    hub.rotation.x = Math.PI / 2;
    w.add(hub);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 0.025), metalMat);
    w.add(spoke);
    const spoke2 = spoke.clone();
    spoke2.rotation.z = Math.PI / 2;
    w.add(spoke2);
    group.add(w);
    return w;
  };
  const wheelF = makeWheel(0.64);
  const wheelB = makeWheel(-0.64);

  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), frameMat);
  topBar.rotation.x = Math.PI / 2;
  topBar.position.set(0, 0.82, 0);
  group.add(topBar);

  const downBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.88, 8), frameMat);
  downBar.position.set(0, 0.62, 0.28);
  downBar.rotation.x = -0.65;
  group.add(downBar);

  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.65, 8), metalMat);
  seatPost.position.set(0, 0.72, -0.35);
  group.add(seatPost);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.3), tireMat);
  saddle.position.set(0, 1.05, -0.35);
  group.add(saddle);

  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 8), frameMat);
  fork.position.set(0, 0.72, 0.56);
  fork.rotation.x = -0.22;
  group.add(fork);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.72, 8), metalMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.12, 0.48);
  group.add(handlebar);

  return { group, wheelF, wheelB };
}

export function buildTree(scale = 1, variant = 0): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const v = ((variant % 4) + 4) % 4;
  const trunkMat = new THREE.MeshStandardMaterial({ color: v === 1 ? 0x5c4033 : 0x6b4423, roughness: 0.92 });

  if (v === 1) {
    // Tall slender Anatolian cypress (servi)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.8, 7), trunkMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    g.add(trunk);
    const matA = new THREE.MeshStandardMaterial({ color: 0x1e4d2b, roughness: 0.88 });
    const matB = new THREE.MeshStandardMaterial({ color: 0x265c34, roughness: 0.86 });
    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.15 - i * 0.2, 2.15 - i * 0.22, 8),
        i % 2 === 0 ? matA : matB
      );
      cone.position.y = 2.0 + i * 1.15;
      cone.castShadow = true;
      g.add(cone);
    }
    return g;
  }

  if (v === 2) {
    // Blossom / autumn ornamental tree
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.4, 7), trunkMat);
    trunk.position.y = 1.2;
    trunk.castShadow = true;
    g.add(trunk);
    const leaf1 = new THREE.MeshStandardMaterial({ color: 0xc26d27, roughness: 0.84 });
    const leaf2 = new THREE.MeshStandardMaterial({ color: 0xd98a36, roughness: 0.8 });
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.42, 1), leaf1);
    c1.position.set(0, 3.2, 0);
    c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), leaf2);
    c2.position.set(-0.6, 3.85, 0.3);
    c2.castShadow = true;
    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 1), leaf2);
    c3.position.set(0.65, 3.55, -0.35);
    c3.castShadow = true;
    g.add(c1, c2, c3);
    return g;
  }

  if (v === 3) {
    // Low park shrub / hedge cluster
    const bush1 = new THREE.MeshStandardMaterial({ color: 0x2f6b2c, roughness: 0.88 });
    const bush2 = new THREE.MeshStandardMaterial({ color: 0x3f8236, roughness: 0.85 });
    const s1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), bush1);
    s1.scale.set(1.25, 0.72, 1.1);
    s1.position.set(0, 0.48, 0);
    s1.castShadow = true;
    const s2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), bush2);
    s2.position.set(0.55, 0.42, 0.32);
    s2.castShadow = true;
    const flowerMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
    [[-0.3, 0.85, 0.2], [0.22, 0.92, -0.18], [0.58, 0.78, 0.36]].forEach(([fx, fy, fz]) => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), flowerMat);
      f.position.set(fx, fy, fz);
      g.add(f);
    });
    g.add(s1, s2);
    return g;
  }

  // Default 0: Wide Anatolian plane tree (çınar)
  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x346b2a, roughness: 0.85 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x4b8939, roughness: 0.82 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 3.0, 8), trunkMat);
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  g.add(trunk);

  const branchL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.5, 6), trunkMat);
  branchL.position.set(-0.45, 2.75, 0.1);
  branchL.rotation.z = 0.55;
  const branchR = branchL.clone();
  branchR.position.set(0.42, 2.85, -0.15);
  branchR.rotation.z = -0.5;
  g.add(branchL, branchR);

  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), leafMat1);
  c1.position.set(0, 3.85, 0);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 1), leafMat2);
  c2.position.set(0.75, 4.45, 0.42);
  c2.castShadow = true;
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.12, 1), leafMat1);
  c3.position.set(-0.78, 4.15, -0.35);
  c3.castShadow = true;
  g.add(c1, c2, c3);

  return g;
}

export function buildStreetLight(): { group: THREE.Group; bulbMat: THREE.MeshBasicMaterial } {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 6.4, 8), poleMat);
  pole.position.y = 3.2;
  pole.castShadow = true;
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.12), poleMat);
  arm.position.set(0.55, 6.3, 0);
  group.add(arm);

  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.25), bulbMat);
  bulb.position.set(1.05, 6.18, 0);
  group.add(bulb);

  return { group, bulbMat };
}

export function buildPigeonCoop(): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
  const roof = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 2.2), wood);
  box.position.y = 2.1;
  box.castShadow = true;
  g.add(box);
  const legGeo = new THREE.BoxGeometry(0.18, 1.2, 0.18);
  [[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, wood);
    leg.position.set(lx, 0.6, lz);
    g.add(leg);
  });
  const top = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.1, 4), roof);
  top.position.y = 3.7;
  top.rotation.y = Math.PI / 4;
  g.add(top);
  return g;
}

export function buildFurnitureMesh(def: FurnitureDef, placed: PlacedFurniture): THREE.Group {
  const g = new THREE.Group();
  g.position.set(placed.x, 0, placed.z);
  g.rotation.y = placed.rotY;
  g.userData.furnitureUid = placed.uid;

  const mat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.65 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });

  if (def.id === 'koltuk') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.44, 1.1), mat);
    base.position.y = 0.22;
    base.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 0.26), mat);
    back.position.set(0, 0.425, -0.45);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 1.1), mat);
    armL.position.set(-1.3, 0.34, 0);
    const armR = armL.clone();
    armR.position.x = 1.3;
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.75 });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.16), pillowMat);
    p1.position.set(-0.85, 0.58, -0.22);
    p1.rotation.z = 0.18;
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.16), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 }));
    p2.position.set(0.85, 0.58, -0.22);
    p2.rotation.z = -0.18;
    g.add(base, back, armL, armR, p1, p2);
  } else if (def.id === 'tv_unitesi') {
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 0.55), woodMat);
    cabinet.position.y = 0.275;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 1.12, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.7 })
    );
    screen.position.set(0, 1.12, 0);
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.78, 0.96),
      new THREE.MeshBasicMaterial({ color: 0x1e3a8a })
    );
    glow.position.set(0, 1.12, 0.045);
    g.add(cabinet, screen, glow);
  } else if (def.id === 'hali') {
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.04, 2.3),
      new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.92 })
    );
    rug.position.y = 0.02;
    rug.receiveShadow = true;
    g.add(rug);
  } else if (def.id === 'yatak') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.32, 2.42), woodMat);
    frame.position.y = 0.16;
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.28, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 })
    );
    mattress.position.y = 0.44;
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.3, 1.45), mat);
    blanket.position.set(0, 0.46, 0.35);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.05, 0.16), woodMat);
    head.position.set(0, 0.525, -1.14);
    const pillMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    [-0.46, 0.46].forEach((px) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.4), pillMat);
      pil.position.set(px, 0.64, -0.78);
      g.add(pil);
    });
    g.add(frame, mattress, blanket, head);
  } else if (def.id === 'masa') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 1.5), woodMat);
    top.position.y = 0.78;
    const legGeo = new THREE.BoxGeometry(0.1, 0.78, 0.1);
    [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(lx, 0.39, lz);
      g.add(leg);
    });
    const tray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.03, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
    );
    tray.position.y = 0.84;
    const tea = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.15 })
    );
    tea.position.set(-0.08, 0.91, 0.04);
    const tea2 = tea.clone();
    tea2.position.x = 0.08;
    g.add(top, tray, tea, tea2);
  } else if (def.id === 'bitki') {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.2, 0.45, 10),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 })
    );
    pot.position.y = 0.225;
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 1), mat);
    bush.position.y = 0.85;
    g.add(pot, bush);
  } else if (def.id === 'tablo') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.05, 0.1), woodMat);
    frame.position.y = 1.6;
    const art = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.85, 0.12),
      new THREE.MeshStandardMaterial({ map: createBillboardTexture('HIRTİSTAN', '1999', '#9a3412', '#fbbf24'), roughness: 0.6 })
    );
    art.position.y = 1.6;
    g.add(frame, art);
  } else if (def.id === 'lamba') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.08, 12), woodMat);
    base.position.y = 0.04;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 8), woodMat);
    pole.position.y = 0.85;
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.36, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
    );
    shade.position.y = 1.72;
    g.add(base, pole, shade);
  } else if (def.id === 'pedmic_stand') {
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.05, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.6 })
    );
    stand.position.y = 0.525;
    const glow = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.32, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    glow.position.set(0, 1.2, 0);
    [-0.22, 0.22].forEach((px) => {
      const ph = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.02), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.1 }));
      ph.position.set(px, 1.15, 0.14);
      ph.rotation.x = -0.35;
      g.add(ph);
    });
    g.add(stand, glow);
  }

  return g;
}

export function buildBench(): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.82 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.75, roughness: 0.4 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.58), wood);
  seat.position.y = 0.46;
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.5, 0.09), wood);
  back.position.set(0, 0.78, -0.25);
  back.rotation.x = -0.14;
  back.castShadow = true;
  [-0.85, 0.85].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.5), iron);
    leg.position.set(lx, 0.23, 0);
    g.add(leg);
  });
  g.add(seat, back);
  return g;
}

export function buildTeaTable(): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 14), wood);
  top.position.y = 0.72;
  top.castShadow = true;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.72, 8), metal);
  pole.position.y = 0.36;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 12), metal);
  base.position.y = 0.03;
  // Two iconic Turkish tea glasses!
  const teaMat = new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.12, transparent: true, opacity: 0.86 });
  [-0.18, 0.18].forEach((gx) => {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.13, 10), teaMat);
    glass.position.set(gx, 0.82, 0.05);
    g.add(glass);
  });
  // Two stools
  [-0.86, 0.86].forEach((sx) => {
    const stoolTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.36), wood);
    stoolTop.position.set(sx, 0.44, 0);
    const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.44, 8), metal);
    stoolLeg.position.set(sx, 0.22, 0);
    g.add(stoolTop, stoolLeg);
  });
  g.add(top, pole, base);
  return g;
}

export function buildPlanter(): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.52, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88 })
  );
  pot.position.y = 0.26;
  pot.castShadow = true;
  const bush = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.48, 1),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.84 })
  );
  bush.position.y = 0.78;
  bush.castShadow = true;
  const flowerMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  [[-0.22, 0.12], [0.22, -0.15], [0, 0.26]].forEach(([fx, fz]) => {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), flowerMat);
    fl.position.set(fx, 1.05, fz);
    g.add(fl);
  });
  g.add(pot, bush);
  return g;
}

export function buildPigeon(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.16, 0.38),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
  );
  const wingMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 });
  const wL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.18), wingMat);
  wL.position.set(-0.28, 0.04, 0);
  wL.name = 'wingL';
  const wR = wL.clone();
  wR.position.x = 0.28;
  wR.name = 'wingR';
  g.add(body, wL, wR);
  return g;
}

export function buildBasketballCourt(): THREE.Group {
  const g = new THREE.Group();
  const court = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 21),
    new THREE.MeshStandardMaterial({ map: createCourtTexture(), roughness: 0.85 })
  );
  court.rotation.x = -Math.PI / 2;
  court.position.y = 0.04;
  court.receiveShadow = true;
  g.add(court);

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.3 });
  const boardMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xea580c, metalness: 0.6, roughness: 0.35 });

  [-9.8, 9.8].forEach((hz) => {
    const dir = hz < 0 ? 1 : -1;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.8, 8), poleMat);
    pole.position.set(0, 1.9, hz);
    pole.castShadow = true;
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.15, 0.08), boardMat);
    board.position.set(0, 3.45, hz + dir * 0.42);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 16), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 3.05, hz + dir * 0.72);
    g.add(pole, board, rim);
  });

  // Mini fence corner posts
  [[-7.2, -10.7], [7.2, -10.7], [-7.2, 10.7], [7.2, 10.7]].forEach(([fx, fz]) => {
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), poleMat);
    fp.position.set(fx, 1.2, fz);
    g.add(fp);
  });
  return g;
}

export function buildParkGazebo(): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.0, 0.2, 6),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9 })
  );
  floor.position.y = 0.1;
  g.add(floor);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.8, 8), wood);
    col.position.set(Math.cos(a) * 2.35, 1.5, Math.sin(a) * 2.35);
    col.castShadow = true;
    g.add(col);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.25, 1.35, 6), roofMat);
  roof.position.y = 3.5;
  roof.castShadow = true;
  g.add(roof);
  return g;
}

export function buildBillboard(brand: string, tagline: string, bgHex: string, accentHex: string): THREE.Group {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 });
  [-2.6, 2.6].forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.2, 8), steel);
    pole.position.set(px, 2.6, 0);
    pole.castShadow = true;
    g.add(pole);
  });
  const tex = createBillboardTexture(brand, tagline, bgHex, accentHex);
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.7, 0.22),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
  );
  board.position.y = 5.4;
  board.castShadow = true;
  g.add(board);
  return g;
}

export function buildTrashContainer(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.05, 0.92),
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6, metalness: 0.35 })
  );
  body.position.y = 0.62;
  body.castShadow = true;
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.12, 0.98),
    new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.55 })
  );
  lid.position.y = 1.18;
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  [[-0.5, -0.35], [0.5, -0.35], [-0.5, 0.35], [0.5, 0.35]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 8), wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.1, wz);
    g.add(w);
  });
  g.add(body, lid);
  return g;
}

export function buildSemaverStand(): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const copper = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.88, roughness: 0.24 });
  const cart = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.8), wood);
  cart.position.y = 0.45;
  cart.castShadow = true;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.62, 12), copper);
  body.position.y = 1.2;
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.45, 8), copper);
  chimney.position.y = 1.7;
  g.add(cart, body, chimney);
  return g;
}

export function buildSignpost(label: string, bgHex = '#1e293b', borderHex = '#f59e0b'): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 2.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 })
  );
  pole.position.y = 1.4;
  const sprite = createNameTagSprite(label, bgHex, borderHex);
  sprite.position.y = 2.95;
  sprite.scale.set(2.35, 0.54, 1);
  g.add(pole, sprite);
  return g;
}

export function buildMosque(): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.78 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48, metalness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.25, metalness: 0.3 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });

  // Courtyard base plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.36, 15.5), trimMat);
  plinth.position.y = 0.18;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Main prayer hall
  const hall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 6.8, 11.6), stoneMat);
  hall.position.y = 3.76;
  hall.castShadow = true;
  hall.receiveShadow = true;
  g.add(hall);

  // Upper cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.48, 12.2), trimMat);
  cornice.position.y = 7.25;
  g.add(cornice);

  // Octagonal drum + lead dome
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.35, 1.4, 8), stoneMat);
  drum.position.y = 8.05;
  g.add(drum);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4.05, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    domeMat
  );
  dome.position.y = 8.65;
  dome.castShadow = true;
  g.add(dome);

  // Half-domes on sides
  [[-4.2, 0], [4.2, 0]].forEach(([hx, hz]) => {
    const hd = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    hd.position.set(hx, 7.25, hz);
    g.add(hd);
  });

  // Golden alem (finial + crescent)
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.4, 8), goldMat);
  finial.position.y = 13.3;
  const cres = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 6, 12, Math.PI * 1.45), goldMat);
  cres.position.y = 14.1;
  cres.rotation.z = Math.PI * 0.65;
  g.add(finial, cres);

  // Entrance portico (son cemaat yeri) facing +Z
  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 3.6, 10), trimMat);
    col.position.set(i * 2.25, 2.15, 7.15);
    col.castShadow = true;
    g.add(col);
  }
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.42, 2.4), domeMat);
  porticoRoof.position.set(0, 4.1, 6.7);
  g.add(porticoRoof);

  // Wooden door
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.0, 0.16), woodMat);
  door.position.set(0, 1.86, 5.84);
  g.add(door);

  // Arched windows around walls
  [-3.2, 3.2].forEach((wx) => {
    const winF = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, 0.12), glassMat);
    winF.position.set(wx, 5.2, 5.84);
    const winB = winF.clone();
    winB.position.z = -5.84;
    g.add(winF, winB);
    const winL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 1.3), glassMat);
    winL.position.set(-5.84, 5.2, wx);
    const winR = winL.clone();
    winR.position.x = 5.84;
    g.add(winL, winR);
  });

  // Minaret at front-right corner
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.8, 2.2), stoneMat);
  mBase.position.set(6.4, 2.0, 5.2);
  mBase.castShadow = true;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.85, 13.5, 12), stoneMat);
  shaft.position.set(6.4, 10.6, 5.2);
  shaft.castShadow = true;
  const serefe = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.88, 0.72, 12), trimMat);
  serefe.position.set(6.4, 14.1, 5.2);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.45, 12, 1, true), trimMat);
  rail.position.set(6.4, 14.65, 5.2);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.76, 4.4, 12), domeMat);
  cone.position.set(6.4, 19.3, 5.2);
  cone.castShadow = true;
  const mFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.1, 6), goldMat);
  mFinial.position.set(6.4, 21.8, 5.2);
  g.add(mBase, shaft, serefe, rail, cone, mFinial);

  const tag = createNameTagSprite('MAHALLE CAMİİ', '#064e3b', '#34d399');
  tag.position.set(0, 15.6, 0);
  tag.scale.set(3.4, 0.75, 1);
  g.add(tag);

  return g;
}

export function buildSimitCart(): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, 0.95);
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.2 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.82, roughness: 0.28 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.36, roughness: 0.1 });
  const simitMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.78, 0.9), redMat);
  body.position.y = 0.72;
  body.castShadow = true;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.62, 0.84), glassMat);
  glass.position.y = 1.42;
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 0.96), brassMat);
  topTrim.position.y = 1.76;

  // Stacked golden simits inside
  for (let s = 0; s < 5; s++) {
    const simit = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 7, 14), simitMat);
    simit.rotation.x = Math.PI / 2;
    simit.position.set(-0.4 + (s % 3) * 0.38, 1.2 + Math.floor(s / 3) * 0.1, (s % 2) * 0.15 - 0.08);
    g.add(simit);
  }

  // Wheels + push handle
  [-0.56, 0.56].forEach((wx) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 14), wheelMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.32, 0.46);
    const wh2 = wh.clone();
    wh2.position.z = -0.46;
    g.add(wh, wh2);
  });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 8), brassMat);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(0.95, 1.05, 0);
  g.add(body, glass, topTrim, handle);

  const sign = createNameTagSprite('ÇITIR SİMİT', '#7f1d1d', '#fbbf24');
  sign.position.y = 2.25;
  sign.scale.set(1.8, 0.42, 1);
  g.add(sign);
  return g;
}

export function buildMarketStall(colorHex = 0xe11d48): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.86 });
  const pole = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.4 });
  const canopy = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.72, side: THREE.DoubleSide });

  const table = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.55), wood);
  table.position.y = 0.88;
  table.castShadow = true;
  [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 0.1), wood);
    leg.position.set(lx, 0.44, lz);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 6), pole);
    p.position.set(lx, 1.72, lz);
    g.add(leg, p);
  });

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.08, 2.05), canopy);
  roof.position.y = 2.58;
  roof.rotation.x = 0.16;
  roof.castShadow = true;

  // Wooden crates with colorful produce
  const produceColors = [0xdc2626, 0x16a34a, 0xeab308, 0xf97316];
  for (let c = 0; c < 4; c++) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.56), wood);
    crate.position.set(-1.05 + c * 0.7, 1.04, 0.15);
    const pMat = new THREE.MeshStandardMaterial({ color: produceColors[c], roughness: 0.65 });
    for (let f = 0; f < 5; f++) {
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 7), pMat);
      fruit.position.set(-1.05 + c * 0.7 + ((f % 3) - 1) * 0.16, 1.18, 0.15 + (Math.floor(f / 3) - 0.5) * 0.18);
      g.add(fruit);
    }
    g.add(crate);
  }

  g.add(table, roof);
  return g;
}

export function buildBusStop(): THREE.Group {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.32, roughness: 0.12 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });

  const back = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.3, 0.08), glass);
  back.position.set(0, 1.25, -0.78);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 1.85), metal);
  roof.position.set(0, 2.48, 0);
  roof.castShadow = true;
  [-2.0, 2.0].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.48, 8), metal);
    post.position.set(px, 1.24, -0.78);
    g.add(post);
  });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 0.45), wood);
  bench.position.set(0, 0.52, -0.45);

  const dPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.0, 8), metal);
  dPole.position.set(2.55, 1.5, 0.35);
  const dSign = createNameTagSprite('D • DURAK', '#1d4ed8', '#93c5fd');
  dSign.position.set(2.55, 3.05, 0.35);
  dSign.scale.set(1.5, 0.42, 1);

  g.add(back, roof, bench, dPole, dSign);
  return g;
}

export function buildPlayground(): THREE.Group {
  const g = new THREE.Group();
  const metalBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.55, roughness: 0.35 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const red = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });

  // Soft rubber ground mat
  const mat = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 8.5),
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.92 })
  );
  mat.rotation.x = -Math.PI / 2;
  mat.position.y = 0.04;
  mat.receiveShadow = true;
  g.add(mat);

  // Slide (kaydırak)
  const plat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.15, 1.5), red);
  plat.position.set(-2.8, 1.85, 0);
  plat.castShadow = true;
  [[-3.45, -0.65], [-2.15, -0.65], [-3.45, 0.65], [-2.15, 0.65]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.12), metalBlue);
    leg.position.set(lx, 0.95, lz);
    g.add(leg);
  });
  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 3.6), yellow);
  chute.position.set(-2.8, 1.0, 2.05);
  chute.rotation.x = 0.5;
  chute.castShadow = true;
  g.add(plat, chute);

  // Swing set (salıncak)
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.4, 8), red);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(2.4, 2.85, 0);
  g.add(topBar);
  [-0.1, 4.9].forEach((sx) => {
    [-0.95, 0.95].forEach((sz) => {
      const aLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.1, 8), metalBlue);
      aLeg.position.set(sx === -0.1 ? 0.4 : 4.4, 1.48, sz * 0.55);
      aLeg.rotation.x = sz > 0 ? -0.34 : 0.34;
      g.add(aLeg);
    });
  });
  [1.7, 3.1].forEach((sx) => {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.15, 5), metalBlue);
    chain.position.set(sx - 0.25, 1.78, 0);
    const chain2 = chain.clone();
    chain2.position.x = sx + 0.25;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.26), wood);
    seat.position.set(sx, 0.72, 0);
    g.add(chain, chain2, seat);
  });

  const sign = createNameTagSprite('ÇOCUK PARKI', '#14532d', '#4ade80');
  sign.position.set(0, 3.9, -2.5);
  sign.scale.set(2.4, 0.52, 1);
  g.add(sign);
  return g;
}

export function buildSolarHeater(): THREE.Group {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.28 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
  const panelMat = new THREE.MeshStandardMaterial({ map: getSolarTex(), roughness: 0.2, metalness: 0.5 });

  // Water cylinder tank (güneş enerjisi deposu)
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 12), metal);
  tank.rotation.z = Math.PI / 2;
  tank.position.set(0, 1.65, -0.45);
  tank.castShadow = true;
  g.add(tank);

  // Two angled collector panels
  [-0.78, 0.78].forEach((px) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 1.95), panelMat);
    panel.position.set(px, 0.85, 0.35);
    panel.rotation.x = 0.55;
    g.add(panel);
  });

  // Frame legs
  [[-1.1, -0.55], [1.1, -0.55]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.08), frameMat);
    leg.position.set(lx, 0.72, lz);
    g.add(leg);
  });

  return g;
}

export function buildLaundryLine(length = 12): THREE.Group {
  const g = new THREE.Group();
  const rope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, length, 5),
    new THREE.MeshBasicMaterial({ color: 0x334155 })
  );
  rope.rotation.z = Math.PI / 2;
  g.add(rope);

  const colors = [0xf8fafc, 0x38bdf8, 0xf43f5e, 0xfbbf24, 0x22c55e, 0xc084fc];
  const count = Math.max(4, Math.floor(length / 1.9));
  for (let i = 0; i < count; i++) {
    const t = -length * 0.38 + (i / (count - 1)) * length * 0.76;
    const mat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.9, side: THREE.DoubleSide });
    const h = 0.65 + (i % 3) * 0.18;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.68, h, 0.05), mat);
    cloth.position.set(t, -h * 0.5 - 0.05, 0);
    cloth.rotation.x = (i % 2 === 0 ? 1 : -1) * 0.08;
    g.add(cloth);
  }
  return g;
}

export function buildShopInterior(shop: ShopPlacement): THREE.Group {
  const g = new THREE.Group();

  const floorColors: Record<string, number> = {
    bakkal: 0xd6d3d1,
    market: 0xe2e8f0,
    doritos_pizza: 0xfde68a,
    petshop: 0xd1fae5,
    berber: 0xcbd5e1,
    tamirci: 0x3f3f46,
    cicekci: 0xd9f99d,
    tasci: 0x78716c,
    kiyafetci: 0xf1f5f9,
    pedmic: 0x1e293b,
  };
  const wallColor = shop.id === 'pedmic' ? 0x0f172a : shop.id === 'tamirci' ? 0x27272a : new THREE.Color(shop.wallColor).getHex();
  const floorMat = new THREE.MeshStandardMaterial({ color: floorColors[shop.id] ?? 0xd6d3d1, roughness: 0.68 });
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: shop.awningColor, roughness: 0.6 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.28 });

  // Floor & walls (12 x 10 room matching house scale)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 10), floorMat);
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  g.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 4.4, 0.25), wallMat);
  backWall.position.set(0, 2.2, -5);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 10), wallMat);
  leftWall.position.set(-6, 2.2, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 10), wallMat);
  rightWall.position.set(6, 2.2, 0);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(12, 4.4, 0.25), wallMat);
  frontWall.position.set(0, 2.2, 5);
  g.add(backWall, leftWall, rightWall, frontWall);

  // Colored brand accent stripe along back wall
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.35, 0.08), trimMat);
  stripe.position.set(0, 3.6, -4.84);
  g.add(stripe);

  // Shop sign banner on back wall
  const signTex = createSignTexture(shop.title, shop.subtitle, shop.signBg, '#ffffff', shop.signAccent);
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.1, 0.1),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
  );
  signMesh.position.set(0, 2.95, -4.82);
  g.add(signMesh);

  // Exit door on front wall (+Z)
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 2.7, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  door.position.set(0, 1.35, 4.86);
  const exitTag = createNameTagSprite('ÇIKIŞ (E)', '#0f172a', '#f8fafc');
  exitTag.position.set(0, 3.15, 4.65);
  exitTag.scale.set(1.5, 0.4, 1);
  g.add(door, exitTag);

  // Main sales counter + register + glowing interaction ring
  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 1.15), woodMat);
  counter.position.set(0, 0.525, -2.0);
  counter.castShadow = true;
  counter.receiveShadow = true;
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(5.78, 0.1, 1.3),
    shop.id === 'pedmic' || shop.id === 'berber' ? metalMat : new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  counterTop.position.set(0, 1.08, -2.0);
  const reg = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.44, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 })
  );
  reg.position.set(1.65, 1.35, -1.95);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.18, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.04, -0.65);
  g.add(counter, counterTop, reg, ring);

  // Shopkeeper behind the counter (Hacite inside Petshop, esnaf inside others!)
  const keeper = buildCharacter({
    name: shop.id === 'petshop' ? 'Hacite ♥' : `${shop.title.split(' ')[0]} Ustası`,
    tagBg: shop.id === 'petshop' ? '#831843' : '#111827',
    tagBorder: shop.id === 'petshop' ? '#f472b6' : shop.signAccent,
    jacketColor: shop.id === 'petshop' ? 0xdb2777 : shop.awningColor,
    pantsColor: 0x1f2937,
    stripeColor: 0xf8fafc,
    hasApron: shop.id !== 'pedmic' && shop.id !== 'kiyafetci',
    apronColor: shop.id === 'petshop' ? 0xfce7f3 : 0xf8fafc,
    isFemale: shop.id === 'petshop' || shop.id === 'cicekci',
    hairStyle: shop.id === 'petshop' ? 'long' : shop.id === 'cicekci' ? 'bun' : 'quiff',
    hairColor: shop.id === 'petshop' ? 0x2c1810 : 0x1f2937,
    hasMustache: shop.id === 'bakkal' || shop.id === 'tamirci' || shop.id === 'tasci',
  });
  keeper.root.position.set(0, 0, -3.15);
  g.add(keeper.root);

  // Themed interior props!
  if (shop.id === 'bakkal' || shop.id === 'market') {
    const shelfColors = [0xef4444, 0xfacc15, 0x3b82f6, 0x22c55e, 0xf97316];
    [-4.9, 4.9].forEach((sx) => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.7, 5.2), metalMat);
      rack.position.set(sx, 1.35, -0.5);
      g.add(rack);
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 5; col++) {
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.42, 0.62),
            new THREE.MeshStandardMaterial({ color: shelfColors[(row + col) % shelfColors.length], roughness: 0.6 })
          );
          box.position.set(sx + (sx < 0 ? 0.35 : -0.35), 0.72 + row * 0.78, -2.3 + col * 0.9);
          g.add(box);
        }
      }
    });
    const fridge = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.4, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x0284c7, emissiveIntensity: 0.25, roughness: 0.2 })
    );
    fridge.position.set(-4.3, 1.2, -4.2);
    g.add(fridge);
  } else if (shop.id === 'doritos_pizza') {
    const oven = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.1, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 })
    );
    oven.position.set(-3.9, 1.05, -4.0);
    const fire = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.65, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    fire.position.set(-3.9, 1.05, -3.22);
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.75 });
    for (let i = 0; i < 4; i++) {
      const pbox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.11, 0.65), boxMat);
      pbox.position.set(-1.35, 1.18 + i * 0.12, -1.95);
      g.add(pbox);
    }
    const t1 = buildTeaTable();
    t1.position.set(3.8, 0, 1.2);
    g.add(oven, fire, t1);
  } else if (shop.id === 'petshop') {
    const cageColors = [0x38bdf8, 0xfbbf24, 0x34d399];
    [-4.6, 4.6].forEach((cx, side) => {
      for (let i = 0; i < 2; i++) {
        const stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), woodMat);
        stand.position.set(cx, 0.45, -1.8 + i * 2.2);
        const cage = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 1.15, 0.92),
          new THREE.MeshStandardMaterial({ color: cageColors[(side + i) % 3], wireframe: true })
        );
        cage.position.set(cx, 1.48, -1.8 + i * 2.2);
        const bird = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 8, 8),
          new THREE.MeshStandardMaterial({ color: i === 0 ? 0xfacc15 : 0x38bdf8 })
        );
        bird.position.set(cx, 1.35, -1.8 + i * 2.2);
        g.add(stand, cage, bird);
      }
    });
  } else if (shop.id === 'berber') {
    const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.95, roughness: 0.08 });
    [-3.2, 3.2].forEach((bx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.9, 0.08), mirrorMat);
      mirror.position.set(bx, 2.0, -4.82);
      const chair = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.15, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 })
      );
      chair.position.set(bx, 0.58, -3.45);
      g.add(mirror, chair);
    });
  } else if (shop.id === 'kiyafetci') {
    const shirtCols = [0xef4444, 0x3b82f6, 0xf8fafc, 0x18181b, 0x22c55e, 0xf59e0b];
    [-4.3, 4.3].forEach((rx, s) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 8), metalMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(rx, 2.1, -0.4);
      g.add(bar);
      for (let i = 0; i < 4; i++) {
        const garment = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.95, 0.14),
          new THREE.MeshStandardMaterial({ color: shirtCols[(s * 3 + i) % shirtCols.length], roughness: 0.8 })
        );
        garment.position.set(rx, 1.55, -1.7 + i * 0.9);
        g.add(garment);
      }
    });
  } else if (shop.id === 'pedmic') {
    [-3.6, 3.6].forEach((px) => {
      const table = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.92, 3.6),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.25, metalness: 0.6 })
      );
      table.position.set(px, 0.46, 0.2);
      g.add(table);
      for (let i = 0; i < 3; i++) {
        const phone = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.06, 0.46),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        phone.position.set(px, 0.96, -0.9 + i * 1.1);
        g.add(phone);
      }
    });
  } else if (shop.id === 'cicekci') {
    const flCols = [0xe11d48, 0xfacc15, 0xa855f7, 0xf472b6, 0x38bdf8];
    for (let i = 0; i < 6; i++) {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.24, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 })
      );
      const side = i < 3 ? -4.6 : 4.6;
      const z = -1.6 + (i % 3) * 1.75;
      pot.position.set(side, 0.275, z);
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45, 1),
        new THREE.MeshStandardMaterial({ color: flCols[i % flCols.length], roughness: 0.72 })
      );
      bush.position.set(side, 0.88, z);
      g.add(pot, bush);
    }
  } else if (shop.id === 'tamirci') {
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
    for (let i = 0; i < 4; i++) {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.16, 8, 14), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(-4.6, 0.16 + i * 0.28, -1.6);
      g.add(tire);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 3.8), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 }));
    bench.position.set(4.8, 0.475, -0.4);
    g.add(bench);
  } else if (shop.id === 'tasci') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.3, metalness: 0.1 });
    [-4.6, 4.6].forEach((mx) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 2.6), marbleMat);
      slab.position.set(mx, 1.1, -0.5);
      g.add(slab);
    });
  }

  // Bright warm interior ceiling light
  const roomLight = new THREE.PointLight(shop.id === 'pedmic' ? 0xdbeafe : 0xfff3d6, 32, 22, 1.1);
  roomLight.position.set(0, 3.9, -0.4);
  g.add(roomLight);

  return g;
}

export function buildSoccerField(): THREE.Group {
  const g = new THREE.Group();
  const turfA = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
  const turfB = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.9 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, polygonOffset: true, polygonOffsetFactor: -2 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
  const netMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true });

  // Striped artificial turf
  for (let i = 0; i < 6; i++) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(24, 2.8), i % 2 === 0 ? turfA : turfB);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(0, 0.04, -7.0 + i * 2.8);
    strip.receiveShadow = true;
    g.add(strip);
  }
  // White pitch markings
  const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 16.6), lineMat);
  centerLine.rotation.x = -Math.PI / 2;
  centerLine.position.y = 0.05;
  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.8, 24), lineMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.y = 0.05;
  g.add(centerLine, centerCircle);

  // Two goals at X = ±11.2
  [-11.2, 11.2].forEach((gx) => {
    const dir = gx < 0 ? -1 : 1;
    const goal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.3, 4.8), netMat);
    goal.position.set(gx + dir * 0.6, 1.15, 0);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 5.0), lineMat);
    bar.position.set(gx, 2.32, 0);
    g.add(goal, bar);
  });

  // Floodlight towers
  [[-12.2, -8.8], [12.2, -8.8], [-12.2, 8.8], [12.2, 8.8]].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 8.4, 8), poleMat);
    pole.position.set(px, 4.2, pz);
    pole.castShadow = true;
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.55, 0.35),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
    );
    lamp.position.set(px, 8.5, pz);
    g.add(pole, lamp);
  });

  const sign = createNameTagSprite('HIRTİSTAN HALI SAHA', '#14532d', '#4ade80');
  sign.position.set(0, 5.2, -9.2);
  sign.scale.set(3.8, 0.75, 1);
  g.add(sign);
  return g;
}

export function buildPondPier(): THREE.Group {
  const g = new THREE.Group();
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
  });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(15.5, 32), waterMat);
  pond.rotation.x = -Math.PI / 2;
  pond.position.y = 0.04;
  pond.name = 'lakeWater';
  g.add(pond);

  // Sandy shoreline ring
  const bank = new THREE.Mesh(
    new THREE.RingGeometry(15.2, 17.6, 32),
    new THREE.MeshStandardMaterial({ color: 0xc2b280, roughness: 0.94 })
  );
  bank.rotation.x = -Math.PI / 2;
  bank.position.y = 0.03;
  g.add(bank);

  // Wooden pier extending north from shoreline
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 12.5), woodMat);
  deck.position.set(0, 0.45, -9.6);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);
  [-1.7, 1.7].forEach((px) => {
    [-15, -11, -7, -4].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.4, 8), woodMat);
      post.position.set(px, 0.42, pz);
      g.add(post);
    });
  });

  // Glowing lanterns at pier tip
  [-1.6, 1.6].forEach((lx) => {
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    lantern.position.set(lx, 1.35, -4.1);
    g.add(lantern);
  });

  const sign = createNameTagSprite('GÖLET İSKELESİ', '#0c4a6e', '#38bdf8');
  sign.position.set(0, 3.6, -15.6);
  sign.scale.set(3.2, 0.7, 1);
  g.add(sign);
  return g;
}

export function buildIndustrialDepot(): THREE.Group {
  const g = new THREE.Group();
  const metalA = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65, metalness: 0.45 });
  const containerCols = [0xb91c1c, 0x0369a1, 0xd97706];

  const hall = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 10), metalA);
  hall.position.set(0, 3.1, -5);
  hall.castShadow = true;
  hall.receiveShadow = true;
  g.add(hall);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(16.6, 0.5, 10.6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
  );
  roof.position.set(0, 6.45, -5);
  g.add(roof);

  // Stacked shipping containers
  containerCols.forEach((c, i) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.5, 6.2),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.3 })
    );
    box.position.set(-5.2 + i * 5.2, 1.25, 4.4);
    box.castShadow = true;
    g.add(box);
  });

  const sign = createNameTagSprite('SANAYİ BÖLGESİ', '#1e293b', '#f59e0b');
  sign.position.set(0, 7.6, -0.2);
  sign.scale.set(3.6, 0.72, 1);
  g.add(sign);
  return g;
}

export function buildScenicOverlook(): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.88 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 13.0, 0.8, 12), stoneMat);
  base.position.y = 0.4;
  base.receiveShadow = true;
  g.add(base);

  const benchL = buildBench();
  benchL.position.set(-5.5, 0.8, 3.0);
  benchL.rotation.y = 0.4;
  const benchR = buildBench();
  benchR.position.set(5.5, 0.8, 3.0);
  benchR.rotation.y = -0.4;
  g.add(benchL, benchR);

  // Turkish-themed neighborhood flag pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 11, 8), railMat);
  pole.position.set(0, 6.2, -3.5);
  const flag = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.1, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 })
  );
  flag.position.set(1.75, 10.5, -3.5);
  flag.name = 'overlookFlag';
  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.08, 6, 16, Math.PI * 1.45),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  crescent.position.set(1.3, 10.5, -3.44);
  crescent.rotation.z = Math.PI * 0.28;
  g.add(pole, flag, crescent);

  const sign = createNameTagSprite('SEYİR TEPESİ', '#1e293b', '#f87171');
  sign.position.set(0, 4.4, 6.8);
  sign.scale.set(3.2, 0.68, 1);
  g.add(sign);
  return g;
}





