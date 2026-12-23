// src/world.js — Cohesive Cozy Kingdom World:
// - Eye-Comfort Low-Glare Atmosphere, Soft Sage Meadows & Calm Teal Cove
// - 3 Distinct Farming Zones (Black-Soil Veggie/Grain Garden, Ranch Berry & Dairy Cow/Hen Yard, Tea & Cotton Silk Terrace)
// - Walk-in Royal Museum & 3D Glass Ecological Aquarium (Physically displays donated Fish, Gems, Relics, Ecological Curios & Royal Dishes!)
// - Pet Adoption Corral, Royal Servant Storage Chest, Realistic 4-Station Culinary Kitchen (Pantry -> Cutting Board -> Wok/Oven -> Plating Counter)
// - 6 Purpose-Driven Expandable Territories with Clear Material Requirements & Unlocks!
(function () {
  const PAL = window.ISLE_PALETTE;
  const MODELS = window.ISLE_MODELS;

  function seeded(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function getMainPathX(z) {
    if (z > 14) return -0.8 + Math.sin((36 - z) * 0.16) * 2.2;
    if (z > -18) return 0.5 + Math.sin((14 - z) * 0.18) * 2.2;
    return -0.2 + Math.sin((-18 - z) * 0.12) * 0.6;
  }

  function isOnHarborDock(x, z) {
    const mainPier = x >= 8.2 && x <= 25.2 && z >= 13.1 && z <= 17.3;
    const sideDeck = x >= 12.8 && x <= 18.4 && z >= 17.0 && z <= 20.3;
    return mainPier || sideDeck;
  }

  const unlockFlags = {
    west_orchard: false,
    lighthouse_isle: false,
    swing: false,
    fountain: false
  };

  // 6 PURPOSE-DRIVEN TERRITORY EXPANSIONS (Clear costs, logical unlocks!)
  const TERRITORY_DEFS = [
    {
      id: 'ranch', icon: '🐄', name: '向阳果莓牧场',
      cost: { wood: 3, coins: 25 },
      unlockDesc: '解锁【奶牛与母鸡牧舍】（每日产🥛鲜奶、🥚鸡蛋）及 4 块红壤果莓田（种🍓甜莓）',
      isOuterIsle: true,
      cx: -4.5, cz: 51.8, cy: 1.38, radius: 8.4,
      bridgeA: [-2.8, 1.48, 41.2], bridgeB: [-4.2, 1.40, 45.2], bridgeW: 2.0,
      signPos: [-2.6, 41.2], themeHex: 0xd9826c
    },
    {
      id: 'west_orchard', icon: '🍎', name: '西谷苹果溪林',
      cost: { wood: 4, coins: 35 },
      unlockDesc: '修复西溪木拱桥，解锁【🍎蜜苹果林】【🦀瀑布锦鲤虾潭】【🪨青石矿】与白天🦋蝴蝶/🍄松露菇',
      isBridgeZone: true,
      cx: -23.5, cz: 2.0, cy: 2.4,
      signPos: [-12.2, 6.0], themeHex: 0x7ab86c
    },
    {
      id: 'tea_terrace', icon: '🍵', name: '云雾茶桑梯田',
      cost: { wood: 5, stone: 3, coins: 50 },
      unlockDesc: '在风车西坡外拓梯田，解锁 4 块【🍃云雾茶叶 / ☁️云绒棉 / 🌷郁金香】专产田与自动洒水塔',
      isOuterIsle: true,
      cx: -30.5, cz: 34.8, cy: 2.15, radius: 8.0,
      bridgeA: [-21.2, 2.32, 34.8], bridgeB: [-24.0, 2.18, 34.8], bridgeW: 1.9,
      signPos: [-20.8, 34.8], themeHex: 0x6cb88a
    },
    {
      id: 'crystal_quarry', icon: '⛏️', name: '北岭星晶矿谷',
      cost: { wood: 6, stone: 4, coins: 70 },
      unlockDesc: '开辟北岭山谷，解锁富集【💎紫罗兰星晶脉】【🪨花岗石】与夜间🌠陨铁坠落区',
      isOuterIsle: true,
      cx: -22.5, cz: -31.5, cy: 3.72, radius: 7.8,
      bridgeA: [-11.5, 4.02, -27.8], bridgeB: [-16.2, 3.75, -29.8], bridgeW: 1.9,
      signPos: [-11.2, -27.6], themeHex: 0xa678de
    },
    {
      id: 'hot_spring', icon: '♨️', name: '翡翠森林温泉',
      cost: { stone: 5, crystal: 2, coins: 90 },
      unlockDesc: '需先通西谷，解锁【♨️露天疗愈温泉】（泡汤快速回满精力心情）、🟢温玉髓与夜间🌙月华夜昙花',
      isOuterIsle: true,
      cx: -35.8, cz: -15.5, cy: 2.85, radius: 8.0,
      bridgeA: [-25.5, 3.02, -11.2], bridgeB: [-29.5, 2.88, -13.2], bridgeW: 1.9,
      signPos: [-25.0, -11.0], themeHex: 0x58bfb3
    },
    {
      id: 'lighthouse_isle', icon: '🗼', name: '远海灯塔观星岛',
      cost: { wood: 8, crystal: 3, coins: 110 },
      unlockDesc: '修复东崖跨海长桥，登临灯塔岛解锁【深海夜钓场】（产🌟月光银鲑、👑皇冠海龙）与海滩🐚鹦鹉螺',
      isBridgeZone: true,
      cx: 29.5, cz: -33.5, cy: 3.0,
      signPos: [7.8, -15.6], themeHex: 0x6ea8d9
    }
  ];

  const territories = {};

  function getSeaBridgeInfo(x, z) {
    if (!unlockFlags.lighthouse_isle) return { on: false, y: -99 };
    const ax = 8.2, az = -16.0, bx = 24.0, bz = -28.6;
    const abx = bx - ax, abz = bz - az;
    const t = THREE.MathUtils.clamp(((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz), 0, 1);
    const px = ax + abx * t, pz = az + abz * t;
    if (Math.hypot(x - px, z - pz) <= 1.55 && t > 0.01 && t < 0.99) {
      return { on: true, y: THREE.MathUtils.lerp(2.95, 2.45, t) + Math.sin(t * Math.PI) * 0.65 };
    }
    return { on: false, y: -99 };
  }

  function getWestBridgeInfo(x, z) {
    if (!unlockFlags.west_orchard) return { on: false, y: -99 };
    if (x >= -20.2 && x <= -12.8 && z >= 4.4 && z <= 7.6) {
      const t = (x + 20.2) / 7.4;
      return { on: true, y: 2.38 + Math.sin(t * Math.PI) * 0.52 };
    }
    return { on: false, y: -99 };
  }

  function getOuterTerritoryWalkInfo(x, z) {
    let bestY = -99, matched = false;
    for (const key in territories) {
      const td = territories[key];
      if (!td.unlocked || !td.isOuterIsle) continue;
      if (Math.hypot(x - td.cx, z - td.cz) <= td.radius - 0.35) {
        matched = true; bestY = Math.max(bestY, td.cy);
      }
      const [ax, ay, az] = td.bridgeA, [bx, by, bz] = td.bridgeB;
      const abx = bx - ax, abz = bz - az;
      const t = THREE.MathUtils.clamp(((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz), 0, 1);
      if (Math.hypot(x - (ax + abx * t), z - (az + abz * t)) <= td.bridgeW) {
        matched = true;
        bestY = Math.max(bestY, THREE.MathUtils.lerp(ay, by, t) + Math.sin(t * Math.PI) * 0.22);
      }
    }
    return { on: matched, y: bestY };
  }

  function getTerrainHeight(x, z) {
    const lx = x - 30.0, lz = z + 34.0;
    const lDist = Math.sqrt(lx * lx * 0.85 + lz * lz * 0.95);
    if (lDist < 14.5 && x > 17.0 && z < -20.0) {
      return THREE.MathUtils.lerp(-1.85, 3.15, 1.0 - THREE.MathUtils.smoothstep(lDist, 5.5, 13.8));
    }

    const northT = THREE.MathUtils.clamp((42 - z) / 80, 0, 1);
    let h = 1.48 + northT * 2.65;

    if (x < -11.5) {
      if (x > -34 && z > -14 && z < 24) h += 0.45;
      if (x < -30.5) h += Math.min(18, -30.5 - x) * 0.52 + Math.sin(z * 0.2) * 0.35;
    }

    const wDist = Math.hypot(x + 18.0, z - 35.0);
    if (wDist < 11.0) h += (1 - THREE.MathUtils.smoothstep(wDist, 3.2, 11.0)) * 1.85;
    if (z < -47.5) h += Math.min(14, -47.5 - z) * 0.42;

    const pathX = getMainPathX(z);
    const pathFlat = THREE.MathUtils.smoothstep(Math.abs(x - pathX), 2.3, 6.8);
    h += (Math.sin(x * 0.22 + z * 0.19) * 0.20 + Math.cos(x * 0.17 - z * 0.26) * 0.14) * pathFlat;

    // Flatten Farmstead Garden
    if (x > -11.5 && x < 0.5 && z > 27.5 && z < 40.5) {
      const fx = 1 - THREE.MathUtils.smoothstep(Math.abs(x + 5.5), 3.8, 6.0);
      const fz = 1 - THREE.MathUtils.smoothstep(Math.abs(z - 34.0), 4.2, 6.5);
      h = THREE.MathUtils.lerp(h, 1.62, fx * fz);
    }
    // Flatten Museum Plaza (-12..2, -21..-10)
    if (x > -12.5 && x < 1.5 && z > -21.5 && z < -10.5) {
      const fx = 1 - THREE.MathUtils.smoothstep(Math.abs(x + 6.0), 4.2, 6.5);
      const fz = 1 - THREE.MathUtils.smoothstep(Math.abs(z + 16.0), 3.8, 5.8);
      h = THREE.MathUtils.lerp(h, 3.42, fx * fz);
    }
    // Flatten Castle Courtyard & Interior
    if (z < -18 && z > -51 && x > -15 && x < 15) {
      const fx = 1 - THREE.MathUtils.smoothstep(Math.abs(x), 10.2, 14.5);
      const fz = 1 - THREE.MathUtils.smoothstep(Math.abs(z + 36.0), 11.5, 16.5);
      h = THREE.MathUtils.lerp(h, 4.12, fx * fz);
    }

    // Stream & Waterfall Pond
    if (z > -9 && z < 28) {
      const streamCenterX = -16.5 + Math.sin(z * 0.15) * 1.1;
      const pondDist = Math.hypot((x + 21.0) * 0.8, (z - 6.0) * 0.9);
      if (pondDist < 5.6) h = THREE.MathUtils.lerp(h, -0.65, 1 - THREE.MathUtils.smoothstep(pondDist, 2.6, 5.6));
      const sDist = Math.abs(x - streamCenterX);
      if (sDist < 2.8 && z > -4) h = THREE.MathUtils.lerp(h, -0.48, 1 - THREE.MathUtils.smoothstep(sDist, 0.9, 2.8));
    }

    const beachFactor = Math.exp(-(((z - 26.5) / 11.0) ** 2));
    const harborRamp = Math.exp(-(((z - 15.2) / 5.5) ** 2));
    const eastEdgeX = 8.2 + Math.sin(z * 0.13) * 1.6 + beachFactor * 7.5 + harborRamp * 2.5;
    if (x > eastEdgeX - 3.5) {
      const over = x - (eastEdgeX - 3.5);
      const slopeW = 4.6 + beachFactor * 7.5 + harborRamp * 4.5;
      const t = THREE.MathUtils.clamp(over / slopeW, 0, 1.3);
      h = THREE.MathUtils.lerp(h, -1.75, Math.min(1, t * t * 1.15));
    }

    if (z > 43.0) h = THREE.MathUtils.lerp(h, -1.75, THREE.MathUtils.clamp((z - 43.0) / 8.5, 0, 1) ** 2);
    if (x < -37.0) h = THREE.MathUtils.lerp(h, -1.8, THREE.MathUtils.clamp((-37.0 - x) / 8.0, 0, 1) ** 2);
    if (z < -51.5) h = THREE.MathUtils.lerp(h, -1.8, THREE.MathUtils.clamp((-51.5 - z) / 7.5, 0, 1) ** 2);

    return h;
  }

  function getWalkHeight(x, z) {
    if (x >= -8.3 && x <= 8.3 && z >= -47.3 && z <= -36.0) return 4.24;
    const ext = getOuterTerritoryWalkInfo(x, z);
    const sb = getSeaBridgeInfo(x, z);
    if (sb.on) return Math.max(sb.y, ext.on ? ext.y : -99);
    const wb = getWestBridgeInfo(x, z);
    if (wb.on) return Math.max(wb.y, ext.on ? ext.y : -99);

    const th = getTerrainHeight(x, z);
    let baseH = th;
    if (isOnHarborDock(x, z)) {
      if (x < 11.4) {
        const t = THREE.MathUtils.clamp((x - 8.2) / 3.2, 0, 1);
        baseH = Math.max(th, THREE.MathUtils.lerp(Math.max(0.62, th), 0.62, t));
      } else baseH = 0.62;
    }
    if (ext.on) return Math.max(baseH, ext.y);
    return baseH;
  }

  function buildWorld(scene) {
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const colliders = [];
    const lanterns = [];
    const blossomCenters = [];
    const canopyGroups = [];
    const chimneyEmitters = [];
    const collectibles = [];
    const farmPlots = [];
    const appleTrees = [];
    const fishingSpots = [];
    const sprinklerTowers = [];
    const hotSprings = [];
    const placedDecorItems = [];

    // Day/Night Ecological Spawns & Ranch Animals!
    const ranchAnimals = []; // Cow -> Milk, Hens -> Eggs!
    const dayButterflies = [];
    const dayTruffles = [];
    const nightMoonflowers = [];
    const nautilusNodes = [];

    // 1. EYE-SOOTHING 24-HOUR SKY DOME (Soft muted daylight & cozy velvet night — zero white glare!)
    const skyUniforms = {
      uTime: { value: 0 },
      uStarAlpha: { value: 0.0 },
      uSunGlow: { value: 0.45 },
      uCloudTint: { value: new THREE.Color('#e0cbb5') },
      uTopColor: { value: new THREE.Color('#473968') },
      uMidColor: { value: new THREE.Color('#a65c72') },
      uHorizonColor: { value: new THREE.Color('#d99b5e') },
      uSunDir: { value: new THREE.Vector3(0.52, 0.22, -0.82).normalize() }
    };

    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uStarAlpha;
        uniform float uSunGlow;
        uniform vec3 uCloudTint;
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        varying vec3 vWorldPos;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, -0.1, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
          col = mix(col, uTopColor, smoothstep(0.24, 0.75, h));

          float sunAmt = max(dot(dir, uSunDir), 0.0);
          col += vec3(0.88, 0.68, 0.42) * pow(sunAmt, 8.0) * (0.28 * uSunGlow);
          col += vec3(0.92, 0.82, 0.62) * pow(sunAmt, 46.0) * (0.25 * uSunGlow);

          if (h > 0.02) {
            vec2 uv = dir.xz / (dir.y + 0.22) * 1.3 + vec2(uTime * 0.006, -uTime * 0.003);
            float n = noise(uv * 1.5) * 0.65 + noise(uv * 3.1) * 0.35;
            float cloud = smoothstep(0.50, 0.78, n) * smoothstep(0.02, 0.16, h) * (1.0 - smoothstep(0.4, 0.76, h));
            col = mix(col, uCloudTint, cloud * 0.42);
          }

          if (h > 0.10 && uStarAlpha > 0.02) {
            vec2 suv = floor(dir.xz / (dir.y + 0.4) * 175.0);
            float st = hash(suv);
            if (st > 0.990) {
              float twinkle = 0.55 + 0.45 * sin(uTime * 2.5 + st * 90.0);
              col += vec3(0.92, 0.88, 0.76) * uStarAlpha * smoothstep(0.10, 0.35, h) * twinkle * 0.72;
            }
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    worldGroup.add(new THREE.Mesh(new THREE.SphereGeometry(310, 38, 26), skyMat));

    // 2. EYE-COMFORT TERRAIN MESH
    (function addMainTerrain() {
      const xMin = -48, xMax = 48, zMin = -60, zMax = 55;
      const geo = new THREE.PlaneGeometry(xMax - xMin, zMax - zMin, 190, 210);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      const cGrass = new THREE.Color('#4f7d4c');
      const cLush = new THREE.Color('#3e6942');
      const cMeadow = new THREE.Color('#608c56');
      const cCliff = new THREE.Color('#6e6562');
      const cSand = new THREE.Color('#c7ae85');
      const tmp = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i) + (xMin + xMax) * 0.5;
        const vz = pos.getZ(i) + (zMin + zMax) * 0.5;
        const vy = getTerrainHeight(vx, vz);
        pos.setXYZ(i, vx, vy, vz);
        const slope = Math.hypot(getTerrainHeight(vx + 0.65, vz) - vy, getTerrainHeight(vx, vz + 0.65) - vy) / 0.65;
        if (vy < 0.65) tmp.copy(cSand);
        else if (slope > 0.62) tmp.copy(cCliff);
        else {
          const blend = Math.sin(vx * 0.2 + vz * 0.18) * 0.5 + 0.5;
          tmp.copy(cGrass).lerp(cMeadow, blend * 0.5);
          if (vx < -14) tmp.lerp(cLush, 0.35);
        }
        colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: PAL.textures.grass, vertexColors: true, roughness: 0.94, metalness: 0.0
      }));
      mesh.receiveShadow = true; mesh.castShadow = true;
      worldGroup.add(mesh);
    })();

    // 3. CALM DEEP-TEAL WATER (Soft foam, zero bright white glare!)
    const waterUniforms = {
      uTime: { value: 0 },
      uNightMix: { value: 0 },
      uShallow: { value: new THREE.Color('#3b9499') },
      uDeep: { value: new THREE.Color('#215d75') },
      uSunset: { value: new THREE.Color('#d4965a') },
      uHaze: { value: new THREE.Color('#9c6874') }
    };
    const waterGeo = new THREE.PlaneGeometry(500, 500, 160, 160);
    waterGeo.rotateX(-Math.PI / 2);
    const wPos = waterGeo.attributes.position;
    const wDepth = new Float32Array(wPos.count);
    for (let i = 0; i < wPos.count; i++) {
      const wx = wPos.getX(i) + 6, wz = wPos.getZ(i) - 2;
      wPos.setXYZ(i, wx, 0.0, wz);
      wDepth[i] = Math.max(0.0, -getTerrainHeight(wx, wz));
    }
    waterGeo.setAttribute('aDepth', new THREE.BufferAttribute(wDepth, 1));

    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: waterUniforms,
      vertexShader: `
        attribute float aDepth;
        uniform float uTime;
        varying float vDepth;
        varying vec3 vWorldPos;
        void main() {
          vDepth = aDepth;
          vec3 p = position;
          p.y += sin(p.x * 0.32 + uTime * 1.2) * 0.03 + cos(p.z * 0.27 + uTime * 0.95) * 0.03;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uNightMix;
        uniform vec3 uShallow;
        uniform vec3 uDeep;
        uniform vec3 uSunset;
        uniform vec3 uHaze;
        varying float vDepth;
        varying vec3 vWorldPos;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }

        void main() {
          float shallowFactor = 1.0 - smoothstep(0.05, 1.55, vDepth);
          vec3 baseCol = mix(uDeep, uShallow, shallowFactor);
          baseCol = mix(baseCol, vec3(0.10, 0.22, 0.36), uNightMix * 0.56);

          vec2 wuv = vec2(vWorldPos.x * 0.30 + uTime * 0.14, vWorldPos.z * 0.52 - uTime * 0.10);
          float n1 = vnoise(wuv * 1.4);
          float waveShift = (n1 - 0.5) * 0.20 + sin(uTime * 1.5 + vWorldPos.z * 0.35) * 0.05;
          float foam = (1.0 - smoothstep(0.02, 0.18, abs(vDepth - 0.14 + waveShift))) * step(0.01, vDepth);
          vec3 foamCol = mix(vec3(0.76, 0.86, 0.88), vec3(0.45, 0.58, 0.68), uNightMix * 0.55);
          vec3 finalCol = mix(baseCol, foamCol, foam * 0.52);

          float dist = length(vWorldPos.xz);
          finalCol = mix(finalCol, uHaze, smoothstep(120.0, 240.0, dist) * 0.78);
          gl_FragColor = vec4(finalCol, 0.94);
        }
      `
    });
    worldGroup.add(new THREE.Mesh(waterGeo, waterMat));

    const waterfallMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.6, 5.8, 12, 1, true, -0.8, 1.6),
      new THREE.MeshBasicMaterial({ color: 0x99d6e0, transparent: true, opacity: 0.62, side: THREE.DoubleSide })
    );
    waterfallMesh.position.set(-27.2, 2.8, 6.0);
    waterfallMesh.rotation.y = Math.PI * 0.5;
    worldGroup.add(waterfallMesh);

    // 4. SHARED MATERIALS
    const woodMat = new THREE.MeshStandardMaterial({ map: PAL.textures.wood, roughness: 0.88 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4a2f22, roughness: 0.9 });
    const plasterMat = new THREE.MeshStandardMaterial({ map: PAL.textures.plaster, roughness: 0.92 });
    const roofMat = new THREE.MeshStandardMaterial({ map: PAL.textures.roof, roughness: 0.86 });
    const castleRoofMat = new THREE.MeshStandardMaterial({ map: PAL.textures.castleRoof, roughness: 0.84 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6e6b73, roughness: 0.92, flatShading: true });
    const warmStoneMat = new THREE.MeshStandardMaterial({ color: 0xc2b29b, roughness: 0.9 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x32323b, roughness: 0.65, metalness: 0.35 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xdca946, roughness: 0.38, metalness: 0.6 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x54362d, roughness: 0.9 });
    const warmWindowMat = new THREE.MeshStandardMaterial({
      color: 0xebc478, emissive: new THREE.Color(0xd9882b), emissiveIntensity: 0.95, roughness: 0.4
    });

    // 5. ROADS
    function buildPathRibbon(points, halfWidth, yOffset) {
      const curve = new THREE.CatmullRomCurve3(points);
      const steps = points.length * 14;
      const positions = [], uvs = [], indices = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const pt = curve.getPoint(t), tan = curve.getTangent(t);
        const len = Math.hypot(-tan.z, tan.x) || 1;
        const px = -tan.z / len, pz = tan.x / len;
        const w = halfWidth * (0.94 + 0.08 * Math.sin(t * 24.0));
        const lx = pt.x - px * w, lz = pt.z - pz * w, rx = pt.x + px * w, rz = pt.z + pz * w;
        positions.push(lx, getTerrainHeight(lx, lz) + yOffset, lz, pt.x, getTerrainHeight(pt.x, pt.z) + yOffset + 0.02, pt.z, rx, getTerrainHeight(rx, rz) + yOffset, rz);
        uvs.push(0, t * 14, 0.5, t * 14, 1, t * 14);
        if (i < steps) { const b = i * 3; indices.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices); geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: PAL.textures.dirt, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 }));
      mesh.receiveShadow = true; worldGroup.add(mesh);
    }

    const mainPts = [];
    for (let z = 41.0; z >= -36.0; z -= 3.2) { const x = getMainPathX(z); mainPts.push(new THREE.Vector3(x, getTerrainHeight(x, z), z)); }
    buildPathRibbon(mainPts, 2.0, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(18.5), 0, 18.5), new THREE.Vector3(5.2, 0, 16.5), new THREE.Vector3(9.4, 0, 15.2)], 1.35, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(29.0), 0, 29.0), new THREE.Vector3(6.5, 0, 28.2), new THREE.Vector3(12.2, 0, 27.5)], 1.25, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(-13.5), 0, -13.5), new THREE.Vector3(4.5, 0, -15.0), new THREE.Vector3(8.2, 0, -16.0)], 1.25, 0.032);
    buildPathRibbon([new THREE.Vector3(24.0, 0, -28.6), new THREE.Vector3(27.2, 0, -31.2), new THREE.Vector3(29.5, 0, -33.2)], 1.2, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(34.0), 0, 34.0), new THREE.Vector3(-5.5, 0, 34.0), new THREE.Vector3(-13.5, 0, 34.8)], 1.35, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(7.0), 0, 7.0), new THREE.Vector3(-7.0, 0, 6.2), new THREE.Vector3(-12.8, 0, 6.0)], 1.25, 0.032);
    buildPathRibbon([new THREE.Vector3(-20.2, 0, 6.0), new THREE.Vector3(-23.5, 0, 4.5), new THREE.Vector3(-25.0, 0, -2.5), new THREE.Vector3(-23.5, 0, -8.5)], 1.25, 0.032);

    // 6. BRIDGES
    const westBridge = new THREE.Group();
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, bx = THREE.MathUtils.lerp(-20.2, -12.8, t), by = 2.38 + Math.sin(t * Math.PI) * 0.52;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 3.0), woodMat);
      plank.position.set(bx, by - 0.05, 6.0); plank.castShadow = true; westBridge.add(plank);
      if (i % 3 === 0) [-1.38, 1.38].forEach((rz) => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), darkWoodMat); post.position.set(bx, by + 0.38, 6.0 + rz); westBridge.add(post); });
    }
    worldGroup.add(westBridge);

    const seaBridge = new THREE.Group();
    for (let i = 0; i <= 34; i++) {
      const t = i / 34, bx = THREE.MathUtils.lerp(8.2, 24.0, t), bz = THREE.MathUtils.lerp(-16.0, -28.6, t);
      const by = THREE.MathUtils.lerp(2.95, 2.45, t) + Math.sin(t * Math.PI) * 0.65;
      const ang = Math.atan2(24.0 - 8.2, -28.6 + 16.0);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.13, 0.52), woodMat);
      plank.position.set(bx, by - 0.06, bz); plank.rotation.y = ang; seaBridge.add(plank);
      if (i % 4 === 0) [-1.25, 1.25].forEach((side) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.14), darkWoodMat);
        post.position.set(bx + Math.cos(ang) * side, by + 0.4, bz - Math.sin(ang) * side); seaBridge.add(post);
      });
    }
    worldGroup.add(seaBridge);

    // =========================================================================
    // 7. ZONE-SPECIFIC FARM PLOTS (veggie | berry | tea_silk)
    // =========================================================================
    function refreshPlotVisual(plot) {
      while (plot.cropVisual.children.length) plot.cropVisual.remove(plot.cropVisual.children[0]);
      plot.soilMesh.material.color.setHex(plot.watered ? plot.soilWetColor : plot.soilDryColor);
      if (!plot.cropType || plot.stage === 0) return;

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x458c48, roughness: 0.88 });
      [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].forEach(([sx, sz]) => {
        const sg = new THREE.Group();
        sg.position.set(sx, 0, sz);
        const sScale = plot.stage === 1 ? 0.45 : plot.stage === 2 ? 0.78 : 1.05;
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.23 * sScale, 1), leafMat);
        bush.scale.y = 0.72; bush.position.y = 0.14 * sScale; sg.add(bush);

        if (plot.stage === 3) {
          let fruit = null;
          if (plot.cropType === 'pumpkin') fruit = MODELS.createPumpkin3D(1.1);
          else if (plot.cropType === 'tomato') fruit = MODELS.createTomato3D(0.95);
          else if (plot.cropType === 'potato') fruit = MODELS.createPotato3D(1.0);
          else if (plot.cropType === 'wheat') fruit = MODELS.createWheat3D(1.1);
          else if (plot.cropType === 'cotton') fruit = MODELS.createCotton3D(1.05);
          else if (plot.cropType === 'tea') fruit = MODELS.createTeaLeaf3D(1.15);
          else if (plot.cropType === 'tulip') fruit = MODELS.createTulip3D(1.08);
          else fruit = MODELS.createStrawberry3D(0.95);
          fruit.position.y = 0.19;
          sg.add(fruit);
        }
        plot.cropVisual.add(sg);
      });
    }

    function addFarmPlot(px, py, pz, zoneKind, cropType, stage, parentGrp) {
      // Distinct soil hues per agricultural zone: Black loam for Veggie/Grain, Warm Red-Brown for Berry Orchard, Jade-Loam for Tea & Silk!
      const dryHex = zoneKind === 'berry' ? 0x8f5b4a : zoneKind === 'tea_silk' ? 0x6b7556 : 0x6e503b;
      const wetHex = zoneKind === 'berry' ? 0x5c362a : zoneKind === 'tea_silk' ? 0x444d35 : 0x453021;
      const pg = new THREE.Group();
      pg.position.set(px, py, pz);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 1.9), woodMat);
      frame.position.y = 0.09; frame.receiveShadow = true; pg.add(frame);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.21, 1.68), new THREE.MeshStandardMaterial({ color: dryHex, roughness: 0.95 }));
      soil.position.y = 0.10; soil.receiveShadow = true; pg.add(soil);
      const cropVisual = new THREE.Group();
      cropVisual.position.y = 0.22; pg.add(cropVisual);

      const plotObj = {
        id: farmPlots.length, x: px, y: py, z: pz, group: pg, soilMesh: soil,
        zoneKind: zoneKind || 'veggie',
        soilDryColor: dryHex, soilWetColor: wetHex,
        cropVisual, cropType: cropType || null, stage: stage || 0,
        watered: stage === 2, growTimer: 0, active: parentGrp === worldGroup
      };
      (parentGrp || worldGroup).add(pg);
      farmPlots.push(plotObj);
      refreshPlotVisual(plotObj);
      return plotObj;
    }

    // Zone 1: Farmstead Black-Soil Veggie & Grain Garden (6 plots: pre-seeded with Wheat, Tomato & Pumpkin!)
    [[-7.2, 32.2], [-4.8, 32.2], [-2.4, 32.2], [-7.2, 35.0], [-4.8, 35.0], [-2.4, 35.0]].forEach(([px, pz], idx) => {
      const preCrop = idx === 0 ? 'tomato' : idx === 1 ? 'wheat' : idx === 2 ? 'pumpkin' : null;
      addFarmPlot(px, getTerrainHeight(px, pz), pz, 'veggie', preCrop, preCrop ? 3 : 0, worldGroup);
    });

    // Seed Stall Canopy behind Agronomist Yuehe (-2.2, 28.4)
    const seedStall = new THREE.Group();
    seedStall.position.set(-2.6, getTerrainHeight(-2.6, 28.5), 28.5);
    const stTable = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.78, 0.9), woodMat);
    stTable.position.y = 0.39; seedStall.add(stTable);
    const stAwning = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 1.4), new THREE.MeshStandardMaterial({ color: 0x6b9c68, roughness: 0.85 }));
    stAwning.position.y = 1.85; stAwning.rotation.x = 0.15; seedStall.add(stAwning);
    [-1.05, 1.05].forEach((sx) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.85, 0.1), darkWoodMat); p.position.set(sx, 0.92, -0.35); seedStall.add(p); });
    worldGroup.add(seedStall);

    // =========================================================================
    // 8. NEW LANDMARK: ROYAL MUSEUM & 3D GLASS ECOLOGICAL AQUARIUM! (-7.8, -15.5)
    // =========================================================================
    const museumDisplayState = { fishSwimmers: [], pedestals: [] };
    (function buildRoyalMuseum() {
      const mx = -7.8, mz = -15.8, my = getTerrainHeight(mx, mz);
      const mg = new THREE.Group();
      mg.position.set(mx, my, mz);
      mg.rotation.y = 0.35;

      // Classical Stone Steps & Pavilion Platform
      const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.42, 5.4), warmStoneMat);
      base.position.y = 0.21; base.receiveShadow = true; mg.add(base);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.28, 5.8), castleRoofMat);
      roof.position.y = 3.65; roof.castShadow = true; mg.add(roof);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.45, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), goldMat);
      dome.position.y = 3.78; mg.add(dome);

      [[-3.2, -2.3], [3.2, -2.3], [-3.2, 2.3], [3.2, 2.3], [-1.1, 2.3], [1.1, 2.3]].forEach(([cx, cz]) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 3.25, 12), plasterMat);
        col.position.set(cx, 2.0, cz); col.castShadow = true; mg.add(col);
      });

      // Central 3D Transparent Blue-Glass Ecological Aquarium Tank!
      const tankWater = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 1.55, 1.7),
        new THREE.MeshStandardMaterial({ color: 0x3b9bb0, transparent: true, opacity: 0.42, roughness: 0.12 })
      );
      tankWater.position.set(0, 1.32, -0.8);
      mg.add(tankWater);
      const tankBase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.48, 1.9), darkWoodMat);
      tankBase.position.set(0, 0.48, -0.8);
      mg.add(tankBase);

      // Tank interior swimming fish anchor
      const aquariumAnchor = new THREE.Group();
      aquariumAnchor.position.set(0, 1.32, -0.8);
      mg.add(aquariumAnchor);
      museumDisplayState.aquariumAnchor = aquariumAnchor;

      // 8 Velvet Exhibit Pedestals for Relics, Gems, Curios & Royal Dishes!
      const pedCoords = [[-2.4, -0.8], [2.4, -0.8], [-2.5, 0.9], [-1.3, 0.9], [1.3, 0.9], [2.5, 0.9]];
      pedCoords.forEach(([px, pz]) => {
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.78, 12), warmStoneMat);
        ped.position.set(px, 0.8, pz);
        mg.add(ped);
        const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0x8c384d, roughness: 0.9 }));
        cushion.position.set(px, 1.22, pz);
        mg.add(cushion);
        const slot = new THREE.Group();
        slot.position.set(px, 1.42, pz);
        mg.add(slot);
        museumDisplayState.pedestals.push(slot);
      });

      worldGroup.add(mg);
      colliders.push({ x: mx, z: mz, r: 3.1 });
    })();

    function syncMuseum3DExhibits(donatedIds) {
      if (!museumDisplayState.aquariumAnchor) return;
      // Clear & rebuild aquarium fish + pedestal relics
      while (museumDisplayState.aquariumAnchor.children.length) {
        museumDisplayState.aquariumAnchor.remove(museumDisplayState.aquariumAnchor.children[0]);
      }
      museumDisplayState.fishSwimmers.length = 0;
      museumDisplayState.pedestals.forEach((p) => { while (p.children.length) p.remove(p.children[0]); });

      let pedIdx = 0;
      donatedIds.forEach((id, i) => {
        if (id.startsWith('fish_') || id === 'relic_nautilus') {
          const fm = id === 'relic_nautilus' ? MODELS.createRelic3D(id, 0.95) : MODELS.createFish3D(id, 0.85);
          museumDisplayState.aquariumAnchor.add(fm);
          museumDisplayState.fishSwimmers.push({ mesh: fm, phase: i * 1.6, speed: 0.9 + (i % 3) * 0.25, yOff: (i % 3 - 1) * 0.32 });
        } else if (pedIdx < museumDisplayState.pedestals.length) {
          const pm = MODELS.createItemMesh3D(id, 0.95);
          museumDisplayState.pedestals[pedIdx].add(pm);
          pedIdx++;
        }
      });
    }

    // =========================================================================
    // 9. NEW LANDMARK: COZY PET ADOPTION CORRAL (6.2, 19.0) & ROYAL SERVANT CHEST (-2.2, -29.0)
    // =========================================================================
    (function buildPetCorralAndServantChest() {
      const px = 6.3, pz = 19.0, py = getTerrainHeight(px, pz);
      const pg = new THREE.Group();
      pg.position.set(px, py, pz);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xd47a58, roughness: 0.85 }));
      roof.position.set(0, 2.35, 0); pg.add(roof);
      [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(([cx, cz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.9, 8), woodMat);
        post.position.set(cx, 0.95, cz); pg.add(post);
      });
      const fenceRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.06, 6, 18), woodMat);
      fenceRing.rotation.x = Math.PI * 0.5; fenceRing.position.y = 0.45; pg.add(fenceRing);
      worldGroup.add(pg);

      // Royal Servant Storage Chest beside Steward Gu (-2.1, -28.8)
      const cx = -2.1, cz = -28.8, cy = getTerrainHeight(cx, cz);
      const chest = MODELS.createTreasureChest3D();
      chest.position.set(cx, cy, cz);
      chest.rotation.y = 0.25;
      worldGroup.add(chest);
      museumDisplayState.servantChest = { x: cx, y: cy, z: cz, group: chest };
    })();

    // Well, Windmill, Swing, Fountain, Harbor Pier, Boat, Apple Trees & Cottages
    const wellX = -9.4, wellZ = 33.6, wellY = getTerrainHeight(wellX, wellZ);
    const wellGroup = new THREE.Group(); wellGroup.position.set(wellX, wellY, wellZ);
    const wellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.72, 14), stoneMat); wellBase.position.y = 0.36; wellGroup.add(wellBase);
    const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.75, 6), roofMat); wellRoof.position.y = 1.65; wellGroup.add(wellRoof);
    [-0.62, 0.62].forEach((wx) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), darkWoodMat); p.position.set(wx, 0.85, 0); wellGroup.add(p); });
    worldGroup.add(wellGroup); colliders.push({ x: wellX, z: wellZ, r: 0.9 });

    const wmX = -17.5, wmZ = 35.0, wmY = getTerrainHeight(wmX, wmZ) - 0.1;
    const wmGroup = new THREE.Group(); wmGroup.position.set(wmX, wmY, wmZ); wmGroup.rotation.y = 0.45;
    const wmTower = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.05, 5.8, 12), plasterMat); wmTower.position.y = 2.9; wmTower.castShadow = true; wmGroup.add(wmTower);
    const wmCap = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.7, 12), roofMat); wmCap.position.y = 6.6; wmGroup.add(wmCap);
    const windmillSails = new THREE.Group(); windmillSails.position.set(0, 5.3, 1.55);
    const sailClothMat = new THREE.MeshStandardMaterial({ color: 0xe8dac5, roughness: 0.9, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group(); arm.rotation.z = (i * Math.PI) / 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.4, 0.12), darkWoodMat); spar.position.y = 1.7; arm.add(spar);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 2.55), sailClothMat); cloth.position.set(0.42, 1.95, 0.04); arm.add(cloth);
      windmillSails.add(arm);
    }
    wmGroup.add(windmillSails); worldGroup.add(wmGroup); colliders.push({ x: wmX, z: wmZ, r: 2.3 });

    const swingX = -4.8, swingZ = 15.2, swingY = getTerrainHeight(swingX, swingZ);
    const swingStructure = new THREE.Group(); swingStructure.position.set(swingX, swingY, swingZ); swingStructure.rotation.y = 0.42;
    [-1.1, 1.1].forEach((sx) => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.65, 8), darkWoodMat); post.position.set(sx, 1.3, 0); swingStructure.add(post); });
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.75, 8), darkWoodMat); topBar.rotation.z = Math.PI * 0.5; topBar.position.y = 2.58; swingStructure.add(topBar);
    const swingSeatPivot = new THREE.Group(); swingSeatPivot.position.set(0, 2.55, 0);
    [-0.48, 0.48].forEach((rx) => { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.95, 6), woodMat); rope.position.set(rx, -0.98, 0); swingSeatPivot.add(rope); });
    const seatPlank = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.46), woodMat); seatPlank.position.set(0, -1.95, 0); swingSeatPivot.add(seatPlank);
    swingStructure.add(swingSeatPivot); worldGroup.add(swingStructure);

    const fountX = 4.8, fountZ = -26.2, fountY = getTerrainHeight(fountX, fountZ);
    const fountainGroup = new THREE.Group(); fountainGroup.position.set(fountX, fountY, fountZ);
    const fBasin = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.0, 0.55, 18), warmStoneMat); fBasin.position.y = 0.27; fountainGroup.add(fBasin);
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.68, 0.48, 18), new THREE.MeshStandardMaterial({ color: 0x4daab8, roughness: 0.2 }));
    fWater.position.y = 0.34; fountainGroup.add(fWater);
    const fPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.55, 12), warmStoneMat); fPillar.position.y = 0.85; fountainGroup.add(fPillar);
    const fStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.30, 0), goldMat); fStar.position.y = 1.85; fountainGroup.add(fStar);
    worldGroup.add(fountainGroup);

    // Harbor Dock & Boat
    const dockGroup = new THREE.Group(); worldGroup.add(dockGroup);
    for (let px = 8.4; px <= 25.0; px += 0.5) {
      const y = px < 11.4 ? THREE.MathUtils.lerp(getTerrainHeight(8.2, 15.2), 0.62, (px - 8.4) / 3.0) : 0.62;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 3.9), woodMat);
      plank.position.set(px, y, 15.2); plank.receiveShadow = true; dockGroup.add(plank);
    }
    for (let pz = 17.4; pz <= 20.1; pz += 0.5) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.44), woodMat);
      plank.position.set(15.6, 0.62, pz); dockGroup.add(plank);
    }
    const stallGroup = new THREE.Group(); stallGroup.position.set(15.6, 0.62, 18.8);
    [[-1.6, -0.9], [1.6, -0.9], [-1.6, 0.9], [1.6, 0.9]].forEach(([sx, sz]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), darkWoodMat); p.position.set(sx, 1.1, sz); stallGroup.add(p); });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: 0xc45a4d, roughness: 0.88 }));
    awning.position.set(0, 2.22, 0); awning.rotation.x = -0.14; stallGroup.add(awning);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.82, 0.85), woodMat); counter.position.set(0, 0.41, -0.65); stallGroup.add(counter);
    dockGroup.add(stallGroup);

    const boatGroup = new THREE.Group(); boatGroup.position.set(21.2, 0.08, 19.6); boatGroup.rotation.y = 0.28;
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.6, 0.6, 10), woodMat); hull.scale.set(1.95, 1.0, 0.88); boatGroup.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), darkWoodMat); mast.position.set(0.2, 1.6, 0); boatGroup.add(mast);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 2.1), new THREE.MeshStandardMaterial({ color: 0xeae0d0, side: THREE.DoubleSide, roughness: 0.9 }));
    sail.position.set(0.2, 1.8, 0.06); sail.rotation.y = 0.3; boatGroup.add(sail);
    worldGroup.add(boatGroup);

    // 3 Distinct Fishing Spots (Day & Night Distinct Fish Pools!)
    const fishShadowMat = new THREE.MeshBasicMaterial({ color: 0x163f4f, transparent: true, opacity: 0.55 });
    [
      { id: 'harbor', name: '海港渔市栈桥钓场', desc: '全天产海鲈/真鲷；夜晚产🦑夜光柔鱼、深海饵可钓👑皇冠海龙', standX: 24.2, standZ: 14.8, waterX: 27.4, waterZ: 14.8, onDock: true },
      { id: 'waterfall', name: '西谷瀑布溪潭钓场', desc: '白天产🦀溪谷河虾与收藏级🐡绯红龙凤锦鲤', standX: -22.2, standZ: 3.2, waterX: -20.8, waterZ: 6.2, onDock: false },
      { id: 'lighthouse', name: '远海灯塔深水钓场', desc: '夜晚专属收藏级🌟月光琉璃银鲑与👑黄金皇冠海龙', standX: 33.5, standZ: -38.5, waterX: 36.8, waterZ: -41.0, onDock: false }
    ].forEach((fs) => {
      const sy = fs.onDock ? 0.62 : getTerrainHeight(fs.standX, fs.standZ);
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.34, 10), woodMat);
      bucket.position.set(fs.standX - 0.45, sy + 0.17, fs.standZ + 0.5); worldGroup.add(bucket);
      const swimmers = [];
      for (let k = 0; k < 3; k++) {
        const fm = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), fishShadowMat);
        fm.rotation.x = Math.PI * 0.5; fm.scale.y = 0.4; worldGroup.add(fm);
        swimmers.push({ mesh: fm, angle: k * 2.1, r: 0.8 + k * 0.45, speed: 0.85 + k * 0.2 });
      }
      fishingSpots.push({ ...fs, y: sy, swimmers });
    });

    // Western Apple Orchard + Daytime Butterflies & Truffle Mushrooms!
    const appleLeafMat = new THREE.MeshStandardMaterial({ color: 0x458543, roughness: 0.88 });
    [[-24.5, -1.5], [-26.8, -6.5], [-21.5, -9.2]].forEach(([ax, az], idx) => {
      const ay = getTerrainHeight(ax, az) - 0.08;
      const ag = new THREE.Group(); ag.position.set(ax, ay, az);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.9, 9), trunkMat); tr.position.y = 0.95; tr.castShadow = true; ag.add(tr);
      [[0, 2.35, 0, 1.25], [-0.7, 2.1, 0.4, 0.95], [0.75, 2.1, -0.3, 0.95]].forEach(([px, py, pz, pr]) => {
        const c = new THREE.Mesh(new THREE.SphereGeometry(pr, 13, 10), appleLeafMat); c.position.set(px, py, pz); ag.add(c);
      });
      const fruitsGroup = new THREE.Group();
      [[-0.75, 1.75, 0.65], [0.8, 1.8, 0.55], [0.1, 1.85, 1.05], [-0.5, 1.9, -0.8]].forEach(([fx, fy, fz]) => {
        const ap = MODELS.createApple3D(0.92); ap.position.set(fx, fy, fz); fruitsGroup.add(ap);
      });
      ag.add(fruitsGroup); worldGroup.add(ag); colliders.push({ x: ax, z: az, r: 0.6 });
      appleTrees.push({ id: idx, x: ax, y: ay, z: az, group: ag, fruitsGroup, hasApples: true, regrowTimer: 0 });

      // Truffle Mushroom under orchard trees (Daytime wild forage!)
      const tx = ax + 0.95, tz = az + 0.75, ty = getTerrainHeight(tx, tz);
      const trf = MODELS.createTruffleMushroom3D(1.1);
      trf.position.set(tx, ty + 0.1, tz);
      worldGroup.add(trf);
      dayTruffles.push({ x: tx, y: ty, z: tz, group: trf, ready: true, respawn: 0 });
    });

    // Daytime Swallowtail Butterflies fluttering around meadows & orchard
    [[-3.5, 20.5], [3.2, 12.5], [-23.0, -3.5], [2.5, -16.5]].forEach(([bx, bz], idx) => {
      const bm = MODELS.createButterfly3D(1.15);
      worldGroup.add(bm);
      dayButterflies.push({ anchorX: bx, anchorZ: bz, x: bx, y: 2.0, z: bz, group: bm, phase: idx * 1.7, caughtCooldown: 0 });
    });

    // Cottages & Lighthouse
    function createCottage(x, z, rotY, w, d, h) {
      const g = new THREE.Group();
      const y = getTerrainHeight(x, z) - 0.08;
      g.position.set(x, y, z); g.rotation.y = rotY;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.65, d + 0.3), stoneMat); plinth.position.y = 0.22; g.add(plinth);
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plasterMat); body.position.y = 0.5 + h * 0.5; body.castShadow = true; g.add(body);
      const roofH = h * 0.72, overhang = 0.52;
      const slopeLen = Math.hypot(w * 0.5 + overhang, roofH), slopeAng = Math.atan2(roofH, w * 0.5 + overhang);
      [-1, 1].forEach((side) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.18, d + overhang * 1.4), roofMat);
        panel.position.set(side * (w * 0.5 + overhang) * 0.5, 0.5 + h + roofH * 0.46, 0);
        panel.rotation.z = -side * slopeAng; panel.castShadow = true; g.add(panel);
      });
      const chim = new THREE.Mesh(new THREE.BoxGeometry(0.65, roofH + 1.0, 0.65), stoneMat);
      chim.position.set(-w * 0.26, 0.5 + h + roofH * 0.55, -d * 0.22); g.add(chim);
      chimneyEmitters.push(new THREE.Vector3(-w * 0.26, 0.5 + h + roofH + 1.1, -d * 0.22).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).add(g.position));
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.0), warmWindowMat);
      win.position.set(0, 0.5 + h * 0.52, d * 0.5 + 0.03); g.add(win);
      worldGroup.add(g);
      colliders.push({ x, z, r: Math.max(w, d) * 0.58 });
    }
    createCottage(-7.2, 25.4, 0.14, 4.0, 4.4, 2.7);
    createCottage(-8.8, 1.8, 0.36, 4.3, 4.6, 2.8);
    createCottage(6.8, 4.5, -0.42, 3.9, 4.1, 2.6);

    const lhX = 30.5, lhZ = -34.5, lhY = getTerrainHeight(lhX, lhZ) - 0.08;
    const lhGroup = new THREE.Group(); lhGroup.position.set(lhX, lhY, lhZ);
    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.95, 2.2, 14), stoneMat); lhBase.position.y = 1.1; lhGroup.add(lhBase);
    const lhTower = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.48, 7.6, 14), plasterMat); lhTower.position.y = 5.9; lhTower.castShadow = true; lhGroup.add(lhTower);
    const lhStripe = new THREE.Mesh(new THREE.CylinderGeometry(1.19, 1.30, 2.1, 14), new THREE.MeshStandardMaterial({ color: 0xb04848, roughness: 0.85 }));
    lhStripe.position.y = 6.2; lhGroup.add(lhStripe);
    const lhRoom = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 1.5, 12), warmWindowMat); lhRoom.position.y = 10.6; lhGroup.add(lhRoom);
    const lhDome = new THREE.Mesh(new THREE.ConeGeometry(1.22, 1.35, 14), castleRoofMat); lhDome.position.y = 12.0; lhGroup.add(lhDome);
    const lighthouseGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.lanternGlow, color: 0xebc472, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    lighthouseGlow.scale.set(6.5, 6.5, 1); lighthouseGlow.position.y = 10.6; lhGroup.add(lighthouseGlow);
    worldGroup.add(lhGroup); colliders.push({ x: lhX, z: lhZ, r: 2.1 });

    // =========================================================================
    // 10. CUTAWAY CASTLE WITH REALISTIC 4-STATION CULINARY KITCHEN & BEDROOM!
    // =========================================================================
    const castleCutawayMats = [];
    function makeCutawayMat(baseMat) {
      const m = baseMat.clone(); m.transparent = true; m.opacity = 1.0; castleCutawayMats.push(m); return m;
    }
    const castlePlasterCut = makeCutawayMat(plasterMat);
    const castleRoofCut = makeCutawayMat(castleRoofMat);
    const castleWindowCut = makeCutawayMat(warmWindowMat);

    const castleStations = {
      stove: { x: -4.8, z: -41.2 },
      bed: { x: 4.8, z: -42.4 },
      loom: { x: 1.8, z: -44.2 },
      wardrobe: { x: 6.4, z: -38.4 }
    };
    const kitchenRig = {
      boardPos: new THREE.Vector3(-6.2, 5.14, -42.2),
      potPos: new THREE.Vector3(-4.5, 5.42, -42.2),
      platePos: new THREE.Vector3(-3.3, 5.16, -42.2),
      flameMesh: null,
      soupMesh: null
    };
    const loomRig = { wheelPos: new THREE.Vector3(1.35, 5.48, -45.4), wheelMesh: null };

    (function buildWalkInCastle() {
      const cx = 0.0, cz = -41.8, fy = 4.24;
      const cg = new THREE.Group();

      const paverGeo = new THREE.PlaneGeometry(16.5, 13.0, 22, 18);
      paverGeo.rotateX(-Math.PI / 2);
      const pPos = paverGeo.attributes.position;
      for (let i = 0; i < pPos.count; i++) {
        const wx = pPos.getX(i), wz = -29.5 + pPos.getZ(i);
        pPos.setXYZ(i, wx, getTerrainHeight(wx, wz) + 0.03, wz);
      }
      paverGeo.computeVertexNormals();
      const terrace = new THREE.Mesh(paverGeo, warmStoneMat);
      terrace.receiveShadow = true; worldGroup.add(terrace);

      const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.28, 11.2), woodMat);
      floorMesh.position.set(cx, fy - 0.14, cz); floorMesh.receiveShadow = true; cg.add(floorMesh);
      const hallRug = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.03, 9.6), new THREE.MeshStandardMaterial({ color: 0x993a4d, roughness: 0.92 }));
      hallRug.position.set(0, fy + 0.015, cz); cg.add(hallRug);

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(16.6, 5.2, 0.45), plasterMat); backWall.position.set(0, fy + 2.6, -47.2); cg.add(backWall);
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 11.2), plasterMat); leftWall.position.set(-8.2, fy + 2.6, cz); cg.add(leftWall);
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 11.2), plasterMat); rightWall.position.set(8.2, fy + 2.6, cz); cg.add(rightWall);

      [-5.1, 5.1].forEach((wx) => {
        const fw = new THREE.Mesh(new THREE.BoxGeometry(6.3, 5.2, 0.45), castlePlasterCut); fw.position.set(wx, fy + 2.6, -36.3); cg.add(fw);
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 0.52), castleWindowCut); win.position.set(wx, fy + 2.8, -36.3); cg.add(win);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.7, 0.45), castlePlasterCut); lintel.position.set(0, fy + 4.35, -36.3); cg.add(lintel);
      const roofFront = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.28, 6.6), castleRoofCut); roofFront.position.set(0, fy + 6.4, -39.0); roofFront.rotation.x = 0.52;
      const roofBack = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.28, 6.6), castleRoofCut); roofBack.position.set(0, fy + 6.4, -44.6); roofBack.rotation.x = -0.52;
      cg.add(roofFront, roofBack);

      [{ tx: -8.3, tz: -36.3, r: 1.7, h: 7.0, ch: 3.6 }, { tx: 8.3, tz: -36.3, r: 1.7, h: 7.0, ch: 3.6 }, { tx: 0.0, tz: -46.8, r: 2.1, h: 9.6, ch: 4.5 }].forEach((t) => {
        const tw = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r * 1.06, t.h, 16), castlePlasterCut); tw.position.set(t.tx, fy + t.h * 0.5, t.tz); cg.add(tw);
        const cn = new THREE.Mesh(new THREE.ConeGeometry(t.r * 1.28, t.ch, 16), castleRoofCut); cn.position.set(t.tx, fy + t.h + t.ch * 0.48, t.tz); cg.add(cn);
      });

      // REALISTIC 4-STATION ROYAL KITCHEN:
      // Station 1: Pantry & Ingredient Storage Cabinet (-7.1, -45.2)
      const pantry = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.3, 1.1), woodMat);
      pantry.position.set(-7.1, fy + 1.15, -45.2); cg.add(pantry);
      const milkProp = MODELS.createMilkBottle3D(0.9); milkProp.position.set(-6.9, fy + 1.3, -44.55); cg.add(milkProp);

      // Brick Baking Oven along back wall (-4.8, -45.6)
      const hearthMat = new THREE.MeshStandardMaterial({ color: 0x8c4c40, roughness: 0.88 });
      const copperMat = new THREE.MeshStandardMaterial({ color: 0xc26e3c, roughness: 0.42, metalness: 0.5 });
      const ovenBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 1.4), hearthMat);
      ovenBase.position.set(-4.8, fy + 0.75, -45.6); cg.add(ovenBase);
      const hood = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.7, 4), hearthMat);
      hood.position.set(-4.8, fy + 2.8, -45.6); hood.rotation.y = Math.PI * 0.25; cg.add(hood);

      // Front Culinary Island Counter (-4.8, -42.2): [Left: Walnut Cutting Board] -> [Center: Wok/Soup Stove] -> [Right: Porcelain Plating Pass]
      const chefIsland = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.88, 1.25), hearthMat);
      chefIsland.position.set(-4.8, fy + 0.44, -42.2); chefIsland.castShadow = true; cg.add(chefIsland);

      // Station 2: Walnut Cutting Board (-6.2, -42.2)
      const cutBoard = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.62), new THREE.MeshStandardMaterial({ color: 0xc9a06c, roughness: 0.75 }));
      cutBoard.position.set(-6.15, fy + 0.91, -42.2); cg.add(cutBoard);

      // Station 3: Active Burner & Copper Wok/Pot (-4.5, -42.2)
      const burnerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.36, 8), new THREE.MeshBasicMaterial({ color: 0xe67328 }));
      burnerFlame.position.set(-4.5, fy + 0.95, -42.2); cg.add(burnerFlame);
      const frontPot = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.42, 16), copperMat);
      frontPot.position.set(-4.5, fy + 1.14, -42.2); cg.add(frontPot);
      const soupSurface = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0xe6b84c, roughness: 0.25 }));
      soupSurface.position.set(-4.5, fy + 1.33, -42.2); cg.add(soupSurface);
      kitchenRig.flameMesh = burnerFlame;
      kitchenRig.soupMesh = soupSurface;

      // Station 4: White Porcelain Plating Mat (-3.3, -42.2)
      const plateMatMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0xeae4da, roughness: 0.4 }));
      plateMatMesh.position.set(-3.3, fy + 0.90, -42.2); cg.add(plateMatMesh);

      const kitchenLight = new THREE.PointLight(0xe69f4c, 1.35, 10.5, 1.5);
      kitchenLight.position.set(-4.8, fy + 3.0, -42.5); cg.add(kitchenLight);

      // East Wing Bedroom & Loom
      const bedGroup = new THREE.Group(); bedGroup.position.set(5.2, fy, -43.4);
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.52, 3.3), woodMat); bedFrame.position.y = 0.26; bedGroup.add(bedFrame);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.32, 3.05), new THREE.MeshStandardMaterial({ color: 0xebe2d8, roughness: 0.92 }));
      mattress.position.y = 0.62; bedGroup.add(mattress);
      const quilt = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.34, 2.15), new THREE.MeshStandardMaterial({ color: 0xd47b94, roughness: 0.9 }));
      quilt.position.set(0, 0.65, 0.46); bedGroup.add(quilt);
      [[-1.25, -1.55], [1.25, -1.55], [-1.25, 1.55], [1.25, 1.55]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.85, 8), woodMat); post.position.set(px, 1.42, pz); bedGroup.add(post);
      });
      const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.16, 3.35), new THREE.MeshStandardMaterial({ color: 0xd99bb0, transparent: true, opacity: 0.72, roughness: 0.9 }));
      canopyTop.position.y = 2.85; bedGroup.add(canopyTop);
      cg.add(bedGroup);

      const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.45, 1.85), woodMat);
      wardrobe.position.set(7.1, fy + 1.22, -38.6); cg.add(wardrobe);

      const loomGroup = new THREE.Group(); loomGroup.position.set(1.8, fy, -45.4);
      const loomTable = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.82, 1.0), woodMat); loomTable.position.y = 0.41; loomGroup.add(loomTable);
      const spinWheel = new THREE.Group(); spinWheel.position.set(-0.45, 1.25, 0);
      spinWheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 18), goldMat));
      loomGroup.add(spinWheel); loomRig.wheelMesh = spinWheel;
      cg.add(loomGroup);

      const bedroomLight = new THREE.PointLight(0xe6a67e, 1.25, 10.5, 1.5);
      bedroomLight.position.set(4.5, fy + 3.0, -41.5); cg.add(bedroomLight);
      worldGroup.add(cg);

      colliders.push({ box: true, minX: -8.6, maxX: 8.6, minZ: -47.7, maxZ: -46.8 });
      colliders.push({ box: true, minX: -8.6, maxX: -7.8, minZ: -47.5, maxZ: -36.0 });
      colliders.push({ box: true, minX: 7.8, maxX: 8.6, minZ: -47.5, maxZ: -36.0 });
      colliders.push({ box: true, minX: -8.6, maxX: -1.85, minZ: -36.7, maxZ: -35.9 });
      colliders.push({ box: true, minX: 1.85, maxX: 8.6, minZ: -36.7, maxZ: -35.9 });
      colliders.push({ box: true, minX: -7.0, maxX: -2.7, minZ: -42.9, maxZ: -41.5 });
      colliders.push({ box: true, minX: 3.8, maxX: 6.7, minZ: -45.1, maxZ: -41.7 });
    })();

    // Cherry Blossom & Pine Trees
    function addCherryBlossomTree(x, z, scale, customY, parentGrp) {
      const y = (typeof customY === 'number' ? customY : getTerrainHeight(x, z)) - 0.08;
      const tg = new THREE.Group(); tg.position.set(x, y, z); tg.scale.setScalar(scale);
      const treeSakuraMat = new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.9, emissive: new THREE.Color(0x3d1628), emissiveIntensity: 0.12, transparent: true, opacity: 1.0
      });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.5, 10), trunkMat);
      trunk.position.set(0, 1.2, 0); trunk.castShadow = true; tg.add(trunk);

      const puffs = [[0, 3.7, 0, 1.45], [-1.0, 3.3, 0.4, 1.12], [1.0, 3.35, 0.3, 1.1], [0.25, 3.4, -0.9, 1.15], [-0.7, 3.4, -0.75, 1.05], [-0.2, 3.18, 1.0, 1.05]];
      const topPink = new THREE.Color('#e6aebf'), midPink = new THREE.Color('#cf7698'), deepPink = new THREE.Color('#a84d70'), cTmp = new THREE.Color();
      puffs.forEach(([px, py, pz, pr]) => {
        const pGeo = new THREE.SphereGeometry(pr, 12, 10);
        const pos = pGeo.attributes.position, cols = new Float32Array(pos.count * 3);
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
          pos.setXYZ(i, vx * 1.08, vy * 0.85, vz * 1.08);
          const ny = THREE.MathUtils.clamp((vy / pr) * 0.5 + 0.5, 0, 1);
          if (ny > 0.5) cTmp.copy(midPink).lerp(topPink, (ny - 0.5) * 2.0);
          else cTmp.copy(deepPink).lerp(midPink, ny * 2.0);
          cols[i * 3] = cTmp.r; cols[i * 3 + 1] = cTmp.g; cols[i * 3 + 2] = cTmp.b;
        }
        pGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); pGeo.computeVertexNormals();
        const puff = new THREE.Mesh(pGeo, treeSakuraMat); puff.position.set(px, py, pz); puff.castShadow = true; tg.add(puff);
      });
      (parentGrp || worldGroup).add(tg);
      if (!parentGrp || parentGrp === worldGroup) {
        colliders.push({ x, z, r: 0.65 * scale });
        blossomCenters.push(new THREE.Vector3(x, y + 1.8 * scale, z));
      }
      canopyGroups.push({ center: new THREE.Vector3(x, y + 3.4 * scale, z), radius: 2.8 * scale, mat: treeSakuraMat });
      return tg;
    }

    const pineMats = [
      new THREE.MeshStandardMaterial({ color: 0x295742, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0x32664e, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0x214736, roughness: 0.9 })
    ];
    function addPineTree(x, z, scale, toneIdx) {
      const y = getTerrainHeight(x, z) - 0.1;
      const pg = new THREE.Group(); pg.position.set(x, y, z); pg.scale.setScalar(scale);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 1.4, 7), trunkMat); trunk.position.y = 0.7; pg.add(trunk);
      const mat = pineMats[toneIdx % pineMats.length];
      for (let tier = 0; tier < 4; tier++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45 - tier * 0.28, 1.5 - tier * 0.15, 9), mat);
        cone.position.y = 1.55 + tier * 0.9; cone.castShadow = true; pg.add(cone);
      }
      worldGroup.add(pg); colliders.push({ x, z, r: 0.58 * scale });
    }

    [[-5.8, 19.6, 1.2], [-6.5, 13.0, 1.1], [4.6, 11.2, 0.95], [-5.5, -3.5, 1.1], [5.5, -10.5, 0.95],
     [-8.8, -29.5, 1.08], [8.8, -29.5, 1.08], [-12.5, 29.0, 1.05], [-23.5, 11.2, 1.1], [26.8, -29.5, 0.95]].forEach(([tx, tz, ts]) => addCherryBlossomTree(tx, tz, ts));

    [[-13.5, 41.0, 1.2], [-22.5, 38.0, 1.3], [-21.5, 29.0, 1.2], [-13.5, 21.0, 1.25], [-31.0, 14.0, 1.35],
     [-32.5, 6.0, 1.4], [-31.5, -3.0, 1.35], [-29.5, -12.0, 1.3], [-14.0, -7.0, 1.2], [-12.5, -36.0, 1.3],
     [-11.5, -47.0, 1.35], [0, -50.5, 1.4], [11.5, -47.0, 1.35], [11.5, -35.0, 1.2],
     [25.5, -37.5, 1.1], [28.2, -39.8, 1.2], [35.2, -33.0, 1.15]].forEach(([px, pz, ps], i) => addPineTree(px, pz, ps, i));

    // Street Lanterns (Soft Eye-Friendly Warm Glow!)
    function addStreetLantern(def, parentGrp) {
      const y = typeof def.y === 'number' ? def.y : (def.onDock ? 0.62 : getTerrainHeight(def.x, def.z));
      const lg = new THREE.Group(); lg.position.set(def.x, y, def.z); lg.rotation.y = def.rotY || 0;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.75, 0.22), woodMat); post.position.y = 1.35; post.castShadow = true; lg.add(post);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.16), woodMat); arm.position.set(0.38, 2.62, 0); lg.add(arm);
      const hangGroup = new THREE.Group(); hangGroup.position.set(0.74, 2.52, 0); lg.add(hangGroup);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 6), ironMat); cap.position.y = -0.3; hangGroup.add(cap);

      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x627085, emissive: new THREE.Color(0x000000), emissiveIntensity: 0.0, roughness: 0.3, transparent: true, opacity: 0.88
      });
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.38, 6), glassMat); glass.position.y = -0.52; hangGroup.add(glass);

      const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.lanternGlow, color: 0xe6a845, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glowSprite.scale.set(2.2, 2.2, 1); glowSprite.position.y = -0.52; hangGroup.add(glowSprite);

      const unlitSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.unlitGlow, color: 0x8cb8eb, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      unlitSprite.scale.set(1.1, 1.1, 1); unlitSprite.position.y = -0.52; hangGroup.add(unlitSprite);

      const headWorld = new THREE.Vector3(0.74, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), def.rotY || 0);
      const gx = def.x + headWorld.x, gz = def.z + headWorld.z;
      const poolMat = new THREE.MeshBasicMaterial({
        map: PAL.textures.lanternGlow, color: 0xe09838, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const poolMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), poolMat);
      poolMesh.rotation.x = -Math.PI / 2; poolMesh.position.set(gx, y + 0.05, gz);
      (parentGrp || worldGroup).add(poolMesh);
      (parentGrp || worldGroup).add(lg);

      const lanObj = {
        id: lanterns.length + 1, name: def.name || '庄园路灯', x: def.x, y, z: def.z, group: lg, poolMesh,
        lightPos: new THREE.Vector3(gx, y + 2.0, gz), lit: !!def.preLit, oil: def.oil || 0,
        hangGroup, glassMat, glowSprite, unlitSprite, poolMat, phase: (lanterns.length + 1) * 1.37
      };
      lanterns.push(lanObj);
      return lanObj;
    }

    [
      { name: '晴风农场路灯', x: -1.2, z: 33.8, rotY: 0.3, preLit: true, oil: 0.9 },
      { name: '樱花木屋路灯', x: 2.05, z: 23.2, rotY: -2.4, preLit: true, oil: 0.85 },
      { name: '海港渔市栈桥灯', x: 19.6, z: 13.6, rotY: 0, preLit: false, oil: 0.0, onDock: true },
      { name: '金沙滩引路灯', x: 9.8, z: 27.6, rotY: -1.5, preLit: false, oil: 0.0 },
      { name: '秋千广场路灯', x: -2.2, z: 14.2, rotY: 0.4, preLit: true, oil: 0.78 },
      { name: '西溪桥头路灯', x: -11.8, z: 4.5, rotY: 1.8, preLit: false, oil: 0.0 },
      { name: '西谷苹果园灯', x: -22.2, z: -4.2, rotY: 0.2, preLit: false, oil: 0.0 },
      { name: '工匠坊门前灯', x: 3.1, z: 2.5, rotY: -2.4, preLit: false, oil: 0.0 },
      { name: '博物馆迎宾灯', x: -2.6, z: -14.8, rotY: 0.4, preLit: false, oil: 0.0 },
      { name: '远海灯塔守望灯', x: 26.8, z: -31.8, rotY: 0.6, preLit: false, oil: 0.0 },
      { name: '星光许愿庭院灯', x: 2.2, z: -25.2, rotY: -2.6, preLit: false, oil: 0.0 },
      { name: '皇家城堡主灯', x: -2.4, z: -34.8, rotY: 0.4, preLit: false, oil: 0.0 }
    ].forEach((d) => { addStreetLantern(d, worldGroup); colliders.push({ x: d.x, z: d.z, r: 0.35 }); });

    const pointLightPool = [];
    for (let i = 0; i < 7; i++) {
      const pl = new THREE.PointLight(0xe6a044, 0, 11.0, 1.7);
      worldGroup.add(pl); pointLightPool.push(pl);
    }

    // Resource Nodes: Wood, Stone & Crystal!
    const woodNodes = [], stoneNodes = [], oreNodes = [];
    function addWoodNode(wx, wy, wz, parentGrp) {
      const wg = new THREE.Group(); wg.position.set(wx, wy, wz);
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.65, 10), trunkMat); stump.position.y = 0.32; wg.add(stump);
      const topRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 10), woodMat); topRing.position.y = 0.64; wg.add(topRing);
      const logSide = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.88, 8), trunkMat);
      logSide.rotation.z = Math.PI * 0.46; logSide.position.set(0.32, 0.22, 0.25); wg.add(logSide);
      (parentGrp || worldGroup).add(wg);
      const obj = { id: woodNodes.length, x: wx, y: wy, z: wz, group: wg, hp: 2, maxHp: 2, respawn: 0, bounce: 0, active: parentGrp === worldGroup };
      woodNodes.push(obj); return obj;
    }
    [[-9.6, 28.5], [-11.2, 37.5], [3.6, 31.8], [-8.4, 15.8], [-5.2, 4.2], [5.4, -12.5], [-21.2, 9.2]].forEach(([wx, wz]) => {
      addWoodNode(wx, getTerrainHeight(wx, wz), wz, worldGroup);
    });

    function addStoneNode(sx, sy, sz, parentGrp) {
      const sg = new THREE.Group(); sg.position.set(sx, sy, sz);
      const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), stoneMat); r1.scale.y = 0.72; r1.position.y = 0.26; sg.add(r1);
      const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneMat); r2.position.set(0.32, 0.18, 0.2); sg.add(r2);
      (parentGrp || worldGroup).add(sg);
      const obj = { id: stoneNodes.length, x: sx, y: sy, z: sz, group: sg, hp: 2, maxHp: 2, respawn: 0, bounce: 0, active: parentGrp === worldGroup };
      stoneNodes.push(obj); return obj;
    }
    [[4.2, 22.5], [-10.2, 10.5], [6.2, -3.5], [-23.8, 7.5], [-26.2, -3.2]].forEach(([sx, sz]) => {
      addStoneNode(sx, getTerrainHeight(sx, sz), sz, worldGroup);
    });

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x9f63d9, emissive: new THREE.Color(0x622bb5), emissiveIntensity: 0.38, roughness: 0.28, flatShading: true
    });
    function addOreNode(ox, oy, oz, parentGrp) {
      const og = new THREE.Group(); og.position.set(ox, oy, oz);
      const rockBase = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), stoneMat); rockBase.scale.y = 0.62; rockBase.position.y = 0.20; og.add(rockBase);
      [[0, 0.50, 0, 0.20, 0.72, 0.08], [-0.20, 0.40, 0.14, 0.15, 0.52, -0.35], [0.22, 0.38, -0.12, 0.14, 0.50, 0.38]].forEach(([cx, cy, cz, cr, ch, tilt]) => {
        const shard = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 6), crystalMat);
        shard.position.set(cx, cy, cz); shard.rotation.z = tilt; og.add(shard);
      });
      (parentGrp || worldGroup).add(og);
      const obj = { id: oreNodes.length, x: ox, y: oy, z: oz, group: og, hp: 2, maxHp: 2, respawn: 0, bounce: 0, active: parentGrp === worldGroup };
      oreNodes.push(obj); return obj;
    }
    [[27.5, -36.5], [33.2, -31.5]].forEach(([ox, oz]) => addOreNode(ox, getTerrainHeight(ox, oz), oz, worldGroup));

    // Coastal Nautilus Shell Spawns (Beach & Lighthouse Shore!)
    [[14.2, 30.8], [32.2, -39.5]].forEach(([nx, nz]) => {
      const ny = Math.max(0.2, getTerrainHeight(nx, nz));
      const nm = MODELS.createRelic3D('relic_nautilus', 1.25);
      nm.position.set(nx, ny + 0.16, nz);
      worldGroup.add(nm);
      nautilusNodes.push({ x: nx, y: ny, z: nz, group: nm, ready: true, respawn: 0 });
    });

    function addSprinklerTower(x, y, z, parentGrp) {
      const m = MODELS.createSprinklerTower3D(1.0);
      m.position.set(x, y, z);
      (parentGrp || worldGroup).add(m);
      const obj = { x, y, z, group: m, timer: 0.6, active: parentGrp === worldGroup };
      sprinklerTowers.push(obj);
      return obj;
    }

    // Survey Signpost Builder
    function makeSignpost(x, z, rotY, colorHex) {
      const sy = Math.max(0.65, getWalkHeight(x, z));
      const sg = new THREE.Group(); sg.position.set(x, sy, z); sg.rotation.y = rotY || 0;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.25, 8), darkWoodMat); p.position.y = 0.62; sg.add(p);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 0.1), woodMat); board.position.y = 1.15; sg.add(board);
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat); beacon.position.y = 1.72; sg.add(beacon);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.lanternGlow, color: colorHex || 0xe0b458, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glow.scale.set(1.25, 1.25, 1); glow.position.y = 1.68; sg.add(glow);
      worldGroup.add(sg);
      return { group: sg, beacon, x, y: sy, z };
    }

    // Courtyard Facility Constructions (Swing & Wishing Fountain)
    const facilitySites = {
      swing: { id: 'swing', icon: '🌸', name: '樱花双柱秋千', desc: '坐上荡秋千可持续恢复心情与精力', cost: { wood: 3, cotton: 1, coins: 20 }, built: false, meshGroup: swingStructure, sign: makeSignpost(swingX, swingZ, 0.4) },
      fountain: { id: 'fountain', icon: '⛲', name: '星光许愿喷泉', desc: '每日投币许愿可获随机古物或宝石回礼', cost: { stone: 4, crystal: 2, coins: 40 }, built: false, meshGroup: fountainGroup, sign: makeSignpost(fountX, fountZ, -0.3) }
    };

    // =========================================================================
    // 11. BUILD ALL 6 EXPANDABLE TERRITORIES!
    // =========================================================================
    const grassTopMat = new THREE.MeshStandardMaterial({ map: PAL.textures.grass, color: 0x5c8a56, roughness: 0.92 });
    const sandRimMat = new THREE.MeshStandardMaterial({ color: 0xc4ab82, roughness: 0.92 });

    TERRITORY_DEFS.forEach((def) => {
      const sign = makeSignpost(def.signPos[0], def.signPos[1], 0, def.themeHex);
      const childEntities = [];
      let rootGrp = null;

      if (def.isOuterIsle) {
        rootGrp = new THREE.Group();
        rootGrp.visible = false;
        worldGroup.add(rootGrp);

        const body = new THREE.Group();
        body.position.set(def.cx, 0, def.cz);
        const cliff = new THREE.Mesh(new THREE.CylinderGeometry(def.radius * 0.96, def.radius * 1.14, def.cy + 2.2, 22), stoneMat);
        cliff.position.y = (def.cy - 2.2) * 0.5; cliff.receiveShadow = true; body.add(cliff);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(def.radius * 1.01, def.radius * 1.06, 0.32, 22), sandRimMat);
        rim.position.y = def.cy - 0.20; body.add(rim);
        const turf = new THREE.Mesh(new THREE.CylinderGeometry(def.radius * 0.95, def.radius * 0.98, 0.30, 24), grassTopMat);
        turf.position.y = def.cy - 0.12; turf.receiveShadow = true; body.add(turf);
        rootGrp.add(body);

        const [ax, ay, az] = def.bridgeA, [bx, by, bz] = def.bridgeB;
        const ang = Math.atan2(bx - ax, bz - az);
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          const plank = new THREE.Mesh(new THREE.BoxGeometry(def.bridgeW * 1.5, 0.13, 0.54), woodMat);
          plank.position.set(THREE.MathUtils.lerp(ax, bx, t), THREE.MathUtils.lerp(ay, by, t) + Math.sin(t * Math.PI) * 0.22 - 0.06, THREE.MathUtils.lerp(az, bz, t));
          plank.rotation.y = ang;
          rootGrp.add(plank);
        }

        // Populate territory contents!
        if (def.id === 'ranch') {
          // 4 Red-Loam Berry Plots + Wooden Barn Shelter + Dairy Cow 花花 + 2 Hens 咯咯!
          [[-6.8, 49.5], [-2.4, 49.5], [-6.8, 53.2], [-2.4, 53.2]].forEach(([fx, fz], idx) => {
            childEntities.push(addFarmPlot(fx, def.cy, fz, 'berry', idx < 2 ? 'berry' : null, idx < 2 ? 3 : 0, rootGrp));
          });
          // Cozy Barn Shed
          const barn = new THREE.Group(); barn.position.set(-4.5, def.cy, 56.2);
          const bBox = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 2.0), new THREE.MeshStandardMaterial({ color: 0xa84c42, roughness: 0.88 }));
          bBox.position.y = 0.9; barn.add(bBox);
          const bRoof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.1, 4), roofMat);
          bRoof.position.y = 2.35; bRoof.rotation.y = Math.PI * 0.25; barn.add(bRoof);
          rootGrp.add(barn);

          const cow = MODELS.createDairyCow3D(1.0);
          cow.position.set(-5.6, def.cy, 51.4); cow.rotation.y = 0.6; rootGrp.add(cow);
          const cowObj = { id: 'cow_1', kind: 'cow', name: '奶牛·花花', produce: 'milk', x: -5.6, y: def.cy, z: 51.4, group: cow, ready: true, timer: 0, active: false };
          ranchAnimals.push(cowObj); childEntities.push(cowObj);

          [[-3.5, 51.2], [-4.2, 54.0]].forEach(([hx, hz], hi) => {
            const hen = MODELS.createHen3D(1.0);
            hen.position.set(hx, def.cy, hz); hen.rotation.y = -0.5 + hi; rootGrp.add(hen);
            const henObj = { id: 'hen_' + hi, kind: 'hen', name: '母鸡·咯咯', produce: 'egg', x: hx, y: def.cy, z: hz, group: hen, ready: true, timer: 0, active: false };
            ranchAnimals.push(henObj); childEntities.push(henObj);
          });
        } else if (def.id === 'tea_terrace') {
          // 4 Jade-Loam Tea, Cotton & Tulip Plots + Auto-Sprinkler + Night Moonflower!
          [[-32.5, 32.8, 'tea'], [-28.5, 32.8, 'cotton'], [-32.5, 36.6, 'tulip'], [-28.5, 36.6, 'tea']].forEach(([fx, fz, crop]) => {
            childEntities.push(addFarmPlot(fx, def.cy, fz, 'tea_silk', crop, 3, rootGrp));
          });
          childEntities.push(addSprinklerTower(-30.5, def.cy, 34.7, rootGrp));
          const mf = MODELS.createTulip3D(1.25, 0x8cc8ff);
          mf.position.set(-34.2, def.cy + 0.15, 35.0); rootGrp.add(mf);
          const mfObj = { x: -34.2, y: def.cy, z: 35.0, group: mf, ready: true, respawn: 0, active: false };
          nightMoonflowers.push(mfObj); childEntities.push(mfObj);
        } else if (def.id === 'crystal_quarry') {
          [[-25.0, -29.8], [-20.2, -33.2], [-24.5, -34.8]].forEach(([ox, oz]) => childEntities.push(addOreNode(ox, def.cy, oz, rootGrp)));
          [[-20.0, -29.5], [-22.8, -36.0]].forEach(([sx, sz]) => childEntities.push(addStoneNode(sx, def.cy, sz, rootGrp)));
        } else if (def.id === 'hot_spring') {
          const hsGroup = new THREE.Group(); hsGroup.position.set(def.cx, def.cy, def.cz);
          for (let r = 0; r < 14; r++) {
            const ra = (r / 14) * Math.PI * 2;
            const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62 + (r % 3) * 0.14, 0), stoneMat);
            rock.scale.y = 0.65; rock.position.set(Math.cos(ra) * 3.0, 0.24, Math.sin(ra) * 3.0); hsGroup.add(rock);
          }
          const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.85, 0.20, 22), new THREE.MeshStandardMaterial({
            color: 0x4bbfb0, emissive: new THREE.Color(0x1f7a6e), emissiveIntensity: 0.32, roughness: 0.18
          }));
          pool.position.y = 0.13; hsGroup.add(pool); rootGrp.add(hsGroup);
          hotSprings.push({ x: def.cx, y: def.cy, z: def.cz, r: 3.0, zoneId: def.id });

          const mf2 = MODELS.createTulip3D(1.25, 0x8cc8ff);
          mf2.position.set(-38.8, def.cy + 0.15, -13.2); rootGrp.add(mf2);
          const mfObj2 = { x: -38.8, y: def.cy, z: -13.2, group: mf2, ready: true, respawn: 0, active: false };
          nightMoonflowers.push(mfObj2); childEntities.push(mfObj2);
          childEntities.push(addOreNode(-33.5, def.cy, -18.5, rootGrp));
        }
      } else {
        rootGrp = def.id === 'west_orchard' ? westBridge : seaBridge;
        rootGrp.visible = false;
      }

      territories[def.id] = {
        ...def, unlocked: false, riseAnim: 1.0, rootGrp, sign, childEntities
      };
    });

    function setTerritoryUnlocked(id, unlocked, animate) {
      const td = territories[id];
      if (!td) return false;
      td.unlocked = !!unlocked;
      if (td.isBridgeZone) unlockFlags[id] = td.unlocked;
      td.rootGrp.visible = td.unlocked;
      td.sign.group.visible = !td.unlocked;
      td.childEntities.forEach((e) => { if (e) e.active = td.unlocked; });
      if (td.unlocked && td.isOuterIsle && animate) {
        td.riseAnim = 0.01;
        td.rootGrp.position.y = -5.5;
      } else if (td.unlocked && td.isOuterIsle) {
        td.riseAnim = 1.0;
        td.rootGrp.position.y = 0;
      }
      return true;
    }

    function syncFacilities() {
      for (const [k, s] of Object.entries(facilitySites)) {
        unlockFlags[k] = s.built;
        s.meshGroup.visible = s.built;
        s.sign.group.visible = !s.built;
      }
    }
    syncFacilities();

    // Free Estate Decoration Placement (Plots, Sprinklers, Lanterns, Sakura Trees, Benches!)
    function placeEstateObject(kind, x, z, rotY) {
      const y = getWalkHeight(x, z);
      let ref = null, group = null;
      if (kind === 'plot_veggie') { ref = addFarmPlot(x, y, z, 'veggie', null, 0, worldGroup); group = ref.group; }
      else if (kind === 'sprinkler') { ref = addSprinklerTower(x, y, z, worldGroup); group = ref.group; }
      else if (kind === 'lantern') { ref = addStreetLantern({ name: '庄园路灯', x, y, z, rotY: rotY || 0, preLit: true, oil: 1.0 }, worldGroup); group = ref.group; }
      else if (kind === 'bench') { group = MODELS.createGardenBench3D(1.0); group.position.set(x, y, z); worldGroup.add(group); ref = { group }; }
      else if (kind === 'sakura') { group = addCherryBlossomTree(x, z, 0.9, y, worldGroup); ref = { group }; }
      if (!group) return null;
      group.rotation.y = rotY || 0;
      const entry = { kind, x, y, z, rotY: rotY || 0, group, ref };
      placedDecorItems.push(entry);
      return entry;
    }

    function removeNearestEstateObject(x, z, maxDist) {
      let bestIdx = -1, bestD = maxDist || 2.6;
      for (let i = 0; i < placedDecorItems.length; i++) {
        const d = Math.hypot(placedDecorItems[i].x - x, placedDecorItems[i].z - z);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      if (bestIdx < 0) return null;
      const rem = placedDecorItems.splice(bestIdx, 1)[0];
      worldGroup.remove(rem.group);
      if (rem.ref && rem.ref.poolMesh) worldGroup.remove(rem.ref.poolMesh);
      [farmPlots, sprinklerTowers, lanterns].forEach((arr) => { const idx = arr.indexOf(rem.ref); if (idx >= 0) arr.splice(idx, 1); });
      return rem;
    }

    return {
      worldGroup, colliders, lanterns, pointLightPool, blossomCenters, canopyGroups, chimneyEmitters,
      collectibles, farmPlots, refreshPlotVisual, windmillSails,
      swingInfo: { x: swingX, y: swingY, z: swingZ, rotY: 0.42, pivot: swingSeatPivot },
      fountainInfo: { x: fountX, y: fountY, z: fountZ, star: fStar },
      facilitySites, syncFacilities,
      territories, territoryList: TERRITORY_DEFS, setTerritoryUnlocked,
      woodNodes, stoneNodes, oreNodes, appleTrees, fishingSpots, sprinklerTowers, hotSprings,
      ranchAnimals, dayButterflies, dayTruffles, nightMoonflowers, nautilusNodes,
      museumDisplayState, syncMuseum3DExhibits,
      placedDecorItems, placeEstateObject, removeNearestEstateObject,
      castleStations, kitchenRig, loomRig, castleCutawayMats,
      boatGroup, lighthouseGlow, skyUniforms, waterUniforms,
      getTerrainHeight, getWalkHeight, isOnHarborDock, getMainPathX
    };
  }

  window.ISLE_WORLD = { buildWorld };
})();
