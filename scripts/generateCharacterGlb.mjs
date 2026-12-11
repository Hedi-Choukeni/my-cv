import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// ============================================================================
// 1. Minimal Node PNG + OffscreenCanvas Polyfill for GLTFExporter Texture Embed
// ============================================================================
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodeRgbaToPngBuffer(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 6 });

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

class NodeOffscreenCanvas {
  constructor(width, height, rgbaBuffer) {
    this._width = width;
    this._height = height;
    this._rgba = rgbaBuffer ?? Buffer.alloc(width * height * 4);
  }
  get width() {
    return this._width;
  }
  set width(w) {
    this._width = w;
    this._rgba = Buffer.alloc(this._width * this._height * 4);
  }
  get height() {
    return this._height;
  }
  set height(h) {
    this._height = h;
    this._rgba = Buffer.alloc(this._width * this._height * 4);
  }
  getContext() {
    const self = this;
    let flipY = false;
    return {
      fillStyle: '#000000',
      translate() {},
      scale(_sx, sy) {
        if (sy < 0) flipY = !flipY;
      },
      fillRect(x, y, w, h) {
        const hex = this.fillStyle.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16) || 0;
        const g = parseInt(hex.slice(2, 4), 16) || 0;
        const b = parseInt(hex.slice(4, 6), 16) || 0;
        for (let py = Math.max(0, y); py < Math.min(self._height, y + h); py++) {
          for (let px = Math.max(0, x); px < Math.min(self._width, x + w); px++) {
            const i = (py * self._width + px) * 4;
            self._rgba[i] = r;
            self._rgba[i + 1] = g;
            self._rgba[i + 2] = b;
            self._rgba[i + 3] = 255;
          }
        }
      },
      getImageData() {
        return {
          width: self._width,
          height: self._height,
          data: new Uint8ClampedArray(self._rgba),
        };
      },
      putImageData(imgData) {
        self._rgba = Buffer.from(imgData.data);
      },
      drawImage(srcCanvas) {
        if (!srcCanvas || !srcCanvas._rgba) return;
        if (!flipY) {
          self._rgba = Buffer.from(srcCanvas._rgba);
          return;
        }
        const stride = self._width * 4;
        const out = Buffer.alloc(self._rgba.length);
        for (let y = 0; y < self._height; y++) {
          const srcRow = (self._height - 1 - y) * stride;
          srcCanvas._rgba.copy(out, y * stride, srcRow, srcRow + stride);
        }
        self._rgba = out;
      },
    };
  }
  convertToBlob() {
    const png = encodeRgbaToPngBuffer(this._width, this._height, this._rgba);
    return Promise.resolve(new Blob([png], { type: 'image/png' }));
  }
}

globalThis.OffscreenCanvas = NodeOffscreenCanvas;
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class NodeFileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        this.onloadend?.({ target: this });
        this.onload?.({ target: this });
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64');
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
        this.onloadend?.({ target: this });
        this.onload?.({ target: this });
      });
    }
  };
}

// ============================================================================
// 2. High-Detail Procedural PBR Texture Generators
// ============================================================================
function hash2d(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function createPbrTextureSet(width, height, pixelGen, repeat = [1, 1], normalStrength = 1.8) {
  const albedo = Buffer.alloc(width * height * 4);
  const heightMap = new Float32Array(width * height);
  const rough = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p = pixelGen(x, y, width, height);
      const o = idx * 4;
      albedo[o] = Math.max(0, Math.min(255, Math.round(p.r)));
      albedo[o + 1] = Math.max(0, Math.min(255, Math.round(p.g)));
      albedo[o + 2] = Math.max(0, Math.min(255, Math.round(p.b)));
      albedo[o + 3] = 255;

      heightMap[idx] = p.h;
      const rv = Math.max(0, Math.min(255, Math.round(p.rough * 255)));
      rough[o] = rv;
      rough[o + 1] = rv;
      rough[o + 2] = rv;
      rough[o + 3] = 255;
    }
  }

  const normal = Buffer.alloc(width * height * 4);
  const sampleH = (x, y) => heightMap[((y + height) % height) * width + ((x + width) % width)];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * normalStrength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * normalStrength;
      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;

      const o = (y * width + x) * 4;
      normal[o] = Math.round((nx * 0.5 + 0.5) * 255);
      normal[o + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normal[o + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normal[o + 3] = 255;
    }
  }

  const wrapTex = (buf, srgb) => {
    const canvas = new NodeOffscreenCanvas(width, height, buf);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: wrapTex(albedo, true),
    normalMap: wrapTex(normal, false),
    roughnessMap: wrapTex(rough, false),
  };
}

// ============================================================================
// 3. 21-Bone Humanoid Skeleton (+Z Forward, Feet Flush at y = 0)
// ============================================================================
function buildHumanoidSkeleton() {
  const bones = {};
  const makeBone = (name, pos, parent) => {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(pos[0], pos[1], pos[2]);
    if (parent) parent.add(b);
    bones[name] = b;
    return b;
  };

  const hips = makeBone('Hips', [0, 0.93, 0], null);
  const spine = makeBone('Spine', [0, 0.14, 0], hips);
  const chest = makeBone('Chest', [0, 0.19, 0], spine);
  const neck = makeBone('Neck', [0, 0.21, 0], chest);
  makeBone('Head', [0, 0.1, 0.01], neck);

  const lShoulder = makeBone('LeftShoulder', [0.06, 0.16, 0], chest);
  const lArm = makeBone('LeftArm', [0.135, -0.02, 0], lShoulder);
  const lForeArm = makeBone('LeftForeArm', [0, -0.27, 0], lArm);
  makeBone('LeftHand', [0, -0.24, 0], lForeArm);

  const rShoulder = makeBone('RightShoulder', [-0.06, 0.16, 0], chest);
  const rArm = makeBone('RightArm', [-0.135, -0.02, 0], rShoulder);
  const rForeArm = makeBone('RightForeArm', [0, -0.27, 0], rArm);
  makeBone('RightHand', [0, -0.24, 0], rForeArm);

  const lUpLeg = makeBone('LeftUpLeg', [0.098, -0.03, 0], hips);
  const lLeg = makeBone('LeftLeg', [0, -0.41, 0], lUpLeg);
  const lFoot = makeBone('LeftFoot', [0, -0.4, 0], lLeg);
  makeBone('LeftToeBase', [0, -0.06, 0.11], lFoot);

  const rUpLeg = makeBone('RightUpLeg', [-0.098, -0.03, 0], hips);
  const rLeg = makeBone('RightLeg', [0, -0.41, 0], rUpLeg);
  const rFoot = makeBone('RightFoot', [0, -0.4, 0], rLeg);
  makeBone('RightToeBase', [0, -0.06, 0.11], rFoot);

  const boneList = Object.values(bones);
  const boneIndexMap = new Map(boneList.map((b, i) => [b.name, i]));
  hips.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(boneList);
  skeleton.calculateInverses();

  return { hips, bones, boneList, boneIndexMap, skeleton };
}

// ============================================================================
// 4. Outward-Facing Seamless Skinned Mesh Lofting Builder
//    - UV seam placed at BACK (theta = PI) so front face/torso is 100% seamless
//    - Seam normals welded across s=0 and s=radialSegments
//    - Proper CCW outward triangle winding: (a, b, c) and (b, d, c)
// ============================================================================
function buildLoftedSkinnedGeometry(
  sections,
  radialSegments,
  boneIndexMap,
  capBottom = false,
  capTop = false
) {
  const positions = [];
  const uvs = [];
  const skinIndices = [];
  const skinWeights = [];
  const indices = [];

  const ringCount = sections.length;

  for (let r = 0; r < ringCount; r++) {
    const sec = sections[r];
    const v = r / Math.max(1, ringCount - 1);

    const sortedW = [...sec.weights].sort((a, b) => b.w - a.w).slice(0, 4);
    const totalW = sortedW.reduce((acc, item) => acc + item.w, 0) || 1;
    const bi = [0, 0, 0, 0];
    const bw = [0, 0, 0, 0];
    sortedW.forEach((item, k) => {
      bi[k] = boneIndexMap.get(item.bone) ?? 0;
      bw[k] = item.w / totalW;
    });

    for (let s = 0; s <= radialSegments; s++) {
      const u = s / radialSegments;
      // Start theta at PI (-Z back) so u=0.5 is 0 (+Z front face)
      const theta = Math.PI + u * Math.PI * 2;
      const mod = sec.mod ? sec.mod(theta) : { drx: 1, drz: 1, dx: 0, dy: 0, dz: 0 };

      const x = (sec.cx || 0) + Math.sin(theta) * sec.rx * (mod.drx ?? 1) + (mod.dx ?? 0);
      const z = (sec.cz || 0) + Math.cos(theta) * sec.rz * (mod.drz ?? 1) + (mod.dz ?? 0);
      const y = sec.y + (mod.dy ?? 0);

      positions.push(x, y, z);
      uvs.push(u, v);
      skinIndices.push(bi[0], bi[1], bi[2], bi[3]);
      skinWeights.push(bw[0], bw[1], bw[2], bw[3]);
    }
  }

  const stride = radialSegments + 1;
  for (let r = 0; r < ringCount - 1; r++) {
    for (let s = 0; s < radialSegments; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      // Outward CCW winding when theta increases +X -> +Z -> -X and r increases +Y
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  if (capBottom && ringCount > 0) {
    const s0 = sections[0];
    const centerIdx = positions.length / 3;
    positions.push(s0.cx || 0, s0.y, s0.cz || 0);
    uvs.push(0.5, 0);
    skinIndices.push(skinIndices[0], skinIndices[1], skinIndices[2], skinIndices[3]);
    skinWeights.push(skinWeights[0], skinWeights[1], skinWeights[2], skinWeights[3]);
    for (let s = 0; s < radialSegments; s++) {
      indices.push(centerIdx, s + 1, s);
    }
  }

  if (capTop && ringCount > 0) {
    const lastSec = sections[ringCount - 1];
    const lastStart = (ringCount - 1) * stride;
    const centerIdx = positions.length / 3;
    positions.push(lastSec.cx || 0, lastSec.y, lastSec.cz || 0);
    uvs.push(0.5, 1);
    const o = lastStart * 4;
    skinIndices.push(skinIndices[o], skinIndices[o + 1], skinIndices[o + 2], skinIndices[o + 3]);
    skinWeights.push(skinWeights[o], skinWeights[o + 1], skinWeights[o + 2], skinWeights[o + 3]);
    for (let s = 0; s < radialSegments; s++) {
      indices.push(centerIdx, lastStart + s, lastStart + s + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Weld seam normals across s=0 and s=radialSegments so shading is 100% continuous
  const normAttr = geo.attributes.normal;
  for (let r = 0; r < ringCount; r++) {
    const i0 = r * stride;
    const iN = r * stride + radialSegments;
    const nx = normAttr.getX(i0) + normAttr.getX(iN);
    const ny = normAttr.getY(i0) + normAttr.getY(iN);
    const nz = normAttr.getZ(i0) + normAttr.getZ(iN);
    const len = Math.hypot(nx, ny, nz) || 1;
    normAttr.setXYZ(i0, nx / len, ny / len, nz / len);
    normAttr.setXYZ(iN, nx / len, ny / len, nz / len);
  }
  normAttr.needsUpdate = true;

  return geo;
}

function bindStaticGeo(geo, boneWeights, boneIndexMap) {
  const count = geo.attributes.position.count;
  const si = new Uint16Array(count * 4);
  const sw = new Float32Array(count * 4);
  const sorted = [...boneWeights].sort((a, b) => b.w - a.w).slice(0, 4);
  const total = sorted.reduce((acc, x) => acc + x.w, 0) || 1;

  const bi = [0, 0, 0, 0];
  const bw = [0, 0, 0, 0];
  sorted.forEach((item, k) => {
    bi[k] = boneIndexMap.get(item.bone) ?? 0;
    bw[k] = item.w / total;
  });

  for (let i = 0; i < count; i++) {
    const o = i * 4;
    si[o] = bi[0];
    si[o + 1] = bi[1];
    si[o + 2] = bi[2];
    si[o + 3] = bi[3];
    sw[o] = bw[0];
    sw[o + 1] = bw[1];
    sw[o + 2] = bw[2];
    sw[o + 3] = bw[3];
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  return geo;
}

function makeBoundBox(size, pos, rot, boneWeights, boneIndexMap) {
  const geo = new THREE.BoxGeometry(size[0], size[1], size[2], 2, 2, 2);
  if (rot) {
    geo.rotateX(rot[0]);
    geo.rotateY(rot[1]);
    geo.rotateZ(rot[2]);
  }
  geo.translate(pos[0], pos[1], pos[2]);
  return bindStaticGeo(geo, boneWeights, boneIndexMap);
}

function makeBoundSphere(r, scale, pos, rot, boneWeights, boneIndexMap, segs = 16) {
  const geo = new THREE.SphereGeometry(r, segs, segs - 2);
  geo.scale(scale[0], scale[1], scale[2]);
  if (rot) {
    geo.rotateX(rot[0]);
    geo.rotateY(rot[1]);
    geo.rotateZ(rot[2]);
  }
  geo.translate(pos[0], pos[1], pos[2]);
  return bindStaticGeo(geo, boneWeights, boneIndexMap);
}

function makeBoundCapsule(r, len, pos, rot, boneWeights, boneIndexMap) {
  const geo = new THREE.CapsuleGeometry(r, len, 6, 10);
  if (rot) {
    geo.rotateX(rot[0]);
    geo.rotateY(rot[1]);
    geo.rotateZ(rot[2]);
  }
  geo.translate(pos[0], pos[1], pos[2]);
  return bindStaticGeo(geo, boneWeights, boneIndexMap);
}

function mergeSkinnedGeometries(geos) {
  let totalVerts = 0;
  let totalIndices = 0;
  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    totalIndices += g.index.count;
  }

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const si = new Uint16Array(totalVerts * 4);
  const sw = new Float32Array(totalVerts * 4);
  const idx = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;
  for (const g of geos) {
    const count = g.attributes.position.count;
    pos.set(g.attributes.position.array, vOffset * 3);
    norm.set(g.attributes.normal.array, vOffset * 3);
    uv.set(g.attributes.uv.array, vOffset * 2);
    si.set(g.attributes.skinIndex.array, vOffset * 4);
    sw.set(g.attributes.skinWeight.array, vOffset * 4);

    const gIdx = g.index.array;
    for (let i = 0; i < gIdx.length; i++) {
      idx[iOffset + i] = gIdx[i] + vOffset;
    }
    vOffset += count;
    iOffset += gIdx.length;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  merged.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  merged.setIndex(new THREE.BufferAttribute(idx, 1));
  return merged;
}

// ============================================================================
// 5. High-Detail Sculpted Human Character Meshes
// ============================================================================
function buildCharacterMeshes(rig) {
  const { boneIndexMap, skeleton } = rig;
  const meshes = [];

  // Realistic Skin PBR (natural Mediterranean olive-warm complexion with micro pores)
  const skinPbr = createPbrTextureSet(
    256,
    256,
    (x, y, w, h) => {
      const u = x / w;
      const v = y / h;
      const pore = (hash2d(x, y) - 0.5) * 7;
      // Subtle cheek/nose warmth
      const warmth = Math.exp(-Math.pow((u - 0.5) * 4, 2) - Math.pow((v - 0.55) * 4, 2)) * 8;
      return {
        r: 214 + pore + warmth,
        g: 162 + pore * 0.8 + warmth * 0.25,
        b: 126 + pore * 0.7,
        h: 0.5 + hash2d(x, y) * 0.05,
        rough: 0.52,
      };
    },
    [1, 1],
    1.1
  );
  const skinMat = new THREE.MeshStandardMaterial({
    map: skinPbr.map,
    normalMap: skinPbr.normalMap,
    roughnessMap: skinPbr.roughnessMap,
    roughness: 0.52,
    metalness: 0.02,
  });

  // Heavyweight Dark Charcoal-Navy Cotton Fleece Hoodie PBR
  const hoodiePbr = createPbrTextureSet(
    256,
    256,
    (x, y) => {
      const knit = ((x + y) % 3 === 0 ? 4 : -2) + (hash2d(x, y) - 0.5) * 6;
      const rib = Math.sin(x * 0.6) * 2;
      return {
        r: 34 + knit + rib,
        g: 41 + knit + rib,
        b: 52 + knit + rib,
        h: ((x % 2) ^ (y % 2)) * 0.12 + hash2d(x, y) * 0.05,
        rough: 0.86,
      };
    },
    [6, 6],
    1.8
  );
  const hoodieMat = new THREE.MeshStandardMaterial({
    map: hoodiePbr.map,
    normalMap: hoodiePbr.normalMap,
    roughnessMap: hoodiePbr.roughnessMap,
    roughness: 0.86,
  });

  // Dark Slate-Olive Twill Cargo Pants PBR
  const pantsPbr = createPbrTextureSet(
    256,
    256,
    (x, y) => {
      const twill = ((x * 2 + y) % 4 === 0 ? 5 : -3) + (hash2d(x, y) - 0.5) * 5;
      return {
        r: 44 + twill,
        g: 49 + twill,
        b: 56 + twill,
        h: ((x + y) % 4) * 0.08 + hash2d(x, y) * 0.05,
        rough: 0.84,
      };
    },
    [5, 5],
    1.9
  );
  const pantsMat = new THREE.MeshStandardMaterial({
    map: pantsPbr.map,
    normalMap: pantsPbr.normalMap,
    roughnessMap: pantsPbr.roughnessMap,
    roughness: 0.84,
  });

  // Natural Textured Dark Hair PBR
  const hairPbr = createPbrTextureSet(
    256,
    256,
    (x, y) => {
      const strand = Math.sin(x * 0.85 + Math.sin(y * 0.15) * 2.5 + hash2d(x, Math.floor(y / 12)) * 3) * 6;
      return {
        r: 29 + strand,
        g: 23 + strand * 0.8,
        b: 20 + strand * 0.6,
        h: 0.4 + strand * 0.03,
        rough: 0.72,
      };
    },
    [3, 2],
    2.2
  );
  const hairMat = new THREE.MeshStandardMaterial({
    map: hairPbr.map,
    normalMap: hairPbr.normalMap,
    roughnessMap: hairPbr.roughnessMap,
    roughness: 0.74,
  });

  const backpackMat = new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.74, metalness: 0.08 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#a56e43', roughness: 0.62 });
  const sneakerUpperMat = new THREE.MeshStandardMaterial({ color: '#242933', roughness: 0.58 });
  const sneakerAccentMat = new THREE.MeshStandardMaterial({ color: '#d4d8df', roughness: 0.45 });
  const sneakerSoleMat = new THREE.MeshStandardMaterial({ color: '#eeece7', roughness: 0.72 });
  const teeMat = new THREE.MeshStandardMaterial({ color: '#ebe7df', roughness: 0.88 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#f5f6f8', roughness: 0.1 });
  const eyeIrisMat = new THREE.MeshStandardMaterial({ color: '#2b1c14', roughness: 0.08, metalness: 0.08 });
  const lipMat = new THREE.MeshStandardMaterial({ color: '#b47664', roughness: 0.48 });

  // --------------------------------------------------------------------------
  // A. Sculpted Head, Jaw, Nose, Ears, Neck & Articulated Hands/Fingers
  // --------------------------------------------------------------------------
  const headGeo = buildLoftedSkinnedGeometry(
    [
      { y: 1.40, rx: 0.058, rz: 0.056, cz: 0.0, weights: [{ bone: 'Chest', w: 0.55 }, { bone: 'Neck', w: 0.45 }] },
      { y: 1.455, rx: 0.053, rz: 0.054, cz: 0.004, weights: [{ bone: 'Neck', w: 0.85 }, { bone: 'Head', w: 0.15 }] },
      { y: 1.495, rx: 0.055, rz: 0.06, cz: 0.008, weights: [{ bone: 'Neck', w: 0.45 }, { bone: 'Head', w: 0.55 }] },
      // Jawline & Chin
      {
        y: 1.522,
        rx: 0.068,
        rz: 0.082,
        cz: 0.012,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => ({
          dz: Math.cos(t) > 0.55 ? 0.018 * Math.pow(Math.cos(t), 2) : 0,
          drx: Math.cos(t) > 0.3 ? 0.86 : 1.0,
        }),
      },
      // Mouth & Lower Cheek Contour
      {
        y: 1.56,
        rx: 0.079,
        rz: 0.095,
        cz: 0.01,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => ({
          dz: Math.cos(t) > 0.7 ? 0.012 : 0,
          drx: Math.cos(t) > 0.4 ? 0.92 : 1.0,
        }),
      },
      // Cheekbones, Nose Bridge & Recessed Eye Sockets
      {
        y: 1.605,
        rx: 0.086,
        rz: 0.1,
        cz: 0.006,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => {
          const front = Math.cos(t);
          const sinT = Math.sin(t);
          const nose = Math.exp(-Math.pow(sinT * 6.5, 2)) * (front > 0 ? 0.028 : 0);
          const socket =
            (Math.exp(-Math.pow((sinT - 0.36) * 7, 2)) +
              Math.exp(-Math.pow((sinT + 0.36) * 7, 2))) *
            (front > 0 ? -0.01 : 0);
          return { dz: nose + socket };
        },
      },
      // Eye Level + Upper Nose Bridge
      {
        y: 1.64,
        rx: 0.088,
        rz: 0.102,
        cz: 0.004,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => {
          const front = Math.cos(t);
          const sinT = Math.sin(t);
          const nose = Math.exp(-Math.pow(sinT * 8, 2)) * (front > 0 ? 0.016 : 0);
          const socket =
            (Math.exp(-Math.pow((sinT - 0.36) * 6.5, 2)) +
              Math.exp(-Math.pow((sinT + 0.36) * 6.5, 2))) *
            (front > 0 ? -0.012 : 0);
          return { dz: nose + socket };
        },
      },
      // Brow Ridge & Forehead
      {
        y: 1.672,
        rx: 0.088,
        rz: 0.105,
        cz: 0.003,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => ({ dz: Math.cos(t) > 0.6 ? 0.008 : 0 }),
      },
      { y: 1.718, rx: 0.083, rz: 0.1, cz: -0.002, weights: [{ bone: 'Head', w: 1 }] },
      { y: 1.758, rx: 0.062, rz: 0.078, cz: -0.006, weights: [{ bone: 'Head', w: 1 }] },
      { y: 1.778, rx: 0.025, rz: 0.032, cz: -0.008, weights: [{ bone: 'Head', w: 1 }] },
    ],
    32,
    boneIndexMap,
    false,
    true
  );

  // Sculpted Left & Right Ears
  const leftEar = makeBoundSphere(
    0.022,
    [0.45, 1.25, 0.72],
    [0.088, 1.625, -0.008],
    [0, -0.25, -0.15],
    [{ bone: 'Head', w: 1 }],
    boneIndexMap,
    12
  );
  const rightEar = makeBoundSphere(
    0.022,
    [0.45, 1.25, 0.72],
    [-0.088, 1.625, -0.008],
    [0, 0.25, 0.15],
    [{ bone: 'Head', w: 1 }],
    boneIndexMap,
    12
  );

  // Articulated Hands with Sculpted Fingers & Thumb
  const makeHand = (side) => {
    const s = side === 'Left' ? 1 : -1;
    const handBone = `${side}Hand`;
    const foreBone = `${side}ForeArm`;
    const cx = s * 0.205;

    const wristPalm = buildLoftedSkinnedGeometry(
      [
        { y: 0.805, rx: 0.017, rz: 0.032, cx, cz: 0.005, weights: [{ bone: handBone, w: 1 }] },
        { y: 0.855, rx: 0.018, rz: 0.034, cx, cz: 0.005, weights: [{ bone: handBone, w: 0.9 }, { bone: foreBone, w: 0.1 }] },
        { y: 0.892, rx: 0.024, rz: 0.028, cx, cz: 0.0, weights: [{ bone: foreBone, w: 0.65 }, { bone: handBone, w: 0.35 }] },
      ],
      14,
      boneIndexMap,
      true,
      false
    );

    const fingerOffsets = [-0.02, -0.007, 0.007, 0.02];
    const fingerLens = [0.045, 0.052, 0.048, 0.038];
    const fingers = fingerOffsets.map((fz, idx) =>
      makeBoundCapsule(
        0.0072,
        fingerLens[idx],
        [cx - s * 0.004, 0.78 - fingerLens[idx] * 0.35, 0.005 + fz],
        [0, 0, s * -0.1],
        [{ bone: handBone, w: 1 }],
        boneIndexMap
      )
    );
    const thumb = makeBoundCapsule(
      0.0085,
      0.036,
      [cx - s * 0.01, 0.825, 0.036],
      [0.45, 0, s * -0.22],
      [{ bone: handBone, w: 1 }],
      boneIndexMap
    );
    return mergeSkinnedGeometries([wristPalm, thumb, ...fingers]);
  };

  const skinMesh = new THREE.SkinnedMesh(
    mergeSkinnedGeometries([headGeo, leftEar, rightEar, makeHand('Left'), makeHand('Right')]),
    skinMat
  );
  skinMesh.name = 'Character_Skin';
  skinMesh.castShadow = true;
  skinMesh.receiveShadow = true;
  skinMesh.bind(skeleton);
  meshes.push(skinMesh);

  // --------------------------------------------------------------------------
  // B. Natural Layered Short-Textured Hair
  // --------------------------------------------------------------------------
  const hairCrown = buildLoftedSkinnedGeometry(
    [
      {
        y: 1.615,
        rx: 0.088,
        rz: 0.102,
        cz: -0.012,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => ({
          drx: Math.cos(t) > 0.25 ? 0.72 : 1.03,
          drz: Math.cos(t) > 0.25 ? 0.72 : 1.04,
        }),
      },
      {
        y: 1.678,
        rx: 0.092,
        rz: 0.108,
        cz: -0.006,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => ({
          drx: Math.cos(t) > 0.38 ? 0.82 : 1.05,
          drz: Math.cos(t) > 0.38 ? 0.82 : 1.06,
        }),
      },
      {
        y: 1.725,
        rx: 0.091,
        rz: 0.108,
        cz: 0.002,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => ({
          dy: Math.sin(t * 7) * 0.004 + (Math.cos(t) > 0.3 ? 0.008 : 0),
          dz: Math.cos(t) > 0.4 ? 0.012 : 0,
        }),
      },
      {
        y: 1.768,
        rx: 0.072,
        rz: 0.088,
        cz: 0.004,
        weights: [{ bone: 'Head', w: 1 }],
        mod: (t) => ({ dy: Math.cos(t * 5) * 0.004 }),
      },
      { y: 1.792, rx: 0.032, rz: 0.044, cz: 0.002, weights: [{ bone: 'Head', w: 1 }] },
    ],
    28,
    boneIndexMap,
    false,
    true
  );
  const hairMesh = new THREE.SkinnedMesh(hairCrown, hairMat);
  hairMesh.name = 'Character_Hair';
  hairMesh.castShadow = true;
  hairMesh.bind(skeleton);
  meshes.push(hairMesh);

  // --------------------------------------------------------------------------
  // C. Facial Details: Realistic Eyes, Irises, Curved Brows & Lips
  // --------------------------------------------------------------------------
  const eyeWhites = new THREE.SkinnedMesh(
    mergeSkinnedGeometries([
      makeBoundSphere(0.0115, [1.15, 0.7, 0.65], [0.031, 1.638, 0.092], null, [{ bone: 'Head', w: 1 }], boneIndexMap, 12),
      makeBoundSphere(0.0115, [1.15, 0.7, 0.65], [-0.031, 1.638, 0.092], null, [{ bone: 'Head', w: 1 }], boneIndexMap, 12),
    ]),
    eyeWhiteMat
  );
  eyeWhites.name = 'Character_Eyes';
  eyeWhites.bind(skeleton);
  meshes.push(eyeWhites);

  const eyeDetails = new THREE.SkinnedMesh(
    mergeSkinnedGeometries([
      // Irises & Pupils
      makeBoundSphere(0.0068, [1, 1, 0.7], [0.031, 1.638, 0.097], null, [{ bone: 'Head', w: 1 }], boneIndexMap, 12),
      makeBoundSphere(0.0068, [1, 1, 0.7], [-0.031, 1.638, 0.097], null, [{ bone: 'Head', w: 1 }], boneIndexMap, 12),
      // Contoured Eyebrows
      makeBoundBox([0.028, 0.005, 0.008], [0.031, 1.656, 0.098], [0, 0, -0.06], [{ bone: 'Head', w: 1 }], boneIndexMap),
      makeBoundBox([0.028, 0.005, 0.008], [-0.031, 1.656, 0.098], [0, 0, 0.06], [{ bone: 'Head', w: 1 }], boneIndexMap),
    ]),
    eyeIrisMat
  );
  eyeDetails.name = 'Character_Irises_Brows';
  eyeDetails.bind(skeleton);
  meshes.push(eyeDetails);

  const lipsMesh = new THREE.SkinnedMesh(
    makeBoundSphere(0.014, [1.25, 0.36, 0.55], [0, 1.564, 0.104], null, [{ bone: 'Head', w: 1 }], boneIndexMap, 12),
    lipMat
  );
  lipsMesh.name = 'Character_Lips';
  lipsMesh.bind(skeleton);
  meshes.push(lipsMesh);

  // --------------------------------------------------------------------------
  // D. Inner Crew-Neck Tee Collar & Drawstrings
  // --------------------------------------------------------------------------
  const teeDetails = mergeSkinnedGeometries([
    buildLoftedSkinnedGeometry(
      [
        { y: 1.39, rx: 0.078, rz: 0.072, cz: 0.01, weights: [{ bone: 'Chest', w: 0.7 }, { bone: 'Neck', w: 0.3 }] },
        { y: 1.445, rx: 0.066, rz: 0.064, cz: 0.01, weights: [{ bone: 'Chest', w: 0.3 }, { bone: 'Neck', w: 0.7 }] },
      ],
      18,
      boneIndexMap
    ),
    makeBoundCapsule(0.0045, 0.11, [0.032, 1.32, 0.132], [0.1, 0, 0.04], [{ bone: 'Chest', w: 1 }], boneIndexMap),
    makeBoundCapsule(0.0045, 0.11, [-0.032, 1.32, 0.132], [0.1, 0, -0.04], [{ bone: 'Chest', w: 1 }], boneIndexMap),
  ]);
  const teeMesh = new THREE.SkinnedMesh(teeDetails, teeMat);
  teeMesh.name = 'Character_Tee_Drawstrings';
  teeMesh.bind(skeleton);
  meshes.push(teeMesh);

  // --------------------------------------------------------------------------
  // E. Tailored Dark Charcoal Hoodie (Ribbed Hem, Kangaroo Pocket, Sleeves, Hood)
  // --------------------------------------------------------------------------
  const torsoHoodie = buildLoftedSkinnedGeometry(
    [
      { y: 0.885, rx: 0.148, rz: 0.112, weights: [{ bone: 'Hips', w: 0.85 }, { bone: 'Spine', w: 0.15 }] },
      { y: 0.925, rx: 0.158, rz: 0.12, weights: [{ bone: 'Hips', w: 0.65 }, { bone: 'Spine', w: 0.35 }] },
      {
        y: 0.99,
        rx: 0.156,
        rz: 0.122,
        weights: [{ bone: 'Spine', w: 0.55 }, { bone: 'Hips', w: 0.45 }],
        mod: (t) => ({ dz: Math.cos(t) > 0.35 ? 0.015 : 0 }), // pocket volume
      },
      {
        y: 1.08,
        rx: 0.156,
        rz: 0.118,
        weights: [{ bone: 'Spine', w: 0.75 }, { bone: 'Chest', w: 0.25 }],
        mod: (t) => ({ dz: Math.cos(t) > 0.4 ? 0.01 : 0 }),
      },
      { y: 1.21, rx: 0.174, rz: 0.126, weights: [{ bone: 'Spine', w: 0.25 }, { bone: 'Chest', w: 0.75 }] },
      { y: 1.33, rx: 0.194, rz: 0.128, weights: [{ bone: 'Chest', w: 0.9 }, { bone: 'Spine', w: 0.1 }] },
      { y: 1.405, rx: 0.186, rz: 0.112, weights: [{ bone: 'Chest', w: 0.88 }, { bone: 'Neck', w: 0.12 }] },
      { y: 1.438, rx: 0.09, rz: 0.084, weights: [{ bone: 'Chest', w: 0.5 }, { bone: 'Neck', w: 0.5 }] },
    ],
    28,
    boneIndexMap,
    true,
    false
  );

  const backHood = buildLoftedSkinnedGeometry(
    [
      { y: 1.33, rx: 0.11, rz: 0.048, cz: -0.105, weights: [{ bone: 'Chest', w: 0.85 }, { bone: 'Neck', w: 0.15 }] },
      { y: 1.42, rx: 0.112, rz: 0.068, cz: -0.098, weights: [{ bone: 'Chest', w: 0.5 }, { bone: 'Neck', w: 0.5 }] },
      { y: 1.485, rx: 0.088, rz: 0.056, cz: -0.072, weights: [{ bone: 'Neck', w: 0.7 }, { bone: 'Chest', w: 0.3 }] },
    ],
    18,
    boneIndexMap,
    true,
    true
  );

  const makeSleeve = (side) => {
    const s = side === 'Left' ? 1 : -1;
    const sh = `${side}Shoulder`;
    const arm = `${side}Arm`;
    const fore = `${side}ForeArm`;
    return buildLoftedSkinnedGeometry(
      [
        { y: 0.892, rx: 0.036, rz: 0.038, cx: s * 0.205, weights: [{ bone: fore, w: 1 }] },
        { y: 0.94, rx: 0.046, rz: 0.046, cx: s * 0.205, weights: [{ bone: fore, w: 0.95 }, { bone: arm, w: 0.05 }] },
        { y: 1.03, rx: 0.052, rz: 0.052, cx: s * 0.205, weights: [{ bone: fore, w: 0.85 }, { bone: arm, w: 0.15 }] },
        { y: 1.13, rx: 0.057, rz: 0.057, cx: s * 0.2, weights: [{ bone: arm, w: 0.5 }, { bone: fore, w: 0.5 }] },
        { y: 1.28, rx: 0.063, rz: 0.063, cx: s * 0.195, weights: [{ bone: arm, w: 0.9 }, { bone: sh, w: 0.1 }] },
        { y: 1.39, rx: 0.066, rz: 0.066, cx: s * 0.18, weights: [{ bone: sh, w: 0.5 }, { bone: arm, w: 0.5 }] },
        { y: 1.415, rx: 0.055, rz: 0.06, cx: s * 0.128, weights: [{ bone: 'Chest', w: 0.65 }, { bone: sh, w: 0.35 }] },
      ],
      18,
      boneIndexMap,
      true,
      true
    );
  };

  const hoodieMesh = new THREE.SkinnedMesh(
    mergeSkinnedGeometries([torsoHoodie, backHood, makeSleeve('Left'), makeSleeve('Right')]),
    hoodieMat
  );
  hoodieMesh.name = 'Character_Hoodie';
  hoodieMesh.castShadow = true;
  hoodieMesh.receiveShadow = true;
  hoodieMesh.bind(skeleton);
  meshes.push(hoodieMesh);

  // --------------------------------------------------------------------------
  // F. Sleek Urban Backpack (Key Third-Person Rear Silhouette Detail)
  // --------------------------------------------------------------------------
  const packGeo = mergeSkinnedGeometries([
    makeBoundBox([0.25, 0.36, 0.11], [0, 1.21, -0.17], [0.06, 0, 0], [{ bone: 'Chest', w: 0.75 }, { bone: 'Spine', w: 0.25 }], boneIndexMap),
    makeBoundBox([0.21, 0.18, 0.04], [0, 1.13, -0.23], [0.06, 0, 0], [{ bone: 'Chest', w: 0.7 }, { bone: 'Spine', w: 0.3 }], boneIndexMap),
    // Shoulder straps
    makeBoundBox([0.045, 0.28, 0.025], [0.11, 1.28, 0.115], [0, 0, 0], [{ bone: 'Chest', w: 0.8 }, { bone: 'Spine', w: 0.2 }], boneIndexMap),
    makeBoundBox([0.045, 0.28, 0.025], [-0.11, 1.28, 0.115], [0, 0, 0], [{ bone: 'Chest', w: 0.8 }, { bone: 'Spine', w: 0.2 }], boneIndexMap),
  ]);
  const packMesh = new THREE.SkinnedMesh(packGeo, backpackMat);
  packMesh.name = 'Character_Backpack';
  packMesh.castShadow = true;
  packMesh.bind(skeleton);
  meshes.push(packMesh);

  const packAccent = new THREE.SkinnedMesh(
    makeBoundBox([0.15, 0.022, 0.02], [0, 1.21, -0.245], null, [{ bone: 'Chest', w: 0.75 }, { bone: 'Spine', w: 0.25 }], boneIndexMap),
    trimMat
  );
  packAccent.name = 'Character_BackpackAccent';
  packAccent.bind(skeleton);
  meshes.push(packAccent);

  // --------------------------------------------------------------------------
  // G. Slim-Tapered Cargo Pants with 3D Side Pockets
  // --------------------------------------------------------------------------
  const pelvisPants = buildLoftedSkinnedGeometry(
    [
      { y: 0.80, rx: 0.15, rz: 0.11, weights: [{ bone: 'Hips', w: 1 }] },
      { y: 0.885, rx: 0.154, rz: 0.112, weights: [{ bone: 'Hips', w: 1 }] },
      { y: 0.945, rx: 0.146, rz: 0.106, weights: [{ bone: 'Hips', w: 0.85 }, { bone: 'Spine', w: 0.15 }] },
    ],
    24,
    boneIndexMap,
    true,
    true
  );

  const makeLeg = (side) => {
    const s = side === 'Left' ? 1 : -1;
    const up = `${side}UpLeg`;
    const low = `${side}Leg`;
    const ft = `${side}Foot`;
    const cx = s * 0.098;

    const legTube = buildLoftedSkinnedGeometry(
      [
        { y: 0.10, rx: 0.054, rz: 0.056, cx, weights: [{ bone: low, w: 0.85 }, { bone: ft, w: 0.15 }] },
        { y: 0.24, rx: 0.064, rz: 0.066, cx, weights: [{ bone: low, w: 1 }] },
        { y: 0.49, rx: 0.071, rz: 0.072, cx, weights: [{ bone: up, w: 0.5 }, { bone: low, w: 0.5 }] },
        { y: 0.67, rx: 0.086, rz: 0.082, cx, weights: [{ bone: up, w: 1 }] },
        { y: 0.88, rx: 0.094, rz: 0.096, cx, weights: [{ bone: up, w: 0.65 }, { bone: 'Hips', w: 0.35 }] },
      ],
      20,
      boneIndexMap,
      true,
      true
    );

    const cargoPocket = makeBoundBox(
      [0.025, 0.14, 0.105],
      [cx + s * 0.08, 0.63, 0.005],
      [0, 0, s * -0.05],
      [{ bone: up, w: 1 }],
      boneIndexMap
    );

    return mergeSkinnedGeometries([legTube, cargoPocket]);
  };

  const pantsMesh = new THREE.SkinnedMesh(
    mergeSkinnedGeometries([pelvisPants, makeLeg('Left'), makeLeg('Right')]),
    pantsMat
  );
  pantsMesh.name = 'Character_CargoPants';
  pantsMesh.castShadow = true;
  pantsMesh.receiveShadow = true;
  pantsMesh.bind(skeleton);
  meshes.push(pantsMesh);

  // --------------------------------------------------------------------------
  // H. Detailed Modern Athletic Sneakers (Flush at y = 0.000m)
  // --------------------------------------------------------------------------
  const makeSneaker = (side) => {
    const s = side === 'Left' ? 1 : -1;
    const ft = `${side}Foot`;
    const toe = `${side}ToeBase`;
    const cx = s * 0.098;
    const fw = [{ bone: ft, w: 0.7 }, { bone: toe, w: 0.3 }];

    const upper = buildLoftedSkinnedGeometry(
      [
        { y: 0.032, rx: 0.054, rz: 0.128, cx, cz: 0.048, weights: fw },
        { y: 0.068, rx: 0.05, rz: 0.108, cx, cz: 0.035, weights: [{ bone: ft, w: 0.8 }, { bone: toe, w: 0.2 }] },
        { y: 0.105, rx: 0.048, rz: 0.062, cx, cz: 0.004, weights: [{ bone: ft, w: 0.9 }, { bone: `${side}Leg`, w: 0.1 }] },
      ],
      18,
      boneIndexMap,
      false,
      true
    );

    const sole = buildLoftedSkinnedGeometry(
      [
        { y: 0.000, rx: 0.056, rz: 0.132, cx, cz: 0.048, weights: fw },
        { y: 0.032, rx: 0.056, rz: 0.13, cx, cz: 0.048, weights: fw },
      ],
      18,
      boneIndexMap,
      true,
      true
    );

    // Heel tab + laces
    const accent = mergeSkinnedGeometries([
      makeBoundBox([0.045, 0.045, 0.02], [cx, 0.088, -0.058], [0.15, 0, 0], [{ bone: ft, w: 1 }], boneIndexMap),
      makeBoundBox([0.05, 0.008, 0.014], [cx, 0.078, 0.068], [0.25, 0, 0], fw, boneIndexMap),
      makeBoundBox([0.046, 0.008, 0.014], [cx, 0.068, 0.092], [0.25, 0, 0], fw, boneIndexMap),
    ]);

    return { upper, sole, accent };
  };

  const lShoe = makeSneaker('Left');
  const rShoe = makeSneaker('Right');

  const upperMesh = new THREE.SkinnedMesh(
    mergeSkinnedGeometries([lShoe.upper, rShoe.upper]),
    sneakerUpperMat
  );
  upperMesh.name = 'Character_SneakerUppers';
  upperMesh.castShadow = true;
  upperMesh.bind(skeleton);
  meshes.push(upperMesh);

  const soleMesh = new THREE.SkinnedMesh(
    mergeSkinnedGeometries([lShoe.sole, rShoe.sole]),
    sneakerSoleMat
  );
  soleMesh.name = 'Character_SneakerSoles';
  soleMesh.castShadow = true;
  soleMesh.receiveShadow = true;
  soleMesh.bind(skeleton);
  meshes.push(soleMesh);

  const accentMesh = new THREE.SkinnedMesh(
    mergeSkinnedGeometries([lShoe.accent, rShoe.accent]),
    sneakerAccentMat
  );
  accentMesh.name = 'Character_SneakerAccents';
  accentMesh.bind(skeleton);
  meshes.push(accentMesh);

  return meshes;
}

// ============================================================================
// 6. Clean Baked Skeletal Animations (Idle, Walk, Run, TurnLeft, TurnRight, Interact, Jump)
// ============================================================================
function sampleTrack(boneName, prop, times, values) {
  return new THREE.NumberKeyframeTrack(`${boneName}.${prop}`, times, values);
}

function sampleQuatTrack(boneName, times, eulerArrays) {
  const values = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [rx, ry, rz] of eulerArrays) {
    e.set(rx, ry, rz, 'XYZ');
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values);
}

function buildAnimations() {
  const clips = [];

  // 1. IDLE (3.2s subtle breathing & relaxed posture)
  {
    const t = [0, 0.8, 1.6, 2.4, 3.2];
    clips.push(
      new THREE.AnimationClip('Idle', 3.2, [
        sampleTrack('Hips', 'position', t, [
          0, 0.93, 0,
          0, 0.935, 0,
          0, 0.93, 0,
          0, 0.927, 0,
          0, 0.93, 0,
        ]),
        sampleQuatTrack('Spine', t, [
          [0.01, 0, 0],
          [-0.014, 0.015, 0],
          [0.01, 0, 0],
          [-0.014, -0.015, 0],
          [0.01, 0, 0],
        ]),
        sampleQuatTrack('Head', t, [
          [0, 0, 0],
          [-0.02, 0.055, 0],
          [0, 0, 0],
          [0.01, -0.055, 0],
          [0, 0, 0],
        ]),
        sampleQuatTrack('LeftArm', t, [
          [0.02, 0, 0.06],
          [0.035, 0, 0.07],
          [0.02, 0, 0.06],
          [0.01, 0, 0.06],
          [0.02, 0, 0.06],
        ]),
        sampleQuatTrack('RightArm', t, [
          [0.02, 0, -0.06],
          [0.01, 0, -0.06],
          [0.02, 0, -0.06],
          [0.035, 0, -0.07],
          [0.02, 0, -0.06],
        ]),
        sampleQuatTrack('LeftForeArm', t, Array(5).fill([-0.16, 0, 0])),
        sampleQuatTrack('RightForeArm', t, Array(5).fill([-0.16, 0, 0])),
      ])
    );
  }

  // 2. WALK (1.0s grounded stride with natural arm counter-swing & knee flexion)
  {
    const steps = 16;
    const dur = 1.0;
    const t = Array.from({ length: steps + 1 }, (_, i) => (i / steps) * dur);
    const hipPos = [];
    const spineR = [], chestR = [], lArmR = [], rArmR = [], lForeR = [], rForeR = [];
    const lLegUpR = [], rLegUpR = [], lKneeR = [], rKneeR = [], lFootR = [], rFootR = [], lToeR = [], rToeR = [];

    for (let i = 0; i <= steps; i++) {
      const p = (i / steps) * Math.PI * 2;
      const sinP = Math.sin(p);
      const cosP = Math.cos(p);

      // Keep feet firmly grounded on y=0 during stance
      const bob = -Math.abs(sinP) * 0.018 + 0.014;
      hipPos.push(Math.sin(p) * 0.014, 0.93 + bob, 0);

      spineR.push([0.04, -sinP * 0.055, cosP * 0.02]);
      chestR.push([0.03, -sinP * 0.085, -cosP * 0.02]);

      lArmR.push([sinP * 0.4, 0, 0.07]);
      rArmR.push([-sinP * 0.4, 0, -0.07]);
      lForeR.push([-0.24 - Math.max(0, -sinP) * 0.24, 0, 0]);
      rForeR.push([-0.24 - Math.max(0, sinP) * 0.24, 0, 0]);

      lLegUpR.push([-sinP * 0.46, 0, 0]);
      rLegUpR.push([sinP * 0.46, 0, 0]);

      lKneeR.push([Math.max(0.04, cosP * 0.62 + 0.14), 0, 0]);
      rKneeR.push([Math.max(0.04, -cosP * 0.62 + 0.14), 0, 0]);

      lFootR.push([sinP * 0.14 - 0.03, 0, 0]);
      rFootR.push([-sinP * 0.14 - 0.03, 0, 0]);

      lToeR.push([Math.max(0, -sinP) * 0.32, 0, 0]);
      rToeR.push([Math.max(0, sinP) * 0.32, 0, 0]);
    }

    clips.push(
      new THREE.AnimationClip('Walk', dur, [
        sampleTrack('Hips', 'position', t, hipPos),
        sampleQuatTrack('Spine', t, spineR),
        sampleQuatTrack('Chest', t, chestR),
        sampleQuatTrack('LeftArm', t, lArmR),
        sampleQuatTrack('RightArm', t, rArmR),
        sampleQuatTrack('LeftForeArm', t, lForeR),
        sampleQuatTrack('RightForeArm', t, rForeR),
        sampleQuatTrack('LeftUpLeg', t, lLegUpR),
        sampleQuatTrack('RightUpLeg', t, rLegUpR),
        sampleQuatTrack('LeftLeg', t, lKneeR),
        sampleQuatTrack('RightLeg', t, rKneeR),
        sampleQuatTrack('LeftFoot', t, lFootR),
        sampleQuatTrack('RightFoot', t, rFootR),
        sampleQuatTrack('LeftToeBase', t, lToeR),
        sampleQuatTrack('RightToeBase', t, rToeR),
      ])
    );
  }

  // 3. RUN (0.68s athletic stride)
  {
    const steps = 16;
    const dur = 0.68;
    const t = Array.from({ length: steps + 1 }, (_, i) => (i / steps) * dur);
    const hipPos = [];
    const spineR = [], chestR = [], headR = [], lArmR = [], rArmR = [], lForeR = [], rForeR = [];
    const lLegUpR = [], rLegUpR = [], lKneeR = [], rKneeR = [], lFootR = [], rFootR = [];

    for (let i = 0; i <= steps; i++) {
      const p = (i / steps) * Math.PI * 2;
      const sinP = Math.sin(p);
      const cosP = Math.cos(p);

      hipPos.push(sinP * 0.016, 0.91 + Math.abs(cosP) * 0.042, 0);
      spineR.push([0.13, -sinP * 0.08, cosP * 0.03]);
      chestR.push([0.09, -sinP * 0.11, -cosP * 0.03]);
      headR.push([-0.14, 0, 0]);

      lArmR.push([sinP * 0.82, 0, 0.1]);
      rArmR.push([-sinP * 0.82, 0, -0.1]);
      lForeR.push([-1.12 - Math.max(0, -sinP) * 0.28, 0, 0]);
      rForeR.push([-1.12 - Math.max(0, sinP) * 0.28, 0, 0]);

      lLegUpR.push([-sinP * 0.74 - 0.12, 0, 0]);
      rLegUpR.push([sinP * 0.74 - 0.12, 0, 0]);
      lKneeR.push([Math.max(0.08, cosP * 0.98 + 0.34), 0, 0]);
      rKneeR.push([Math.max(0.08, -cosP * 0.98 + 0.34), 0, 0]);

      lFootR.push([sinP * 0.2, 0, 0]);
      rFootR.push([-sinP * 0.2, 0, 0]);
    }

    clips.push(
      new THREE.AnimationClip('Run', dur, [
        sampleTrack('Hips', 'position', t, hipPos),
        sampleQuatTrack('Spine', t, spineR),
        sampleQuatTrack('Chest', t, chestR),
        sampleQuatTrack('Head', t, headR),
        sampleQuatTrack('LeftArm', t, lArmR),
        sampleQuatTrack('RightArm', t, rArmR),
        sampleQuatTrack('LeftForeArm', t, lForeR),
        sampleQuatTrack('RightForeArm', t, rForeR),
        sampleQuatTrack('LeftUpLeg', t, lLegUpR),
        sampleQuatTrack('RightUpLeg', t, rLegUpR),
        sampleQuatTrack('LeftLeg', t, lKneeR),
        sampleQuatTrack('RightLeg', t, rKneeR),
        sampleQuatTrack('LeftFoot', t, lFootR),
        sampleQuatTrack('RightFoot', t, rFootR),
      ])
    );
  }

  // 4. TURN LEFT / RIGHT (Upper-body lead only so it blends cleanly over Walk/Idle without leg conflict)
  for (const dir of ['Left', 'Right']) {
    const s = dir === 'Left' ? 1 : -1;
    const t = [0, 0.25, 0.5];
    clips.push(
      new THREE.AnimationClip(`Turn${dir}`, 0.5, [
        sampleQuatTrack('Chest', t, [[0, s * 0.12, 0], [0, s * 0.18, s * -0.04], [0, s * 0.12, 0]]),
        sampleQuatTrack('Head', t, [[0, s * 0.2, 0], [0, s * 0.26, 0], [0, s * 0.2, 0]]),
      ])
    );
  }

  // 5. INTERACT (0.85s natural reach gesture)
  {
    const t = [0, 0.25, 0.5, 0.85];
    clips.push(
      new THREE.AnimationClip('Interact', 0.85, [
        sampleQuatTrack('Spine', t, [[0, 0, 0], [0.08, -0.14, 0], [0.08, -0.14, 0], [0, 0, 0]]),
        sampleQuatTrack('RightArm', t, [[0.02, 0, -0.06], [-0.88, -0.1, -0.14], [-0.95, -0.1, -0.14], [0.02, 0, -0.06]]),
        sampleQuatTrack('RightForeArm', t, [[-0.16, 0, 0], [-0.45, 0, 0], [-0.32, 0, 0], [-0.16, 0, 0]]),
        sampleQuatTrack('Head', t, [[0, 0, 0], [0.05, -0.08, 0], [0.05, -0.08, 0], [0, 0, 0]]),
      ])
    );
  }

  // 6. JUMP (0.7s airborne pose)
  {
    const t = [0, 0.2, 0.45, 0.7];
    clips.push(
      new THREE.AnimationClip('Jump', 0.7, [
        sampleQuatTrack('Spine', t, [[0.08, 0, 0], [-0.04, 0, 0], [0.06, 0, 0], [0, 0, 0]]),
        sampleQuatTrack('LeftArm', t, [[0.2, 0, 0.12], [-0.55, 0, 0.28], [-0.35, 0, 0.2], [0.02, 0, 0.06]]),
        sampleQuatTrack('RightArm', t, [[0.2, 0, -0.12], [-0.55, 0, -0.28], [-0.35, 0, -0.2], [0.02, 0, -0.06]]),
        sampleQuatTrack('LeftUpLeg', t, [[-0.28, 0, 0], [-0.48, 0, 0], [-0.24, 0, 0], [0, 0, 0]]),
        sampleQuatTrack('RightUpLeg', t, [[-0.22, 0, 0], [-0.25, 0, 0], [-0.18, 0, 0], [0, 0, 0]]),
        sampleQuatTrack('LeftLeg', t, [[0.55, 0, 0], [0.85, 0, 0], [0.42, 0, 0], [0.04, 0, 0]]),
        sampleQuatTrack('RightLeg', t, [[0.45, 0, 0], [0.55, 0, 0], [0.32, 0, 0], [0.04, 0, 0]]),
      ])
    );
  }

  return clips;
}

// ============================================================================
// 7. Export Binary GLB to public/models/hedi_character.glb
// ============================================================================
async function main() {
  const root = new THREE.Group();
  root.name = 'HediCharacterRoot';

  const rig = buildHumanoidSkeleton();
  root.add(rig.hips);

  const meshes = buildCharacterMeshes(rig);
  for (const m of meshes) {
    root.add(m);
  }

  const animations = buildAnimations();

  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise((resolve, reject) => {
    exporter.parse(
      root,
      (result) => resolve(Buffer.from(result)),
      (err) => reject(err),
      { binary: true, animations }
    );
  });

  const outDir = path.resolve('public/models');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'hedi_character.glb');
  fs.writeFileSync(outPath, glbBuffer);

  console.log(
    `Generated ${outPath} (${(glbBuffer.length / 1024).toFixed(1)} KB), meshes: ${meshes.length}, animations: ${animations.map((a) => a.name).join(', ')}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
