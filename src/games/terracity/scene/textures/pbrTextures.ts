import * as THREE from 'three';

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface PBRSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const textureCache = new Map<string, PBRSet | THREE.CanvasTexture>();

/** Texture herbe/sol réaliste nuancée avec micro-relief et variation de rugosité */
export function getGroundPBR(
  baseHex: string,
  secondaryHex: string,
  seed = 42
): PBRSet {
  const key = `ground:${baseHex}:${secondaryHex}:${seed}`;
  const cached = textureCache.get(key);
  if (cached && !(cached instanceof THREE.CanvasTexture)) return cached;

  const size = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const colCtx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext('2d')!;

  const [r1, g1, b1] = hexToRgb(baseHex);
  const [r2, g2, b2] = hexToRgb(secondaryHex);
  const rand = seededRand(seed);

  colCtx.fillStyle = baseHex;
  colCtx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);
  roughCtx.fillStyle = '#DCDCDC';
  roughCtx.fillRect(0, 0, size, size);

  // Larges taches organiques
  for (let i = 0; i < 420; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 10 + rand() * 38;
    const t = rand();
    const r = Math.round(r1 * t + r2 * (1 - t));
    const g = Math.round(g1 * t + g2 * (1 - t));
    const b = Math.round(b1 * t + b2 * (1 - t));
    colCtx.fillStyle = `rgba(${r},${g},${b},${0.16 + rand() * 0.22})`;
    colCtx.beginPath();
    colCtx.arc(x, y, rad, 0, Math.PI * 2);
    colCtx.fill();

    const bv = Math.round(110 + rand() * 45);
    bumpCtx.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
    bumpCtx.beginPath();
    bumpCtx.arc(x, y, rad * 0.7, 0, Math.PI * 2);
    bumpCtx.fill();
  }

  // Brins fins / micro-granulométrie
  for (let i = 0; i < 3600; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const bright = rand() > 0.5 ? 24 : -22;
    const r = Math.min(255, Math.max(0, r1 + bright));
    const g = Math.min(255, Math.max(0, g1 + bright));
    const b = Math.min(255, Math.max(0, b1 + bright * 0.6));
    colCtx.fillStyle = `rgba(${r},${g},${b},0.35)`;
    colCtx.fillRect(x, y, 2, 3);

    const rv = Math.round(200 + rand() * 48);
    roughCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    roughCtx.fillRect(x, y, 3, 3);
  }

  const set: PBRSet = {
    map: configureTexture(colCanvas, 28, 28, true),
    bumpMap: configureTexture(bumpCanvas, 28, 28, false),
    roughnessMap: configureTexture(roughCanvas, 28, 28, false),
  };
  textureCache.set(key, set);
  return set;
}

/** Texture asphalte réaliste avec grain minéral, traces d'usure et marquages blancs */
export function getAsphaltPBR(repeatX = 12, repeatY = 1, dashedCenter = true): PBRSet {
  const key = `asphalt:${repeatX}:${repeatY}:${dashedCenter}`;
  const cached = textureCache.get(key);
  if (cached && !(cached instanceof THREE.CanvasTexture)) return cached;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const rand = seededRand(101);
  ctx.fillStyle = '#363C45';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#CACACA';
  rCtx.fillRect(0, 0, size, size);

  // Traces d'usure de pneus
  ctx.fillStyle = 'rgba(20, 24, 30, 0.25)';
  ctx.fillRect(0, size * 0.24, size, size * 0.14);
  ctx.fillRect(0, size * 0.62, size, size * 0.14);

  // Grain minéral bitume
  for (let i = 0; i < 4200; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const lum = 44 + Math.round(rand() * 34);
    ctx.fillStyle = `rgb(${lum},${lum + 2},${lum + 5})`;
    ctx.fillRect(x, y, 2, 2);

    const bv = 95 + Math.round(rand() * 75);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);

    const rv = 175 + Math.round(rand() * 65);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 2, 2);
  }

  // Bordures blanches continues
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.fillRect(0, 12, size, 6);
  ctx.fillRect(0, size - 18, size, 6);

  if (dashedCenter) {
    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
    ctx.fillRect(28, size / 2 - 4, 88, 8);
    ctx.fillRect(160, size / 2 - 4, 72, 8);
  }

  const set: PBRSet = {
    map: configureTexture(colCanvas, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpCanvas, repeatX, repeatY, false),
    roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}

/** Texture béton architectural (trottoirs, socles, piles de pont, quais) */
export function getConcretePBR(repeatX = 4, repeatY = 4): PBRSet {
  const key = `concrete:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached && !(cached instanceof THREE.CanvasTexture)) return cached;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const rand = seededRand(202);
  ctx.fillStyle = '#C9CFD4';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#D5D5D5';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1800; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const lum = 180 + Math.round(rand() * 38);
    ctx.fillStyle = `rgba(${lum},${lum + 1},${lum + 2},0.3)`;
    ctx.fillRect(x, y, 3, 3);
    const bv = 100 + Math.round(rand() * 60);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.3)`;
    bCtx.fillRect(x, y, 3, 3);
  }

  // Joints de dalles béton
  ctx.strokeStyle = 'rgba(90, 98, 108, 0.35)';
  ctx.lineWidth = 2;
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 3;
  for (let p = 0; p < size; p += 64) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, size);
    bCtx.moveTo(0, p);
    bCtx.lineTo(size, p);
    bCtx.stroke();
  }

  const set: PBRSet = {
    map: configureTexture(colCanvas, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpCanvas, repeatX, repeatY, false),
    roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}

/** Texture façade vitrée moderne (gratte-ciel, bureaux, terminal aéroport) */
export function getGlassFacadePBR(tintHex = '#3D6282', litRatio = 0.28): PBRSet {
  const key = `glass:${tintHex}:${litRatio}`;
  const cached = textureCache.get(key);
  if (cached && !(cached instanceof THREE.CanvasTexture)) return cached;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const [tr, tg, tb] = hexToRgb(tintHex);
  const rand = seededRand(303);

  // Meneaux aluminium
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#D8D8D8';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 8;
  const cw = size / cols;
  const rh = size / rows;

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const lit = rand() < litRatio;
      const shade = 0.8 + rand() * 0.4;
      if (lit) {
        ctx.fillStyle = `rgba(253, 232, 180, ${0.78 + rand() * 0.2})`;
      } else {
        ctx.fillStyle = `rgb(${Math.round(tr * shade)},${Math.round(tg * shade)},${Math.round(tb * shade)})`;
      }
      ctx.fillRect(x * cw + 3, y * rh + 4, cw - 6, rh - 8);
      bCtx.fillStyle = '#404040';
      bCtx.fillRect(x * cw + 3, y * rh + 4, cw - 6, rh - 8);
      // Verre très lisse réfléchissant le ciel HDRI
      rCtx.fillStyle = '#1F1F1F';
      rCtx.fillRect(x * cw + 3, y * rh + 4, cw - 6, rh - 8);
    }
  }

  const set: PBRSet = {
    map: configureTexture(colCanvas, 1, 1, true),
    bumpMap: configureTexture(bumpCanvas, 1, 1, false),
    roughnessMap: configureTexture(roughCanvas, 1, 1, false),
  };
  textureCache.set(key, set);
  return set;
}

/** Texture façade résidentielle réaliste (enduit pierre chaude + fenêtres encadrées) */
export function getResidentialFacadePBR(wallHex = '#E5DED3'): PBRSet {
  const key = `res:${wallHex}`;
  const cached = textureCache.get(key);
  if (cached && !(cached instanceof THREE.CanvasTexture)) return cached;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const rand = seededRand(404);
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#B8B8B8';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#D8D8D8';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1200; i += 1) {
    ctx.fillStyle = `rgba(120,110,95,${rand() * 0.08})`;
    ctx.fillRect(rand() * size, rand() * size, 3, 3);
  }

  const cols = 4;
  const rows = 4;
  const cw = size / cols;
  const rh = size / rows;
  for (let y = 0; y < rows; y += 1) {
    // Bandeau béton inter-étage
    ctx.fillStyle = 'rgba(130, 125, 118, 0.35)';
    ctx.fillRect(0, y * rh, size, 4);
    for (let x = 0; x < cols; x += 1) {
      const wx = x * cw + 14;
      const wy = y * rh + 14;
      const ww = cw - 28;
      const wh = rh - 24;
      // Cadre
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
      // Vitrage sombre / chaud
      ctx.fillStyle = rand() < 0.25 ? '#F5DCA3' : '#2C4257';
      ctx.fillRect(wx, wy, ww, wh);
      bCtx.fillStyle = '#383838';
      bCtx.fillRect(wx, wy, ww, wh);
      rCtx.fillStyle = '#242424';
      rCtx.fillRect(wx, wy, ww, wh);
    }
  }

  const set: PBRSet = {
    map: configureTexture(colCanvas, 1, 1, true),
    bumpMap: configureTexture(bumpCanvas, 1, 1, false),
    roughnessMap: configureTexture(roughCanvas, 1, 1, false),
  };
  textureCache.set(key, set);
  return set;
}

/** Texture piste d'aéroport internationale avec seuils blanc "piano", axe central et bords */
export function getRunwayTexture(): THREE.CanvasTexture {
  const key = 'runway:main';
  const cached = textureCache.get(key);
  if (cached instanceof THREE.CanvasTexture) return cached;

  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(505);

  ctx.fillStyle = '#2B3038';
  ctx.fillRect(0, 0, w, h);

  // Grain bitume + traces de gomme au centre
  for (let i = 0; i < 6000; i += 1) {
    const lum = 36 + Math.round(rand() * 28);
    ctx.fillStyle = `rgb(${lum},${lum + 2},${lum + 4})`;
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }
  ctx.fillStyle = 'rgba(15, 18, 22, 0.45)';
  ctx.fillRect(140, 82, 220, 92);
  ctx.fillRect(w - 360, 82, 220, 92);

  // Lignes de rive blanches
  ctx.fillStyle = '#E5E9F0';
  ctx.fillRect(20, 14, w - 40, 8);
  ctx.fillRect(20, h - 22, w - 40, 8);

  // Seuils "piano"
  for (let i = 0; i < 6; i += 1) {
    const y = 34 + i * 34;
    ctx.fillRect(28, y, 64, 18);
    ctx.fillRect(w - 92, y, 64, 18);
  }

  // Axe discontinu
  for (let x = 135; x < w - 150; x += 72) {
    ctx.fillRect(x, h / 2 - 5, 42, 10);
  }

  const tex = configureTexture(canvas, 1, 1, true);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  textureCache.set(key, tex);
  return tex;
}

/** Normal map seamless pour ondulations réalistes d'eau */
export function getWaterNormalMap(): THREE.CanvasTexture {
  const key = 'water:normal';
  const cached = textureCache.get(key);
  if (cached instanceof THREE.CanvasTexture) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const nx =
        Math.sin(u * 4 + v * 2) * 0.45 +
        Math.cos(u * 7 - v * 5) * 0.3 +
        Math.sin(u * 11 + v * 9) * 0.2;
      const ny =
        Math.cos(v * 4 - u * 2) * 0.45 +
        Math.sin(v * 8 + u * 4) * 0.3 +
        Math.cos(v * 12 - u * 6) * 0.2;
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(128 + nx * 62);
      img.data[idx + 1] = Math.round(128 + ny * 62);
      img.data[idx + 2] = 240;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = configureTexture(canvas, 18, 12, false);
  textureCache.set(key, tex);
  return tex;
}
