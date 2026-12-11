// High-Resolution Smooth Procedural PBR Textures & Articulated 3D Character Models (Zero Pixelation)
import * as THREE from "./vendor/three.module.js";

const texCache = new Map();
const bumpCache = new Map();

function hash(x, y, seed = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function makeSmoothCanvas(size = 256) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return [c, c.getContext("2d")];
}

function configureSmoothTex(c, isColor = true) {
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getSmoothTexture(name) {
  if (texCache.has(name)) return texCache.get(name);
  const S = 256;
  const [c, ctx] = makeSmoothCanvas(S);

  const softNoise = (baseHex, speckles, seed) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < speckles.count; i++) {
      const x = hash(i, 1, seed) * S;
      const y = hash(1, i, seed + 3) * S;
      const r = speckles.minR + hash(i, i, seed + 7) * (speckles.maxR - speckles.minR);
      ctx.fillStyle = i % 2 === 0 ? speckles.light : speckles.dark;
      ctx.globalAlpha = speckles.alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  if (name === "grass" || name === "grass2" || name === "flower") {
    softNoise("#3f7539", { count: 420, minR: 4, maxR: 18, light: "#539448", dark: "#2c5728", alpha: 0.22 }, name === "grass2" ? 13 : 5);
    // Soft organic grass blades
    for (let i = 0; i < 220; i++) {
      const x = hash(i, 9, 31) * S;
      const y = hash(9, i, 37) * S;
      ctx.strokeStyle = i % 3 === 0 ? "rgba(134, 239, 172, 0.18)" : "rgba(34, 84, 34, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 3, y - 6, x + 5, y - 11);
      ctx.stroke();
    }
    if (name === "flower") {
      for (let i = 0; i < 18; i++) {
        const fx = 18 + hash(i, 3, 91) * (S - 36);
        const fy = 18 + hash(3, i, 97) * (S - 36);
        ctx.fillStyle = i % 2 === 0 ? "#fdf2f8" : "#fef08a";
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (name === "snowGrass") {
    softNoise("#cbd5e1", { count: 360, minR: 8, maxR: 28, light: "#f8fafc", dark: "#94a3b8", alpha: 0.28 }, 42);
  } else if (name === "marshGrass") {
    softNoise("#334e18", { count: 380, minR: 5, maxR: 22, light: "#4d7c0f", dark: "#1a2e05", alpha: 0.25 }, 57);
  } else if (name === "dirt") {
    softNoise("#6f4e32", { count: 460, minR: 3, maxR: 16, light: "#8b6340", dark: "#4e3520", alpha: 0.24 }, 21);
  } else if (name === "cobble") {
    ctx.fillStyle = "#3f4654";
    ctx.fillRect(0, 0, S, S);
    const rows = 5;
    const cols = 4;
    const cw = S / cols;
    const ch = S / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const ox = (r % 2) * (cw * 0.5);
        const x = (col * cw + ox) % S;
        const y = r * ch;
        const shade = 95 + Math.floor(hash(col, r, 71) * 32);
        const grad = ctx.createRadialGradient(x + cw * 0.4, y + ch * 0.35, 4, x + cw * 0.5, y + ch * 0.5, cw * 0.65);
        grad.addColorStop(0, `rgb(${shade + 22},${shade + 26},${shade + 35})`);
        grad.addColorStop(1, `rgb(${shade - 12},${shade - 8},${shade})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, cw - 6, ch - 6, 10);
        ctx.fill();
      }
    }
  } else if (name === "darkfloor") {
    softNoise("#1f2430", { count: 280, minR: 8, maxR: 26, light: "#2e3648", dark: "#131720", alpha: 0.3 }, 83);
    ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
    ctx.lineWidth = 3;
    for (let i = 0; i <= S; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, S); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
    }
  } else if (name === "water" || name === "swampWater") {
    const grad = ctx.createLinearGradient(0, 0, S, S);
    if (name === "water") {
      grad.addColorStop(0, "#1d4ed8");
      grad.addColorStop(0.5, "#2563eb");
      grad.addColorStop(1, "#1e40af");
    } else {
      grad.addColorStop(0, "#14532d");
      grad.addColorStop(0.5, "#166534");
      grad.addColorStop(1, "#052e16");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = name === "water" ? "rgba(191, 219, 254, 0.25)" : "rgba(134, 239, 172, 0.18)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const y = (i / 24) * S;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(S * 0.33, y + 6, S * 0.66, y - 6, S, y);
      ctx.stroke();
    }
  } else if (name === "bridge" || name === "boardwalk") {
    ctx.fillStyle = "#5c361a";
    ctx.fillRect(0, 0, S, S);
    for (let x = 0; x < S; x += 32) {
      const g = ctx.createLinearGradient(x, 0, x + 30, 0);
      g.addColorStop(0, "#8c542b");
      g.addColorStop(0.5, "#9c6034");
      g.addColorStop(1, "#6b3f1f");
      ctx.fillStyle = g;
      ctx.fillRect(x + 1, 0, 29, S);
    }
  } else if (name === "wall") {
    softNoise("#d6d3d1", { count: 240, minR: 6, maxR: 22, light: "#e7e5e4", dark: "#a8a29e", alpha: 0.25 }, 61);
    ctx.fillStyle = "#57371e";
    ctx.fillRect(0, 0, 18, S);
    ctx.fillRect(S - 18, 0, 18, S);
    ctx.fillRect(0, S * 0.48, S, 16);
    // Warm lit window
    const wg = ctx.createRadialGradient(S / 2, S * 0.26, 4, S / 2, S * 0.26, 42);
    wg.addColorStop(0, "#fef08a");
    wg.addColorStop(1, "#d97706");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.roundRect(S * 0.32, S * 0.12, S * 0.36, S * 0.28, 6);
    ctx.fill();
  } else if (name === "roof") {
    ctx.fillStyle = "#6c2712";
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 32) {
      const g = ctx.createLinearGradient(0, y, 0, y + 32);
      g.addColorStop(0, "#9a3412");
      g.addColorStop(1, "#5c1f0c");
      ctx.fillStyle = g;
      ctx.fillRect(0, y + 2, S, 28);
    }
  } else if (name === "roofBurned") {
    softNoise("#1c1917", { count: 200, minR: 6, maxR: 24, light: "#44403c", dark: "#0c0a09", alpha: 0.45 }, 99);
  } else {
    softNoise("#64748b", { count: 160, minR: 6, maxR: 22, light: "#94a3b8", dark: "#475569", alpha: 0.25 }, 7);
  }

  const tex = configureSmoothTex(c, true);
  texCache.set(name, tex);
  return tex;
}

export function getBumpTexture(name = "generic") {
  if (bumpCache.has(name)) return bumpCache.get(name);
  const S = 256;
  const [c, ctx] = makeSmoothCanvas(S);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 400; i++) {
    const x = hash(i, 2, 17) * S;
    const y = hash(2, i, 29) * S;
    const r = 3 + hash(i, i, 41) * 14;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = configureSmoothTex(c, false);
  bumpCache.set(name, tex);
  return tex;
}

const PALETTES = {
  villager: { hair: 0x7c4a1d, shirt: 0x4d7c0f, skin: 0xf1c29b },
  mayor: { hair: 0xcbd5e1, shirt: 0x6d28d9, skin: 0xf1c29b, hat: 0xd97706 },
  guildmaster: { hair: 0x475569, shirt: 0x1e40af, skin: 0xe2b48f, hat: 0x1e293b },
  blacksmith: { hair: 0x292524, shirt: 0x9a3412, skin: 0xd6a47e },
  alchemist: { hair: 0x9333ea, shirt: 0x0f766e, skin: 0xf1c29b },
  beggar: { hair: 0x94a3b8, shirt: 0x78716c, skin: 0xd9b391 },
  merchant: { hair: 0xb45309, shirt: 0xbe185d, skin: 0xf1c29b, hat: 0xf59e0b },
  miller: { hair: 0xfde68a, shirt: 0xd97706, skin: 0xf1c29b },
  bandit: { hair: 0x1f2937, shirt: 0x991b1b, skin: 0xe0b394, hat: 0x7f1d1d },
  guard: { hair: 0x475569, shirt: 0x475569, skin: 0xf1c29b, hat: 0x94a3b8 },
  hermit: { hair: 0x14532d, shirt: 0x15803d, skin: 0xe2b48f, hat: 0x166534 },
  miner: { hair: 0x78350f, shirt: 0xb45309, skin: 0xd6a47e, hat: 0xeab308 },
  witch: { hair: 0x4c1d95, shirt: 0x581c87, skin: 0xcbd5e1, hat: 0x3b0764 },
  innkeeper: { hair: 0x9a3412, shirt: 0xbe123c, skin: 0xfde2c4 },
  caretaker: { hair: 0x64748b, shirt: 0x334155, skin: 0xcbd5e1 },
  smuggler: { hair: 0x1e293b, shirt: 0x0369a1, skin: 0xe2b48f, hat: 0x0c4a6e },
  courier: { hair: 0x92400e, shirt: 0x0284c7, skin: 0xf1c29b }
};

export function createHeroMesh() {
  const group = new THREE.Group();

  const bootMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.75 });
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 12), bootMat);
  legL.position.set(-0.11, 0.22, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 12), bootMat);
  legR.position.set(0.11, 0.22, 0);
  legR.castShadow = true;

  const tunicMat = new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.55, metalness: 0.1 });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.52, 16), tunicMat);
  torso.position.y = 0.64;
  torso.castShadow = true;

  const armMat = new THREE.MeshStandardMaterial({ color: 0x22543d, roughness: 0.65 });
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.28, 6, 10), armMat);
  armL.position.set(-0.26, 0.66, 0);
  armL.rotation.z = 0.16;

  const capeMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.85, side: THREE.DoubleSide });
  const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.62, 12, 1, true, Math.PI * 0.65, Math.PI * 0.7), capeMat);
  cape.position.set(0, 0.58, -0.05);
  cape.castShadow = true;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.6 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), skinMat);
  head.position.y = 1.09;
  head.castShadow = true;

  const hairMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.7 });
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hair.position.y = 1.11;

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
  eyeL.position.set(-0.065, 1.10, 0.175);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
  eyeR.position.set(0.065, 1.10, 0.175);

  // Articulated Steel Sword
  const swordPivot = new THREE.Group();
  swordPivot.position.set(0.27, 0.70, 0.06);
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.26, 6, 10), armMat);
  armR.position.set(0, -0.08, 0.04);
  armR.rotation.x = -0.35;
  const blade = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.68, 4),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
  );
  blade.scale.set(0.55, 1, 1.3);
  blade.position.set(0, 0.28, 0.24);
  blade.rotation.x = Math.PI * 0.30;
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 8), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.25 }));
  hilt.rotation.z = Math.PI / 2;
  hilt.position.set(0, 0.04, 0.12);
  swordPivot.add(armR, blade, hilt);

  // Smooth Angelic Halo + Curved Demon Horns
  const haloMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.2, roughness: 0.2 });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 12, 32), haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.46;
  halo.visible = false;

  const hornMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x450a0a, roughness: 0.35 });
  const hornCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 1.24, 0.02),
    new THREE.Vector3(-0.20, 1.36, 0.04),
    new THREE.Vector3(-0.16, 1.47, -0.02)
  ]);
  const hornCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, 1.24, 0.02),
    new THREE.Vector3(0.20, 1.36, 0.04),
    new THREE.Vector3(0.16, 1.47, -0.02)
  ]);
  const hornL = new THREE.Mesh(new THREE.TubeGeometry(hornCurveL, 12, 0.035, 8, false), hornMat);
  const hornR = new THREE.Mesh(new THREE.TubeGeometry(hornCurveR, 12, 0.035, 8, false), hornMat);
  hornL.visible = false;
  hornR.visible = false;

  group.add(legL, legR, torso, armL, cape, head, hair, eyeL, eyeR, swordPivot, halo, hornL, hornR);

  group.userData = {
    legL, legR, swordPivot, halo, hornL, hornR,
    tunicMat, armMat, capeMat, skinMat, hairMat, eyeMat,
    updateAlignment(kind) {
      if (kind === "good") {
        tunicMat.color.setHex(0x2563eb);
        armMat.color.setHex(0x1d4ed8);
        capeMat.color.setHex(0xf59e0b);
        skinMat.color.setHex(0xfde2c4);
        hairMat.color.setHex(0xfde047);
        eyeMat.color.setHex(0x38bdf8);
        halo.visible = true;
        hornL.visible = false;
        hornR.visible = false;
      } else if (kind === "evil") {
        tunicMat.color.setHex(0x3b0712);
        armMat.color.setHex(0x27050c);
        capeMat.color.setHex(0x991b1b);
        skinMat.color.setHex(0xcbd5e1);
        hairMat.color.setHex(0x1e293b);
        eyeMat.color.setHex(0xef4444);
        halo.visible = false;
        hornL.visible = true;
        hornR.visible = true;
      } else {
        tunicMat.color.setHex(0x2f855a);
        armMat.color.setHex(0x22543d);
        capeMat.color.setHex(0x14532d);
        skinMat.color.setHex(0xf1c29b);
        hairMat.color.setHex(0x6b4423);
        eyeMat.color.setHex(0x1e293b);
        halo.visible = false;
        hornL.visible = false;
        hornR.visible = false;
      }
    }
  };

  return group;
}

export function createEntityMesh(kind) {
  const g = new THREE.Group();

  if (kind === "wolf" || kind === "hound") {
    const col = kind === "hound" ? 0xb45309 : 0x64748b;
    const furMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 6, 12), furMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.36;
    body.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), furMat);
    head.position.set(0, 0.48, 0.36);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), furMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.45, 0.52);

    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), furMat);
    earL.position.set(-0.09, 0.62, 0.33);
    const earR = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), furMat);
    earR.position.set(0.09, 0.62, 0.33);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), furMat);
    tail.rotation.x = -Math.PI * 0.65;
    tail.position.set(0, 0.42, -0.34);

    const eyeMat = new THREE.MeshBasicMaterial({ color: kind === "hound" ? 0x0f172a : 0xef4444 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeMat);
    eyeL.position.set(-0.06, 0.50, 0.48);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeMat);
    eyeR.position.set(0.06, 0.50, 0.48);

    for (const [lx, lz] of [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.28, 8), furMat);
      leg.position.set(lx, 0.14, lz);
      g.add(leg);
    }
    g.add(body, head, snout, earL, earR, tail, eyeL, eyeR);
  } else if (kind === "golem") {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92, flatShading: true });
    const torso = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), stoneMat);
    torso.position.y = 0.72;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), stoneMat);
    head.position.y = 1.28;
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const eyes = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeMat);
    eyes.position.set(0, 1.28, 0.18);
    g.add(torso, head, eyes);
  } else if (kind === "spider") {
    const mat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.6 });
    const abd = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat);
    abd.position.set(0, 0.30, -0.18);
    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat);
    thorax.position.set(0, 0.28, 0.16);
    g.add(abd, thorax);
    for (let i = 0; i < 4; i++) {
      const z = -0.15 + i * 0.12;
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.015, 0.42, 6), mat);
        leg.position.set(side * 0.28, 0.22, z);
        leg.rotation.z = side * 0.85;
        g.add(leg);
      }
    }
  } else if (kind === "shade" || kind === "malakor" || kind === "ghost") {
    const col = kind === "malakor" ? 0x581c87 : kind === "ghost" ? 0x0891b2 : 0x312e81;
    const eyeCol = kind === "malakor" ? 0xf43f5e : kind === "ghost" ? 0xffffff : 0x38bdf8;
    const scale = kind === "malakor" ? 1.32 : 1.0;
    const robe = new THREE.Mesh(
      new THREE.ConeGeometry(0.32 * scale, 1.15 * scale, 16),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.28, roughness: 0.5 })
    );
    robe.position.y = 0.60 * scale;
    robe.castShadow = true;
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.19 * scale, 16, 14), new THREE.MeshStandardMaterial({ color: 0x1e1b4b }));
    hood.position.y = 1.22 * scale;
    const eyeMat = new THREE.MeshBasicMaterial({ color: eyeCol });
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.03 * scale, 8, 8), eyeMat);
    eL.position.set(-0.06 * scale, 1.22 * scale, 0.17 * scale);
    const eR = new THREE.Mesh(new THREE.SphereGeometry(0.03 * scale, 8, 8), eyeMat);
    eR.position.set(0.06 * scale, 1.22 * scale, 0.17 * scale);
    g.add(robe, hood, eL, eR);
    if (kind === "malakor") {
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 24), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.8 }));
      crown.rotation.x = Math.PI / 2;
      crown.position.y = 1.92;
      g.add(crown);
    }
  } else {
    const p = PALETTES[kind] || PALETTES.villager;
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 6, 10), legMat);
    legL.position.set(-0.10, 0.20, 0);
    const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 6, 10), legMat);
    legR.position.set(0.10, 0.20, 0);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.50, 14), new THREE.MeshStandardMaterial({ color: p.shirt, roughness: 0.7 }));
    torso.position.y = 0.60;
    torso.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), new THREE.MeshStandardMaterial({ color: p.skin, roughness: 0.6 }));
    head.position.y = 1.02;
    head.castShadow = true;

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.195, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: p.hair }));
    hair.position.y = 1.04;

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eL.position.set(-0.06, 1.03, 0.165);
    const eR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eR.position.set(0.06, 1.03, 0.165);

    g.add(legL, legR, torso, head, hair, eL, eR);
    if (p.hat) {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 16), new THREE.MeshStandardMaterial({ color: p.hat }));
      brim.position.y = 1.18;
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.24, 14), new THREE.MeshStandardMaterial({ color: p.hat }));
      top.position.y = 1.30;
      g.add(brim, top);
    }
  }
  return g;
}

// Smooth High-Resolution 128x128 Character Portrait
export function renderPortrait(targetCanvas, kind) {
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  const ctx = targetCanvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);

  const p = PALETTES[kind] || (kind === "malakor" ? { hair: 0x581c87, shirt: 0x3b0764, skin: 0x1e1b4b, hat: 0xfacc15 } : PALETTES.villager);
  const hex = (n) => "#" + n.toString(16).padStart(6, "0");

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 8, w * 0.5, h * 0.5, w * 0.65);
  bg.addColorStop(0, "#1e293b");
  bg.addColorStop(1, "#090d14");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Shoulders / Tunic
  ctx.fillStyle = hex(p.shirt);
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.96, w * 0.36, h * 0.28, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Neck & Head
  ctx.fillStyle = hex(p.skin);
  ctx.fillRect(w * 0.42, h * 0.62, w * 0.16, h * 0.16);
  const faceGrad = ctx.createRadialGradient(w * 0.45, h * 0.42, 6, w * 0.5, h * 0.48, w * 0.28);
  faceGrad.addColorStop(0, hex(p.skin));
  faceGrad.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = hex(p.skin);
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.47, w * 0.22, h * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Hood
  ctx.fillStyle = hex(p.hair);
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.31, w * 0.24, h * 0.16, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  if (p.hat) {
    ctx.fillStyle = hex(p.hat);
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.24, w * 0.30, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * 0.24);
    ctx.lineTo(w * 0.5, h * 0.06);
    ctx.lineTo(w * 0.66, h * 0.24);
    ctx.closePath();
    ctx.fill();
  }

  // Smooth Eyes
  ctx.fillStyle = kind === "malakor" ? "#f43f5e" : "#0f172a";
  ctx.beginPath();
  ctx.arc(w * 0.41, h * 0.46, w * 0.032, 0, Math.PI * 2);
  ctx.arc(w * 0.59, h * 0.46, w * 0.032, 0, Math.PI * 2);
  ctx.fill();
}

// Atmospheric GTA-style Sky Gradient Shader + Sun Disc
export function createSkyDome() {
  const uniforms = {
    topColor: { value: new THREE.Color(0x1d4ed8) },
    horizonColor: { value: new THREE.Color(0xfdba74) },
    sunDir: { value: new THREE.Vector3(0.5, 0.35, -0.7).normalize() },
    sunColor: { value: new THREE.Color(0xfff7ed) }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 d = normalize(vWorldPos - cameraPosition);
        float h = clamp(d.y * 1.4, 0.0, 1.0);
        vec3 col = mix(horizonColor, topColor, pow(h, 0.6));
        float sunAmt = max(dot(d, normalize(sunDir)), 0.0);
        col += sunColor * pow(sunAmt, 42.0) * 0.85;
        col += sunColor * pow(sunAmt, 6.0) * 0.18;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 20), mat);
  dome.userData.uniforms = uniforms;
  return dome;
}

export function createClouds() {
  const group = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95, transparent: true, opacity: 0.82 });
  for (let i = 0; i < 18; i++) {
    const c = new THREE.Group();
    const puffs = 3 + (i % 3);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.6 + (p % 2) * 0.8, 12, 10), cloudMat);
      m.position.set((p - 1) * 1.5, (p % 2) * 0.4, ((i + p) % 2) * 0.5);
      m.scale.set(1.5, 0.65, 1.1);
      c.add(m);
    }
    c.position.set(10 + ((i * 19) % 70), 19 + (i % 4) * 1.8, 8 + ((i * 23) % 60));
    c.userData.speed = 0.25 + (i % 4) * 0.08;
    group.add(c);
  }
  return group;
}

// Rideable 3D Warhorse Steed (GTA-style open-world mount)
export function createHorseMount() {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.65 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.5 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.92, 8, 16), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.95, 0);
  body.castShadow = true;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.68, 12), coatMat);
  neck.position.set(0, 1.32, 0.54);
  neck.rotation.x = 0.55;
  neck.castShadow = true;

  const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.30, 6, 12), coatMat);
  head.position.set(0, 1.54, 0.78);
  head.rotation.x = Math.PI * 0.62;
  head.castShadow = true;

  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.12), maneMat);
  mane.position.set(0, 1.40, 0.44);
  mane.rotation.x = 0.55;

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.52), saddleMat);
  saddle.position.set(0, 1.25, -0.02);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 8), maneMat);
  tail.position.set(0, 0.90, -0.72);
  tail.rotation.x = -0.35;

  const legs = [];
  for (const [lx, lz] of [[-0.20, 0.42], [0.20, 0.42], [-0.20, -0.42], [0.20, -0.42]]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.62, 6, 10), coatMat);
    leg.position.set(lx, 0.45, lz);
    leg.castShadow = true;
    g.add(leg);
    legs.push(leg);
  }
  g.add(body, neck, head, mane, saddle, tail);
  g.userData.legs = legs;
  return g;
}
