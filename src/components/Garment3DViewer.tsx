import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCw, ZoomIn, ZoomOut, RefreshCw, Sparkles, Move3d } from 'lucide-react';
import type { FabricType, GarmentModelType, ProductColorVariant } from '../types/store';

interface Garment3DViewerProps {
  modelType: GarmentModelType;
  fabricType: FabricType;
  color: ProductColorVariant;
  productName: string;
  hasGraphic?: boolean;
  onColorSelect?: (variant: ProductColorVariant) => void;
  colorVariants?: ProductColorVariant[];
}

/**
 * Generates high-detail procedural PBR canvas textures (bump, roughness, color grain)
 * tailored to each menswear fabric type so garments show realistic weave under studio lights.
 */
function createFabricTextures(fabricType: FabricType): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  grainMap: THREE.CanvasTexture;
} {
  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  const grainCanvas = document.createElement('canvas');
  bumpCanvas.width = roughCanvas.width = grainCanvas.width = size;
  bumpCanvas.height = roughCanvas.height = grainCanvas.height = size;

  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;
  const gCtx = grainCanvas.getContext('2d')!;

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = fabricType === 'technical-nylon' ? '#8c8c8c' : '#d8d8d8';
  rCtx.fillRect(0, 0, size, size);
  gCtx.fillStyle = '#f2f2f2';
  gCtx.fillRect(0, 0, size, size);

  if (fabricType === 'french-terry') {
    // Plush loopback knit pattern
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const wave = Math.sin(x * 0.45) * Math.cos(y * 0.35);
        const v = Math.floor(124 + wave * 24 + (Math.random() - 0.5) * 20);
        bCtx.fillStyle = `rgb(${v},${v},${v})`;
        bCtx.fillRect(x, y, 3, 3);
        const gv = Math.floor(236 + (Math.random() - 0.5) * 22);
        gCtx.fillStyle = `rgb(${gv},${gv},${gv})`;
        gCtx.fillRect(x, y, 3, 3);
      }
    }
  } else if (fabricType === 'selvedge-denim') {
    // Classic 3x1 diagonal twill weave
    bCtx.lineWidth = 1.5;
    for (let i = -size; i < size * 2; i += 4) {
      bCtx.strokeStyle = i % 8 === 0 ? '#a8a8a8' : '#646464';
      bCtx.beginPath();
      bCtx.moveTo(i, 0);
      bCtx.lineTo(i + size, size);
      bCtx.stroke();

      gCtx.strokeStyle = i % 8 === 0 ? '#ffffff' : '#dadce0';
      gCtx.beginPath();
      gCtx.moveTo(i, 0);
      gCtx.lineTo(i + size, size);
      gCtx.stroke();
    }
    rCtx.fillStyle = '#c8c8c8';
    rCtx.fillRect(0, 0, size, size);
  } else if (fabricType === 'ripstop') {
    // Grid reinforcement ripstop weave
    for (let i = 0; i < size; i += 16) {
      bCtx.fillStyle = '#b4b4b4';
      bCtx.fillRect(i, 0, 2, size);
      bCtx.fillRect(0, i, size, 2);
      rCtx.fillStyle = '#757575';
      rCtx.fillRect(i, 0, 2, size);
      rCtx.fillRect(0, i, size, 2);
    }
    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 8) {
        const gv = 238 + Math.floor((Math.random() - 0.5) * 14);
        gCtx.fillStyle = `rgb(${gv},${gv},${gv})`;
        gCtx.fillRect(x, y, 6, 6);
      }
    }
  } else if (fabricType === 'technical-nylon') {
    // Fine matte micro-twill with subtle crinkle sheen
    for (let y = 0; y < size; y += 2) {
      const shade = 122 + (y % 4 === 0 ? 12 : -10);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(0, y, size, 1.5);
    }
    for (let i = 0; i < 40; i++) {
      const rx = Math.random() * size;
      const ry = Math.random() * size;
      const grad = rCtx.createRadialGradient(rx, ry, 4, rx, ry, 65);
      grad.addColorStop(0, 'rgba(105,105,105,0.28)');
      grad.addColorStop(1, 'rgba(160,160,160,0)');
      rCtx.fillStyle = grad;
      rCtx.fillRect(0, 0, size, size);
    }
  } else if (fabricType === 'wool-blend') {
    // Refined fine worsted diagonal wool grain
    for (let y = 0; y < size; y += 3) {
      for (let x = 0; x < size; x += 3) {
        const n = 120 + ((x + y) % 6) * 6 + Math.floor((Math.random() - 0.5) * 18);
        bCtx.fillStyle = `rgb(${n},${n},${n})`;
        bCtx.fillRect(x, y, 2, 2);
        const gn = 236 + Math.floor((Math.random() - 0.5) * 20);
        gCtx.fillStyle = `rgb(${gn},${gn},${gn})`;
        gCtx.fillRect(x, y, 2, 2);
      }
    }
  } else {
    // Heavy jersey / cotton twill fine horizontal knit
    for (let y = 0; y < size; y += 3) {
      for (let x = 0; x < size; x += 2) {
        const n = 126 + (x % 4 === 0 ? 10 : -8) + Math.floor((Math.random() - 0.5) * 12);
        bCtx.fillStyle = `rgb(${n},${n},${n})`;
        bCtx.fillRect(x, y, 2, 2);
        const gn = 242 + Math.floor((Math.random() - 0.5) * 12);
        gCtx.fillStyle = `rgb(${gn},${gn},${gn})`;
        gCtx.fillRect(x, y, 2, 2);
      }
    }
  }

  const setup = (canvas: HTMLCanvasElement, repeat = 4) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.anisotropy = 4;
    return tex;
  };

  return {
    bumpMap: setup(bumpCanvas, fabricType === 'ripstop' ? 3 : 5),
    roughnessMap: setup(roughCanvas, fabricType === 'ripstop' ? 3 : 5),
    grainMap: setup(grainCanvas, 4),
  };
}

/**
 * Generates an editorial minimalist geometric graphic texture for archive graphic pieces.
 */
function createGraphicDecalTexture(accentHex = '#E5DFD5'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  ctx.strokeStyle = accentHex;
  ctx.fillStyle = accentHex;
  ctx.lineWidth = 4;

  // Minimalist brutalist frame
  ctx.strokeRect(110, 80, 292, 340);
  // Concentric architectural arc
  ctx.beginPath();
  ctx.arc(256, 235, 88, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(110, 235);
  ctx.lineTo(402, 235);
  ctx.moveTo(256, 80);
  ctx.lineTo(256, 420);
  ctx.stroke();

  // Diagonal architectural cut
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(160, 320);
  ctx.lineTo(352, 150);
  ctx.stroke();

  ctx.font = '600 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('K O V A   /   0 4', 256, 376);
  ctx.font = '400 13px Inter, sans-serif';
  ctx.fillText('FORM · RATIO · PROPORTION', 256, 398);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper to sculpt an organic torso shell using LatheGeometry with oval cross-section
 * and subtle cloth drape waves so tops look like genuine tailored garments.
 */
function buildSculptedTorso(
  height: number,
  waistRadius: number,
  chestRadius: number,
  depthRatio: number,
  drapeAmp: number,
  material: THREE.Material
): THREE.Mesh {
  const segR = 48;
  const segH = 36;
  const geo = new THREE.CylinderGeometry(1, 1, height, segR, segH, false);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const t = (vy + height / 2) / height; // 0 bottom -> 1 top

    // Profile curve: subtle cinch at hem, full chest, sculpted rounded shoulder
    let rProfile = waistRadius + (chestRadius - waistRadius) * Math.pow(t, 0.72);
    if (t < 0.12) {
      rProfile *= 0.94 + 0.06 * (t / 0.12);
    }
    if (t > 0.88) {
      const s = (t - 0.88) / 0.12;
      rProfile *= 1 - 0.16 * s * s;
    }

    const angle = Math.atan2(vz, vx);
    const rOrig = Math.sqrt(vx * vx + vz * vz);
    if (rOrig > 0.001) {
      const drape =
        Math.sin(angle * 7 + t * 2.5) * drapeAmp * (1 - t * 0.6) +
        Math.cos(angle * 4 - t * 3.0) * drapeAmp * 0.5;
      const rx = (rProfile + drape) * Math.cos(angle);
      const rz = (rProfile * depthRatio + drape * 0.7) * Math.sin(angle);
      // Slight chest fullness forward (+z) and back shoulder curve (-z)
      const chestBulge = t > 0.45 && t < 0.85 ? Math.sin(((t - 0.45) / 0.4) * Math.PI) * 0.055 : 0;
      const zShift = Math.sin(angle) > 0 ? chestBulge * Math.sin(angle) : -chestBulge * 0.4 * Math.abs(Math.sin(angle));

      pos.setXYZ(i, rx, vy, rz + zShift);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Helper to sculpt a tapered garment sleeve along a smooth 3D curve.
 */
function buildSculptedSleeve(
  side: -1 | 1,
  upperRadius: number,
  cuffRadius: number,
  length: number,
  dropY: number,
  flareX: number,
  material: THREE.Material
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * flareX * 0.62, dropY + 0.08, 0),
    new THREE.Vector3(side * (flareX + 0.24), dropY - length * 0.24, 0.02),
    new THREE.Vector3(side * (flareX + 0.34), dropY - length * 0.64, 0.055),
    new THREE.Vector3(side * (flareX + 0.31), dropY - length, 0.085),
  ]);

  const tubularSegs = 28;
  const radialSegs = 22;
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1, radialSegs, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, center);
    const radius =
      upperRadius * (1 - t) +
      cuffRadius * t +
      Math.sin(t * Math.PI) * 0.03;

    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      const ripple = 1 + Math.sin(t * Math.PI * 5) * 0.035;
      pos.setXYZ(
        idx,
        center.x + vx * radius * ripple,
        center.y + vy * radius,
        center.z + vz * radius * 0.94
      );
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Helper to sculpt a pant leg (trackpants, joggers, cargo, or tailored trousers).
 */
function buildPantLeg(
  side: -1 | 1,
  topRadius: number,
  kneeRadius: number,
  ankleRadius: number,
  length: number,
  isPleated: boolean,
  material: THREE.Material
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(1, 1, length, 32, 32, false);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const t = (vy + length / 2) / length; // 0 ankle -> 1 hip

    let r = ankleRadius;
    if (t < 0.5) {
      const k = t / 0.5;
      r = ankleRadius + (kneeRadius - ankleRadius) * Math.pow(k, 0.85);
    } else {
      const k = (t - 0.5) / 0.5;
      r = kneeRadius + (topRadius - kneeRadius) * Math.pow(k, 0.85);
    }

    const angle = Math.atan2(vz, vx);
    const rOrig = Math.sqrt(vx * vx + vz * vz);
    if (rOrig > 0.001) {
      const crease = isPleated
        ? Math.exp(-Math.pow(Math.abs(Math.sin(angle)) - 1, 2) * 35) * 0.025
        : Math.sin(t * 14 + angle * 3) * 0.009;
      const rx = (r + crease * 0.2) * Math.cos(angle) * 0.96;
      const rz = (r + crease) * Math.sin(angle) * 1.04;
      const xOffset = side * (0.04 + (1 - t) * 0.03);
      pos.setXYZ(i, rx + xOffset, vy, rz);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds the complete 3D garment group matching the selected product category/silhouette.
 */
function buildGarmentGroup(
  modelType: GarmentModelType,
  fabricMat: THREE.MeshStandardMaterial,
  ribMat: THREE.MeshStandardMaterial,
  hardwareMat: THREE.MeshStandardMaterial,
  hasGraphic?: boolean,
  accentHex?: string
): THREE.Group {
  const group = new THREE.Group();

  if (modelType === 'hoodie') {
    const torso = buildSculptedTorso(1.38, 0.62, 0.68, 0.52, 0.024, fabricMat);
    torso.position.y = 0.08;
    group.add(torso);

    // Ribbed waist hem
    const hemGeo = new THREE.CylinderGeometry(0.585, 0.56, 0.14, 42);
    hemGeo.scale(1, 1, 0.51);
    const hem = new THREE.Mesh(hemGeo, ribMat);
    hem.position.y = -0.57;
    hem.castShadow = true;
    group.add(hem);

    // Sleeves + cuffs
    const leftSleeve = buildSculptedSleeve(-1, 0.25, 0.135, 1.24, 0.58, 0.44, fabricMat);
    const rightSleeve = buildSculptedSleeve(1, 0.25, 0.135, 1.24, 0.58, 0.44, fabricMat);
    group.add(leftSleeve, rightSleeve);

    [-1, 1].forEach((side) => {
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.115, 0.14, 24), ribMat);
      cuff.position.set(side * 0.75, -0.66, 0.09);
      cuff.rotation.z = side * 0.06;
      cuff.castShadow = true;
      group.add(cuff);
    });

    // Double-layered architectural hood
    const hoodGroup = new THREE.Group();
    const hoodOuterGeo = new THREE.SphereGeometry(0.36, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.72);
    hoodOuterGeo.scale(1.06, 1.12, 1.18);
    const hood = new THREE.Mesh(hoodOuterGeo, fabricMat);
    hood.position.set(0, 0.89, -0.1);
    hood.rotation.x = -0.45;
    hood.castShadow = true;
    hoodGroup.add(hood);

    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.08, 18, 36), ribMat);
    collarRing.rotation.x = Math.PI / 2 - 0.12;
    collarRing.scale.set(1.12, 0.92, 1);
    collarRing.position.set(0, 0.79, 0.04);
    hoodGroup.add(collarRing);
    group.add(hoodGroup);

    // Kangaroo pocket
    const pocketShape = new THREE.Shape();
    pocketShape.moveTo(-0.34, -0.18);
    pocketShape.lineTo(0.34, -0.18);
    pocketShape.lineTo(0.34, 0.01);
    pocketShape.lineTo(0.22, 0.16);
    pocketShape.lineTo(-0.22, 0.16);
    pocketShape.lineTo(-0.34, 0.01);
    pocketShape.closePath();
    const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 4,
    });
    const pocket = new THREE.Mesh(pocketGeo, fabricMat);
    pocket.position.set(0, -0.22, 0.305);
    pocket.castShadow = true;
    group.add(pocket);

    if (hasGraphic) {
      const decalTex = createGraphicDecalTexture(accentHex);
      const decalMat = new THREE.MeshStandardMaterial({
        map: decalTex,
        transparent: true,
        roughness: 0.88,
        depthWrite: false,
      });
      const backPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), decalMat);
      backPrint.position.set(0, 0.12, -0.375);
      backPrint.rotation.y = Math.PI;
      group.add(backPrint);
    }
  } else if (modelType === 'tshirt') {
    const torso = buildSculptedTorso(1.36, 0.59, 0.64, 0.48, 0.016, fabricMat);
    torso.position.y = 0.05;
    group.add(torso);

    // Boxy drop-shoulder short sleeves
    const leftSleeve = buildSculptedSleeve(-1, 0.235, 0.205, 0.58, 0.55, 0.42, fabricMat);
    const rightSleeve = buildSculptedSleeve(1, 0.235, 0.205, 0.58, 0.55, 0.42, fabricMat);
    group.add(leftSleeve, rightSleeve);

    // Thick 2.8cm bound ribbed crew collar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 20, 42), ribMat);
    collar.rotation.x = Math.PI / 2 - 0.1;
    collar.scale.set(1.12, 0.82, 1);
    collar.position.set(0, 0.72, 0.01);
    collar.castShadow = true;
    group.add(collar);

    // Dark interior neck opening
    const innerNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: '#111110', roughness: 0.98 })
    );
    innerNeck.scale.set(1.06, 1, 0.78);
    innerNeck.position.set(0, 0.695, 0.0);
    group.add(innerNeck);

    if (hasGraphic) {
      const decalTex = createGraphicDecalTexture(accentHex);
      const decalMat = new THREE.MeshStandardMaterial({
        map: decalTex,
        transparent: true,
        roughness: 0.9,
        depthWrite: false,
      });
      const backPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), decalMat);
      backPrint.position.set(0, 0.1, -0.34);
      backPrint.rotation.y = Math.PI;
      group.add(backPrint);
    }
  } else if (
    modelType === 'bomber' ||
    modelType === 'denim' ||
    modelType === 'shell'
  ) {
    const height = modelType === 'bomber' ? 1.24 : modelType === 'denim' ? 1.22 : 1.42;
    const torso = buildSculptedTorso(
      height,
      modelType === 'bomber' ? 0.63 : 0.6,
      0.69,
      0.54,
      modelType === 'shell' ? 0.022 : 0.014,
      fabricMat
    );
    torso.position.y = 0.05;
    group.add(torso);

    // Front center zipper / button placket
    const placketWidth = modelType === 'denim' ? 0.1 : 0.04;
    const placket = new THREE.Mesh(
      new THREE.BoxGeometry(placketWidth, height - 0.08, 0.04),
      modelType === 'denim' ? ribMat : hardwareMat
    );
    placket.position.set(0, 0.05, 0.365);
    group.add(placket);

    if (modelType === 'denim') {
      // Matte oxidized steel shank buttons
      for (let i = 0; i < 6; i++) {
        const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16), hardwareMat);
        btn.rotation.x = Math.PI / 2;
        btn.position.set(0, 0.5 - i * 0.2, 0.39);
        group.add(btn);
      }
      // Two chest flap pockets
      [-0.25, 0.25].forEach((px) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.045), fabricMat);
        p.position.set(px, 0.22, 0.34);
        group.add(p);
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.055), fabricMat);
        flap.position.set(px, 0.31, 0.345);
        group.add(flap);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12), hardwareMat);
        b.rotation.x = Math.PI / 2;
        b.position.set(px, 0.295, 0.378);
        group.add(b);
      });
      // Classic folded point collar
      [-1, 1].forEach((side) => {
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.06), fabricMat);
        c.position.set(side * 0.16, 0.72, 0.09);
        c.rotation.set(0.55, side * -0.35, side * 0.2);
        group.add(c);
      });
    } else if (modelType === 'bomber') {
      // Bomber ribbed collar, hem & cuffs
      const bCollar = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 16, 36), ribMat);
      bCollar.rotation.x = Math.PI / 2 - 0.1;
      bCollar.scale.set(1.12, 0.88, 1);
      bCollar.position.set(0, 0.68, 0.02);
      group.add(bCollar);

      const bHem = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.56, 0.13, 40), ribMat);
      bHem.scale.set(1, 1, 0.53);
      bHem.position.y = -0.54;
      group.add(bHem);

      // Utility zip pocket on left sleeve
      const uPocket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.13), fabricMat);
      uPocket.position.set(0.75, 0.18, 0.05);
      uPocket.rotation.z = -0.18;
      group.add(uPocket);
      const uZip = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.18, 0.025), hardwareMat);
      uZip.position.set(0.79, 0.18, 0.1);
      uZip.rotation.z = -0.18;
      group.add(uZip);
    } else {
      // Stand funnel collar for Aero Shell jacket
      const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.2, 32), fabricMat);
      funnel.scale.set(1.08, 1, 0.85);
      funnel.position.set(0, 0.78, 0.01);
      group.add(funnel);
      // Slanted welt zips
      [-0.31, 0.31].forEach((px) => {
        const z = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.03), hardwareMat);
        z.position.set(px, -0.22, 0.33);
        z.rotation.z = px > 0 ? -0.12 : 0.12;
        group.add(z);
      });
    }

    // Long sculpted sleeves
    const lSleeve = buildSculptedSleeve(-1, 0.26, 0.145, 1.24, 0.56, 0.45, fabricMat);
    const rSleeve = buildSculptedSleeve(1, 0.26, 0.145, 1.24, 0.56, 0.45, fabricMat);
    group.add(lSleeve, rSleeve);
    [-1, 1].forEach((side) => {
      const cuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.125, 0.12, 24),
        modelType === 'bomber' ? ribMat : fabricMat
      );
      cuff.position.set(side * 0.76, -0.68, 0.085);
      group.add(cuff);
    });

    // Two-way zipper pull tab
    if (modelType !== 'denim') {
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.03), hardwareMat);
      pull.position.set(0, 0.45, 0.39);
      group.add(pull);
    }
  } else {
    // Bottoms: trackpants, joggers, cargo, trousers
    const isPleated = modelType === 'trousers';
    const isCargo = modelType === 'cargo';
    const isJoggers = modelType === 'joggers';
    const topR = isPleated ? 0.33 : isCargo ? 0.34 : 0.31;
    const kneeR = isPleated ? 0.255 : isCargo ? 0.27 : 0.22;
    const ankleR = isJoggers ? 0.145 : isPleated ? 0.22 : isCargo ? 0.215 : 0.165;

    // Waistband
    const waistGeo = new THREE.CylinderGeometry(0.56, 0.59, 0.17, 40);
    waistGeo.scale(1.06, 1, 0.62);
    const waist = new THREE.Mesh(waistGeo, isPleated ? fabricMat : ribMat);
    waist.position.y = 0.88;
    waist.castShadow = true;
    group.add(waist);

    // Pelvis bridge
    const pelvisGeo = new THREE.CylinderGeometry(0.58, 0.56, 0.36, 36);
    pelvisGeo.scale(1.04, 1, 0.62);
    const pelvis = new THREE.Mesh(pelvisGeo, fabricMat);
    pelvis.position.y = 0.64;
    pelvis.castShadow = true;
    group.add(pelvis);

    const leftLeg = buildPantLeg(-1, topR, kneeR, ankleR, 1.56, isPleated, fabricMat);
    const rightLeg = buildPantLeg(1, topR, kneeR, ankleR, 1.56, isPleated, fabricMat);
    leftLeg.position.set(-0.27, -0.18, 0);
    rightLeg.position.set(0.27, -0.18, 0);
    group.add(leftLeg, rightLeg);

    if (isJoggers) {
      [-1, 1].forEach((side) => {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.13, 28), ribMat);
        cuff.position.set(side * 0.34, -0.96, 0);
        cuff.castShadow = true;
        group.add(cuff);
      });
    }

    if (isCargo) {
      [-1, 1].forEach((side) => {
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.28), fabricMat);
        pocket.position.set(side * 0.56, 0.08, 0.02);
        pocket.rotation.z = side * -0.05;
        pocket.castShadow = true;
        group.add(pocket);
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.08, 0.29), ribMat);
        flap.position.set(side * 0.56, 0.23, 0.02);
        group.add(flap);
      });
    }

    if (modelType === 'trackpants') {
      // Sleek matte tonal side seam stripe
      [-1, 1].forEach((side) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.52, 0.03), hardwareMat);
        stripe.position.set(side * 0.535, -0.14, 0.02);
        stripe.rotation.z = side * -0.045;
        group.add(stripe);
      });
    }

    // Minimalist drawcord tips for athletic/joggers
    if (!isPleated && !isCargo) {
      [-0.08, 0.08].forEach((x) => {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 10), hardwareMat);
        cord.position.set(x, 0.77, 0.35);
        cord.rotation.z = x > 0 ? 0.14 : -0.14;
        group.add(cord);
      });
    }

    group.position.y = 0.06;
  }

  return group;
}

export const Garment3DViewer: React.FC<Garment3DViewerProps> = ({
  modelType,
  fabricType,
  color,
  productName,
  hasGraphic,
  onColorSelect,
  colorVariants,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const fabricMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const ribMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const autoRotateRef = useRef(true);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Smooth color update without recreating the WebGL scene
  useEffect(() => {
    if (fabricMatRef.current) {
      fabricMatRef.current.color.set(color.hex);
    }
    if (ribMatRef.current) {
      const c = new THREE.Color(color.hex);
      // Slightly deeper shade on ribbed trims for authentic contrast
      c.multiplyScalar(0.88);
      ribMatRef.current.color.copy(c);
    }
  }, [color.hex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE6');

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0.35, 0.28, 3.85);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.15;
    controls.maxDistance = 5.4;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.35;
    controlsRef.current = controls;

    // Studio 3-point lighting rig
    const ambient = new THREE.AmbientLight('#fffaf2', 0.85);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight('#ffffff', '#d8d0c4', 0.72);
    hemi.position.set(0, 6, 0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff8ed', 2.0);
    keyLight.position.set(3.2, 4.4, 3.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#e3e8f2', 0.9);
    fillLight.position.set(-3.8, 1.8, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#fff3df', 1.25);
    rimLight.position.set(0, 2.8, -3.5);
    scene.add(rimLight);

    // Subtle curved studio pedestal & soft contact shadow floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.4, 64),
      new THREE.ShadowMaterial({ opacity: 0.16, color: '#2b251e' })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.12;
    floor.receiveShadow = true;
    scene.add(floor);

    const pedestalRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 0.975, 64),
      new THREE.MeshBasicMaterial({ color: '#cfc7ba', transparent: true, opacity: 0.55 })
    );
    pedestalRing.rotation.x = -Math.PI / 2;
    pedestalRing.position.y = -1.115;
    scene.add(pedestalRing);

    // Procedural PBR fabric materials
    const { bumpMap, roughnessMap, grainMap } = createFabricTextures(fabricType);
    const isNylon = fabricType === 'technical-nylon' || fabricType === 'ripstop';

    const fabricMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color.hex),
      map: grainMap,
      bumpMap,
      bumpScale: fabricType === 'french-terry' ? 0.022 : fabricType === 'selvedge-denim' ? 0.018 : 0.012,
      roughnessMap,
      roughness: isNylon ? 0.46 : fabricType === 'wool-blend' ? 0.88 : 0.84,
      metalness: isNylon ? 0.08 : 0.02,
    });
    fabricMatRef.current = fabricMat;

    const ribColor = new THREE.Color(color.hex).multiplyScalar(0.88);
    const ribMat = new THREE.MeshStandardMaterial({
      color: ribColor,
      bumpMap,
      bumpScale: 0.032,
      roughness: 0.92,
      metalness: 0.02,
    });
    ribMatRef.current = ribMat;

    const hardwareMat = new THREE.MeshStandardMaterial({
      color: '#46484b',
      roughness: 0.32,
      metalness: 0.78,
    });

    const garmentGroup = buildGarmentGroup(
      modelType,
      fabricMat,
      ribMat,
      hardwareMat,
      hasGraphic,
      color.accentHex
    );
    scene.add(garmentGroup);

    setIsLoaded(true);

    let frameId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      // Subtle suspended floating breathing motion
      garmentGroup.position.y = Math.sin(t * 1.15) * 0.028;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      grainMap.dispose();
      fabricMat.dispose();
      ribMat.dispose();
      hardwareMat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelType, fabricType, hasGraphic, color.accentHex]);

  const handleZoom = (delta: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    const dir = cam.position.clone().normalize();
    const nextDist = THREE.MathUtils.clamp(cam.position.length() + delta, 2.15, 5.4);
    cam.position.copy(dir.multiplyScalar(nextDist));
  };

  const handleReset = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0.35, 0.28, 3.85);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-studio select-none">
      {/* 3D WebGL Canvas Mount */}
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D model of ${productName} in ${color.name}`}
      />

      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-studio">
          <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-taupe">
            <Sparkles className="h-4 w-4 animate-pulse" />
            Initializing 3D Studio
          </div>
        </div>
      )}

      {/* Top Overlay Badges */}
      <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 bg-obsidian/90 px-3 py-1.5 text-[10px] font-medium uppercase tracking-editorial text-alabaster backdrop-blur-sm">
          <Move3d className="h-3.5 w-3.5" />
          Interactive 3D Studio
        </span>
        <span className="bg-alabaster/90 px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-wider text-obsidian backdrop-blur-sm">
          {fabricType.replace('-', ' ')}
        </span>
      </div>

      {/* Bottom Controls Bar */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
        {colorVariants && onColorSelect ? (
          <div className="flex items-center gap-2 bg-alabaster/90 px-3 py-2 backdrop-blur-md">
            <span className="mr-1 hidden text-[10px] font-medium uppercase tracking-wider text-taupe sm:inline">
              Color
            </span>
            {colorVariants.map((variant) => {
              const active = variant.id === color.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => onColorSelect(variant)}
                  title={variant.name}
                  className={`h-5 w-5 rounded-full transition-transform ${
                    active ? 'scale-110 ring-2 ring-obsidian ring-offset-2 ring-offset-alabaster' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: variant.hex }}
                  aria-label={`Select color ${variant.name}`}
                />
              );
            })}
          </div>
        ) : (
          <div className="bg-alabaster/85 px-3 py-1.5 text-[10px] uppercase tracking-wider text-charcoal backdrop-blur-sm">
            Drag to rotate 360° · Scroll to zoom
          </div>
        )}

        <div className="flex items-center gap-1 bg-alabaster/90 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`flex h-8 w-8 items-center justify-center transition ${
              autoRotate ? 'bg-obsidian text-alabaster' : 'text-obsidian hover:bg-stone-250/60'
            }`}
            title={autoRotate ? 'Pause rotation' : 'Auto rotate'}
            aria-label={autoRotate ? 'Pause rotation' : 'Auto rotate'}
          >
            <RotateCw className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-0.45)}
            className="flex h-8 w-8 items-center justify-center text-obsidian transition hover:bg-stone-250/60"
            title="Zoom in"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.45)}
            className="flex h-8 w-8 items-center justify-center text-obsidian transition hover:bg-stone-250/60"
            title="Zoom out"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex h-8 w-8 items-center justify-center text-obsidian transition hover:bg-stone-250/60"
            title="Reset view"
            aria-label="Reset camera view"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
