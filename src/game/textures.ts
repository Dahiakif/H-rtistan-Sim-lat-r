import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 4
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createAsphaltTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#282c33';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle aggregate grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 26 + Math.floor(Math.random() * 42);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle worn tire track bands
  ctx.fillStyle = 'rgba(200,205,215,0.045)';
  ctx.fillRect(42, 0, 34, 256);
  ctx.fillRect(180, 0, 34, 256);
  // Weathered tar repair patch
  ctx.fillStyle = 'rgba(14,16,20,0.34)';
  ctx.fillRect(108, 62, 54, 42);
  // Hairline crack
  ctx.strokeStyle = 'rgba(12,14,18,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(22, 180);
  ctx.lineTo(54, 196);
  ctx.lineTo(84, 188);
  ctx.lineTo(116, 212);
  ctx.stroke();
  return finalizeTexture(c, repeatX, repeatY);
}

export function createSidewalkTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b9b4a8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#8b8578';
  ctx.lineWidth = 3;
  const step = 64;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const tint = 172 + Math.floor(Math.random() * 22);
      ctx.fillStyle = `rgb(${tint},${tint - 5},${tint - 14})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctx.strokeRect(x, y, step, step);
    }
  }
  return finalizeTexture(c, repeatX, repeatY);
}

export function createCobbleTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#736c61';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = r * rh;
      const warm = 148 + Math.floor(Math.random() * 44);
      const shift = Math.floor(Math.random() * 14) - 7;
      ctx.fillStyle = `rgb(${warm + shift},${warm - 9 + shift},${warm - 22})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      // Subtle top bevel highlight
      ctx.fillStyle = 'rgba(255,250,240,0.12)';
      ctx.fillRect(x + 2, y + 2, cw - 4, 3);
    }
  }
  return finalizeTexture(c, repeatX, repeatY);
}

export function createGrassTexture(repeatX = 12, repeatY = 12): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#486a37';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle dry soil & sunlit clover patches
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(116,96,62,0.14)' : 'rgba(98,138,62,0.16)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 12 + Math.random() * 26, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const g = 88 + Math.floor(Math.random() * 58);
    const r = Math.floor(g * 0.72);
    const b = Math.floor(g * 0.42);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, y, 2, 4);
  }
  return finalizeTexture(c, repeatX, repeatY);
}

export function createBuildingFacadeTexture(baseHex: string, floors = 3): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  // subtle plaster grain + vertical weathering streaks
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    ctx.fillRect(Math.random() * 256, 0, 8 + Math.random() * 14, 256);
  }
  // cornices
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  const fh = 256 / floors;
  for (let f = 1; f < floors; f++) {
    ctx.fillRect(0, f * fh - 4, 256, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, f * fh - 6, 256, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
  }
  // recessed Turkish apartment windows (mix of daylight reflective & warm subtle interiors)
  const cols = 3;
  const cw = 256 / cols;
  for (let f = 0; f < floors; f++) {
    for (let col = 0; col < cols; col++) {
      const wx = col * cw + 22;
      const wy = f * fh + 20;
      const ww = cw - 44;
      const wh = fh - 42;
      // shadow under sill
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(wx - 2, wy + wh + 5, ww + 4, 5);
      // outer sill
      ctx.fillStyle = 'rgba(245,245,240,0.82)';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 8);
      // glass
      const litWarm = (f + col) % 4 === 1;
      const grad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      if (litWarm) {
        grad.addColorStop(0, '#5c4b32');
        grad.addColorStop(0.55, '#3b3326');
        grad.addColorStop(1, '#7c623d');
      } else {
        grad.addColorStop(0, '#365878');
        grad.addColorStop(0.45, '#1b2d42');
        grad.addColorStop(1, '#4b6e90');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);
      // soft diagonal glass glint
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(wx + 4, wy + wh);
      ctx.lineTo(wx + ww * 0.55, wy);
      ctx.lineTo(wx + ww * 0.72, wy);
      ctx.lineTo(wx + ww * 0.25, wy + wh);
      ctx.closePath();
      ctx.fill();
      // curtain hint
      ctx.fillStyle = 'rgba(245,240,232,0.22)';
      ctx.fillRect(wx, wy, ww * 0.22, wh);
      // mullion
      ctx.fillStyle = 'rgba(245,245,240,0.85)';
      ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
      ctx.fillRect(wx, wy + wh * 0.45, ww, 3);
    }
  }
  return finalizeTexture(c, 1, 1);
}

export function createSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  fgHex = '#ffffff',
  accentHex = '#f59e0b'
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 144);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 144);
  // trim border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 128);
  // title
  ctx.fillStyle = fgHex;
  ctx.font = 'bold 54px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 58 : 74, 464);
  if (subtitle) {
    ctx.fillStyle = accentHex;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, 256, 108, 464);
  }
  return finalizeTexture(c, 1, 1);
}

export function createRugTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#8b1d1d';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#f5c26b';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 220, 220);
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 6;
  ctx.strokeRect(38, 38, 180, 180);
  // Anatolian diamond medallion
  ctx.fillStyle = '#1e3a5f';
  ctx.beginPath();
  ctx.moveTo(128, 56);
  ctx.lineTo(192, 128);
  ctx.lineTo(128, 200);
  ctx.lineTo(64, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5c26b';
  ctx.beginPath();
  ctx.moveTo(128, 82);
  ctx.lineTo(166, 128);
  ctx.lineTo(128, 174);
  ctx.lineTo(90, 128);
  ctx.closePath();
  ctx.fill();
  return finalizeTexture(c, 1, 1);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.52)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.2)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createNameTagSprite(text: string, bgHex = '#111827', borderHex = '#f59e0b'): THREE.Sprite {
  const [c, ctx] = makeCanvas(320, 72);
  ctx.fillStyle = bgHex;
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.roundRect(10, 10, 300, 52, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 160, 37, 276);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.8, 0.64, 1);
  sprite.renderOrder = 10;
  return sprite;
}

export function createStripedAwningTexture(colorHex: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  const stripes = 8;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorHex : '#f5f0e6';
    ctx.fillRect(i * sw, 0, sw, 128);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 108, 256, 20);
  return finalizeTexture(c, 1, 1);
}

export function createSkyGradientTexture(
  topHex: string,
  midHex: string,
  horizonHex: string
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(16, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.55, midHex);
  grad.addColorStop(1, horizonHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createWatermelonTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#4ade80';
  for (let i = 0; i < 8; i++) {
    const x = i * 16;
    ctx.beginPath();
    ctx.moveTo(x + 2, 0);
    ctx.quadraticCurveTo(x + 10, 40, x + 2, 64);
    ctx.quadraticCurveTo(x - 2, 96, x + 4, 128);
    ctx.lineTo(x + 9, 128);
    ctx.quadraticCurveTo(x + 3, 96, x + 7, 64);
    ctx.quadraticCurveTo(x + 15, 40, x + 7, 0);
    ctx.closePath();
    ctx.fill();
  }
  return finalizeTexture(c, 1, 1);
}

export function createBarberPoleTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 128, 128);
  const colors = ['#dc2626', '#1d4ed8'];
  for (let i = -4; i < 8; i++) {
    ctx.strokeStyle = colors[Math.abs(i) % 2];
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(i * 32, 0);
    ctx.lineTo(i * 32 + 128, 128);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, 1);
}

export function createCourtTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 384);
  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(0, 0, 256, 384);
  // Inner paint areas
  ctx.fillStyle = '#b45309';
  ctx.fillRect(78, 16, 100, 72);
  ctx.fillRect(78, 296, 100, 72);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 16, 232, 352);
  // Center line & circle
  ctx.beginPath();
  ctx.moveTo(12, 192);
  ctx.lineTo(244, 192);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 192, 36, 0, Math.PI * 2);
  ctx.stroke();
  // Keys
  ctx.strokeRect(78, 16, 100, 72);
  ctx.strokeRect(78, 296, 100, 72);
  // 3-point arcs
  ctx.beginPath();
  ctx.arc(128, 52, 86, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 332, 86, Math.PI + 0.15, Math.PI * 2 - 0.15);
  ctx.stroke();
  return finalizeTexture(c, 1, 1);
}

export function createBillboardTexture(
  brand: string,
  tagline: string,
  bgHex: string,
  accentHex: string
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 192);
  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, bgHex);
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 176);
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 64px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(brand, 256, 78, 460);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(tagline, 256, 138, 460);
  return finalizeTexture(c, 1, 1);
}

export function createFleeceFabricTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Neutral bright base so material.color tints it accurately!
  ctx.fillStyle = '#ececec';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle cotton/fleece micro-weave grain
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 212 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Gentle vertical fabric fold shading
  const fold = ctx.createLinearGradient(0, 0, 256, 0);
  fold.addColorStop(0, 'rgba(0,0,0,0.14)');
  fold.addColorStop(0.22, 'rgba(255,255,255,0.06)');
  fold.addColorStop(0.5, 'rgba(0,0,0,0.03)');
  fold.addColorStop(0.78, 'rgba(255,255,255,0.06)');
  fold.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = fold;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle horizontal hem & pocket stitch lines
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(0, 224);
  ctx.lineTo(256, 224);
  ctx.stroke();
  return finalizeTexture(c, 1, 1);
}

export function createSneakerTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#fafaf9';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle tumbled leather grain
  for (let i = 0; i < 1800; i++) {
    const v = 230 + Math.floor(Math.random() * 25);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  // Soft panel overlay shading & crisp stitching
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 28, 220, 198);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(26, 36, 204, 182);
  ctx.setLineDash([]);
  // Subtle side overlay accent wave
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(14, 150);
  ctx.quadraticCurveTo(128, 125, 242, 165);
  ctx.lineTo(242, 182);
  ctx.quadraticCurveTo(128, 148, 14, 168);
  ctx.closePath();
  ctx.fill();
  // Toe box perforation dots
  ctx.fillStyle = '#64748b';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      ctx.beginPath();
      ctx.arc(82 + col * 23, 194 + row * 12, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lace eyelets + crisp crisscross sneaker laces
  for (let i = 0; i < 4; i++) {
    const ly = 64 + i * 24;
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(74, ly, 4.5, 0, Math.PI * 2);
    ctx.arc(182, ly + 10, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(76, ly);
    ctx.lineTo(180, ly + 10);
    ctx.moveTo(180, ly);
    ctx.lineTo(76, ly + 10);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(76, ly);
    ctx.lineTo(180, ly + 10);
    ctx.moveTo(180, ly);
    ctx.lineTo(76, ly + 10);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, 1);
}

export function createHairCurlTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#cfcfcf';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 480; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 6 + Math.random() * 11;
    const shade = 110 + Math.floor(Math.random() * 125);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // Crisp curl highlight rim
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, -0.6, 1.8);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, 1);
}

export function createSkinTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Neutral bright base so material.color tints every skin tone faithfully
  ctx.fillStyle = '#f6ece6';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle organic skin tone variation (warm micro-mottling)
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(218,162,135,0.06)' : 'rgba(255,248,242,0.08)';
    ctx.fillRect(x, y, 4, 4);
  }
  // Very subtle forehead/chin gradient depth
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.06)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(130,72,48,0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return finalizeTexture(c, 1, 1);
}

export function createRoofTileTexture(baseHex = '#a83e22'): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw;
      const y = r * rh;
      ctx.fillStyle = (r + col) % 2 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,215,180,0.09)';
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 5);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x, y + rh - 4, cw, 4);
    }
  }
  return finalizeTexture(c, 2, 2);
}

export function createSolarPanelTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#0f294a';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 128; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, 1);
}

export function createApronStripeTexture(colorHex = '#991b1b'): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let x = 0; x < 128; x += 16) {
    ctx.fillRect(x, 0, 5, 128);
  }
  return finalizeTexture(c, 1, 1);
}

export function createLightPoolTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,224,140,0.72)');
  grad.addColorStop(0.45, 'rgba(255,196,95,0.28)');
  grad.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
