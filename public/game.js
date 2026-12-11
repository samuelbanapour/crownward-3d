// Crownward: Ashen Realms — 3D Three.js Engine, Instanced 30x World, Combat, Safe Spots & Auto-Saves
import * as THREE from "./vendor/three.module.js";
import { getSmoothTexture, getBumpTexture, createHeroMesh, createEntityMesh, renderPortrait } from "./textures3d.js";

(() => {
  const SAVE_KEY = "crownward_3d_save_v1";
  const BACKUP_KEY = "crownward_3d_autosave_v1";

  const container = document.getElementById("three-container");
  const minimapCanvas = document.getElementById("minimap-canvas");
  const mctx = minimapCanvas.getContext("2d");

  const hpBar = document.getElementById("hp-bar");
  const hpText = document.getElementById("hp-text");
  const willBar = document.getElementById("will-bar");
  const willText = document.getElementById("will-text");
  const goldText = document.getElementById("gold-text");
  const alignmentTitle = document.getElementById("alignment-title");
  const moralityMarker = document.getElementById("morality-marker");
  const zoneBadge = document.getElementById("zone-badge");
  const sideBadge = document.getElementById("side-badge");
  const safeBadge = document.getElementById("safe-badge");
  const autosaveBadge = document.getElementById("autosave-badge");
  const questHintEl = document.getElementById("quest-hint");
  const potionCountEl = document.getElementById("potion-count");
  const interactPrompt = document.getElementById("interact-prompt");
  const toastArea = document.getElementById("toast-area");

  const titleOverlay = document.getElementById("title-overlay");
  const dialogueOverlay = document.getElementById("dialogue-overlay");
  const ledgerOverlay = document.getElementById("ledger-overlay");
  const epilogueOverlay = document.getElementById("epilogue-overlay");

  const portraitCanvas = document.getElementById("portrait-canvas");
  const dialogueSpeaker = document.getElementById("dialogue-speaker");
  const dialogueRole = document.getElementById("dialogue-role");
  const dialogueText = document.getElementById("dialogue-text");
  const dialogueChoices = document.getElementById("dialogue-choices");
  const btnCloseDialogue = document.getElementById("btn-close-dialogue");
  const btnContinue = document.getElementById("btn-continue-game");
  const btnMute = document.getElementById("btn-mute");

  // Three.js Scene Setup (Smooth Antialiased PBR + Soft Shadows)
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x60a5fa);
  scene.fog = new THREE.FogExp2(0x93c5fd, 0.024);

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 140);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x334155, 0.9);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.3);
  sunLight.position.set(16, 28, 12);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 70;
  const sc = 24;
  sunLight.shadow.camera.left = -sc;
  sunLight.shadow.camera.right = sc;
  sunLight.shadow.camera.top = sc;
  sunLight.shadow.camera.bottom = -sc;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const worldGroup = new THREE.Group();
  const entityGroup = new THREE.Group();
  const fxGroup = new THREE.Group();
  scene.add(worldGroup, entityGroup, fxGroup);

  const heroMesh = createHeroMesh();
  scene.add(heroMesh);

  let state = createDefaultState();
  let enemies = [];
  let npcs = [];
  let objects = [];
  let fxParticles = [];
  let projectiles = [];
  let enemyMeshes = new Map();
  let npcMeshes = new Map();
  let questSprites = new Map();
  let safeRings = [];
  let minimapCache = {};

  let running = false;
  let paused = true;
  let lastTime = 0;
  let animTimer = 0;
  let stepTimer = 0;
  let autoSaveTimer = 0;
  let portalCooldown = 0;
  let currentSafeSpotId = null;
  let badgeFlashTimer = null;
  let currentChoices = [];
  let nearbyTarget = null;
  let camYaw = 0;
  let slashTimer = 0;
  let dragging = false;
  let dragLastX = 0;

  const keys = new Set();
  const touchDirs = { up: false, down: false, left: false, right: false };

  function resizeRenderer() {
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 400;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
  }
  window.addEventListener("resize", resizeRenderer);
  resizeRenderer();

  function createDefaultState() {
    return {
      mapId: "bastion",
      px: 40.5,
      py: 36.5,
      facingAngle: 0,
      hp: 100,
      maxHp: 100,
      will: 60,
      maxWill: 60,
      gold: 30,
      atk: 14,
      spellPower: 18,
      potions: 2,
      morality: 0,
      sides: { covenant: 0, syndicate: 0, wardens: 0 },
      swornSide: null,
      lifesteal: false,
      atkCooldown: 0,
      spellCooldown: 0,
      hurtCooldown: 0,
      flags: { discoveredWaystones: { bastion: true } },
      consequences: [],
      lastSafeSpot: { mapId: "bastion", x: 40.5, y: 36.5, name: "Sunhaven Fountain" },
      lastSavedAt: null
    };
  }

  function formatSaveTime(ts) {
    if (!ts) return "Not yet";
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function flashAutoSaveBadge(label = "AUTO-SAVED") {
    if (!autosaveBadge) return;
    autosaveBadge.textContent = label;
    autosaveBadge.classList.add("flash");
    if (badgeFlashTimer) clearTimeout(badgeFlashTimer);
    badgeFlashTimer = setTimeout(() => {
      autosaveBadge.classList.remove("flash");
      autosaveBadge.textContent = `SAVED ${formatSaveTime(state.lastSavedAt)}`;
    }, 1800);
  }

  function saveGame(silent = false, reason = "Auto-Save") {
    try {
      state.lastSavedAt = Date.now();
      const payload = JSON.stringify(state);
      localStorage.setItem(SAVE_KEY, payload);
      localStorage.setItem(BACKUP_KEY, payload);
      flashAutoSaveBadge(silent ? "AUTO-SAVED" : "SAVED");
      if (!silent) toast(`Progress saved (${reason})!`, "decision");
    } catch (_) {}
  }

  function loadGame() {
    for (const key of [SAVE_KEY, BACKUP_KEY]) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        state = {
          ...createDefaultState(),
          ...parsed,
          sides: { covenant: 0, syndicate: 0, wardens: 0, ...(parsed.sides || {}) },
          flags: { discoveredWaystones: { bastion: true }, ...(parsed.flags || {}) },
          consequences: parsed.consequences || [],
          lastSafeSpot: parsed.lastSafeSpot || { mapId: "bastion", x: 40.5, y: 36.5, name: "Sunhaven Fountain" }
        };
        return true;
      } catch (_) {}
    }
    return false;
  }

  function toast(msg, kind = "decision") {
    const el = document.createElement("div");
    el.className = `toast ${kind}`;
    el.textContent = msg;
    toastArea.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function spawn3DParticles(wx, wy, wz, color, count = 10, speed = 2.4) {
    const geo = new THREE.SphereGeometry(0.07, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(wx, wy, wz);
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      fxGroup.add(m);
      fxParticles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 1.2 + Math.random() * 2.0,
        vz: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.35
      });
    }
  }

  function discoverWaystone(mapId) {
    state.flags.discoveredWaystones = state.flags.discoveredWaystones || { bastion: true };
    if (!state.flags.discoveredWaystones[mapId]) {
      state.flags.discoveredWaystones[mapId] = true;
      const ws = World.WAYSTONES[mapId];
      if (ws) toast(`Waystone Attuned: ${ws.label}!`, "decision");
    }
  }

  function fastTravel(targetMapId) {
    const ws = World.WAYSTONES[targetMapId];
    if (!ws) return;
    state.mapId = targetMapId;
    state.px = ws.x + 0.5;
    state.py = ws.y + 1.5;
    if (World.isSolid(targetMapId, Math.floor(state.px), Math.floor(state.py), state.flags)) {
      state.py = ws.y - 0.5;
    }
    portalCooldown = 0.5;
    rebuildRegion3D();
    refreshEntities();
    updateHUD();
    SFX.spellGood();
    toast(`Fast-traveled to ${World.MAPS[targetMapId].name}!`, "decision");
    saveGame(true, "Fast Travel");
  }

  function changeMorality(delta, reason) {
    state.morality = Math.max(-100, Math.min(100, state.morality + delta));
    if (delta > 0) {
      SFX.moralityGood();
      toast(`+${delta} RADIANT · ${reason}`, "good");
      spawn3DParticles(state.px, 1.1, state.py, 0xfde047, 18, 3.0);
    } else if (delta < 0) {
      SFX.moralityEvil();
      toast(`${delta} DREAD · ${reason}`, "evil");
      spawn3DParticles(state.px, 1.1, state.py, 0xef4444, 18, 3.0);
    }
    rebuildRegion3D();
    refreshEntities();
    updateHUD();
    saveGame(true, "Morality Shift");
  }

  function addConsequence(text) {
    if (!state.consequences.includes(text)) state.consequences.push(text);
    rebuildRegion3D();
    refreshEntities();
    updateHUD();
    saveGame(true, "Consequence");
  }

  function shiftSide(sideId, delta, reason) {
    state.sides = state.sides || { covenant: 0, syndicate: 0, wardens: 0 };
    state.sides[sideId] = Math.max(0, Math.min(100, (state.sides[sideId] || 0) + delta));
    const side = Story.SIDES[sideId];
    if (side && delta !== 0) {
      toast(`${delta > 0 ? "+" : ""}${delta} ${side.name} · ${reason}`, "decision");
      SFX.decision();
    }
    updateHUD();
    saveGame(true, "Side Standing");
  }

  function swearSide(sideId) {
    if (state.swornSide) return;
    const side = Story.SIDES[sideId];
    if (!side) return;
    state.swornSide = sideId;
    if (sideId === "syndicate") state.atk += 4;
    if (sideId === "wardens") {
      state.maxHp += 15;
      state.hp = Math.min(state.maxHp, state.hp + 15);
    }
    SFX.moralityGood();
    addConsequence(`Swore allegiance to ${side.icon} ${side.name}.`);
    toast(`Sworn to ${side.icon} ${side.name}!`, "decision");
    refreshEntities();
    updateHUD();
  }

  // Build Instanced 3D Terrain & Structures for current 80x70 region
  function rebuildRegion3D() {
    while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
    safeRings = [];
    delete minimapCache[state.mapId];

    const mapInfo = World.MAPS[state.mapId];
    scene.background.setHex(mapInfo.sky);
    scene.fog.color.setHex(mapInfo.fog);

    const buckets = {};
    const addPos = (type, x, y, z = 0) => {
      if (!buckets[type]) buckets[type] = [];
      buckets[type].push([x, y, z]);
    };

    for (let y = 0; y < World.ROWS; y++) {
      for (let x = 0; x < World.COLS; x++) {
        const t = World.getTileAt(state.mapId, x, y, state.flags);
        const cx = x + 0.5;
        const cz = y + 0.5;
        if (t === "water" || t === "swampWater") {
          addPos(t, cx, -0.15, cz);
        } else if (t === "bridge" || t === "boardwalk") {
          addPos(t === "boardwalk" ? "swampWater" : "water", cx, -0.15, cz);
          addPos(t, cx, 0.02, cz);
        } else {
          // Base ground
          let ground = "grass";
          if (t === "snowGrass" || t === "pineTree" || t === "mountainWall" || t === "beacon" || t === "beaconLit") ground = "snowGrass";
          else if (t === "marshGrass" || t === "belltower" || t === "wisp") ground = "marshGrass";
          else if (t === "darkfloor" || t === "deadtree" || t === "pillar" || t === "altar") ground = "darkfloor";
          else if (t === "cobble" || t === "waystone" || t === "fountain" || t === "barricade") ground = "cobble";
          else if (t === "dirt" || t === "rock" || t === "chest" || t === "campfire" || t === "crate") ground = "dirt";
          else if (t === "flower") ground = "flower";
          else if (t === "grass2" || t === "herb") ground = "grass2";
          addPos(ground, cx, 0, cz);

          // 3D vertical structures
          if (t !== ground) addPos("obj_" + t, cx, 0, cz);
        }
      }
    }

    const groundGeo = new THREE.BoxGeometry(1, 0.2, 1);
    const dummy = new THREE.Object3D();
    const terrainBump = getBumpTexture("terrain");

    const groundTypes = ["grass", "grass2", "flower", "snowGrass", "marshGrass", "cobble", "dirt", "darkfloor", "water", "swampWater", "bridge", "boardwalk"];
    for (const gt of groundTypes) {
      const list = buckets[gt];
      if (!list || !list.length) continue;
      const isWater = gt === "water" || gt === "swampWater";
      const mat = new THREE.MeshStandardMaterial({
        map: getSmoothTexture(gt),
        bumpMap: isWater ? null : terrainBump,
        bumpScale: isWater ? 0 : 0.035,
        roughness: isWater ? 0.14 : 0.88,
        metalness: isWater ? 0.18 : 0.02
      });
      const im = new THREE.InstancedMesh(groundGeo, mat, list.length);
      im.receiveShadow = true;
      list.forEach(([x, y, z], i) => {
        dummy.position.set(x, y - 0.1, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      worldGroup.add(im);
    }

    const placeInstanced = (key, geo, mat, yOff, sy = 1, rotY = 0) => {
      const list = buckets["obj_" + key];
      if (!list || !list.length) return;
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      im.castShadow = true;
      im.receiveShadow = true;
      list.forEach(([x, , z], i) => {
        dummy.position.set(x, yOff, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, sy, 1);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      worldGroup.add(im);
    };

    // Smooth Organic Trees, Sculpted Mountains, Pitched Roofs & Rounded Landmarks
    placeInstanced("tree", new THREE.CylinderGeometry(0.11, 0.18, 0.85, 12), new THREE.MeshStandardMaterial({ color: 0x5c381f, roughness: 0.9 }), 0.42);
    placeInstanced("tree", new THREE.IcosahedronGeometry(0.58, 2), new THREE.MeshStandardMaterial({ color: 0x276e34, roughness: 0.82 }), 1.28);

    placeInstanced("pineTree", new THREE.CylinderGeometry(0.11, 0.18, 0.75, 12), new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.9 }), 0.37);
    placeInstanced("pineTree", new THREE.ConeGeometry(0.54, 1.0, 12), new THREE.MeshStandardMaterial({ color: 0x1e4d3a, roughness: 0.8 }), 1.05);
    placeInstanced("pineTree", new THREE.ConeGeometry(0.42, 0.85, 12), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 }), 1.48);

    placeInstanced("deadtree", new THREE.CylinderGeometry(0.08, 0.18, 1.55, 10), new THREE.MeshStandardMaterial({ color: 0x3f2e26, roughness: 0.95 }), 0.78);
    placeInstanced("mountainWall", new THREE.DodecahedronGeometry(0.72, 1), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9, bumpMap: terrainBump, bumpScale: 0.05 }), 0.95, 1.5);
    placeInstanced("wall", new THREE.BoxGeometry(1, 1.55, 1), new THREE.MeshStandardMaterial({ map: getSmoothTexture("wall"), bumpMap: terrainBump, bumpScale: 0.03, roughness: 0.85 }), 0.78);
    placeInstanced("door", new THREE.BoxGeometry(1, 1.55, 1), new THREE.MeshStandardMaterial({ color: 0x6b3512, roughness: 0.8 }), 0.78);
    placeInstanced("roof", new THREE.ConeGeometry(0.76, 0.95, 4), new THREE.MeshStandardMaterial({ map: getSmoothTexture("roof"), roughness: 0.78 }), 2.02, 1, Math.PI / 4);
    placeInstanced("roofBurned", new THREE.ConeGeometry(0.70, 0.65, 4), new THREE.MeshStandardMaterial({ map: getSmoothTexture("roofBurned"), roughness: 0.95 }), 1.80, 1, Math.PI / 4);
    placeInstanced("millWheel", new THREE.CylinderGeometry(0.58, 0.58, 0.35, 16), new THREE.MeshStandardMaterial({ color: 0x9a5d32, roughness: 0.8 }), 0.88);
    placeInstanced("millBurned", new THREE.CylinderGeometry(0.50, 0.52, 0.85, 12), new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.95 }), 0.42);
    placeInstanced("pillar", new THREE.CylinderGeometry(0.32, 0.38, 2.6, 16), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8, bumpMap: terrainBump, bumpScale: 0.04 }), 1.3);
    placeInstanced("fence", new THREE.CylinderGeometry(0.06, 0.07, 0.62, 10), new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.85 }), 0.31);
    placeInstanced("barricade", new THREE.ConeGeometry(0.45, 0.95, 8), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }), 0.48);
    placeInstanced("rock", new THREE.DodecahedronGeometry(0.46, 1), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, bumpMap: terrainBump, bumpScale: 0.04 }), 0.34);
    placeInstanced("grave", new THREE.CylinderGeometry(0.22, 0.24, 0.78, 12), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }), 0.39);
    placeInstanced("mineEntrance", new THREE.CylinderGeometry(0.52, 0.56, 1.9, 12), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 }), 0.95);
    placeInstanced("fountain", new THREE.CylinderGeometry(0.52, 0.58, 0.45, 24), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 }), 0.22);
    placeInstanced("fountain", new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.12 }), 0.55);
    placeInstanced("waystone", new THREE.CylinderGeometry(0.18, 0.32, 1.75, 16), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.25 }), 0.88);
    placeInstanced("belltower", new THREE.CylinderGeometry(0.36, 0.48, 2.2, 14), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.55, roughness: 0.35 }), 1.1);
    placeInstanced("beacon", new THREE.CylinderGeometry(0.35, 0.45, 0.9, 16), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }), 0.45);
    placeInstanced("beaconLit", new THREE.CylinderGeometry(0.38, 0.45, 1.25, 16), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.9, roughness: 0.3 }), 0.62);
    placeInstanced("shrineNeutral", new THREE.CylinderGeometry(0.32, 0.40, 1.65, 16), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 }), 0.82);
    placeInstanced("shrineGood", new THREE.CylinderGeometry(0.32, 0.42, 1.85, 18), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.65, roughness: 0.25 }), 0.92);
    placeInstanced("shrineEvil", new THREE.CylinderGeometry(0.32, 0.42, 1.85, 18), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.75, roughness: 0.3 }), 0.92);
    placeInstanced("altar", new THREE.CylinderGeometry(0.50, 0.62, 1.1, 18), new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x6b21a8, emissiveIntensity: 0.65, roughness: 0.25 }), 0.55);
    placeInstanced("chest", new THREE.CylinderGeometry(0.28, 0.32, 0.44, 14), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.45, roughness: 0.4 }), 0.22);
    placeInstanced("crate", new THREE.CylinderGeometry(0.32, 0.34, 0.54, 12), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 }), 0.27);
    placeInstanced("sign", new THREE.CylinderGeometry(0.06, 0.08, 0.8, 10), new THREE.MeshStandardMaterial({ color: 0x92400e }), 0.40);
    placeInstanced("campfire", new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.0, roughness: 0.3 }), 0.24);
    placeInstanced("herb", new THREE.SphereGeometry(0.22, 14, 12), new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x06b6d4, emissiveIntensity: 0.85, roughness: 0.2 }), 0.30);
    placeInstanced("wisp", new THREE.SphereGeometry(0.22, 14, 12), new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 0.95, roughness: 0.15 }), 0.50);

    // 3D Sanctuary Safe Spot Rings
    for (const s of World.getSafeSpots(state.mapId, state)) {
      const ringGeo = new THREE.RingGeometry(s.radius - 0.14, s.radius, 36);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.75 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(s.x, 0.04, s.y);
      worldGroup.add(ring);
      safeRings.push(ring);
    }
  }

  function makeMarkerSprite(char, colorHex) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    ctx.font = "bold 46px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.85)";
    ctx.shadowBlur = 8;
    ctx.fillStyle = colorHex;
    ctx.fillText(char, 32, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.LinearFilter;
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  }

  function refreshEntities() {
    npcs = World.getDynamicNPCs(state.mapId, state);
    objects = World.getInteractiveObjects(state.mapId, state);
    enemies = World.createZoneEnemies(state.mapId, state);

    while (entityGroup.children.length) entityGroup.remove(entityGroup.children[0]);
    npcMeshes.clear();
    enemyMeshes.clear();
    questSprites.clear();

    for (const n of npcs) {
      if (state.flags.vaelkorBattleActive && n.id === "vaelkor") continue;
      const m = createEntityMesh(n.sprite);
      m.position.set(n.x, 0, n.y);
      entityGroup.add(m);
      npcMeshes.set(n.id, m);

      const qm = Story.getNPCQuestMarker(n, state);
      if (qm) {
        const sp = makeMarkerSprite(qm, qm === "!" ? "#facc15" : "#38bdf8");
        sp.scale.set(0.55, 0.55, 0.55);
        sp.position.set(n.x, 1.75, n.y);
        entityGroup.add(sp);
        questSprites.set(n.id, sp);
      }
    }

    for (const e of enemies) {
      const m = createEntityMesh(e.sprite);
      m.position.set(e.x, 0, e.y);
      entityGroup.add(m);
      enemyMeshes.set(e.id, m);
    }

    const tier = Story.getAlignmentTier(state.morality);
    heroMesh.userData.updateAlignment(tier.kind);
  }

  function updateHUD() {
    hpBar.style.width = `${Math.max(0, (state.hp / state.maxHp) * 100)}%`;
    hpText.textContent = `${Math.ceil(state.hp)}/${state.maxHp}`;
    willBar.style.width = `${Math.max(0, (state.will / state.maxWill) * 100)}%`;
    willText.textContent = `${Math.floor(state.will)}/${state.maxWill}`;
    goldText.textContent = `${state.gold}c`;
    potionCountEl.textContent = state.potions;

    const tier = Story.getAlignmentTier(state.morality);
    const sign = state.morality > 0 ? "+" : "";
    alignmentTitle.textContent = `${tier.label} (${sign}${state.morality})`;
    moralityMarker.style.left = `${((state.morality + 100) / 200) * 100}%`;
    moralityMarker.style.backgroundColor = tier.kind === "good" ? "#fde047" : tier.kind === "evil" ? "#ef4444" : "#f8fafc";

    const mapInfo = World.MAPS[state.mapId];
    zoneBadge.textContent = mapInfo ? mapInfo.name : state.mapId;
    if (sideBadge) {
      const lead = Story.getLeadingSide(state);
      if (state.swornSide) {
        const s = Story.SIDES[state.swornSide];
        sideBadge.textContent = `${s.icon} ${s.name.toUpperCase()}`;
        sideBadge.style.borderColor = s.color;
        sideBadge.style.color = s.color;
      } else if (lead) {
        sideBadge.textContent = `${lead.icon} LEAN: ${lead.name.toUpperCase()}`;
        sideBadge.style.borderColor = "#64748b";
        sideBadge.style.color = lead.color;
      } else {
        sideBadge.textContent = "⚖️ UNALIGNED";
        sideBadge.style.borderColor = "#475569";
        sideBadge.style.color = "#e2e8f0";
      }
    }
    questHintEl.textContent = Story.getQuestHint(state);
    heroMesh.userData.updateAlignment(tier.kind);
  }

  const storyApi = {
    toast,
    changeMorality,
    shiftSide,
    swearSide,
    addConsequence,
    openDialogue,
    closeDialogue,
    fastTravel,
    spawnZoneEnemies: () => {
      enemies = World.createZoneEnemies(state.mapId, state);
      refreshEntities();
    },
    restAtSafeSpot: (spotName) => {
      state.hp = state.maxHp;
      state.will = state.maxWill;
      const spot = World.findSafeSpotAt(state.mapId, state.px, state.py, state);
      if (spot) state.lastSafeSpot = { mapId: state.mapId, x: spot.respawnX, y: spot.respawnY, name: spot.name };
      SFX.spellGood();
      spawn3DParticles(state.px, 0.8, state.py, 0x34d399, 16, 2.5);
      saveGame(true, "Safe Spot Rest");
      toast(`Rested & Auto-Saved at ${spotName}!`, "good");
      updateHUD();
    },
    finishEnding: (finalChoice) => {
      closeDialogue();
      const epi = Story.buildEpilogue(state, finalChoice);
      state.flags.endingReached = true;
      state.flags.endingTitle = epi.title;
      addConsequence(`Final Decree: ${epi.title}.`);
      saveGame(true, "Epilogue");

      document.getElementById("epilogue-title").textContent = epi.title;
      document.getElementById("epilogue-summary").textContent = epi.summary;
      const cardsEl = document.getElementById("epilogue-cards");
      cardsEl.innerHTML = "";
      for (const c of epi.cards) {
        const div = document.createElement("div");
        div.className = "epilogue-card";
        div.innerHTML = `<strong>${c.title}</strong><span>${c.body}</span>`;
        cardsEl.appendChild(div);
      }
      paused = true;
      epilogueOverlay.classList.remove("hidden");
    }
  };

  function openDialogue(talkId, obj = null) {
    const node = Story.getDialogue(talkId, state, storyApi, obj);
    if (!node) return;
    paused = true;
    SFX.blip();
    dialogueSpeaker.textContent = node.speaker;
    dialogueRole.textContent = node.role;
    dialogueText.textContent = node.text;
    renderPortrait(portraitCanvas, node.portrait || "villager");

    dialogueChoices.innerHTML = "";
    currentChoices = node.choices || [];
    currentChoices.forEach((ch, idx) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.disabled = !!ch.disabled;
      const labelSpan = document.createElement("span");
      labelSpan.textContent = `[${idx + 1}] ${ch.label}`;
      btn.appendChild(labelSpan);
      if (ch.tag) {
        const tagSpan = document.createElement("span");
        tagSpan.className = `choice-tag ${ch.tagClass || ""}`;
        tagSpan.textContent = ch.tag;
        btn.appendChild(tagSpan);
      }
      btn.addEventListener("click", () => { if (!ch.disabled) ch.action(); });
      dialogueChoices.appendChild(btn);
    });

    btnCloseDialogue.classList.toggle("hidden", currentChoices.length > 0);
    dialogueOverlay.classList.remove("hidden");
    rebuildRegion3D();
    refreshEntities();
    updateHUD();
  }

  function closeDialogue() {
    dialogueOverlay.classList.add("hidden");
    currentChoices = [];
    paused = !ledgerOverlay.classList.contains("hidden") || !titleOverlay.classList.contains("hidden") || !epilogueOverlay.classList.contains("hidden");
    rebuildRegion3D();
    refreshEntities();
    updateHUD();
  }

  function openLedger() {
    paused = true;
    const tier = Story.getAlignmentTier(state.morality);
    document.getElementById("ledger-stats").innerHTML =
      `<div><strong>Alignment:</strong> ${tier.label} (${state.morality > 0 ? "+" : ""}${state.morality})</div>` +
      `<div><strong>Health:</strong> ${Math.ceil(state.hp)} / ${state.maxHp} · <strong>Will:</strong> ${Math.floor(state.will)} / ${state.maxWill}</div>` +
      `<div><strong>Sword Attack:</strong> ${state.atk} · <strong>Will Spell:</strong> ${state.spellPower}</div>` +
      `<div><strong>Crowns:</strong> ${state.gold}c · <strong>Tonics:</strong> ${state.potions}</div>` +
      `<div><strong>Position:</strong> ${World.MAPS[state.mapId].name} (${Math.floor(state.px)}, ${Math.floor(state.py)})</div>` +
      `<div><strong>Safe Spot Anchor:</strong> ${state.lastSafeSpot?.name || "Sunhaven Fountain"}</div>` +
      `<div><strong>Last Auto-Save:</strong> ${formatSaveTime(state.lastSavedAt)}</div>`;

    const sidesEl = document.getElementById("ledger-sides");
    if (sidesEl) {
      sidesEl.innerHTML = Object.values(Story.SIDES).map((s) => {
        const val = Story.getSideStanding(state, s.id);
        const sworn = state.swornSide === s.id ? " [SWORN]" : "";
        return `<div class="side-row"><div class="side-row-head"><span>${s.icon} <strong>${s.name}</strong>${sworn}</span><span>${val}/100</span></div><div class="side-bar-bg"><div class="side-bar-fill" style="width:${val}%;background:${s.color}"></div></div></div>`;
      }).join("");
    }

    const boons = [];
    if (state.swornSide) boons.push(`${Story.SIDES[state.swornSide].icon} ${Story.SIDES[state.swornSide].perk}`);
    if (state.flags.charter === "brynn") boons.push("Brynn's Royal Charter (+5 Attack)");
    if (state.flags.charter === "lyss") boons.push("Lyss's Royal Charter (+30 Max Will)");
    if (state.flags.boughtBlade) boons.push("Runeforged Broadsword (+5 Attack)");
    if (state.flags.boughtArmor) boons.push("Bastion Brigandine (+25 Max HP)");
    if (state.flags.boughtWillFocus) boons.push("Astral Will Focus (+25 Will, +4 Spell)");
    if (state.flags.boughtRelic) boons.push("Starlight Medallion (+15 HP, +3 Atk/Spell)");
    if (state.flags.shrine === "good") boons.push("Moonwell Purification (+25 Max HP)");
    if (state.flags.shrine === "evil") boons.push("Blood Rite (+5 Attack & Lifesteal)");
    if (state.flags.sq_houndDone === "saved") boons.push("Forest Fang (+3 Attack)");
    if (state.flags.sq_witchDone === "hexblade") boons.push("Dreadblade Oil (+6 Attack)");
    if (state.flags.sq_witchDone === "purified") boons.push("Pure Elixir (+25 Max Will)");
    document.getElementById("ledger-gear").innerHTML = boons.length ? boons.map((b) => `<div>✦ ${b}</div>`).join("") : "<div>Nomad's Mantle & Steel Blade</div>";

    const { mainQuests, sideQuests } = Story.getQuestLists(state);
    document.getElementById("ledger-quests").innerHTML = mainQuests
      .map((q) => `<div class="quest-item"><div class="${q.done ? "quest-done" : ""}">${q.done ? "✓" : "◆"} <strong>${q.title}</strong></div><div>${q.desc}</div></div>`)
      .join("");
    document.getElementById("ledger-sidequests").innerHTML = sideQuests
      .map((q) => `<div class="quest-item"><div class="${q.done ? "quest-done" : ""}">${q.done ? "✓" : "?"} <strong>${q.title}</strong></div><div>${q.desc}</div></div>`)
      .join("");

    const wsEl = document.getElementById("ledger-waystones");
    wsEl.innerHTML = "";
    const disc = state.flags.discoveredWaystones || { bastion: true };
    Object.entries(World.WAYSTONES).forEach(([id, ws]) => {
      const btn = document.createElement("button");
      btn.className = "pixel-btn small";
      btn.textContent = id === state.mapId ? `${ws.label} (Here)` : disc[id] ? ws.label : `${ws.label} (Locked)`;
      btn.disabled = !disc[id] || id === state.mapId;
      btn.addEventListener("click", () => {
        closeLedger();
        fastTravel(id);
      });
      wsEl.appendChild(btn);
    });

    document.getElementById("ledger-consequences").innerHTML = state.consequences.length
      ? state.consequences.map((c) => `<div>• ${c}</div>`).join("")
      : "<div>No major choices recorded yet.</div>";

    ledgerOverlay.classList.remove("hidden");
  }

  function closeLedger() {
    ledgerOverlay.classList.add("hidden");
    paused = !dialogueOverlay.classList.contains("hidden") || !titleOverlay.classList.contains("hidden") || !epilogueOverlay.classList.contains("hidden");
  }

  function drinkPotion() {
    if (paused) return;
    if (state.potions <= 0) return toast("No Healing Tonics left!", "evil");
    if (state.hp >= state.maxHp && state.will >= state.maxWill) return toast("Already at full Health & Will!", "decision");
    state.potions -= 1;
    state.hp = Math.min(state.maxHp, state.hp + 45);
    state.will = Math.min(state.maxWill, state.will + 20);
    SFX.spellGood();
    spawn3DParticles(state.px, 0.8, state.py, 0x34d399, 12, 2.2);
    updateHUD();
  }

  function swordAttack() {
    if (paused || state.atkCooldown > 0) return;
    state.atkCooldown = 0.34;
    slashTimer = 0.22;
    SFX.slash();

    const fx = Math.sin(state.facingAngle);
    const fz = Math.cos(state.facingAngle);
    const hitX = state.px + fx * 0.9;
    const hitZ = state.py + fz * 0.9;
    spawn3DParticles(hitX, 0.7, hitZ, 0xf8fafc, 6, 1.8);

    let hitAny = false;
    for (const e of enemies) {
      if (Math.hypot(e.x - hitX, e.y - hitZ) <= 1.55) {
        damageEnemy(e, state.atk, fx, fz);
        hitAny = true;
      }
    }
    if (hitAny && state.lifesteal) {
      state.hp = Math.min(state.maxHp, state.hp + 4);
      updateHUD();
    }
  }

  function castWillSpell() {
    if (paused || state.spellCooldown > 0) return;
    if (state.will < 15) return toast("Not enough Willpower (needs 15)!", "evil");
    state.will -= 15;
    state.spellCooldown = 0.6;
    const tier = Story.getAlignmentTier(state.morality);

    if (tier.kind === "evil") {
      SFX.spellEvil();
      const vx = Math.sin(state.facingAngle) * 9;
      const vz = Math.cos(state.facingAngle) * 9;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      orb.position.set(state.px, 0.7, state.py);
      fxGroup.add(orb);
      projectiles.push({ mesh: orb, x: state.px, y: state.py, vx, vz, dmg: state.spellPower + 6, life: 0.9 });
    } else {
      SFX.spellGood();
      spawn3DParticles(state.px, 0.6, state.py, 0xfde047, 20, 3.6);
      for (const e of enemies) {
        const d = Math.hypot(e.x - state.px, e.y - state.py);
        if (d <= 3.5) {
          damageEnemy(e, state.spellPower, (e.x - state.px) / (d || 1), (e.y - state.py) / (d || 1));
        }
      }
      if (tier.kind === "good") state.hp = Math.min(state.maxHp, state.hp + 8);
    }
    updateHUD();
  }

  function damageEnemy(e, dmg, kx = 0, kz = 0) {
    e.hp -= dmg;
    e.x += kx * 0.38;
    e.y += kz * 0.38;
    SFX.hit();
    spawn3DParticles(e.x, 0.8, e.y, 0xf87171, 8, 2.0);
    if (e.hp <= 0) {
      e.dead = true;
      const mult = state.swornSide === "syndicate" ? 1.3 : 1.0;
      state.gold += Math.round((e.rewardGold || 5) * mult);
      SFX.coin();
      spawn3DParticles(e.x, 0.9, e.y, 0xfacc15, 14, 2.4);
      const em = enemyMeshes.get(e.id);
      if (em) entityGroup.remove(em);
      enemyMeshes.delete(e.id);
    }
    checkZoneBattleResolution();
    updateHUD();
  }

  function checkZoneBattleResolution() {
    enemies = enemies.filter((e) => !e.dead);
    if (state.mapId === "bastion" && state.flags.sq_crypt === "active" && enemies.length === 0) {
      state.flags.sq_crypt = "cleared";
      toast("Catacombs cleared! Return to Caretaker Orin.", "good");
      saveGame(true, "Catacombs");
    }
    if (state.mapId === "forest" && enemies.length === 0 && !state.flags.forestCleared) {
      state.flags.forestCleared = true;
      toast("Eldermist wolf pack defeated!", "good");
    }
    if (state.mapId === "crags" && enemies.length === 0 && !state.flags.cragsCleared) {
      state.flags.cragsCleared = true;
      toast("Ironpeak threats cleared!", "good");
    }
    if (state.mapId === "bog" && enemies.length === 0 && !state.flags.bogCleared) {
      state.flags.bogCleared = true;
      toast("Gloomfen monsters cleared!", "good");
    }
    if (state.mapId === "weir" && state.flags.millBattleActive && enemies.length === 0) {
      state.flags.millBattleActive = false;
      state.flags.millOutcome = "defeated";
      state.gold += 35;
      shiftSide("covenant", 15, "Defended Weir");
      shiftSide("wardens", 15, "Saved Watermill");
      changeMorality(12, "Defended Riverwatch Mill");
      addConsequence("Defeated Vane's Redcloaks by steel; Hob paid 35c.");
    }
    if (state.mapId === "spire" && state.flags.vaelkorBattleActive && !enemies.some((e) => e.isBoss)) {
      state.flags.vaelkorBattleActive = false;
      state.flags.vaelkorDefeated = true;
      enemies = [];
      refreshEntities();
      openDialogue("vaelkor");
    }
  }

  function interact() {
    if (!paused && nearbyTarget) openDialogue(nearbyTarget.talkId, nearbyTarget);
  }

  function findNearbyTarget() {
    let best = null;
    let bestDist = 1.9;
    for (const n of npcs) {
      if (state.flags.vaelkorBattleActive && n.id === "vaelkor") continue;
      const d = Math.hypot(n.x - state.px, n.y - state.py);
      if (d < bestDist) { bestDist = d; best = n; }
    }
    for (const o of objects) {
      const d = Math.hypot(o.x - state.px, o.y - state.py);
      if (d < bestDist) { bestDist = d; best = o; }
    }
    return best;
  }

  function canStand(mapId, x, y) {
    const r = 0.32;
    for (const [px, py] of [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]]) {
      if (World.isSolid(mapId, Math.floor(px), Math.floor(py), state.flags)) return false;
    }
    return true;
  }

  function update(dt) {
    animTimer += dt;
    autoSaveTimer += dt;
    if (portalCooldown > 0) portalCooldown -= dt;
    if (state.atkCooldown > 0) state.atkCooldown -= dt;
    if (state.spellCooldown > 0) state.spellCooldown -= dt;
    if (state.hurtCooldown > 0) state.hurtCooldown -= dt;
    if (slashTimer > 0) slashTimer -= dt;

    if (autoSaveTimer >= 30) {
      autoSaveTimer = 0;
      saveGame(true, "Periodic Auto-Save");
    }

    if (keys.has("KeyQ")) camYaw += 2.1 * dt;
    if (keys.has("KeyC")) camYaw -= 2.1 * dt;

    if (state.will < state.maxWill) {
      state.will = Math.min(state.maxWill, state.will + dt * 2.6);
      willBar.style.width = `${Math.max(0, (state.will / state.maxWill) * 100)}%`;
      willText.textContent = `${Math.floor(state.will)}/${state.maxWill}`;
    }

    // Safe Spot Sanctuary check
    const safeSpot = World.findSafeSpotAt(state.mapId, state.px, state.py, state);
    safeBadge.classList.toggle("hidden", !safeSpot);
    if (safeSpot) {
      safeBadge.textContent = `SAFE: ${safeSpot.name.toUpperCase()}`;
      if (currentSafeSpotId !== safeSpot.id) {
        currentSafeSpotId = safeSpot.id;
        state.lastSafeSpot = { mapId: state.mapId, x: safeSpot.respawnX, y: safeSpot.respawnY, name: safeSpot.name };
        saveGame(true, safeSpot.name);
        toast(`Entered Safe Spot: ${safeSpot.name} (Auto-Saved)`, "good");
      }
      if (state.hp < state.maxHp) {
        state.hp = Math.min(state.maxHp, state.hp + dt * 4.5);
        hpBar.style.width = `${Math.max(0, (state.hp / state.maxHp) * 100)}%`;
        hpText.textContent = `${Math.ceil(state.hp)}/${state.maxHp}`;
      }
      if (state.will < state.maxWill) state.will = Math.min(state.maxWill, state.will + dt * 6.5);
    } else {
      currentSafeSpotId = null;
    }

    // Camera-relative 3D movement
    let inX = 0;
    let inZ = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp") || touchDirs.up) inZ -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown") || touchDirs.down) inZ += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft") || touchDirs.left) inX -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight") || touchDirs.right) inX += 1;

    const moving = inX !== 0 || inZ !== 0;
    if (moving) {
      const len = Math.hypot(inX, inZ);
      inX /= len;
      inZ /= len;
      const cos = Math.cos(camYaw);
      const sin = Math.sin(camYaw);
      const wx = inX * cos + inZ * sin;
      const wz = -inX * sin + inZ * cos;

      state.facingAngle = Math.atan2(wx, wz);
      const spd = (state.swornSide === "wardens" ? 6.4 : 5.6) * dt;
      if (canStand(state.mapId, state.px + wx * spd, state.py)) state.px += wx * spd;
      if (canStand(state.mapId, state.px, state.py + wz * spd)) state.py += wz * spd;

      stepTimer += dt;
      if (stepTimer > 0.24) {
        stepTimer = 0;
        SFX.step();
      }
    }

    // Animate 3D Hero
    heroMesh.position.set(state.px, 0, state.py);
    heroMesh.rotation.y = state.facingAngle;
    const { legL, legR, swordPivot, halo } = heroMesh.userData;
    if (moving) {
      legL.rotation.x = Math.sin(animTimer * 12) * 0.6;
      legR.rotation.x = -Math.sin(animTimer * 12) * 0.6;
    } else {
      legL.rotation.x = 0;
      legR.rotation.x = 0;
    }
    swordPivot.rotation.x = slashTimer > 0 ? Math.sin((slashTimer / 0.22) * Math.PI) * 1.7 : 0;
    halo.position.y = 1.44 + Math.sin(animTimer * 3) * 0.04;

    // Morality Aura 3D Particles
    const tier = Story.getAlignmentTier(state.morality);
    if (tier.kind === "good" && Math.random() < dt * 4) spawn3DParticles(state.px, 0.9, state.py, 0xfde047, 1, 0.9);
    else if (tier.kind === "evil" && Math.random() < dt * 5) spawn3DParticles(state.px, 0.5, state.py, 0xdc2626, 1, 1.0);

    // Waystone discovery & Portal check
    const ws = World.WAYSTONES[state.mapId];
    if (ws && Math.hypot(ws.x + 0.5 - state.px, ws.y + 0.5 - state.py) < 4.5) discoverWaystone(state.mapId);

    if (portalCooldown <= 0) {
      const p = World.getPortalAt(state.mapId, Math.floor(state.px), Math.floor(state.py));
      if (p) {
        state.mapId = p.to;
        state.px = p.tx + 0.5;
        state.py = p.ty + 0.5;
        portalCooldown = 0.65;
        discoverWaystone(state.mapId);
        rebuildRegion3D();
        refreshEntities();
        updateHUD();
        saveGame(true, "Region Transition");
      }
    }

    // Enemy AI
    const allyTick = Math.floor(animTimer * 2) !== Math.floor((animTimer - dt) * 2);
    for (const e of enemies) {
      const em = enemyMeshes.get(e.id);
      const dist = Math.hypot(state.px - e.x, state.py - e.y);
      if (!safeSpot && dist < e.aggroDist && dist > 0.72) {
        const vx = ((state.px - e.x) / dist) * e.speed * dt;
        const vz = ((state.py - e.y) / dist) * e.speed * dt;
        const nx = e.x + vx;
        const nz = e.y + vz;
        if (canStand(state.mapId, nx, e.y) && !World.findSafeSpotAt(state.mapId, nx, e.y, state)) e.x = nx;
        if (canStand(state.mapId, e.x, nz) && !World.findSafeSpotAt(state.mapId, e.x, nz, state)) e.y = nz;
        if (em) em.rotation.y = Math.atan2(state.px - e.x, state.py - e.y);
      } else if (!safeSpot && dist <= 0.85 && state.hurtCooldown <= 0) {
        state.hp -= e.atk;
        state.hurtCooldown = 0.75;
        SFX.hurt();
        spawn3DParticles(state.px, 0.9, state.py, 0xef4444, 10, 2.2);
        updateHUD();
        if (state.hp <= 0) {
          const anchor = state.lastSafeSpot || { mapId: "bastion", x: 40.5, y: 36.5, name: "Sunhaven Fountain" };
          state.hp = Math.floor(state.maxHp * 0.75);
          state.will = state.maxWill;
          state.gold = Math.max(0, state.gold - 10);
          state.mapId = anchor.mapId;
          state.px = anchor.x;
          state.py = anchor.y;
          state.flags.millBattleActive = false;
          state.flags.vaelkorBattleActive = false;
          rebuildRegion3D();
          refreshEntities();
          updateHUD();
          saveGame(true, "Respawn");
          toast(`Revived at Safe Spot: ${anchor.name} (-10c).`, "evil");
          break;
        }
      }
      if (em) em.position.set(e.x, Math.sin(animTimer * 5) * 0.03, e.y);
    }

    if (state.mapId === "spire" && state.flags.vaelkorBattleActive && enemies.length > 0 && allyTick) {
      const allies = npcs.filter((n) => n.id.startsWith("ally_"));
      if (allies.length > 0 && Math.random() < 0.45) {
        damageEnemy(enemies[0], 5 * allies.length, 0, 0);
      }
    }

    // Projectiles & Particles
    for (const pr of projectiles) {
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vz * dt;
      pr.mesh.position.set(pr.x, 0.7, pr.y);
      for (const e of enemies) {
        if (Math.hypot(e.x - pr.x, e.y - pr.y) < 0.85) {
          pr.life = 0;
          damageEnemy(e, pr.dmg, Math.sign(pr.vx), Math.sign(pr.vz));
          state.hp = Math.min(state.maxHp, state.hp + 8);
          updateHUD();
          break;
        }
      }
      if (pr.life <= 0) fxGroup.remove(pr.mesh);
    }
    projectiles = projectiles.filter((p) => p.life > 0);

    for (const fp of fxParticles) {
      fp.life -= dt;
      fp.mesh.position.x += fp.vx * dt;
      fp.mesh.position.y += fp.vy * dt;
      fp.mesh.position.z += fp.vz * dt;
      fp.vy -= 4.0 * dt;
      if (fp.life <= 0) fxGroup.remove(fp.mesh);
    }
    fxParticles = fxParticles.filter((p) => p.life > 0);

    // Quest marker bobbing + Safe Ring pulse
    for (const [id, sp] of questSprites.entries()) {
      sp.position.y = 1.75 + Math.sin(animTimer * 4) * 0.08;
    }
    for (const r of safeRings) {
      r.material.opacity = 0.55 + Math.sin(animTimer * 3) * 0.2;
    }

    // Follow 3D Camera & Sun Shadow
    const camDist = 9.5;
    const camHeight = 8.0;
    camera.position.set(
      state.px + Math.sin(camYaw) * camDist,
      camHeight,
      state.py + Math.cos(camYaw) * camDist
    );
    camera.lookAt(state.px, 0.7, state.py);
    sunLight.position.set(state.px + 14, 24, state.py + 10);
    sunLight.target.position.set(state.px, 0, state.py);

    nearbyTarget = findNearbyTarget();
    interactPrompt.classList.toggle("hidden", !nearbyTarget || paused);
    drawMinimap();
  }

  function drawMinimap() {
    if (!minimapCache[state.mapId]) {
      const mc = document.createElement("canvas");
      mc.width = World.COLS;
      mc.height = World.ROWS;
      const c2 = mc.getContext("2d");
      for (let y = 0; y < World.ROWS; y++) {
        for (let x = 0; x < World.COLS; x++) {
          const t = World.getTileAt(state.mapId, x, y, state.flags);
          if (t === "water" || t === "swampWater") c2.fillStyle = "#1d4ed8";
          else if (t === "dirt" || t === "bridge" || t === "boardwalk") c2.fillStyle = "#9a6b40";
          else if (t === "cobble") c2.fillStyle = "#94a3b8";
          else if (t === "wall" || t === "roof" || t === "roofBurned" || t === "pillar") c2.fillStyle = "#b45309";
          else if (t === "tree" || t === "pineTree" || t === "deadtree" || t === "mountainWall") c2.fillStyle = "#14532d";
          else if (t === "snowGrass") c2.fillStyle = "#cbd5e1";
          else if (t === "darkfloor") c2.fillStyle = "#334155";
          else c2.fillStyle = "#3f7d3a";
          c2.fillRect(x, y, 1, 1);
        }
      }
      minimapCache[state.mapId] = mc;
    }

    mctx.clearRect(0, 0, minimapCanvas.width, minimapCanvas.height);
    mctx.drawImage(minimapCache[state.mapId], 0, 0, World.COLS, World.ROWS, 0, 0, minimapCanvas.width, minimapCanvas.height);
    const sx = minimapCanvas.width / World.COLS;
    const sy = minimapCanvas.height / World.ROWS;

    for (const s of World.getSafeSpots(state.mapId, state)) {
      mctx.fillStyle = "#34d399";
      mctx.beginPath();
      mctx.arc(s.x * sx, s.y * sy, 3.2, 0, Math.PI * 2);
      mctx.fill();
    }
    for (const n of npcs) {
      const qm = Story.getNPCQuestMarker(n, state);
      if (qm) {
        mctx.fillStyle = qm === "!" ? "#facc15" : "#38bdf8";
        mctx.beginPath();
        mctx.arc(n.x * sx, n.y * sy, 2.4, 0, Math.PI * 2);
        mctx.fill();
      }
    }
    mctx.fillStyle = Math.floor(animTimer * 4) % 2 === 0 ? "#ffffff" : "#facc15";
    mctx.beginPath();
    mctx.arc(state.px * sx, state.py * sy, 3.5, 0, Math.PI * 2);
    mctx.fill();
  }

  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
    lastTime = ts;
    if (!paused) update(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  function startGame(fromSave = false) {
    if (fromSave) loadGame();
    else {
      state = createDefaultState();
      saveGame(true, "New Reign");
    }
    titleOverlay.classList.add("hidden");
    epilogueOverlay.classList.add("hidden");
    ledgerOverlay.classList.add("hidden");
    dialogueOverlay.classList.add("hidden");
    paused = false;
    rebuildRegion3D();
    refreshEntities();
    updateHUD();
    heroMesh.position.set(state.px, 0, state.py);
    if (!running) {
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(loop);
    }
  }

  // Camera drag orbit
  container.addEventListener("pointerdown", (e) => {
    dragging = true;
    dragLastX = e.clientX;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging || paused) return;
    const dx = e.clientX - dragLastX;
    dragLastX = e.clientX;
    camYaw -= dx * 0.008;
  });
  window.addEventListener("pointerup", () => { dragging = false; });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Tab") {
      e.preventDefault();
      if (!titleOverlay.classList.contains("hidden")) return;
      if (ledgerOverlay.classList.contains("hidden")) openLedger();
      else closeLedger();
      return;
    }
    if (e.code === "Escape") {
      if (!dialogueOverlay.classList.contains("hidden") && currentChoices.length === 0) closeDialogue();
      else if (!ledgerOverlay.classList.contains("hidden")) closeLedger();
      return;
    }
    if (!dialogueOverlay.classList.contains("hidden")) {
      const idx = parseInt(e.key, 10) - 1;
      if (!Number.isNaN(idx) && currentChoices[idx] && !currentChoices[idx].disabled) currentChoices[idx].action();
      return;
    }

    keys.add(e.code);
    if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") {
      if (!paused) { e.preventDefault(); interact(); }
    } else if (e.code === "KeyJ" || e.code === "KeyF") {
      swordAttack();
    } else if (e.code === "KeyK") {
      castWillSpell();
    } else if (e.code === "KeyH") {
      drinkPotion();
    } else if (e.code === "KeyM") {
      const m = SFX.toggleMute();
      btnMute.textContent = m ? "SFX: OFF" : "SFX: ON";
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));

  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    const setDir = (v) => { touchDirs[dir] = v; };
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); setDir(true); });
    btn.addEventListener("pointerup", () => setDir(false));
    btn.addEventListener("pointerleave", () => setDir(false));
    btn.addEventListener("pointercancel", () => setDir(false));
  });

  document.getElementById("btn-new-game").addEventListener("click", () => startGame(false));
  btnContinue.addEventListener("click", () => startGame(true));
  document.getElementById("btn-ledger").addEventListener("click", () => {
    if (ledgerOverlay.classList.contains("hidden")) openLedger();
    else closeLedger();
  });
  document.getElementById("btn-close-ledger").addEventListener("click", closeLedger);
  btnCloseDialogue.addEventListener("click", closeDialogue);
  btnMute.addEventListener("click", () => {
    const m = SFX.toggleMute();
    btnMute.textContent = m ? "SFX: OFF" : "SFX: ON";
  });
  document.getElementById("btn-potion").addEventListener("click", drinkPotion);
  document.getElementById("btn-attack").addEventListener("click", swordAttack);
  document.getElementById("btn-spell").addEventListener("click", castWillSpell);
  document.getElementById("btn-interact").addEventListener("click", interact);
  document.getElementById("btn-cam-left").addEventListener("click", () => { camYaw += 0.45; });
  document.getElementById("btn-cam-right").addEventListener("click", () => { camYaw -= 0.45; });
  document.getElementById("btn-save-now").addEventListener("click", () => saveGame(false, "Manual Save"));
  document.getElementById("btn-reset-game").addEventListener("click", () => startGame(false));
  document.getElementById("btn-epilogue-keep-playing").addEventListener("click", () => {
    epilogueOverlay.classList.add("hidden");
    paused = false;
  });
  document.getElementById("btn-epilogue-replay").addEventListener("click", () => startGame(false));

  if (localStorage.getItem(SAVE_KEY) || localStorage.getItem(BACKUP_KEY)) {
    btnContinue.classList.remove("hidden");
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && running) saveGame(true, "Background Auto-Save");
  });
  window.addEventListener("pagehide", () => {
    if (running) saveGame(true, "Exit Auto-Save");
  });

  // Render background 3D scene on title screen
  rebuildRegion3D();
  refreshEntities();
  updateHUD();
  heroMesh.position.set(state.px, 0, state.py);
  camera.position.set(state.px, 8, state.py + 9.5);
  camera.lookAt(state.px, 0.7, state.py);
  drawMinimap();
  renderer.render(scene, camera);

  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  let deferredInstallPrompt = null;
  const installBtn = document.getElementById("btn-install-pwa");
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) installBtn.classList.remove("hidden");
  });
  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installBtn.classList.add("hidden");
    });
  }
})();
