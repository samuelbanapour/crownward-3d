// Crownward: Ashen Realms — 6 Interconnected 80x70 Regions (33,600 tiles) + 10 Safe Spots
window.World = (() => {
  const COLS = 80;
  const ROWS = 70;

  const MAPS = {
    bastion: {
      name: "Sunhaven Bastion",
      subtitle: "Capital Plaza, Farms & Western Catacombs",
      sky: 0x60a5fa,
      fog: 0x93c5fd,
      portals: [
        { x: 39, y: 0, to: "crags", tx: 39, ty: 68 },
        { x: 40, y: 0, to: "crags", tx: 40, ty: 68 },
        { x: 79, y: 34, to: "forest", tx: 1, ty: 34 },
        { x: 79, y: 35, to: "forest", tx: 1, ty: 35 },
        { x: 39, y: 69, to: "weir", tx: 39, ty: 1 },
        { x: 40, y: 69, to: "weir", tx: 40, ty: 1 }
      ]
    },
    crags: {
      name: "Ironpeak Crags",
      subtitle: "Collapsed Shaft & Northern Watchfire",
      sky: 0x94a3b8,
      fog: 0xcbd5e1,
      portals: [
        { x: 39, y: 69, to: "bastion", tx: 39, ty: 1 },
        { x: 40, y: 69, to: "bastion", tx: 40, ty: 1 },
        { x: 79, y: 34, to: "spire", tx: 1, ty: 17 },
        { x: 79, y: 35, to: "spire", tx: 1, ty: 18 }
      ]
    },
    forest: {
      name: "Eldermist Forest",
      subtitle: "Moonwell Shrine, Wolf Hollow & Caravan Road",
      sky: 0x3b82f6,
      fog: 0x6ee7b7,
      portals: [
        { x: 0, y: 34, to: "bastion", tx: 78, ty: 34 },
        { x: 0, y: 35, to: "bastion", tx: 78, ty: 35 },
        { x: 79, y: 34, to: "spire", tx: 1, ty: 34 },
        { x: 79, y: 35, to: "spire", tx: 1, ty: 35 },
        { x: 39, y: 69, to: "bog", tx: 39, ty: 1 },
        { x: 40, y: 69, to: "bog", tx: 40, ty: 1 }
      ]
    },
    weir: {
      name: "Riverwatch Weir",
      subtitle: "Silverflow Bridge, Watermill & Smuggler's Dock",
      sky: 0x38bdf8,
      fog: 0x7dd3fc,
      portals: [
        { x: 39, y: 0, to: "bastion", tx: 39, ty: 68 },
        { x: 40, y: 0, to: "bastion", tx: 40, ty: 68 },
        { x: 79, y: 34, to: "bog", tx: 1, ty: 34 },
        { x: 79, y: 35, to: "bog", tx: 1, ty: 35 }
      ]
    },
    bog: {
      name: "Gloomfen Bog",
      subtitle: "Causeway Boardwalks, Seer Hut & Belltower",
      sky: 0x1e293b,
      fog: 0x365314,
      portals: [
        { x: 39, y: 0, to: "forest", tx: 39, ty: 68 },
        { x: 40, y: 0, to: "forest", tx: 40, ty: 68 },
        { x: 0, y: 34, to: "weir", tx: 78, ty: 34 },
        { x: 0, y: 35, to: "weir", tx: 78, ty: 35 }
      ]
    },
    spire: {
      name: "Obsidian Spire",
      subtitle: "Outer Gatehouse & Starlit Throne",
      sky: 0x1e1b4b,
      fog: 0x312e81,
      portals: [
        { x: 0, y: 17, to: "crags", tx: 78, ty: 34 },
        { x: 0, y: 18, to: "crags", tx: 78, ty: 35 },
        { x: 0, y: 34, to: "forest", tx: 78, ty: 34 },
        { x: 0, y: 35, to: "forest", tx: 78, ty: 35 }
      ]
    }
  };

  const WAYSTONES = {
    bastion: { x: 42, y: 31, label: "Sunhaven Plaza" },
    crags: { x: 38, y: 63, label: "Ironpeak Base" },
    forest: { x: 7, y: 32, label: "Eldermist Trail" },
    weir: { x: 37, y: 26, label: "Riverwatch Span" },
    bog: { x: 7, y: 32, label: "Gloomfen Landing" },
    spire: { x: 7, y: 32, label: "Spire Gatehouse" }
  };

  const SAFE_SPOTS = {
    bastion: [
      { id: "safe_fountain", name: "Sunhaven Fountain", x: 39.5, y: 34.5, radius: 4.2, respawnX: 40.5, respawnY: 36.5 }
    ],
    crags: [
      { id: "safe_crags_ws", name: "Ironpeak Base Camp", x: 38.5, y: 63.5, radius: 3.5, respawnX: 39.5, respawnY: 64.5 },
      { id: "safe_ridge_fire", name: "Watchfire Hearth", x: 65.5, y: 14.5, radius: 3.5, respawnX: 64.5, respawnY: 15.5, campfire: true }
    ],
    forest: [
      { id: "safe_forest_ws", name: "Eldermist Waystone", x: 7.5, y: 32.5, radius: 3.5, respawnX: 8.5, respawnY: 34.5 },
      { id: "safe_fen_hearth", name: "Ranger Fen's Camp", x: 21.5, y: 56.5, radius: 3.5, respawnX: 20.5, respawnY: 56.5, campfire: true }
    ],
    weir: [
      { id: "safe_weir_ws", name: "Riverwatch Sanctuary", x: 37.5, y: 26.5, radius: 3.5, respawnX: 38.5, respawnY: 27.5 }
    ],
    bog: [
      { id: "safe_bog_ws", name: "Gloomfen Landing", x: 7.5, y: 32.5, radius: 3.5, respawnX: 8.5, respawnY: 34.5 },
      { id: "safe_vesper_hearth", name: "Vesper's Hearth", x: 29.5, y: 25.5, radius: 3.2, respawnX: 28.5, respawnY: 25.5, campfire: true }
    ],
    spire: [
      { id: "safe_spire_ws", name: "Spire Gate Sanctuary", x: 7.5, y: 32.5, radius: 3.5, respawnX: 8.5, respawnY: 34.5 }
    ]
  };

  function getSafeSpots(mapId, state = { flags: {} }) {
    const base = SAFE_SPOTS[mapId] || [];
    if (mapId === "forest" && state.flags?.shrine === "good") {
      return [...base, { id: "safe_moonwell_good", name: "Radiant Moonwell", x: 40.5, y: 13.5, radius: 3.5, respawnX: 40.5, respawnY: 14.5 }];
    }
    return base;
  }

  function findSafeSpotAt(mapId, x, y, state = { flags: {} }) {
    for (const s of getSafeSpots(mapId, state)) {
      if (Math.hypot(x - s.x, y - s.y) <= s.radius) return s;
    }
    return null;
  }

  const SOLID_TILES = new Set([
    "tree", "pineTree", "deadtree", "mountainWall", "wall", "roof", "roofBurned",
    "millWheel", "millBurned", "fence", "rock", "pillar", "water", "swampWater",
    "fountain", "shrineNeutral", "shrineGood", "shrineEvil", "altar", "chest",
    "sign", "campfire", "barricade", "door", "grave", "waystone", "belltower",
    "beacon", "beaconLit", "crate", "mineEntrance"
  ]);

  function hash(x, y, seed = 1) {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function makeGrid(fill = "grass") {
    const g = new Array(ROWS);
    for (let y = 0; y < ROWS; y++) g[y] = new Array(COLS).fill(fill);
    return g;
  }

  function fillRect(g, x0, y0, w, h, tile) {
    for (let y = Math.max(0, y0); y < Math.min(ROWS, y0 + h); y++) {
      for (let x = Math.max(0, x0); x < Math.min(COLS, x0 + w); x++) g[y][x] = tile;
    }
  }

  function strokeBorder(g, borderTile) {
    for (let x = 0; x < COLS; x++) {
      g[0][x] = borderTile;
      g[ROWS - 1][x] = borderTile;
    }
    for (let y = 0; y < ROWS; y++) {
      g[y][0] = borderTile;
      g[y][COLS - 1] = borderTile;
    }
  }

  function stampHouse(g, x, y, w, h, roofTile = "roof", doorOffset = 1) {
    fillRect(g, x, y, w, Math.max(1, h - 1), roofTile);
    fillRect(g, x, y + h - 1, w, 1, "wall");
    g[y + h - 1][x + doorOffset] = "door";
  }

  function scatterProps(g, seed, prob, tile, allowedBase) {
    for (let y = 2; y < ROWS - 2; y++) {
      for (let x = 2; x < COLS - 2; x++) {
        if (g[y][x] === allowedBase && hash(x, y, seed) < prob) g[y][x] = tile;
      }
    }
  }

  function buildGrids() {
    const grids = {};

    // 1. BASTION (Sunhaven Bastion)
    {
      const g = makeGrid("grass");
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const r = hash(x, y, 11);
          if (r > 0.72) g[y][x] = "grass2";
          else if (r > 0.94) g[y][x] = "flower";
        }
      }
      strokeBorder(g, "tree");
      scatterProps(g, 19, 0.09, "tree", "grass");
      scatterProps(g, 23, 0.04, "flower", "grass2");

      fillRect(g, 38, 0, 4, ROWS, "dirt");
      fillRect(g, 12, 33, 68, 4, "dirt");
      fillRect(g, 30, 27, 21, 16, "cobble");
      fillRect(g, 39, 34, 2, 2, "fountain");
      g[31][42] = "waystone";
      g[39][39] = "sign";
      stampHouse(g, 31, 28, 5, 3);
      stampHouse(g, 45, 28, 5, 3);
      stampHouse(g, 46, 36, 4, 3);
      stampHouse(g, 41, 36, 4, 3);
      stampHouse(g, 30, 36, 5, 3);

      fillRect(g, 8, 25, 14, 18, "grass2");
      fillRect(g, 8, 25, 14, 1, "fence");
      fillRect(g, 8, 42, 14, 1, "fence");
      for (let gx = 10; gx <= 16; gx += 3) {
        g[28][gx] = "grave";
        g[38][gx] = "grave";
      }
      g[27][10] = "chest";

      fillRect(g, 56, 16, 16, 12, "grass");
      fillRect(g, 56, 16, 16, 1, "fence");
      fillRect(g, 56, 27, 16, 1, "fence");
      stampHouse(g, 60, 19, 4, 3);
      g[18][68] = "chest";

      fillRect(g, 54, 46, 16, 14, "flower");
      g[55][65] = "chest";

      fillRect(g, 38, 0, 4, 6, "dirt");
      fillRect(g, 38, 64, 4, 6, "dirt");
      fillRect(g, 73, 33, 7, 4, "dirt");
      grids.bastion = g;
    }

    // 2. CRAGS (Ironpeak Crags)
    {
      const g = makeGrid("snowGrass");
      strokeBorder(g, "mountainWall");
      scatterProps(g, 31, 0.14, "pineTree", "snowGrass");
      scatterProps(g, 37, 0.05, "rock", "snowGrass");

      fillRect(g, 38, 34, 4, 36, "dirt");
      fillRect(g, 20, 34, 60, 3, "dirt");
      fillRect(g, 22, 22, 4, 15, "dirt");
      fillRect(g, 42, 16, 20, 3, "dirt");
      fillRect(g, 40, 16, 3, 20, "dirt");
      g[63][38] = "waystone";

      fillRect(g, 14, 18, 16, 14, "dirt");
      fillRect(g, 16, 18, 12, 3, "mountainWall");
      g[20][23] = "mineEntrance";
      g[21][16] = "chest";

      fillRect(g, 56, 12, 12, 10, "snowGrass");
      g[16][62] = "beacon";
      g[14][65] = "campfire";

      fillRect(g, 10, 54, 6, 6, "snowGrass");
      g[56][12] = "chest";
      fillRect(g, 64, 52, 8, 8, "snowGrass");
      g[56][68] = "chest";
      grids.crags = g;
    }

    // 3. FOREST (Eldermist Forest)
    {
      const g = makeGrid("grass");
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) if (hash(x, y, 41) > 0.7) g[y][x] = "grass2";
      }
      strokeBorder(g, "tree");
      scatterProps(g, 43, 0.22, "tree", "grass");
      scatterProps(g, 47, 0.06, "flower", "grass2");

      fillRect(g, 0, 33, COLS, 4, "dirt");
      fillRect(g, 38, 14, 4, 56, "dirt");
      fillRect(g, 18, 35, 3, 22, "dirt");
      fillRect(g, 54, 35, 3, 14, "dirt");
      fillRect(g, 41, 19, 26, 3, "dirt");
      g[32][7] = "waystone";

      fillRect(g, 35, 9, 11, 9, "flower");
      g[13][40] = "shrineNeutral";

      fillRect(g, 52, 42, 12, 10, "dirt");
      g[46][60] = "campfire";

      fillRect(g, 13, 50, 12, 10, "grass2");
      stampHouse(g, 15, 51, 4, 3);
      g[56][21] = "campfire";

      fillRect(g, 60, 14, 14, 11, "dirt");
      g[16][63] = "rock";

      fillRect(g, 20, 14, 5, 5, "grass2");
      g[16][22] = "herb";
      fillRect(g, 50, 22, 5, 5, "grass2");
      g[24][52] = "herb";
      fillRect(g, 44, 56, 5, 5, "grass2");
      g[58][46] = "herb";

      fillRect(g, 8, 8, 5, 5, "dirt");
      g[10][10] = "chest";
      fillRect(g, 66, 56, 6, 6, "dirt");
      g[59][69] = "chest";
      grids.forest = g;
    }

    // 4. WEIR (Riverwatch Weir)
    {
      const g = makeGrid("grass");
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) if (hash(x, y, 53) > 0.72) g[y][x] = "grass2";
      }
      strokeBorder(g, "tree");
      scatterProps(g, 59, 0.12, "tree", "grass");

      fillRect(g, 1, 30, COLS - 2, 4, "water");
      fillRect(g, 37, 30, 6, 4, "bridge");
      fillRect(g, 63, 30, 4, 4, "bridge");

      fillRect(g, 38, 0, 4, 58, "dirt");
      fillRect(g, 20, 42, 32, 3, "dirt");
      fillRect(g, 41, 33, 39, 4, "dirt");
      fillRect(g, 18, 44, 3, 18, "dirt");
      g[26][37] = "waystone";

      fillRect(g, 21, 39, 9, 9, "grass");
      fillRect(g, 22, 40, 4, 2, "roof");
      fillRect(g, 22, 42, 4, 1, "wall");
      g[41][23] = "millWheel";
      g[42][24] = "door";

      fillRect(g, 44, 39, 10, 8, "dirt");
      g[41][48] = "campfire";

      fillRect(g, 56, 54, 16, 11, "water");
      fillRect(g, 54, 56, 12, 3, "bridge");
      g[57][65] = "crate";

      fillRect(g, 8, 10, 5, 5, "dirt");
      g[12][10] = "chest";
      fillRect(g, 68, 12, 5, 5, "dirt");
      g[14][70] = "chest";
      grids.weir = g;
    }

    // 5. BOG (Gloomfen Bog)
    {
      const g = makeGrid("marshGrass");
      strokeBorder(g, "tree");
      for (let y = 2; y < ROWS - 2; y++) {
        for (let x = 2; x < COLS - 2; x++) {
          const r = hash(x, y, 67);
          if (r < 0.28) g[y][x] = "swampWater";
          else if (r > 0.90) g[y][x] = "deadtree";
        }
      }

      fillRect(g, 38, 0, 4, 56, "boardwalk");
      fillRect(g, 0, 33, 66, 4, "boardwalk");
      fillRect(g, 24, 24, 4, 12, "boardwalk");
      fillRect(g, 54, 36, 4, 16, "boardwalk");
      g[32][7] = "waystone";

      fillRect(g, 22, 19, 10, 9, "marshGrass");
      stampHouse(g, 24, 20, 5, 3);
      g[25][29] = "campfire";

      fillRect(g, 52, 46, 9, 8, "marshGrass");
      g[49][56] = "belltower";

      fillRect(g, 16, 50, 5, 5, "marshGrass");
      fillRect(g, 18, 36, 2, 15, "boardwalk");
      g[52][18] = "wisp";

      fillRect(g, 44, 20, 5, 5, "marshGrass");
      fillRect(g, 41, 22, 5, 2, "boardwalk");
      g[22][46] = "wisp";

      fillRect(g, 62, 28, 5, 5, "marshGrass");
      g[30][64] = "wisp";

      fillRect(g, 10, 58, 5, 5, "marshGrass");
      fillRect(g, 12, 36, 2, 23, "boardwalk");
      g[60][12] = "chest";

      fillRect(g, 66, 10, 5, 5, "marshGrass");
      fillRect(g, 41, 12, 26, 2, "boardwalk");
      g[12][68] = "chest";
      grids.bog = g;
    }

    // 6. SPIRE (Obsidian Spire)
    {
      const g = makeGrid("darkfloor");
      strokeBorder(g, "mountainWall");
      scatterProps(g, 79, 0.08, "deadtree", "darkfloor");

      fillRect(g, 0, 16, 22, 4, "dirt");
      fillRect(g, 0, 33, 66, 4, "dirt");
      fillRect(g, 18, 16, 4, 20, "dirt");
      g[32][7] = "waystone";

      for (let px = 28; px <= 48; px += 6) {
        g[24][px] = "pillar";
        g[44][px] = "pillar";
        g[28][px] = "campfire";
      }

      fillRect(g, 54, 24, 18, 22, "darkfloor");
      fillRect(g, 54, 24, 18, 2, "pillar");
      fillRect(g, 54, 44, 18, 2, "pillar");
      g[34][66] = "altar";

      fillRect(g, 22, 10, 6, 6, "darkfloor");
      g[12][24] = "chest";
      fillRect(g, 22, 56, 6, 6, "darkfloor");
      g[58][24] = "chest";
      grids.spire = g;
    }

    return grids;
  }

  const GRIDS = buildGrids();

  function getTileAt(mapId, tx, ty, flags = {}) {
    const g = GRIDS[mapId];
    if (!g || ty < 0 || ty >= ROWS || tx < 0 || tx >= COLS) return "tree";
    let tile = g[ty][tx];

    if (mapId === "forest" && tile === "shrineNeutral") {
      if (flags.shrine === "good") tile = "shrineGood";
      else if (flags.shrine === "evil") tile = "shrineEvil";
    }
    if (mapId === "weir" && flags.millOutcome === "burned") {
      if (tile === "roof") tile = "roofBurned";
      if (tile === "millWheel") tile = "millBurned";
    }
    if (mapId === "crags" && tile === "beacon" && flags.sq_beacon === "lit") {
      tile = "beaconLit";
    }
    if (mapId === "bastion" && flags.sterlingSecret === "fortified") {
      if ((tx === 52 && (ty === 32 || ty === 37)) || (tx === 37 && ty === 45) || (tx === 42 && ty === 45)) {
        tile = "barricade";
      }
    }
    if (tile === "chest" && flags[`chest_${mapId}_${tx}_${ty}`]) tile = "dirt";
    if (tile === "herb" && flags[`herb_${tx}_${ty}`]) tile = "grass2";
    if (tile === "wisp" && flags[`wisp_${tx}_${ty}`]) tile = "marshGrass";
    if (tile === "crate" && flags.sq_crateTaken) tile = "bridge";
    return tile;
  }

  function isSolid(mapId, tx, ty, flags = {}) {
    return SOLID_TILES.has(getTileAt(mapId, tx, ty, flags));
  }

  function getPortalAt(mapId, tx, ty) {
    const map = MAPS[mapId];
    if (!map) return null;
    return map.portals.find((p) => p.x === tx && p.y === ty) || null;
  }

  function getDynamicNPCs(mapId, state) {
    const f = state.flags;
    const list = [];

    if (mapId === "bastion") {
      list.push(
        { id: "sterling", name: "Reeve Sterling", role: "Sunhaven Reeve", sprite: "mayor", x: 33.5, y: 31.4, talkId: "sterling" },
        { id: "rowan", name: "Commander Rowan", role: "Crownward Marshal", sprite: "guildmaster", x: 47.5, y: 31.4, talkId: "rowan" },
        { id: "brynn", name: "Smith Brynn", role: "Master Armorer", sprite: "blacksmith", x: 47.5, y: 39.4, talkId: "brynn" },
        { id: "lyss", name: "Alchemist Lyss", role: "Elixir Crafter", sprite: "alchemist", x: 42.5, y: 39.4, talkId: "lyss" },
        { id: "tamsin", name: "Innkeeper Tamsin", role: "Golden Stag Inn", sprite: "innkeeper", x: 32.5, y: 39.4, talkId: "tamsin" },
        { id: "merek", name: "Old Merek", role: f.merek === "helped" ? "Blessed Elder" : "Plaza Pauper", sprite: "beggar", x: 35.5, y: 41.4, talkId: "merek" },
        { id: "citizen", name: "Bastion Citizen", role: "Sunhaven Townsfolk", sprite: "villager", x: 37.5, y: 35.5, talkId: "citizen" },
        { id: "orin", name: "Caretaker Orin", role: "Catacomb Warden", sprite: "caretaker", x: 19.5, y: 34.5, talkId: "orin" }
      );
      if (f.sera === "saved") {
        list.push({ id: "sera", name: "Peddler Sera", role: "Relic Merchant", sprite: "merchant", x: 41.5, y: 33.5, talkId: "sera_town" });
      }
      if (f.sterlingSecret === "fortified") {
        list.push({ id: "guard", name: "Captain Vey", role: "Bastion Shieldwall", sprite: "guard", x: 40.5, y: 44.2, talkId: "guard" });
      }
    } else if (mapId === "crags") {
      list.push(
        { id: "torin", name: "Foreman Torin", role: "Quarry Chief", sprite: "miner", x: 23.5, y: 24.5, talkId: "torin" },
        { id: "kira", name: "Scout Kira", role: "Crag Lookout", sprite: "guard", x: 59.5, y: 19.5, talkId: "kira" }
      );
    } else if (mapId === "forest") {
      if (!f.sera) {
        list.push({ id: "sera_forest", name: "Peddler Sera", role: "Stranded Merchant", sprite: "merchant", x: 56.5, y: 45.5, talkId: "sera_forest" });
      }
      list.push({ id: "fen", name: "Ranger Fen", role: "Eldermist Tracker", sprite: "hermit", x: 17.5, y: 55.5, talkId: "fen" });
      if (!f.sq_houndDone) {
        list.push({ id: "hound", name: "Wounded Wolfhound", role: "Fen's Companion", sprite: "hound", x: 67.5, y: 19.5, talkId: "hound" });
      }
    } else if (mapId === "weir") {
      if (f.millOutcome !== "burned") {
        list.push({ id: "hob", name: "Miller Hob", role: "Weir Keeper", sprite: "miller", x: 25.5, y: 44.5, talkId: "hob" });
      }
      if (!f.millOutcome || f.millOutcome === "truce" || f.millOutcome === "burned") {
        list.push({ id: "vane", name: "Boss Vane", role: f.millOutcome === "truce" ? "Weir Tollmaster" : "Redcloak Captain", sprite: "bandit", x: 45.5, y: 42.5, talkId: "vane" });
      }
      list.push({ id: "jax", name: "Smuggler Jax", role: "Dock Broker", sprite: "smuggler", x: 20.5, y: 58.5, talkId: "jax" });
    } else if (mapId === "bog") {
      list.push({ id: "vesper", name: "Seer Vesper", role: "Gloomfen Mystic", sprite: "witch", x: 26.5, y: 24.5, talkId: "vesper" });
    } else if (mapId === "spire") {
      list.push({ id: "nolan", name: "Courier Nolan", role: "Wounded Runner", sprite: "courier", x: 14.5, y: 34.5, talkId: "nolan" });
      if (!f.endingReached) {
        list.push({ id: "vaelkor", name: "Regent Vaelkor", role: "Ash Regent", sprite: "malakor", x: 63.5, y: 34.5, talkId: "vaelkor", boss: true });
      }
      if (f.sterlingSecret === "fortified" || state.swornSide === "covenant") {
        list.push({ id: "ally_guard", name: "Bastion Vanguard", role: "Sunlit Covenant", sprite: "guard", x: 52.5, y: 31.5, talkId: "ally_spire" });
      }
      if (f.millOutcome === "truce" || f.millOutcome === "burned" || state.swornSide === "syndicate") {
        list.push({ id: "ally_raider", name: "Vane's Cutthroat", role: "Ashen Syndicate", sprite: "bandit", x: 52.5, y: 37.5, talkId: "ally_spire" });
      }
      if (state.swornSide === "wardens") {
        list.push({ id: "ally_warden", name: "Eldermist Outrider", role: "Free Wardens", sprite: "hermit", x: 51.5, y: 34.5, talkId: "ally_spire" });
      }
    }

    return list;
  }

  function getInteractiveObjects(mapId, state) {
    const f = state.flags;
    const objs = [];
    const ws = WAYSTONES[mapId];
    if (ws) {
      objs.push({ id: `ws_${mapId}`, x: ws.x + 0.5, y: ws.y + 0.5, label: `${ws.label} Waystone`, talkId: "waystone" });
    }
    for (const s of getSafeSpots(mapId, state)) {
      if (s.campfire) {
        objs.push({ id: s.id, x: s.x, y: s.y, label: `${s.name} (Safe Spot)`, talkId: "campfire_rest", safeName: s.name });
      }
    }

    if (mapId === "bastion") {
      objs.push(
        { id: "sign_bastion", x: 39.5, y: 39.5, label: "Realm Atlas", talkId: "sign_bastion" },
        { id: "fountain", x: 39.5, y: 34.5, label: "Sunhaven Fountain", talkId: "fountain" }
      );
    } else if (mapId === "forest") {
      objs.push({ id: "shrine", x: 40.5, y: 13.5, label: "Moonwell Shrine", talkId: "shrine" });
      [[22, 16], [52, 24], [46, 58]].forEach(([hx, hy]) => {
        if (!f[`herb_${hx}_${hy}`]) {
          objs.push({ id: `herb_${hx}_${hy}`, x: hx + 0.5, y: hy + 0.5, label: "Starbloom Herb", talkId: "pickup_herb", hx, hy });
        }
      });
    } else if (mapId === "crags") {
      objs.push({ id: "beacon", x: 62.5, y: 16.5, label: "Watchfire Beacon", talkId: "beacon" });
      objs.push({ id: "mine", x: 23.5, y: 20.5, label: "Collapsed Shaft", talkId: "mine" });
    } else if (mapId === "weir") {
      if (!f.sq_crateTaken) {
        objs.push({ id: "smuggler_crate", x: 65.5, y: 57.5, label: "Sunken Strongbox", talkId: "pickup_crate" });
      }
    } else if (mapId === "bog") {
      objs.push({ id: "belltower", x: 56.5, y: 49.5, label: "Sunken Belltower", talkId: "belltower" });
      [[18, 52], [46, 22], [64, 30]].forEach(([wx, wy]) => {
        if (!f[`wisp_${wx}_${wy}`]) {
          objs.push({ id: `wisp_${wx}_${wy}`, x: wx + 0.5, y: wy + 0.5, label: "Marsh Wisp", talkId: "pickup_wisp", wx, wy });
        }
      });
    } else if (mapId === "spire") {
      objs.push({ id: "star_throne", x: 66.5, y: 34.5, label: "Starlit Throne", talkId: "vaelkor" });
    }

    const g = GRIDS[mapId];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (g[y][x] === "chest" && !f[`chest_${mapId}_${x}_${y}`]) {
          objs.push({ id: `chest_${mapId}_${x}_${y}`, x: x + 0.5, y: y + 0.5, label: "Treasure Chest", talkId: "open_chest", cx: x, cy: y });
        }
      }
    }
    return objs;
  }

  function createZoneEnemies(mapId, state) {
    const f = state.flags;
    const enemies = [];
    if (mapId === "bastion" && f.sq_crypt === "active") {
      enemies.push(
        { id: "crypt_g1", name: "Catacomb Shade", sprite: "ghost", x: 11.5, y: 32.5, hp: 38, maxHp: 38, atk: 7, speed: 1.9, aggroDist: 6.0, rewardGold: 12 },
        { id: "crypt_g2", name: "Tomb Wraith", sprite: "ghost", x: 15.5, y: 34.5, hp: 44, maxHp: 44, atk: 8, speed: 2.0, aggroDist: 6.0, rewardGold: 15 }
      );
    } else if (mapId === "forest" && !f.forestCleared) {
      enemies.push(
        { id: "wolf1", name: "Timber Wolf", sprite: "wolf", x: 54.5, y: 43.5, hp: 35, maxHp: 35, atk: 7, speed: 2.1, aggroDist: 5.5, rewardGold: 9 },
        { id: "wolf2", name: "Briar Wolf", sprite: "wolf", x: 58.5, y: 47.5, hp: 32, maxHp: 32, atk: 6, speed: 2.0, aggroDist: 5.5, rewardGold: 9 },
        { id: "wolf3", name: "Hollow Alpha", sprite: "wolf", x: 64.5, y: 18.5, hp: 48, maxHp: 48, atk: 9, speed: 2.2, aggroDist: 6.0, rewardGold: 16 }
      );
    } else if (mapId === "crags" && !f.cragsCleared) {
      enemies.push(
        { id: "golem1", name: "Crag Sentinel", sprite: "golem", x: 20.5, y: 27.5, hp: 65, maxHp: 65, atk: 10, speed: 1.5, aggroDist: 5.5, rewardGold: 22 },
        { id: "hwolf1", name: "Frost Stalker", sprite: "wolf", x: 48.5, y: 17.5, hp: 40, maxHp: 40, atk: 8, speed: 2.2, aggroDist: 5.5, rewardGold: 12 }
      );
    } else if (mapId === "weir" && f.millBattleActive) {
      enemies.push(
        { id: "raider1", name: "Redcloak Brute", sprite: "bandit", x: 43.5, y: 41.5, hp: 44, maxHp: 44, atk: 8, speed: 1.9, aggroDist: 7.0, rewardGold: 15 },
        { id: "raider2", name: "Weir Cutthroat", sprite: "bandit", x: 47.5, y: 43.5, hp: 50, maxHp: 50, atk: 9, speed: 2.0, aggroDist: 7.0, rewardGold: 20 }
      );
    } else if (mapId === "bog" && !f.bogCleared) {
      enemies.push(
        { id: "spider1", name: "Mire Arachnid", sprite: "spider", x: 32.5, y: 34.5, hp: 42, maxHp: 42, atk: 8, speed: 2.1, aggroDist: 5.5, rewardGold: 12 },
        { id: "mshade1", name: "Bog Specter", sprite: "shade", x: 55.5, y: 42.5, hp: 46, maxHp: 46, atk: 9, speed: 1.9, aggroDist: 5.5, rewardGold: 14 }
      );
    } else if (mapId === "spire" && f.vaelkorBattleActive && !f.endingReached) {
      const shadeCount = f.sq_beacon === "lit" ? 1 : 2;
      enemies.push({ id: "shade1", name: "Ashen Guard", sprite: "shade", x: 58.5, y: 31.5, hp: 45, maxHp: 45, atk: 9, speed: 2.0, aggroDist: 8.0, rewardGold: 15 });
      if (shadeCount === 2) {
        enemies.push({ id: "shade2", name: "Spire Sentinel", sprite: "shade", x: 58.5, y: 38.5, hp: 45, maxHp: 45, atk: 9, speed: 2.0, aggroDist: 8.0, rewardGold: 15 });
      }
      enemies.push({ id: "boss_vaelkor", name: "Regent Vaelkor", sprite: "malakor", x: 62.5, y: 34.5, hp: 130, maxHp: 130, atk: 12, speed: 2.2, aggroDist: 10.0, rewardGold: 60, isBoss: true });
    }
    return enemies;
  }

  function tileBaseHeight(mapId, tx, ty, flags = {}) {
    const t = getTileAt(mapId, tx, ty, flags);
    if (t === "water" || t === "swampWater") return -0.55;
    if (t === "bridge" || t === "boardwalk") return 0.14;
    if (t === "cobble" || t === "dirt" || t === "wall" || t === "roof" || t === "roofBurned" || t === "door" || t === "fountain" || t === "waystone" || t === "darkfloor" || t === "altar") {
      return 0.0;
    }
    const hillAmp = mapId === "crags" ? 2.4 : mapId === "forest" ? 1.15 : mapId === "bastion" ? 0.65 : mapId === "bog" ? 0.35 : 0.8;
    const h = (Math.sin(tx * 0.19) * Math.cos(ty * 0.17) + Math.sin((tx + ty) * 0.11) * 0.6) * 0.5 + 0.5;
    if (t === "mountainWall") return 1.8 + h * 2.2;
    return h * hillAmp;
  }

  function getHeightAt(mapId, x, z, flags = {}) {
    const fx = Math.max(0, Math.min(COLS - 1.001, x - 0.5));
    const fz = Math.max(0, Math.min(ROWS - 1.001, z - 0.5));
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const tx = fx - x0;
    const tz = fz - z0;
    const h00 = tileBaseHeight(mapId, x0, z0, flags);
    const h10 = tileBaseHeight(mapId, x0 + 1, z0, flags);
    const h01 = tileBaseHeight(mapId, x0, z0 + 1, flags);
    const h11 = tileBaseHeight(mapId, x0 + 1, z0 + 1, flags);
    const hx0 = h00 * (1 - tx) + h10 * tx;
    const hx1 = h01 * (1 - tx) + h11 * tx;
    return hx0 * (1 - tz) + hx1 * tz;
  }

  return {
    COLS,
    ROWS,
    MAPS,
    WAYSTONES,
    SAFE_SPOTS,
    getSafeSpots,
    findSafeSpotAt,
    getHeightAt,
    getTileAt,
    isSolid,
    getPortalAt,
    getDynamicNPCs,
    getInteractiveObjects,
    createZoneEnemies
  };
})();
