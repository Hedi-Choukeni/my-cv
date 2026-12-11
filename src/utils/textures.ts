import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function getOrCreateTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
  srgb = true
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates a Sobel tangent-space Normal Map from a grayscale height canvas.
 */
function buildNormalFromHeightCanvas(
  key: string,
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d');
  const src = hCtx ? hCtx.getImageData(0, 0, w, h).data : new Uint8ClampedArray(w * h * 4);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const oCtx = outCanvas.getContext('2d');
  if (oCtx) {
    const out = oCtx.createImageData(w, h);
    const dst = out.data;

    const sample = (x: number, y: number) => {
      const wx = ((x % w) + w) % w;
      const wy = ((y % h) + h) % h;
      return src[(wy * w + wx) * 4] / 255;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const tl = sample(x - 1, y - 1);
        const t = sample(x, y - 1);
        const tr = sample(x + 1, y - 1);
        const l = sample(x - 1, y);
        const r = sample(x + 1, y);
        const bl = sample(x - 1, y + 1);
        const b = sample(x, y + 1);
        const br = sample(x + 1, y + 1);

        const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
        const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;

        let nx = -dX;
        let ny = -dY;
        let nz = 1.0;
        const len = Math.hypot(nx, ny, nz);
        nx /= len;
        ny /= len;
        nz /= len;

        const idx = (y * w + x) * 4;
        dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        dst[idx + 3] = 255;
      }
    }
    oCtx.putImageData(out, 0, 0);
  }

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function makeHeightCanvas(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, w, h);
  return c;
}

/**
 * Realistic natural European oak hardwood planks with grain, knots, bevel seams,
 * normal map, and subtle satin roughness map.
 */
export function getOakFloorPBR(): PbrTextureSet {
  const repeat: [number, number] = [4, 4];

  const map = getOrCreateTexture(
    'pbr-oak-albedo',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#9e744e';
      ctx.fillRect(0, 0, w, h);

      const plankRows = 8;
      const plankH = h / plankRows;
      for (let r = 0; r < plankRows; r++) {
        const y = r * plankH;
        const offset = (r % 2) * (w * 0.42);
        const cols = 3;
        const plankW = w / cols;

        for (let c = -1; c <= cols; c++) {
          const x = c * plankW + offset;
          const seed = r * 17 + c * 31;
          const tone = ((seed % 7) - 3) * 5;
          ctx.fillStyle = `rgb(${164 + tone}, ${121 + tone}, ${82 + Math.round(tone * 0.7)})`;
          ctx.fillRect(x + 1.5, y + 1.5, plankW - 3, plankH - 3);

          // Fine organic wood grain fibers
          for (let g = 0; g < 14; g++) {
            const gy = y + 4 + (g / 14) * (plankH - 8);
            const alpha = 0.06 + ((seed + g) % 4) * 0.025;
            ctx.strokeStyle =
              g % 3 === 0
                ? `rgba(74, 46, 22, ${alpha})`
                : `rgba(210, 170, 126, ${alpha * 0.7})`;
            ctx.lineWidth = 1 + (g % 2) * 0.6;
            ctx.beginPath();
            ctx.moveTo(x + 2, gy);
            ctx.bezierCurveTo(
              x + plankW * 0.32,
              gy + Math.sin(seed + g) * 3.5,
              x + plankW * 0.68,
              gy - Math.cos(seed + g) * 3.5,
              x + plankW - 2,
              gy
            );
            ctx.stroke();
          }
        }

        // Recessed bevel seam
        ctx.fillStyle = 'rgba(42, 24, 12, 0.52)';
        ctx.fillRect(0, y, w, 2.5);
      }
    },
    repeat,
    true
  );

  const heightCanvas = makeHeightCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 0, w, h);
    const plankRows = 8;
    const plankH = h / plankRows;
    for (let r = 0; r < plankRows; r++) {
      const y = r * plankH;
      for (let g = 0; g < 10; g++) {
        const gy = y + 5 + g * ((plankH - 10) / 10);
        ctx.strokeStyle = g % 2 === 0 ? 'rgba(90,90,90,0.18)' : 'rgba(220,220,220,0.12)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      ctx.fillStyle = '#242424';
      ctx.fillRect(0, y, w, 3);
    }
  });

  const normalMap = buildNormalFromHeightCanvas('pbr-oak-normal', heightCanvas, 2.1, repeat);

  const roughnessMap = getOrCreateTexture(
    'pbr-oak-roughness',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#7c7c7c'; // ~0.48 satin oil finish
      ctx.fillRect(0, 0, w, h);
      const plankRows = 8;
      const plankH = h / plankRows;
      for (let r = 0; r < plankRows; r++) {
        const y = r * plankH;
        const shade = 110 + ((r * 19) % 35);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(0, y + 3, w, plankH - 3);
        ctx.fillStyle = '#d8d8d8'; // matte seams
        ctx.fillRect(0, y, w, 3);
      }
    },
    repeat,
    false
  );

  return { map, normalMap, roughnessMap };
}

/**
 * Architectural poured concrete & subtle formwork texture with PBR normal & roughness maps.
 */
export function getArchitecturalConcretePBR(
  keySuffix = 'default',
  baseHex = '#dedad2',
  repeat: [number, number] = [3, 2]
): PbrTextureSet {
  const map = getOrCreateTexture(
    `pbr-concrete-albedo-${keySuffix}`,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);

      // Subtle mottled mineral aggregate variation
      for (let i = 0; i < 4200; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = 0.8 + Math.random() * 3.2;
        ctx.fillStyle =
          Math.random() > 0.5
            ? 'rgba(255, 255, 255, 0.08)'
            : 'rgba(65, 62, 56, 0.08)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle architectural panel joints
      ctx.strokeStyle = 'rgba(70, 66, 60, 0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h / 2 - 2);
      ctx.strokeRect(1, h / 2 + 1, w - 2, h / 2 - 2);
    },
    repeat,
    true
  );

  const heightCanvas = makeHeightCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      const v = 115 + Math.floor(Math.random() * 65);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.strokeStyle = '#3c3c3c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
  });

  const normalMap = buildNormalFromHeightCanvas(
    `pbr-concrete-normal-${keySuffix}`,
    heightCanvas,
    1.4,
    repeat
  );

  const roughnessMap = getOrCreateTexture(
    `pbr-concrete-roughness-${keySuffix}`,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#d4d4d4';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        const v = 185 + Math.floor(Math.random() * 55);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
    },
    repeat,
    false
  );

  return { map, normalMap, roughnessMap };
}

/**
 * Natural vertical cedar cladding slats for modern architectural walls & soffits.
 */
export function getCedarCladdingPBR(repeat: [number, number] = [3, 2]): PbrTextureSet {
  const map = getOrCreateTexture(
    'pbr-cedar-albedo',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#8d5b3a';
      ctx.fillRect(0, 0, w, h);
      const slats = 16;
      const slatW = w / slats;
      for (let s = 0; s < slats; s++) {
        const x = s * slatW;
        const delta = ((s * 13) % 5 - 2) * 7;
        ctx.fillStyle = `rgb(${152 + delta}, ${102 + Math.round(delta * 0.7)}, ${66 + Math.round(delta * 0.5)})`;
        ctx.fillRect(x + 2, 0, slatW - 4, h);

        // Vertical wood grain
        ctx.strokeStyle = 'rgba(54, 30, 16, 0.16)';
        ctx.lineWidth = 1;
        for (let g = 0; g < 4; g++) {
          const gx = x + 5 + g * ((slatW - 10) / 4);
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx + ((s % 2) * 2 - 1), h);
          ctx.stroke();
        }

        // Shadow gap between slats
        ctx.fillStyle = '#2d1c12';
        ctx.fillRect(x, 0, 3, h);
      }
    },
    repeat,
    true
  );

  const heightCanvas = makeHeightCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d0d0d0';
    ctx.fillRect(0, 0, w, h);
    const slats = 16;
    const slatW = w / slats;
    for (let s = 0; s < slats; s++) {
      ctx.fillStyle = '#181818';
      ctx.fillRect(s * slatW, 0, 4, h);
    }
  });

  const normalMap = buildNormalFromHeightCanvas('pbr-cedar-normal', heightCanvas, 2.4, repeat);

  const roughnessMap = getOrCreateTexture(
    'pbr-cedar-roughness',
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#b4b4b4';
      ctx.fillRect(0, 0, w, h);
    },
    repeat,
    false
  );

  return { map, normalMap, roughnessMap };
}

/**
 * Standing-seam dark architectural zinc roof texture with PBR normals.
 */
export function getArchitecturalRoofPBR(): PbrTextureSet {
  const repeat: [number, number] = [4, 3];

  const map = getOrCreateTexture(
    'pbr-roof-slate',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#333842';
      ctx.fillRect(0, 0, w, h);
      const seams = 12;
      const seamW = w / seams;
      for (let i = 0; i < seams; i++) {
        const x = i * seamW;
        const shade = 48 + ((i * 7) % 10);
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
        ctx.fillRect(x + 3, 0, seamW - 6, h);
        ctx.fillStyle = '#232730';
        ctx.fillRect(x, 0, 3, h);
      }
    },
    repeat,
    true
  );

  const heightCanvas = makeHeightCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    const seams = 12;
    const seamW = w / seams;
    for (let i = 0; i < seams; i++) {
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(i * seamW, 0, 3, h);
    }
  });

  const normalMap = buildNormalFromHeightCanvas('pbr-roof-normal', heightCanvas, 2.2, repeat);
  const roughnessMap = getOrCreateTexture(
    'pbr-roof-roughness',
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#8c8c8c';
      ctx.fillRect(0, 0, w, h);
    },
    repeat,
    false
  );

  return { map, normalMap, roughnessMap };
}

/**
 * Natural meadow lawn PBR map with rich grass blades, soil variation, and normal relief.
 */
export function getNaturalGrassPBR(): PbrTextureSet {
  const repeat: [number, number] = [10, 10];

  const map = getOrCreateTexture(
    'pbr-grass-albedo',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#4f7738';
      ctx.fillRect(0, 0, w, h);

      // Subtle organic soil & moss patches
      for (let i = 0; i < 40; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = 18 + Math.random() * 44;
        ctx.fillStyle =
          i % 3 === 0 ? 'rgba(65, 92, 42, 0.22)' : 'rgba(92, 134, 62, 0.2)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fine blades
      for (let i = 0; i < 3600; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const len = 3 + Math.random() * 7;
        const angle = (Math.random() - 0.5) * 0.9;
        ctx.strokeStyle =
          i % 4 === 0
            ? 'rgba(128, 166, 82, 0.35)'
            : i % 2 === 0
              ? 'rgba(68, 106, 46, 0.38)'
              : 'rgba(94, 138, 62, 0.35)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(angle) * len, y - Math.cos(angle) * len);
        ctx.stroke();
      }
    },
    repeat,
    true
  );

  const heightCanvas = makeHeightCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#686868';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) {
      const v = 90 + Math.floor(Math.random() * 140);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 3);
    }
  });

  const normalMap = buildNormalFromHeightCanvas('pbr-grass-normal', heightCanvas, 1.8, repeat);
  const roughnessMap = getOrCreateTexture(
    'pbr-grass-roughness',
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#e0e0e0';
      ctx.fillRect(0, 0, w, h);
    },
    repeat,
    false
  );

  return { map, normalMap, roughnessMap };
}

/**
 * Woven linen / textile PBR map for realistic soft bedding, curtains, and rugs.
 */
export function getWovenFabricPBR(
  keySuffix: string,
  baseHex: string,
  accentHex?: string,
  repeat: [number, number] = [4, 4]
): PbrTextureSet {
  const map = getOrCreateTexture(
    `pbr-fabric-albedo-${keySuffix}`,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let i = 0; i < w; i += 4) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }

      if (accentHex) {
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 10;
        ctx.strokeRect(18, 18, w - 36, h - 36);
      }
    },
    repeat,
    true
  );

  const heightCanvas = makeHeightCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b0b0b0';
    for (let y = 0; y < h; y += 4) {
      for (let x = (y % 8 === 0 ? 0 : 2); x < w; x += 4) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  });

  const normalMap = buildNormalFromHeightCanvas(
    `pbr-fabric-normal-${keySuffix}`,
    heightCanvas,
    1.1,
    repeat
  );

  const roughnessMap = getOrCreateTexture(
    `pbr-fabric-roughness-${keySuffix}`,
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#e8e8e8';
      ctx.fillRect(0, 0, w, h);
    },
    repeat,
    false
  );

  return { map, normalMap, roughnessMap };
}

export function getWoodFloorTexture(): THREE.CanvasTexture {
  return getOakFloorPBR().map;
}

export function getTerracottaRoofTexture(): THREE.CanvasTexture {
  return getArchitecturalRoofPBR().map;
}

export function getStuccoWallTexture(): THREE.CanvasTexture {
  return getArchitecturalConcretePBR('stucco', '#f2eee7', [3, 2]).map;
}

export function getGrassTexture(): THREE.CanvasTexture {
  return getNaturalGrassPBR().map;
}

export function getRugTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('modern-woven-rug', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e8dfd1';
    ctx.fillRect(0, 0, w, h);

    // Fine herringbone / bouclé weave
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 6) {
        ctx.fillStyle =
          (x + y) % 12 === 0
            ? 'rgba(130, 118, 102, 0.14)'
            : 'rgba(255, 252, 245, 0.22)';
        ctx.fillRect(x, y, 4, 2);
      }
    }

    // Minimalist architectural border lines
    ctx.strokeStyle = '#6f6558';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.strokeStyle = '#a89a86';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, w - 84, h - 84);
  });
}

export function getCodeScreenTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('code-screen-realistic', 512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, w, h);

    // Editor chrome
    ctx.fillStyle = '#161b22';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, 24, 92, h - 24);

    // Status bar
    ctx.fillStyle = '#1f6feb';
    ctx.fillRect(0, h - 16, w, 16);

    // Clean syntax tokens
    const colors = ['#79c0ff', '#d2a8ff', '#ffa657', '#7ee787', '#ff7b72', '#8b949e'];
    for (let row = 0; row < 15; row++) {
      const y = 38 + row * 17;
      const indent = (row % 4) * 14;
      let x = 110 + indent;
      const segs = 2 + (row % 3);
      for (let s = 0; s < segs; s++) {
        const segW = 24 + ((row * 19 + s * 29) % 64);
        ctx.fillStyle = colors[(row + s) % colors.length];
        ctx.fillRect(x, y, segW, 5);
        x += segW + 8;
      }
    }
  });
}

export function getGameEngineScreenTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('game-screen-realistic', 512, 320, (ctx, w, h) => {
    // Unreal Engine 5-inspired dark viewport UI
    ctx.fillStyle = '#14161a';
    ctx.fillRect(0, 0, w, h);

    const vpGrad = ctx.createLinearGradient(0, 28, 0, h - 48);
    vpGrad.addColorStop(0, '#334e68');
    vpGrad.addColorStop(0.55, '#627d98');
    vpGrad.addColorStop(1, '#1f2933');
    ctx.fillStyle = vpGrad;
    ctx.fillRect(76, 28, w - 178, h - 84);

    // Viewport terrain & lighting silhouette
    ctx.fillStyle = '#3e4c59';
    ctx.beginPath();
    ctx.moveTo(76, h - 56);
    ctx.lineTo(180, 148);
    ctx.lineTo(290, 165);
    ctx.lineTo(w - 102, 130);
    ctx.lineTo(w - 102, h - 56);
    ctx.closePath();
    ctx.fill();

    // Sun disc in viewport
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(310, 96, 18, 0, Math.PI * 2);
    ctx.fill();

    // Outliner & Details panels
    ctx.fillStyle = '#1c1f26';
    ctx.fillRect(0, 0, w, 28);
    ctx.fillRect(0, 28, 76, h - 28);
    ctx.fillRect(w - 102, 28, 102, h - 28);
    ctx.fillRect(76, h - 56, w - 178, 56);

    ctx.fillStyle = '#9aa5b1';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('UE5 VIEWPORT — CHASING GAME', 88, 18);
  });
}

export function getProjectMonitorTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('project-monitor-hedi-pro', 512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#141c2c';
    ctx.fillRect(0, 0, w, 44);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('HEDI CHOUKENI — PORTFOLIO SHOWCASE', 20, 28);

    const cards = [
      { x: 18, c1: '#0284c7', c2: '#1e3a8a', label: 'POULINA' },
      { x: 116, c1: '#6d28d9', c2: '#312e81', label: 'ONCE' },
      { x: 214, c1: '#059669', c2: '#0f766e', label: 'DINERI' },
      { x: 312, c1: '#d97706', c2: '#9a3412', label: 'CHASING' },
      { x: 410, c1: '#be185d', c2: '#831843', label: 'LUCA' },
    ];
    for (const card of cards) {
      ctx.fillStyle = '#182235';
      ctx.beginPath();
      ctx.roundRect(card.x, 66, 86, 226, 8);
      ctx.fill();

      const g = ctx.createLinearGradient(card.x, 66, card.x + 86, 166);
      g.addColorStop(0, card.c1);
      g.addColorStop(1, card.c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(card.x + 7, 74, 72, 92, 6);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(card.label, card.x + 10, 192);

      ctx.fillStyle = '#64748b';
      ctx.fillRect(card.x + 10, 206, 62, 6);
      ctx.fillRect(card.x + 10, 220, 46, 6);
    }
  });
}

export function getPosterTexture(
  key: string,
  bgTop: string,
  bgBottom: string,
  accent: string,
  title: string,
  motif: 'planet' | 'code' | 'controller' | 'mountains' | 'ai' | 'web'
): THREE.CanvasTexture {
  return getOrCreateTexture(`poster-pro-${key}`, 256, 340, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Clean gallery matte border
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    if (motif === 'planet') {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.42, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.42, 78, 18, -0.25, 0, Math.PI * 2);
      ctx.stroke();
    } else if (motif === 'code') {
      ctx.fillStyle = accent;
      ctx.font = 'bold 58px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('</>', w / 2, h * 0.46);
    } else if (motif === 'controller') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(w / 2 - 54, h * 0.34, 108, 58, 26);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w / 2 - 24, h * 0.43, 8, 0, Math.PI * 2);
      ctx.arc(w / 2 + 24, h * 0.41, 6, 0, Math.PI * 2);
      ctx.arc(w / 2 + 36, h * 0.46, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === 'ai') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      const nodes = [
        [w * 0.32, h * 0.32],
        [w * 0.68, h * 0.32],
        [w * 0.5, h * 0.46],
        [w * 0.32, h * 0.58],
        [w * 0.68, h * 0.58],
      ];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          ctx.beginPath();
          ctx.moveTo(nodes[i][0], nodes[i][1]);
          ctx.lineTo(nodes[j][0], nodes[j][1]);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#ffffff';
      for (const [nx, ny] of nodes) {
        ctx.beginPath();
        ctx.arc(nx, ny, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (motif === 'web') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(w * 0.2, h * 0.27, w * 0.6, h * 0.36, 10);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillRect(w * 0.25, h * 0.35, w * 0.5, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(w * 0.25, h * 0.43, w * 0.22, 38);
      ctx.fillRect(w * 0.52, h * 0.43, w * 0.23, 38);
    } else {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(w * 0.65, h * 0.28, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(28, h * 0.64);
      ctx.lineTo(w * 0.44, h * 0.34);
      ctx.lineTo(w * 0.72, h * 0.64);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, h - 46);
  });
}

export function disposeAllCachedTextures(): void {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}
