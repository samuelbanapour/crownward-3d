// Procedural Pixel-Art 3D Textures, 3D Hero Morphing & Character Meshes
import * as THREE from "./vendor/three.module.js";

const texCache = new Map();

function hash(x, y, seed = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export function getPixelTexture(name) {
  if (texCache.has(name)) return texCache.get(name);
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext("2d");
  const px = (x, y, col, w = 1, h = 1) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };

  if (name === "grass" || name === "grass2" || name === "flower") {
    px(0, 0, "#3f7d3a", 16, 16);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = hash(x, y, name === "grass2" ? 9 : 3);
        if (r > 0.85) px(x, y, "#529949");
        else if (r < 0.15) px(x, y, "#2e612a");
      }
    }
    if (name === "flower") {
      px(3, 4, "#f8fafc", 3, 3);
      px(4, 5, "#facc15");
      px(10, 10, "#f472b6", 3, 3);
      px(11, 11, "#fde047");
    }
  } else if (name === "snowGrass") {
    px(0, 0, "#cbd5e1", 16, 16);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = hash(x, y, 42);
        if (r > 0.82) px(x, y, "#f8fafc");
        else if (r < 0.16) px(x, y, "#94a3b8");
      }
    }
  } else if (name === "marshGrass") {
    px(0, 0, "#365314", 16, 16);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = hash(x, y, 57);
        if (r > 0.84) px(x, y, "#4d7c0f");
        else if (r < 0.16) px(x, y, "#1a2e05");
      }
    }
  } else if (name === "cobble") {
    px(0, 0, "#525866", 16, 16);
    [[1, 1, 6, 5], [8, 1, 7, 4], [1, 7, 4, 4], [6, 6, 6, 5], [1, 12, 7, 3], [9, 12, 6, 3]].forEach(([sx, sy, sw, sh]) => {
      px(sx, sy, "#737b8c", sw, sh);
      px(sx, sy, "#94a3b8", sw, 1);
    });
  } else if (name === "dirt") {
    px(0, 0, "#7c5836", 16, 16);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = hash(x, y, 21);
        if (r > 0.85) px(x, y, "#946b45");
        else if (r < 0.14) px(x, y, "#614327");
      }
    }
  } else if (name === "darkfloor") {
    px(0, 0, "#242834", 16, 16);
    px(1, 1, "#303647", 6, 6);
    px(8, 1, "#2c3140", 7, 6);
    px(1, 8, "#2c3140", 7, 7);
    px(9, 8, "#303647", 6, 7);
  } else if (name === "water") {
    px(0, 0, "#1d4ed8", 16, 16);
    px(2, 4, "#60a5fa", 5, 1);
    px(8, 10, "#93c5fd", 5, 1);
  } else if (name === "swampWater") {
    px(0, 0, "#14532d", 16, 16);
    px(3, 5, "#4ade80", 4, 1);
    px(8, 11, "#22c55e", 4, 1);
  } else if (name === "bridge" || name === "boardwalk") {
    px(0, 0, "#784724", 16, 16);
    for (let x = 0; x < 16; x += 4) {
      px(x, 0, "#9a5d32", 3, 16);
      px(x + 3, 0, "#4d2c15", 1, 16);
    }
  } else if (name === "wall") {
    px(0, 0, "#cbd5e1", 16, 16);
    px(0, 0, "#5c381f", 2, 16);
    px(14, 0, "#5c381f", 2, 16);
    px(2, 7, "#5c381f", 12, 2);
    px(5, 3, "#38bdf8", 6, 4);
  } else if (name === "roof") {
    px(0, 0, "#7c2d12", 16, 16);
    for (let y = 0; y < 16; y += 4) px(0, y, "#9a3412", 16, 2);
  } else if (name === "roofBurned") {
    px(0, 0, "#1c1917", 16, 16);
    px(3, 4, "#292524", 10, 4);
    px(9, 10, "#ea580c", 2, 2);
  } else {
    px(0, 0, "#64748b", 16, 16);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(name, tex);
  return tex;
}

const PALETTES = {
  villager: { hair: 0x854d0e, shirt: 0x65a30d, skin: 0xf4c7a1 },
  mayor: { hair: 0xcbd5e1, shirt: 0x7c3aed, skin: 0xf4c7a1, hat: 0xeab308 },
  guildmaster: { hair: 0x475569, shirt: 0x1d4ed8, skin: 0xe2b48f, hat: 0x1e293b },
  blacksmith: { hair: 0x292524, shirt: 0x9a3412, skin: 0xd6a47e },
  alchemist: { hair: 0xa855f7, shirt: 0x0f766e, skin: 0xf4c7a1 },
  beggar: { hair: 0x94a3b8, shirt: 0x78716c, skin: 0xd9b391 },
  merchant: { hair: 0xb45309, shirt: 0xbe185d, skin: 0xf4c7a1, hat: 0xfacc15 },
  miller: { hair: 0xfde68a, shirt: 0xd97706, skin: 0xf4c7a1 },
  bandit: { hair: 0x1f2937, shirt: 0x991b1b, skin: 0xe0b394, hat: 0x7f1d1d },
  guard: { hair: 0x475569, shirt: 0x64748b, skin: 0xf4c7a1, hat: 0x94a3b8 },
  hermit: { hair: 0x14532d, shirt: 0x15803d, skin: 0xe2b48f, hat: 0x166534 },
  miner: { hair: 0x78350f, shirt: 0xb45309, skin: 0xd6a47e, hat: 0xfacc15 },
  witch: { hair: 0x4c1d95, shirt: 0x581c87, skin: 0xcbd5e1, hat: 0x3b0764 },
  innkeeper: { hair: 0x9a3412, shirt: 0xbe123c, skin: 0xfde2c4 },
  caretaker: { hair: 0x64748b, shirt: 0x334155, skin: 0xcbd5e1 },
  smuggler: { hair: 0x1e293b, shirt: 0x0369a1, skin: 0xe2b48f, hat: 0x0c4a6e },
  courier: { hair: 0x92400e, shirt: 0x0284c7, skin: 0xf4c7a1 }
};

export function createHeroMesh() {
  const group = new THREE.Group();

  const legMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.8 });
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 0.16), legMat);
  legL.position.set(-0.12, 0.18, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 0.16), legMat);
  legR.position.set(0.12, 0.18, 0);

  const tunicMat = new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.7 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.28), tunicMat);
  torso.position.y = 0.58;
  torso.castShadow = true;

  const capeMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 });
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.06), capeMat);
  cape.position.set(0, 0.56, -0.17);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c7a1, roughness: 0.7 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
  head.position.y = 1.02;
  head.castShadow = true;

  const hairMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.8 });
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.14, 0.40), hairMat);
  hair.position.y = 1.18;

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), eyeMat);
  eyeL.position.set(-0.08, 1.03, 0.18);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), eyeMat);
  eyeR.position.set(0.08, 1.03, 0.18);

  // Sword Pivot
  const swordPivot = new THREE.Group();
  swordPivot.position.set(0.3, 0.65, 0.1);
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.58, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.3 })
  );
  blade.position.set(0, 0.28, 0.18);
  blade.rotation.x = Math.PI * 0.28;
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
  hilt.position.set(0, 0.04, 0.04);
  swordPivot.add(blade, hilt);

  // 3D Fable Morality Morphing: Angelic Halo & Devil Horns
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 20), haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.44;
  halo.visible = false;

  const hornMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, roughness: 0.4 });
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), hornMat);
  hornL.position.set(-0.14, 1.32, 0.02);
  hornL.rotation.z = 0.35;
  const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), hornMat);
  hornR.position.set(0.14, 1.32, 0.02);
  hornR.rotation.z = -0.35;
  hornL.visible = false;
  hornR.visible = false;

  group.add(legL, legR, torso, cape, head, hair, eyeL, eyeR, swordPivot, halo, hornL, hornR);

  group.userData = {
    legL, legR, swordPivot, halo, hornL, hornR,
    tunicMat, capeMat, skinMat, hairMat, eyeMat,
    updateAlignment(kind) {
      if (kind === "good") {
        tunicMat.color.setHex(0x2563eb);
        capeMat.color.setHex(0xfacc15);
        skinMat.color.setHex(0xfde2c4);
        hairMat.color.setHex(0xfde047);
        eyeMat.color.setHex(0x38bdf8);
        halo.visible = true;
        hornL.visible = false;
        hornR.visible = false;
      } else if (kind === "evil") {
        tunicMat.color.setHex(0x450a0a);
        capeMat.color.setHex(0x991b1b);
        skinMat.color.setHex(0xcbd5e1);
        hairMat.color.setHex(0x1f2937);
        eyeMat.color.setHex(0xef4444);
        halo.visible = false;
        hornL.visible = true;
        hornR.visible = true;
      } else {
        tunicMat.color.setHex(0x2f855a);
        capeMat.color.setHex(0x14532d);
        skinMat.color.setHex(0xf4c7a1);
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
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.72), new THREE.MeshStandardMaterial({ color: col }));
    body.position.y = 0.32;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.30), new THREE.MeshStandardMaterial({ color: col }));
    head.position.set(0, 0.45, 0.42);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: kind === "hound" ? 0x0f172a : 0xef4444 }));
    eye.position.set(0, 0.48, 0.56);
    g.add(body, head, eye);
  } else if (kind === "golem") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.56), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }));
    body.position.y = 0.56;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.40), new THREE.MeshStandardMaterial({ color: 0x64748b }));
    head.position.y = 1.15;
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.05), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    eyes.position.set(0, 1.16, 0.20);
    g.add(body, head, eyes);
  } else if (kind === "spider") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.62), new THREE.MeshStandardMaterial({ color: 0x1e1b4b }));
    body.position.y = 0.28;
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.05), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    eyes.position.set(0, 0.32, 0.31);
    g.add(body, eyes);
  } else if (kind === "shade" || kind === "malakor" || kind === "ghost") {
    const col = kind === "malakor" ? 0x581c87 : kind === "ghost" ? 0x0891b2 : 0x312e81;
    const eyeCol = kind === "malakor" ? 0xf43f5e : kind === "ghost" ? 0xffffff : 0x38bdf8;
    const scale = kind === "malakor" ? 1.35 : 1.0;
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.32 * scale, 1.05 * scale, 6), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25 }));
    cloak.position.y = 0.58 * scale;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.34 * scale, 0.34 * scale, 0.34 * scale), new THREE.MeshStandardMaterial({ color: 0x1e1b4b }));
    hood.position.y = 1.12 * scale;
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.22 * scale, 0.06 * scale, 0.05), new THREE.MeshBasicMaterial({ color: eyeCol }));
    eyes.position.set(0, 1.12 * scale, 0.17 * scale);
    g.add(cloak, hood, eyes);
    if (kind === "malakor") {
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      crown.rotation.x = Math.PI / 2;
      crown.position.y = 1.82;
      g.add(crown);
    }
  } else {
    const p = PALETTES[kind] || PALETTES.villager;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.52, 0.26), new THREE.MeshStandardMaterial({ color: p.shirt }));
    torso.position.y = 0.48;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), new THREE.MeshStandardMaterial({ color: p.skin }));
    head.position.y = 0.94;
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.38), new THREE.MeshStandardMaterial({ color: p.hair }));
    hair.position.y = 1.10;
    g.add(torso, head, hair);
    if (p.hat) {
      const hat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.42), new THREE.MeshStandardMaterial({ color: p.hat }));
      hat.position.y = 1.18;
      g.add(hat);
    }
  }
  return g;
}

export function renderPortrait(targetCanvas, kind) {
  const ctx = targetCanvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  const p = PALETTES[kind] || (kind === "malakor" ? { hair: 0x581c87, shirt: 0x3b0764, skin: 0x1e1b4b, hat: 0xfacc15 } : PALETTES.villager);
  const hex = (n) => "#" + n.toString(16).padStart(6, "0");
  ctx.fillStyle = "#0c1018";
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = hex(p.shirt);
  ctx.fillRect(8, 18, 16, 12);
  ctx.fillStyle = hex(p.skin);
  ctx.fillRect(10, 7, 12, 11);
  ctx.fillStyle = hex(p.hair);
  ctx.fillRect(9, 5, 14, 4);
  if (p.hat) {
    ctx.fillStyle = hex(p.hat);
    ctx.fillRect(8, 2, 16, 4);
  }
  ctx.fillStyle = kind === "malakor" ? "#f43f5e" : "#0f172a";
  ctx.fillRect(12, 11, 2, 2);
  ctx.fillRect(18, 11, 2, 2);
}
