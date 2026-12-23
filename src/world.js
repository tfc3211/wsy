// src/world.js — 4 Progressive Core Regions + Authentic 4-Station Kitchen + Dryland/Paddy/Garden Farming + Ranch Coop & Barn + Royal Aquarium + Night Tavern + Future Horizon Teaser!
(function () {
  const PAL = window.ISLE_PALETTE;

  function seeded(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function getMainPathX(z) {
    if (z > 14) return -0.8 + Math.sin((36 - z) * 0.16) * 2.4;
    if (z > -18) return 0.5 + Math.sin((14 - z) * 0.18) * 2.5;
    return -0.2 + Math.sin((-18 - z) * 0.12) * 0.7;
  }

  function isOnHarborDock(x, z) {
    const mainPier = x >= 8.2 && x <= 25.2 && z >= 13.1 && z <= 17.3;
    const sideDeck = x >= 12.8 && x <= 18.4 && z >= 17.0 && z <= 20.3;
    return mainPier || sideDeck;
  }

  const regionFlags = {
    region_home: true,
    region_grove: false,
    region_harbor: false,
    region_lighthouse: false
  };

  // Harbor Peninsula (Region 3: 星灯古港与商业街) landmass & bridge geometry
  const HARBOR_ISLE = {
    cx: 30.2, cz: 34.8, cy: 0.95, radius: 13.4,
    bridgeA: [14.6, 0.95, 28.0], bridgeB: [20.2, 0.95, 30.8], bridgeW: 2.15
  };

  function getWestBridgeInfo(x, z) {
    if (!regionFlags.region_grove) return { on: false, y: -99 };
    if (x >= -20.4 && x <= -12.6 && z >= 4.3 && z <= 7.7) {
      const t = (x + 20.4) / 7.8;
      return { on: true, y: 2.38 + Math.sin(t * Math.PI) * 0.52 };
    }
    return { on: false, y: -99 };
  }

  function getHarborPeninsulaInfo(x, z) {
    if (!regionFlags.region_harbor) return { on: false, y: -99 };
    const d = Math.hypot(x - HARBOR_ISLE.cx, z - HARBOR_ISLE.cz);
    if (d <= HARBOR_ISLE.radius - 0.3) {
      return { on: true, y: HARBOR_ISLE.cy };
    }
    const [ax, ay, az] = HARBOR_ISLE.bridgeA;
    const [bx, by, bz] = HARBOR_ISLE.bridgeB;
    const abx = bx - ax, abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    const t = THREE.MathUtils.clamp(((x - ax) * abx + (z - az) * abz) / lenSq, 0, 1);
    const px = ax + abx * t, pz = az + abz * t;
    if (Math.hypot(x - px, z - pz) <= HARBOR_ISLE.bridgeW) {
      return { on: true, y: THREE.MathUtils.lerp(ay, by, t) + Math.sin(t * Math.PI) * 0.24 };
    }
    return { on: false, y: -99 };
  }

  function getSeaBridgeInfo(x, z) {
    if (!regionFlags.region_lighthouse) return { on: false, y: -99 };
    const ax = 8.2, az = -16.0, bx = 24.0, bz = -28.6;
    const abx = bx - ax, abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    const t = THREE.MathUtils.clamp(((x - ax) * abx + (z - az) * abz) / lenSq, 0, 1);
    const px = ax + abx * t, pz = az + abz * t;
    if (Math.hypot(x - px, z - pz) <= 1.65 && t > 0.01 && t < 0.99) {
      return { on: true, y: THREE.MathUtils.lerp(2.95, 2.45, t) + Math.sin(t * Math.PI) * 0.65 };
    }
    return { on: false, y: -99 };
  }

  function getTerrainHeight(x, z) {
    const lx = x - 30.0, lz = z + 34.0;
    const lDist = Math.sqrt(lx * lx * 0.85 + lz * lz * 0.95);
    if (lDist < 14.5 && x > 17.0 && z < -20.0) {
      const plateau = 1.0 - THREE.MathUtils.smoothstep(lDist, 5.5, 13.8);
      return THREE.MathUtils.lerp(-1.85, 3.15, plateau);
    }

    const northT = THREE.MathUtils.clamp((42 - z) / 80, 0, 1);
    let h = 1.48 + northT * 2.65;

    if (x < -11.5) {
      if (x > -38 && z > -17 && z < 26) {
        // Flatten Spacious West Grove farming & ranch terrace
        const gFlat = 1 - THREE.MathUtils.smoothstep(Math.hypot(x + 27.0, z - 5.0), 11.5, 18.0);
        h = THREE.MathUtils.lerp(h + 0.42, 2.52, gFlat * 0.92);
      }
      if (x < -33.5) {
        const cx = Math.min(18, -33.5 - x);
        h += cx * 0.52 + Math.sin(z * 0.2) * 0.35;
      }
    }

    const wDist = Math.hypot(x + 18.0, z - 35.0);
    if (wDist < 11.0) h += (1 - THREE.MathUtils.smoothstep(wDist, 3.2, 11.0)) * 1.85;

    if (z < -47.5) h += Math.min(14, -47.5 - z) * 0.42;

    const pathX = getMainPathX(z);
    const pathFlat = THREE.MathUtils.smoothstep(Math.abs(x - pathX), 2.3, 6.8);
    h += (Math.sin(x * 0.22 + z * 0.19) * 0.20 + Math.cos(x * 0.17 - z * 0.26) * 0.14) * pathFlat;

    // Flatten South Dryland Garden
    if (x > -12.5 && x < 0.5 && z > 25.5 && z < 40.5) {
      const fx = 1 - THREE.MathUtils.smoothstep(Math.abs(x + 5.8), 4.4, 6.5);
      const fz = 1 - THREE.MathUtils.smoothstep(Math.abs(z - 33.0), 4.8, 7.2);
      h = THREE.MathUtils.lerp(h, 1.62, fx * fz);
    }

    // Flatten Expanded Grand Castle Courtyard & Side Gardens (huge buildable space!)
    if (z < -16 && z > -51 && x > -25 && x < 16.5) {
      const fx = x < 0
        ? (1 - THREE.MathUtils.smoothstep(-x, 19.5, 24.5))
        : (1 - THREE.MathUtils.smoothstep(x, 12.8, 16.2));
      const fz = 1 - THREE.MathUtils.smoothstep(Math.abs(z + 34.5), 14.0, 18.2);
      h = THREE.MathUtils.lerp(h, 4.12, fx * fz);
    }

    // Stream dividing Region 1 (Home) and Region 2 (Forest Grove)
    if (z > -16 && z < 32) {
      const streamCenterX = -16.5 + Math.sin(z * 0.15) * 0.9;
      const pondDist = Math.hypot((x + 19.6) * 0.85, (z - 4.0) * 0.9);
      if (pondDist < 4.5) h = THREE.MathUtils.lerp(h, -0.68, 1 - THREE.MathUtils.smoothstep(pondDist, 2.0, 4.5));
      const sDist = Math.abs(x - streamCenterX);
      if (sDist < 2.9) h = THREE.MathUtils.lerp(h, -0.58, 1 - THREE.MathUtils.smoothstep(sDist, 1.1, 2.9));
    }

    const beachFactor = Math.exp(-(((z - 26.5) / 11.0) ** 2));
    const harborRamp = Math.exp(-(((z - 15.2) / 5.5) ** 2));
    const eastEdgeX = 8.2 + Math.sin(z * 0.13) * 1.6 + beachFactor * 7.5 + harborRamp * 2.5;

    if (x > eastEdgeX - 3.5 && !(x > 17.0 && z < -20.0) && !(x <= 15.2 && z <= -18.0 && z >= -48.0)) {
      const over = x - (eastEdgeX - 3.5);
      const slopeW = 4.6 + beachFactor * 7.5 + harborRamp * 4.5;
      const t = THREE.MathUtils.clamp(over / slopeW, 0, 1.3);
      h = THREE.MathUtils.lerp(h, -1.75, Math.min(1, t * t * 1.15));
    }
    // Carve harbor cove cleanly under wooden pier & market deck so grass never buries the dock or stall
    if (x > 10.4 && z > 11.0 && z < 22.4) {
      const hx = THREE.MathUtils.smoothstep(x, 10.4, 13.4);
      const hz = 1 - THREE.MathUtils.smoothstep(Math.abs(z - 16.7), 3.6, 5.7);
      h = THREE.MathUtils.lerp(h, -0.75, hx * hz);
    }

    if (z > 43.0) {
      const st = THREE.MathUtils.clamp((z - 43.0) / 8.5, 0, 1);
      h = THREE.MathUtils.lerp(h, -1.75, st * st);
    }
    if (x < -39.0) {
      const wt = THREE.MathUtils.clamp((-39.0 - x) / 8.0, 0, 1);
      h = THREE.MathUtils.lerp(h, -1.8, wt * wt);
    }
    if (z < -51.5) {
      const nt = THREE.MathUtils.clamp((-51.5 - z) / 7.5, 0, 1);
      h = THREE.MathUtils.lerp(h, -1.8, nt * nt);
    }

    return h;
  }

  function getWalkHeight(x,z){
    if (Math.abs(x)>48 || Math.abs(z)>54) return window.VOYAGE.height(x,z);
    if (Math.abs(x)<=20 && z>=-47.3 && z<=-36.0) return 4.24;
    // Smooth step ramp into castle front entrance
    if (Math.abs(x)<=2.2 && z>-36.0 && z<=-35.15) return THREE.MathUtils.lerp(4.24, 4.20, (z + 36.0) / 0.85);
    // Castle courtyard lawns, red carpet & stone terrace (exact mesh surface match)
    if (((x>=-19.5 && x<=-8.9) || (x>=4.3 && x<=13.5)) && z>=-33.9 && z<=-20.5) return Math.max(4.20, getTerrainHeight(x, z));
    if (Math.abs(x)<=1.9 && z>=-35.6 && z<=-29.2) return Math.max(4.20, getTerrainHeight(x, z));
    if (x>=-21.5 && x<=14.2 && z>=-36.0 && z<=-18.5) return Math.max(4.15, getTerrainHeight(x, z));
    // South seaside boardwalk exact deck top (1.09 + 0.11 = 1.20)
    if (x>=4.7 && x<=15.7 && z>=30.5 && z<=39.1) return Math.max(1.20, getTerrainHeight(x, z));
    // Prevent walking into locked regions even via shallow stream edges
    if (!regionFlags.region_grove && x < -15.6) return -1.5;
    if (!regionFlags.region_lighthouse && x > 15.5 && z < -18.0) return -1.5;

    const hp = getHarborPeninsulaInfo(x, z);
    const sb = getSeaBridgeInfo(x, z);
    if (sb.on) return Math.max(sb.y, hp.on ? hp.y : -99);
    const wb = getWestBridgeInfo(x, z);
    if (wb.on) return Math.max(wb.y, hp.on ? hp.y : -99);

    const th = getTerrainHeight(x, z);
    let baseH = th;
    if (isOnHarborDock(x, z)) {
      if (x < 11.4) {
        const t = THREE.MathUtils.clamp((x - 8.2) / 3.2, 0, 1);
        baseH = Math.max(th, THREE.MathUtils.lerp(Math.max(0.62, th), 0.62, t));
      } else baseH = Math.max(th, 0.62);
    }
    if (hp.on) return Math.max(baseH, hp.y);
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
    const nightMushrooms = [];
    const fishingSpots = [];
    const sprinklerTowers = [];
    const fireworkTubes = [];
    const benches = [];
    const heaters = [];
    const swings = [];
    const turrets = [];
    const observatories = [];
    const fountainDrops = [];
    const placedSandboxItems = [];

    // 1. VIBRANT STORYBOOK 24-HOUR SKY DOME (Rich blue & sunset hues, zero white blowout!)
    const skyUniforms = {
      uTime: { value: 0 },
      uStarAlpha: { value: 0.0 },
      uSunGlow: { value: 0.65 },
      uCloudTint: { value: new THREE.Color('#f0dec8') },
      uTopColor: { value: new THREE.Color('#2c6ec9') },
      uMidColor: { value: new THREE.Color('#5da6eb') },
      uHorizonColor: { value: new THREE.Color('#a6d4f2') },
      uSunDir: { value: new THREE.Vector3(0.52, 0.24, -0.82).normalize() }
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
          vec3 dir = normalize(vWorldPos-cameraPosition);
          float h = clamp(dir.y, -0.1, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.26, h));
          col = mix(col, uTopColor, smoothstep(0.22, 0.74, h));

          float sunAmt = max(dot(dir, uSunDir), 0.0);
          col += vec3(0.98, 0.74, 0.38) * pow(sunAmt, 8.0) * (0.34 * uSunGlow);
          col += vec3(0.98, 0.88, 0.62) * pow(sunAmt, 44.0) * (0.32 * uSunGlow);

          if (h > 0.018) {
            vec2 uv = dir.xz / (dir.y + 0.22) * 1.35 + vec2(uTime * 0.007, -uTime * 0.004);
            float n = noise(uv * 1.5) * 0.65 + noise(uv * 3.2) * 0.35;
            float cloud = smoothstep(0.50, 0.78, n) * smoothstep(0.018, 0.16, h) * (1.0 - smoothstep(0.38, 0.75, h));
            col = mix(col, uCloudTint, cloud * 0.42);
          }

          if (h > 0.10 && uStarAlpha > 0.02) {
            vec2 suv = floor(dir.xz / (dir.y + 0.4) * 185.0);
            float st = hash(suv);
            if (st > 0.988) {
              float twinkle = 0.55 + 0.45 * sin(uTime * 3.2 + st * 90.0);
              col += vec3(1.0, 0.94, 0.78) * uStarAlpha * smoothstep(0.10, 0.35, h) * twinkle * 0.92;
            }
          }
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `
    });
    worldGroup.add(new THREE.Mesh(new THREE.SphereGeometry(320, 40, 28), skyMat));

    // SKY WONDERS: Daytime Rainbow Arch & Night Waving Aurora
    const rainbowGroup = new THREE.Group();
    rainbowGroup.position.set(0, -4, -34);
    [0xff5470, 0xff9e44, 0xffdf4d, 0x52de84, 0x4cc4ff, 0x9b72ff].forEach((hex, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        color: hex, transparent: true, opacity: 0.18, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      rainbowGroup.add(new THREE.Mesh(new THREE.RingGeometry(64 + idx * 1.15, 65.15 + idx * 1.15, 64, 1, 0, Math.PI), mat));
    });
    worldGroup.add(rainbowGroup);

    const auroraUniforms = { uTime: { value: 0 }, uAlpha: { value: 0 } };
    const auroraMat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: auroraUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z += sin(p.x * 0.08 + uTime * 0.9) * 5.5 + cos(p.x * 0.16 - uTime * 0.6) * 2.5;
          p.y += sin(p.x * 0.06 + uTime * 0.5) * 2.0;
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uAlpha;
        varying vec2 vUv;
        void main() {
          float wave = 0.5 + 0.5 * sin(vUv.x * 26.0 + uTime * 1.6);
          float vert = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
          vec3 c1 = vec3(0.20, 0.92, 0.72);
          vec3 c2 = vec3(0.66, 0.38, 0.98);
          vec3 col = mix(c1, c2, 0.5 + 0.5 * sin(vUv.x * 9.0 - uTime * 0.7));
          float a = vert * (0.35 + 0.65 * wave) * uAlpha * smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
          gl_FragColor = vec4(col, a * 0.48);
          #include <colorspace_fragment>
        }
      `
    });
    const auroraMesh = new THREE.Mesh(new THREE.PlaneGeometry(180, 32, 80, 12), auroraMat);
    auroraMesh.position.set(0, 44, -95);
    auroraMesh.rotation.x = 0.22;
    worldGroup.add(auroraMesh);

    // 2. MAIN ISLAND TERRAIN (Vibrant emerald grass & golden honey sand, zero white glare)
    (function buildMainTerrain() {
      const xMin = -48, xMax = 48, zMin = -60, zMax = 55;
      const geo = new THREE.PlaneGeometry(xMax - xMin, zMax - zMin, 190, 210);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      const cGrass = new THREE.Color('#5aa054');
      const cLush = new THREE.Color('#47854b');
      const cSunnyGrass = new THREE.Color('#70b25e');
      const cCliff = new THREE.Color('#786e6a');
      const cSand = new THREE.Color('#d6b482');
      const tmp = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i) + (xMin + xMax) * 0.5;
        const vz = pos.getZ(i) + (zMin + zMax) * 0.5;
        const vy = getTerrainHeight(vx, vz);
        pos.setXYZ(i, vx, vy, vz);

        const hx = getTerrainHeight(vx + 0.65, vz);
        const hz = getTerrainHeight(vx, vz + 0.65);
        const slope = Math.hypot(hx - vy, hz - vy) / 0.65;

        if (vy < 0.65) tmp.copy(cSand);
        else if (slope > 0.62) tmp.copy(cCliff);
        else {
          const blend = Math.sin(vx * 0.2 + vz * 0.18) * 0.5 + 0.5;
          tmp.copy(cGrass).lerp(cSunnyGrass, blend * 0.52);
          if (vx < -14) tmp.lerp(cLush, 0.32);
        }
        colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: PAL.textures.grass, vertexColors: true, roughness: 0.90, metalness: 0.0
      }));
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      worldGroup.add(mesh);
    })();

    // 3. CRYSTAL TURQUOISE OCEAN WATER (Soft seafoam, no whiteout)
    const waterUniforms = {
      uTime: { value: 0 },
      uNightMix: { value: 0 },
      uShallow: { value: new THREE.Color('#3ec0c4') },
      uDeep: { value: new THREE.Color('#237391') },
      uSunset: { value: new THREE.Color('#f0ae64') },
      uHaze: { value: new THREE.Color('#86b5d4') }
    };
    const waterGeo = new THREE.PlaneGeometry(520, 520, 170, 170);
    waterGeo.rotateX(-Math.PI / 2);
    const wPos = waterGeo.attributes.position;
    const wDepth = new Float32Array(wPos.count);
    for (let i = 0; i < wPos.count; i++) {
      const wx = wPos.getX(i) + 6;
      const wz = wPos.getZ(i) - 2;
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
          p.y += sin(p.x * 0.32 + uTime * 1.4) * 0.035 + cos(p.z * 0.27 + uTime * 1.1) * 0.035;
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
          baseCol = mix(baseCol, vec3(0.11, 0.25, 0.42), uNightMix * 0.55);

          vec2 wuv = vec2(vWorldPos.x * 0.30 + uTime * 0.16, vWorldPos.z * 0.52 - uTime * 0.12);
          float n1 = vnoise(wuv * 1.4);
          float n2 = vnoise(wuv * 3.0 - vec2(uTime * 0.22, 0.0));
          float waveCrest = smoothstep(0.65, 0.88, n1 * 0.6 + n2 * 0.4);
          baseCol += vec3(0.08, 0.15, 0.17) * waveCrest * (1.0 - uNightMix * 0.35);

          float sunLane = exp(-pow((vWorldPos.x - 22.0) * 0.045, 2.0)) * (1.0-smoothstep(-75.0,10.0,vWorldPos.z));
          float shimmer = smoothstep(0.38, 0.86, vnoise(vec2(vWorldPos.x * 0.45, vWorldPos.z * 1.7 - uTime * 0.9)));
          baseCol = mix(baseCol, uSunset, sunLane * (0.20 + 0.28 * shimmer) * (1.0 - uNightMix * 0.75));

          float waveShift = (n1 - 0.5) * 0.22 + sin(uTime * 1.8 + vWorldPos.z * 0.35) * 0.06;
          float foam1 = 1.0 - smoothstep(0.02, 0.18, abs(vDepth - 0.14 + waveShift));
          float foam2 = 1.0 - smoothstep(0.02, 0.12, abs(vDepth - 0.44 + waveShift * 0.7));
          float foam = clamp(foam1 * 0.85 + foam2 * 0.35, 0.0, 1.0) * step(0.01, vDepth);
          vec3 foamCol = mix(vec3(0.82, 0.92, 0.94), vec3(0.60, 0.74, 0.88), uNightMix * 0.45);
          vec3 finalCol = mix(baseCol, foamCol, foam * 0.58);

          float dist = length(vWorldPos.xz);
          finalCol = mix(finalCol, uHaze, smoothstep(130.0, 248.0, dist) * 0.82);
          gl_FragColor = vec4(finalCol, 0.95);
          #include <colorspace_fragment>
        }
      `
    });
    worldGroup.add(new THREE.Mesh(waterGeo, waterMat));

    const waterfallMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.6, 5.8, 12, 1, true, -0.8, 1.6),
      new THREE.MeshBasicMaterial({ color: 0x9be6f5, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    waterfallMesh.position.set(-34.2, 2.8, 4.0);
    waterfallMesh.rotation.y = Math.PI * 0.5;
    worldGroup.add(waterfallMesh);

    // 4. SHARED MATERIALS
    const woodMat = new THREE.MeshStandardMaterial({ map: PAL.textures.wood, roughness: 0.85 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x523527, roughness: 0.88 });
    const plasterMat = new THREE.MeshStandardMaterial({ map: PAL.textures.plaster, roughness: 0.88 });
    const roofMat = new THREE.MeshStandardMaterial({ map: PAL.textures.roof, roughness: 0.84 });
    const castleRoofMat = new THREE.MeshStandardMaterial({ map: PAL.textures.castleRoof, roughness: 0.82 });
    const blueRoofMat = new THREE.MeshStandardMaterial({ map: PAL.textures.blueRoof, roughness: 0.80 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7a767e, roughness: 0.90, flatShading: true });
    const warmStoneMat = new THREE.MeshStandardMaterial({ color: 0xd1c1aa, roughness: 0.88 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x35353f, roughness: 0.60, metalness: 0.38 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xebb646, roughness: 0.34, metalness: 0.62 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3c33, roughness: 0.9 });
    const soilDryMat = new THREE.MeshStandardMaterial({ color: 0x8a6145, roughness: 0.95 });
    const warmWindowMat = new THREE.MeshStandardMaterial({
      color: 0xf7ca74, emissive: new THREE.Color(0xe68d2e), emissiveIntensity: 1.15, roughness: 0.35
    });

    // 5. ROADS
    function buildPathRibbon(points, halfWidth, yOffset) {
      const curve = new THREE.CatmullRomCurve3(points);
      const steps = points.length * 14;
      const positions = [], uvs = [], indices = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const pt = curve.getPoint(t);
        const tan = curve.getTangent(t);
        const len = Math.hypot(-tan.z, tan.x) || 1;
        const px = -tan.z / len, pz = tan.x / len;
        const w = halfWidth * (0.94 + 0.10 * Math.sin(t * 24.0));
        const lx = pt.x - px * w, lz = pt.z - pz * w;
        const rx = pt.x + px * w, rz = pt.z + pz * w;
        positions.push(
          lx, getTerrainHeight(lx, lz) + yOffset, lz,
          pt.x, getTerrainHeight(pt.x, pt.z) + yOffset + 0.025, pt.z,
          rx, getTerrainHeight(rx, rz) + yOffset, rz
        );
        uvs.push(0, t * 14, 0.5, t * 14, 1, t * 14);
        if (i < steps) {
          const b = i * 3;
          indices.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: PAL.textures.dirt, roughness: 0.94, polygonOffset: true, polygonOffsetFactor: -2
      }));
      mesh.receiveShadow = true;
      worldGroup.add(mesh);
    }

    const mainPts = [];
    for (let z = 40.0; z >= -36.0; z -= 3.2) {
      const x = getMainPathX(z);
      mainPts.push(new THREE.Vector3(x, getTerrainHeight(x, z), z));
    }
    buildPathRibbon(mainPts, 2.0, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(18.5), 0, 18.5), new THREE.Vector3(5.2, 0, 16.5), new THREE.Vector3(9.4, 0, 15.2)], 1.35, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(28.5), 0, 28.5), new THREE.Vector3(7.5, 0, 28.0), new THREE.Vector3(14.2, 0, 28.0)], 1.25, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(-13.5), 0, -13.5), new THREE.Vector3(4.5, 0, -15.0), new THREE.Vector3(8.2, 0, -16.0)], 1.25, 0.032);
    buildPathRibbon([new THREE.Vector3(24.0, 0, -28.6), new THREE.Vector3(27.2, 0, -31.2), new THREE.Vector3(29.5, 0, -33.2)], 1.2, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(33.5), 0, 33.5), new THREE.Vector3(-5.5, 0, 33.5), new THREE.Vector3(-12.5, 0, 34.2)], 1.35, 0.032);
    buildPathRibbon([new THREE.Vector3(getMainPathX(7.0), 0, 7.0), new THREE.Vector3(-7.0, 0, 6.2), new THREE.Vector3(-12.8, 0, 6.0)], 1.25, 0.032);
    buildPathRibbon([new THREE.Vector3(-20.4, 0, 6.0), new THREE.Vector3(-25.0, 0, 6.0), new THREE.Vector3(-26.5, 0, -2.0)], 1.25, 0.032);

    // =========================================================================
    // REGION GROUPS & BRIDGES (4 Progressive Core Regions!)
    // =========================================================================
    const regionGroups = {
      region_home: worldGroup,
      region_grove: new THREE.Group(),
      region_harbor: new THREE.Group(),
      region_lighthouse: new THREE.Group()
    };
    regionGroups.region_grove.visible = false;
    regionGroups.region_harbor.visible = false;
    regionGroups.region_lighthouse.visible = false;
    worldGroup.add(regionGroups.region_grove, regionGroups.region_harbor, regionGroups.region_lighthouse);

    // Region 2 Bridge: West Stream Arch Bridge
    const westBridge = new THREE.Group();
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const bx = THREE.MathUtils.lerp(-20.4, -12.6, t);
      const by = 2.38 + Math.sin(t * Math.PI) * 0.52;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.13, 3.1), woodMat);
      plank.position.set(bx, by - 0.05, 6.0);
      plank.castShadow = true; plank.receiveShadow = true;
      westBridge.add(plank);
      if (i % 3 === 0) {
        [-1.42, 1.42].forEach((rz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.14), darkWoodMat);
          post.position.set(bx, by + 0.38, 6.0 + rz);
          westBridge.add(post);
        });
      }
    }
    regionGroups.region_grove.add(westBridge);

    // Region 4 Bridge: Northeast Sea Bridge to Quarry & Lighthouse
    const seaBridge = new THREE.Group();
    const sbSteps = 34;
    for (let i = 0; i <= sbSteps; i++) {
      const t = i / sbSteps;
      const bx = THREE.MathUtils.lerp(8.2, 24.0, t);
      const bz = THREE.MathUtils.lerp(-16.0, -28.6, t);
      const by = THREE.MathUtils.lerp(2.95, 2.45, t) + Math.sin(t * Math.PI) * 0.65;
      const ang = Math.atan2(24.0 - 8.2, -28.6 + 16.0);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.13, 0.54), woodMat);
      plank.position.set(bx, by - 0.06, bz);
      plank.rotation.y = ang;
      plank.castShadow = true; plank.receiveShadow = true;
      seaBridge.add(plank);
      if (i % 4 === 0) {
        [-1.3, 1.3].forEach((side) => {
          const ox = Math.cos(ang) * side, oz = -Math.sin(ang) * side;
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.14), darkWoodMat);
          post.position.set(bx + ox, by + 0.4, bz + oz);
          seaBridge.add(post);
        });
      }
    }
    regionGroups.region_lighthouse.add(seaBridge);

    // Region 3 Landmass & Boardwalk Bridge: Star-Lantern Ancient Harbor Peninsula
    (function buildHarborPeninsula() {
      const rg = regionGroups.region_harbor;
      const { cx, cz, cy, radius, bridgeA, bridgeB, bridgeW } = HARBOR_ISLE;
      const cliff = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.97, radius * 1.14, cy + 2.2, 26), stoneMat);
      cliff.position.set(cx, (cy - 2.2) * 0.5, cz);
      cliff.receiveShadow = true; cliff.castShadow = true;
      rg.add(cliff);

      const paver = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 0.99, 0.34, 28), warmStoneMat);
      paver.position.set(cx, cy - 0.14, cz);
      paver.receiveShadow = true;
      rg.add(paver);

      const [ax, ay, az] = bridgeA;
      const [bx, by, bz] = bridgeB;
      const ang = Math.atan2(bx - ax, bz - az);
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const px = THREE.MathUtils.lerp(ax, bx, t);
        const pz = THREE.MathUtils.lerp(az, bz, t);
        const py = THREE.MathUtils.lerp(ay, by, t) + Math.sin(t * Math.PI) * 0.24;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(bridgeW * 1.55, 0.14, 0.56), woodMat);
        plank.position.set(px, py - 0.06, pz);
        plank.rotation.y = ang;
        plank.castShadow = true;
        rg.add(plank);
      }
    })();

    // =========================================================================
    // FARM PLOTS: 3 DISTINCT SOIL ZONES (🌱旱地菜畦 / 💧清泉水田 / 🌸香草花圃)
    // =========================================================================
    function refreshPlotVisual(plot) {
      while (plot.cropVisual.children.length) plot.cropVisual.remove(plot.cropVisual.children[0]);
      if (plot.soilType === 'paddy') {
        plot.soilMesh.material.color.setHex(plot.watered ? 0x358c8a : 0x5c8075);
      } else {
        plot.soilMesh.material.color.setHex(plot.watered ? plot.soilWetColor : plot.soilDryColor);
      }
      if (!plot.cropType || plot.stage === 0) return;

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x4ca14e, roughness: 0.85 });
      const spots = [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]];
      spots.forEach(([sx, sz]) => {
        const sg = new THREE.Group();
        sg.position.set(sx, 0, sz);
        const sScale = plot.stage === 1 ? 0.45 : plot.stage === 2 ? 0.78 : 1.08;
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.23 * sScale, 1), leafMat);
        bush.scale.y = 0.75;
        bush.position.y = 0.13 * sScale;
        bush.castShadow = true;
        sg.add(bush);

        if (plot.stage === 3 && window.ISLE_MODELS) {
          const M = window.ISLE_MODELS;
          let m = null;
          if (plot.cropType === 'pumpkin') { m = M.createPumpkin3D(1.15); m.position.y = 0.16; }
          else if (plot.cropType === 'tomato') { m = M.createTomato3D(1.12); m.position.y = 0.18; }
          else if (plot.cropType === 'wheat') { m = M.createWheat3D(1.15); m.position.y = 0.22; }
          else if (plot.cropType === 'rice') { m = M.createRice3D(1.18); m.position.y = 0.22; }
          else if (plot.cropType === 'lotus') { m = M.createLotus3D(1.15); m.position.y = 0.16; }
          else if (plot.cropType === 'cotton') { m = M.createCotton3D(1.08); m.position.y = 0.22; }
          else if (plot.cropType === 'tulip') { m = M.createTulip3D(1.12); m.position.y = 0.20; }
          else if (plot.cropType === 'herb') { m = M.createHerb3D(1.15); m.position.y = 0.22; }
          else {
            [[-0.08, 0.24, 0.06], [0.09, 0.25, -0.05]].forEach(([fx, fy, fz], bi) => {
              const br = M.createStrawberry3D(0.75); br.position.set(fx, fy, fz); br.rotation.z = bi ? -0.25 : 0.25; sg.add(br);
            });
          }
          if (m) sg.add(m);
        }
        plot.cropVisual.add(sg);
      });
    }

    function addFarmPlot(px, py, pz, soilType, cropType, stage, regionId) {
      const pg = new THREE.Group();
      pg.position.set(px, py, pz);
      const frameMat = soilType === 'paddy' ? stoneMat : soilType === 'garden' ? warmStoneMat : woodMat;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.20, 1.92), frameMat);
      frame.position.y = 0.10; frame.receiveShadow = true; pg.add(frame);

      const dryCol = soilType === 'paddy' ? 0x5c8075 : soilType === 'garden' ? 0x6e4e3a : 0x8b6246;
      const wetCol = soilType === 'paddy' ? 0x358c8a : soilType === 'garden' ? 0x473022 : 0x543724;
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.21, 1.70), new THREE.MeshStandardMaterial({
        color: dryCol,
        roughness: soilType === 'paddy' ? 0.22 : 0.92,
        metalness: soilType === 'paddy' ? 0.12 : 0.0
      }));
      soil.position.y = 0.11; soil.receiveShadow = true; pg.add(soil);

      const cropVisual = new THREE.Group();
      cropVisual.position.y = 0.22; pg.add(cropVisual);

      const rId = regionId || 'region_home';
      const plotObj = {
        id: farmPlots.length,
        soilType: soilType || 'dryland',
        region: rId,
        x: px, y: py, z: pz,
        group: pg,
        soilMesh: soil,
        soilDryColor: dryCol,
        soilWetColor: wetCol,
        cropVisual,
        cropType: cropType || null,
        stage: stage || 0,
        watered: stage >= 2 || soilType === 'paddy',
        growTimer: 0,
        active: regionFlags[rId]
      };
      regionGroups[rId].add(pg);
      farmPlots.push(plotObj);
      refreshPlotVisual(plotObj);
      return plotObj;
    }

    // Region 1: 6 Dryland Vegetable & Grain Plots (旱地菜畦)
    [[-7.4, 31.8, 'wheat'], [-4.9, 31.8, 'tomato'], [-2.4, 31.8, 'berry'], [-7.4, 34.6, null], [-4.9, 34.6, null], [-2.4, 34.6, null]].forEach(([px, pz, crop]) => {
      addFarmPlot(px, getTerrainHeight(px, pz), pz, 'dryland', crop, crop ? 3 : 0, 'region_home');
    });

    // Region 2: 6 Irrigated Rice/Lotus Paddies (清泉水田) + 6 Herb/Flower Beds (香草花圃)
    [[-27.5, 11.2, 'rice'], [-24.9, 11.2, 'lotus'], [-27.5, 13.8, null], [-24.9, 13.8, null], [-30.1, 11.2, null], [-30.1, 13.8, null]].forEach(([px, pz, crop]) => {
      addFarmPlot(px, getTerrainHeight(px, pz), pz, 'paddy', crop, crop ? 3 : 0, 'region_grove');
    });
    [[-27.5, 0.2, 'cotton'], [-24.9, 0.2, 'herb'], [-27.5, 2.8, 'tulip'], [-24.9, 2.8, null], [-30.1, 0.2, null], [-30.1, 2.8, null]].forEach(([px, pz, crop]) => {
      addFarmPlot(px, getTerrainHeight(px, pz), pz, 'garden', crop, crop ? 3 : 0, 'region_grove');
    });

    // =========================================================================
    // RANCH BUILDINGS: CHICKEN COOP (Region 1) & DAIRY COW BARN (Region 2)
    // =========================================================================
    const chickenCoop = (function buildCoop() {
      const cx = -11.2, cz = 22.8, cy = getTerrainHeight(cx, cz);
      const cg = new THREE.Group();
      cg.position.set(cx, cy, cz);
      const house = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 1.8), woodMat);
      house.position.set(-0.6, 0.85, -0.4); house.castShadow = true; cg.add(house);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.95, 4), castleRoofMat);
      roof.position.set(-0.6, 2.05, -0.4); roof.rotation.y = Math.PI * 0.25; cg.add(roof);
      // Wooden fence corral
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.65, 6), darkWoodMat);
        post.position.set(0.6 + Math.cos(a) * 1.65, 0.32, 0.3 + Math.sin(a) * 1.55);
        cg.add(post);
      }
      const hens = [];
      [[0.4, 0.2], [1.1, 0.8], [0.1, 1.0]].forEach(([hx, hz], idx) => {
        const hen = window.ISLE_MODELS.createChicken3D(1.0);
        hen.position.set(hx, 0, hz);
        hen.rotation.y = idx * 2.1;
        cg.add(hen);
        hens.push({ mesh: hen, baseX: hx, baseZ: hz, phase: idx * 1.9 });
      });
      const eggBasket = window.ISLE_MODELS.createEgg3D(1.55);
      eggBasket.position.set(1.1, 0.18, -0.65);
      cg.add(eggBasket);
      worldGroup.add(cg);
      colliders.push({ x: cx - 0.6, z: cz - 0.4, r: 1.35 });
      return { x: cx + 0.8, y: cy, z: cz, hens, eggBasket, eggReady: true, timer: 0, region: 'region_home' };
    })();

    const dairyBarn = (function buildBarn() {
      const bx = -31.8, bz = 7.0, by = getTerrainHeight(bx, bz);
      const bg = new THREE.Group();
      bg.position.set(bx, by, bz);
      const barnBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 2.8), new THREE.MeshStandardMaterial({ color: 0xa8443e, roughness: 0.85 }));
      barnBody.position.set(-0.8, 1.2, -0.5); barnBody.castShadow = true; bg.add(barnBody);
      const barnRoof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.4, 4), roofMat);
      barnRoof.position.set(-0.8, 3.05, -0.5); barnRoof.rotation.y = Math.PI * 0.25; bg.add(barnRoof);
      const cows = [];
      [[1.2, 0.4], [1.5, -1.1]].forEach(([ox, oz], idx) => {
        const cow = window.ISLE_MODELS.createCow3D(1.0);
        cow.position.set(ox, 0, oz);
        cow.rotation.y = idx ? -0.6 : 0.7;
        bg.add(cow);
        cows.push({ mesh: cow, phase: idx * 2.5 });
        colliders.push({ x: bx + ox, z: bz + oz, r: 0.68, region: 'region_grove' });
      });
      const milkChurn = window.ISLE_MODELS.createMilk3D(1.7);
      milkChurn.position.set(0.95, 0.35, 1.15);
      bg.add(milkChurn);
      regionGroups.region_grove.add(bg);
      colliders.push({ box: true, minX: bx - 2.5, maxX: bx + 0.9, minZ: bz - 1.9, maxZ: bz + 0.9, region: 'region_grove' });
      return { x: bx + 1.0, y: by, z: bz + 0.4, cows, milkChurn, milkReady: true, timer: 0, region: 'region_grove' };
    })();

    // =========================================================================
    // REGION 3 SPECIAL BUILDINGS: ROYAL AQUARIUM & SEASIDE NIGHT TAVERN!
    // =========================================================================
    const aquariumFishAnchors = [];
    const aquariumTankSlot = new THREE.Group();
    const aquariumInfo = (function buildAquarium() {
      const ax = 28.0, az = 36.8, ay = HARBOR_ISLE.cy;
      const ag = new THREE.Group();
      ag.position.set(ax, ay, az);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.55, 22), warmStoneMat);
      base.position.y = 0.27; ag.add(base);

      // Crystal Glass Cylindrical Exhibition Tank where donated 3D fish swim!
      const waterCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(3.15, 3.15, 2.6, 24),
        new THREE.MeshStandardMaterial({
          color: 0x2ca8c9, emissive: new THREE.Color(0x165e7a), emissiveIntensity: 0.45,
          roughness: 0.12, transparent: true, opacity: 0.58
        })
      );
      waterCyl.position.y = 1.82;
      ag.add(waterCyl);

      aquariumTankSlot.position.set(0, 1.75, 0);
      ag.add(aquariumTankSlot);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.45, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), blueRoofMat);
      dome.position.y = 3.1; dome.castShadow = true; ag.add(dome);
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), goldMat);
      finial.position.y = 6.75; ag.add(finial);

      regionGroups.region_harbor.add(ag);
      colliders.push({ x: ax, z: az, r: 3.75, region: 'region_harbor' });
      return { x: ax - 3.3, y: ay, z: az - 3.3, centerX: ax, centerZ: az, group: ag };
    })();

    function syncAquariumFishModels(donatedIds) {
      while (aquariumTankSlot.children.length) aquariumTankSlot.remove(aquariumTankSlot.children[0]);
      aquariumFishAnchors.length = 0;
      (donatedIds || []).forEach((fid, idx) => {
        const mesh = window.ISLE_MODELS.createFish3D(fid, 1.28);
        aquariumTankSlot.add(mesh);
        aquariumFishAnchors.push({
          mesh,
          angle: idx * 1.4,
          radius: 1.15 + (idx % 3) * 0.55,
          yOff: -0.65 + (idx % 4) * 0.42,
          speed: 0.75 + (idx % 3) * 0.25
        });
      });
    }

    const tavernInfo = (function buildNightTavern() {
      const tx = 34.0, tz = 30.8, ty = HARBOR_ISLE.cy;
      const tg = new THREE.Group();
      tg.position.set(tx, ty, tz);
      tg.rotation.y = -0.65;
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 3.6), plasterMat);
      body.position.y = 1.4; body.castShadow = true; tg.add(body);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.65, 4), castleRoofMat);
      roof.position.y = 3.6; roof.rotation.y = Math.PI * 0.25; tg.add(roof);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 2.1), new THREE.MeshStandardMaterial({ color: 0xd96645, roughness: 0.85 }));
      canopy.position.set(0, 2.35, 2.5); canopy.rotation.x = 0.16; tg.add(canopy);
      const barCounter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.92, 0.85), woodMat);
      barCounter.position.set(0, 0.46, 2.35); tg.add(barCounter);

      const tavernLight = new THREE.PointLight(0xffad48, 0, 12.0, 1.5);
      tavernLight.position.set(0, 2.6, 2.8);
      tg.add(tavernLight);

      regionGroups.region_harbor.add(tg);
      colliders.push({ x: tx, z: tz, r: 2.55, region: 'region_harbor' });
      return { x: tx - 2.35, y: ty, z: tz + 2.35, light: tavernLight, group: tg };
    })();

    // =========================================================================
    // REGION 1 BUILDINGS: WORKSHOP, PET PAVILION, WELL, WINDMILL, PIER MARKET
    // =========================================================================
    // Pet Pavilion (萌宠小栈)
    (function buildPetPavilion() {
      const px = 5.4, pz = 23.6, py = getTerrainHeight(px, pz);
      const pg = new THREE.Group();
      pg.position.set(px, py, pz);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.85, 0.56, 18), warmStoneMat);
      pad.position.y = -0.14; pad.receiveShadow = true; pg.add(pad);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const cx = Math.cos(a) * 1.9, cz = Math.sin(a) * 1.9;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 2.3, 8), woodMat);
        p.position.set(cx, 1.15, cz); pg.add(p);
        colliders.push({ x: px + cx, z: pz + cz, r: 0.22 });
      }
      const dome = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.15, 8), new THREE.MeshStandardMaterial({ color: 0xe07b9b, roughness: 0.82 }));
      dome.position.y = 2.82; dome.castShadow = true; pg.add(dome);
      worldGroup.add(pg);
    })();

    // Carpenter Workshop Pavilion (营造工坊)
    (function buildWorkshop() {
      const wx = 6.2, wz = 8.4, wy = getTerrainHeight(wx, wz);
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.82, 1.1), woodMat);
      table.position.set(0.8, 0.41, 0); table.castShadow = true; wg.add(table);
      const logPile = window.ISLE_MODELS.createWoodLog3D(1.8);
      logPile.position.set(0.8, 0.95, 0); wg.add(logPile);
      worldGroup.add(wg);
      colliders.push({ box: true, minX: wx - 0.35, maxX: wx + 1.95, minZ: wz - 0.65, maxZ: wz + 0.65 });
    })();

    // Well & Windmill
    const wellX = -9.6, wellZ = 33.4, wellY = getTerrainHeight(wellX, wellZ);
    const wellGroup = new THREE.Group();
    wellGroup.position.set(wellX, wellY, wellZ);
    const wellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.72, 14), stoneMat);
    wellBase.position.y = 0.36; wellBase.castShadow = true; wellGroup.add(wellBase);
    const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.75, 6), roofMat);
    wellRoof.position.y = 1.65; wellGroup.add(wellRoof);
    [-0.62, 0.62].forEach((wx) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), darkWoodMat);
      p.position.set(wx, 0.85, 0); wellGroup.add(p);
    });
    worldGroup.add(wellGroup);
    colliders.push({ x: wellX, z: wellZ, r: 0.9 });

    const wmX = -17.5, wmZ = 35.0, wmY = getTerrainHeight(wmX, wmZ) - 0.1;
    const wmGroup = new THREE.Group();
    wmGroup.position.set(wmX, wmY, wmZ);
    wmGroup.rotation.y = 0.45;
    const wmTower = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.05, 5.8, 12), plasterMat);
    wmTower.position.y = 2.9; wmTower.castShadow = true; wmGroup.add(wmTower);
    const wmCap = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.7, 12), roofMat);
    wmCap.position.y = 6.6; wmGroup.add(wmCap);
    const windmillSails = new THREE.Group();
    windmillSails.position.set(0, 5.3, 1.55);
    const sailClothMat = new THREE.MeshStandardMaterial({ color: 0xe6d6be, roughness: 0.9, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.4, 0.12), darkWoodMat);
      spar.position.y = 1.7; arm.add(spar);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 2.55), sailClothMat);
      cloth.position.set(0.42, 1.95, 0.04); cloth.castShadow = true; arm.add(cloth);
      windmillSails.add(arm);
    }
    wmGroup.add(windmillSails);
    worldGroup.add(wmGroup);
    colliders.push({ x: wmX, z: wmZ, r: 2.3 });

    // Morning Harbor Pier & Market
    const dockGroup = new THREE.Group();
    worldGroup.add(dockGroup);
    for (let px = 8.4; px <= 25.0; px += 0.5) {
      const y = px < 11.4 ? THREE.MathUtils.lerp(getTerrainHeight(8.2, 15.2), 0.62, (px - 8.4) / 3.0) : 0.62;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 3.9), woodMat);
      plank.position.set(px, y - 0.06, 15.2); plank.receiveShadow = true; plank.castShadow = true;
      dockGroup.add(plank);
    }
    for (let pz = 17.4; pz <= 20.1; pz += 0.5) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.44), woodMat);
      plank.position.set(15.6, 0.56, pz); plank.receiveShadow = true; dockGroup.add(plank);
    }
    // Grounded wooden pilings supporting the harbor pier & market deck
    [[12.2, 13.4], [12.2, 17.0], [18.2, 13.4], [18.2, 17.0], [24.6, 13.4], [24.6, 17.0], [13.2, 20.0], [18.0, 20.0]].forEach(([sx, sz]) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.9, 8), darkWoodMat);
      piling.position.set(sx, -0.35, sz); dockGroup.add(piling);
    });
    const stallGroup = new THREE.Group();
    stallGroup.position.set(15.6, 0.62, 18.8);
    [[-1.6, -0.9], [1.6, -0.9], [-1.6, 0.9], [1.6, 0.9]].forEach(([sx, sz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), darkWoodMat);
      p.position.set(sx, 1.1, sz); stallGroup.add(p);
    });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: 0xd96254, roughness: 0.85 }));
    awning.position.set(0, 2.22, 0); awning.rotation.x = -0.14; awning.castShadow = true; stallGroup.add(awning);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.82, 0.85), woodMat);
    counter.position.set(0, 0.41, -0.65); stallGroup.add(counter);
    dockGroup.add(stallGroup);
    colliders.push({ box: true, minX: 13.95, maxX: 17.25, minZ: 17.85, maxZ: 19.75 });

    const boatGroup = new THREE.Group();
    boatGroup.position.set(21.2, 0.08, 19.6);
    boatGroup.rotation.y = 0.28;
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.6, 0.6, 10), woodMat);
    hull.scale.set(1.95, 1.0, 0.88); hull.castShadow = true; boatGroup.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), darkWoodMat);
    mast.position.set(0.2, 1.6, 0); boatGroup.add(mast);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 2.1), new THREE.MeshStandardMaterial({ color: 0xe6d8c3, side: THREE.DoubleSide, roughness: 0.9 }));
    sail.position.set(0.2, 1.8, 0.06); sail.rotation.y = 0.3; boatGroup.add(sail);
    worldGroup.add(boatGroup);

    // South Coast Starlight Seaside Terrace (Spacious Oceanfront Deck & Open Buildable Promenade!)
    (function buildSouthSeasideDeck() {
      const dg = new THREE.Group();
      const deck = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.22, 8.6), woodMat);
      deck.position.set(10.2, 1.09, 34.8); deck.receiveShadow = true; deck.castShadow = true; dg.add(deck);
      // Grounded wooden support stilts so deck edges never appear floating
      for (const sx of [5.1, 10.2, 15.3]) for (const sz of [30.9, 34.8, 38.7]) {
        const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.4, 8), darkWoodMat);
        stilt.position.set(sx, -0.1, sz); dg.add(stilt);
      }
      for (let x = 5.0; x <= 15.4; x += 2.6) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.85, 8), darkWoodMat);
        post.position.set(x, 1.52, 39.0); dg.add(post);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), warmWindowMat);
        orb.position.set(x, 2.0, 39.0); dg.add(orb);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.08, 0.08), darkWoodMat);
      rail.position.set(10.2, 1.72, 39.0); dg.add(rail);
      colliders.push({ box: true, minX: 4.8, maxX: 15.6, minZ: 38.82, maxZ: 39.22 });
      worldGroup.add(dg);
    })();

    // =========================================================================
    // 3 DISTINCT FISHING SPOTS ACROSS REGIONS
    // =========================================================================
    const fishShadowMat = new THREE.MeshBasicMaterial({ color: 0x164a5c, transparent: true, opacity: 0.60 });
    [
      { id: 'harbor', region: 'region_home',   name: '晨曦浅湾钓点', desc: '全天：樱花鲷、红钳溪蟹｜白昼：青斑海鲈', standX: 24.0, standZ: 13.8, waterX: 24.0, waterZ: 10.6, customY: 0.62 },
      { id: 'pond',   region: 'region_grove',  name: '森语清泉荷塘', desc: '白昼：赤金锦鲤(收藏)｜夜晚：月光晶虾',   standX: -21.8, standZ: 4.2, waterX: -19.6, waterZ: 4.2 },
      { id: 'reef',   region: 'region_harbor', name: '古港深海礁石', desc: '需精工钓竿｜夜晚：星银皇鲑、琉璃水母、黄金龙王鲷', standX: 37.8, standZ: 34.8, waterX: 41.2, waterZ: 35.5, customY: HARBOR_ISLE.cy }
    ].forEach((fs) => {
      const sy = typeof fs.customY === 'number' ? fs.customY : getTerrainHeight(fs.standX, fs.standZ);
      const rg = regionGroups[fs.region];
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.34, 10), woodMat);
      bucket.position.set(fs.standX - 0.45, sy + 0.17, fs.standZ + 0.45);
      rg.add(bucket);
      const swimmers = [];
      for (let k = 0; k < 3; k++) {
        const fm = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), fishShadowMat);
        fm.rotation.x = Math.PI * 0.5; fm.scale.y = 0.4;
        rg.add(fm);
        swimmers.push({ mesh: fm, angle: k * 2.1, r: 0.8 + k * 0.45, speed: 0.9 + k * 0.25 });
      }
      fishingSpots.push({ ...fs, y: sy, swimmers });
    });

    // =========================================================================
    // APPLE ORCHARD & NOCTURNAL GLOWING SPIRIT MUSHROOMS (Region 2 & Home Woods)
    // =========================================================================
    const appleLeafMat = new THREE.MeshStandardMaterial({ color: 0x4b9449, roughness: 0.86 });
    [
      [-11.8, 12.5, 'region_home'],
      [-24.5, -5.5, 'region_grove'],
      [-28.2, -7.8, 'region_grove']
    ].forEach(([ax, az, rId], idx) => {
      const ay = getTerrainHeight(ax, az) - 0.08;
      const ag = new THREE.Group();
      ag.position.set(ax, ay, az);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.9, 9), trunkMat);
      tr.position.y = 0.95; tr.castShadow = true; ag.add(tr);
      [[0, 2.35, 0, 1.25], [-0.7, 2.1, 0.4, 0.95], [0.75, 2.1, -0.3, 0.95]].forEach(([px, py, pz, pr]) => {
        const c = new THREE.Mesh(new THREE.SphereGeometry(pr, 14, 10), appleLeafMat);
        c.position.set(px, py, pz); c.castShadow = true; ag.add(c);
      });
      const fruitsGroup = new THREE.Group();
      [[-0.75, 1.75, 0.65], [0.8, 1.8, 0.55], [0.1, 1.85, 1.05], [-0.5, 1.9, -0.8]].forEach(([fx, fy, fz]) => {
        const ap = window.ISLE_MODELS.createApple3D(0.95);
        ap.position.set(fx, fy, fz);
        fruitsGroup.add(ap);
      });
      ag.add(fruitsGroup);
      regionGroups[rId].add(ag);
      colliders.push({ x: ax, z: az, r: 0.48, region: rId });
      appleTrees.push({ id: idx, region: rId, x: ax, y: ay, z: az, group: ag, fruitsGroup, hasApples: true, regrowTimer: 0 });
    });

    // Night-Only Glowing Spirit Mushrooms (夜晚19:00后在林间浮现!)
    [
      [-9.5, 6.8, 'region_home'],
      [-8.8, -8.2, 'region_home'],
      [-23.5, -9.5, 'region_grove'],
      [-30.2, -3.2, 'region_grove'],
      [-29.5, 15.2, 'region_grove']
    ].forEach(([mx, mz, rId], idx) => {
      const my = getTerrainHeight(mx, mz);
      const mg = new THREE.Group();
      mg.position.set(mx, my, mz);
      mg.add(window.ISLE_MODELS.createNightShroom3D(1.35));
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.lanternGlow, color: 0x52e8f5, transparent: true, opacity: 0.65,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glow.scale.set(1.25, 1.25, 1); glow.position.y = 0.25; mg.add(glow);
      mg.visible = false;
      regionGroups[rId].add(mg);
      nightMushrooms.push({ id: idx, region: rId, x: mx, y: my, z: mz, group: mg, pickedToday: false });
    });

    // =========================================================================
    // WALK-IN MANOR WITH AUTHENTIC 4-STATION KITCHEN, BEDROOM & LOOM!
    // =========================================================================
    const castleCutawayMats = [];
    function makeCutawayMat(baseMat) {
      const m = baseMat.clone(); m.transparent = true; m.opacity = 1.0; castleCutawayMats.push(m); return m;
    }
    const castlePlasterCut = makeCutawayMat(plasterMat);
    const castleRoofCut = makeCutawayMat(castleRoofMat);
    const castleWindowCut = makeCutawayMat(warmWindowMat);

    const castleStations = {
      prepTable: { x: -5.8, z: -38.8, station: 'prep', label: '备菜切配台' },
      fryStove:  { x: -5.8, z: -42.0, station: 'fry',  label: '铁锅煎炒灶' },
      soupPot:   { x: -4.2, z: -45.0, station: 'soup', label: '铜釜慢炖煲' },
      bakeOven:  { x: -1.6, z: -45.0, station: 'bake', label: '红砖石窑炉' },
      bed:       { x: 4.8,  z: -42.4 },
      loom:      { x: 1.9,  z: -44.2 },
      wardrobe:  { x: 6.4,  z: -38.4 }
    };
    const castleRoofProps = [];
    const castleDoors = { leftPivot: null, rightPivot: null, open: 0 };
    const kitchenUpgradeGroups = { lv2: new THREE.Group(), lv3: new THREE.Group() };
    const kitchenRig = {
      prepPos: new THREE.Vector3(-6.4, 5.15, -38.8),
      fryPos:  new THREE.Vector3(-6.4, 5.22, -42.0),
      soupPos: new THREE.Vector3(-4.4, 5.38, -45.6),
      bakePos: new THREE.Vector3(-1.6, 5.28, -45.6),
      flameMesh: null,
      soupMesh: null,
      ovenGlow: null,
      servedDishSlot: new THREE.Group()
    };
    const loomRig = { wheelPos: new THREE.Vector3(1.35, 5.48, -45.4), wheelMesh: null };

    (function buildWalkInManor() {
      const cx = 0.0, cz = -41.8, fy = 4.24;
      const cg = new THREE.Group();

      const paverGeo = new THREE.PlaneGeometry(34.0, 17.5, 42, 26);
      paverGeo.rotateX(-Math.PI / 2);
      const pPos = paverGeo.attributes.position;
      for (let i = 0; i < pPos.count; i++) {
        const wx = -3.2 + pPos.getX(i), wz = -27.2 + pPos.getZ(i);
        pPos.setXYZ(i, wx, Math.max(4.12, getTerrainHeight(wx, wz)) + 0.03, wz);
      }
      paverGeo.computeVertexNormals();
      const terrace = new THREE.Mesh(paverGeo, warmStoneMat);
      terrace.receiveShadow = true;
      worldGroup.add(terrace);

      // Luxury Flanking Garden Lawns for spacious player building
      const gardenLawnMat = new THREE.MeshStandardMaterial({ map: PAL.textures.grass, color: 0x76b868, roughness: 0.90 });
      [[-14.2, -27.2, 10.6, 13.4], [8.9, -27.2, 9.2, 13.4]].forEach(([gx, gz, gw, gd]) => {
        const lawn = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.06, gd), gardenLawnMat);
        lawn.position.set(gx, 4.17, gz);
        lawn.receiveShadow = true;
        worldGroup.add(lawn);
      });

      // Ornate Marble Courtyard Pillars & Golden Globes + Royal Red Entrance Carpet
      const marbleMat = new THREE.MeshStandardMaterial({ color: 0xefe5d5, roughness: 0.55, metalness: 0.06 });
      const velvetMat = new THREE.MeshStandardMaterial({ color: 0x9c2841, roughness: 0.86 });
      const carpetOut = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 6.4), velvetMat);
      carpetOut.position.set(0, 4.18, -32.4); carpetOut.receiveShadow = true; worldGroup.add(carpetOut);
      [-1.78, 1.78].forEach((rx) => {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 6.4), goldMat);
        trim.position.set(rx, 4.185, -32.4); worldGroup.add(trim);
      });

      [[-19.8, -18.8], [-19.8, -35.2], [13.6, -18.8], [13.6, -35.2], [-7.6, -18.8], [4.2, -18.8]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 1.15, 10), marbleMat);
        post.position.set(px, 4.70, pz); post.castShadow = true;
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.14, 10), goldMat);
        cap.position.set(px, 5.30, pz);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), warmWindowMat);
        orb.position.set(px, 5.52, pz);
        worldGroup.add(post, cap, orb);
        colliders.push({ x: px, z: pz, r: 0.36 });
      });

      // Royal Starlight Courtyard Fountain (Centerpiece at 0, -25.4)
      const fnt = new THREE.Group();
      fnt.position.set(0, 4.15, -25.4);
      const fPool = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.56, 20), marbleMat);
      fPool.position.y = 0.28; fPool.castShadow = true; fPool.receiveShadow = true; fnt.add(fPool);
      const fRim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.12, 8, 24), goldMat);
      fRim.rotation.x = Math.PI * 0.5; fRim.position.y = 0.56; fnt.add(fRim);
      const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 0.12, 20), new THREE.MeshStandardMaterial({
        color: 0x4ccce0, emissive: new THREE.Color(0x1b6d8a), emissiveIntensity: 0.35, roughness: 0.18, transparent: true, opacity: 0.84
      }));
      fWater.position.y = 0.50; fnt.add(fWater);
      const fStem = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.44, 1.75, 12), marbleMat);
      fStem.position.y = 1.25; fnt.add(fStem);
      const fBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.42, 0.30, 16), marbleMat);
      fBowl.position.y = 1.68; fnt.add(fBowl);
      const fStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.30, 0), goldMat);
      fStar.position.y = 2.48; fnt.add(fStar);
      const dropMat = new THREE.MeshBasicMaterial({ color: 0xbef5ff, transparent: true, opacity: 0.85 });
      for (let i = 0; i < 10; i++) {
        const dm = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 6), dropMat);
        fnt.add(dm);
        fountainDrops.push({ mesh: dm, angle: (i / 10) * Math.PI * 2, phase: i * 0.62 });
      }
      worldGroup.add(fnt);
      colliders.push({ x: 0, z: -25.4, r: 2.35 });

      const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.28, 11.2), woodMat);
      floorMesh.position.set(cx, fy - 0.14, cz); floorMesh.receiveShadow = true; cg.add(floorMesh);
      const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 1.1), warmStoneMat);
      stepMesh.position.set(0, fy - 0.1, -35.8); cg.add(stepMesh);

      // Kitchen Tile Floor Zone (Left wing)
      const kitchenTile = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.03, 10.2), new THREE.MeshStandardMaterial({ color: 0xb89f84, roughness: 0.85 }));
      kitchenTile.position.set(-4.2, fy + 0.015, cz); cg.add(kitchenTile);

      const hallRug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 9.4), new THREE.MeshStandardMaterial({ color: 0xa83e53, roughness: 0.92 }));
      hallRug.position.set(0.3, fy + 0.02, cz); cg.add(hallRug);

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(16.6, 5.2, 0.45), plasterMat);
      backWall.position.set(0, fy + 2.6, -47.2); backWall.castShadow = true; cg.add(backWall);
      for(const x of [-8.2,8.2])for(const [z,w] of [[-44.5,5.4],[-37.85,3.3]]){
        const wall=new THREE.Mesh(new THREE.BoxGeometry(.4,5.2,w),plasterMat);
        wall.position.set(x,fy+2.6,z);cg.add(wall);
        colliders.push({box:true,minX:x-.2,maxX:x+.2,minZ:z-w/2,maxZ:z+w/2});
      }

      [-5.1, 5.1].forEach((wx) => {
        const fw = new THREE.Mesh(new THREE.BoxGeometry(6.3, 5.2, 0.45), castlePlasterCut);
        fw.position.set(wx, fy + 2.6, -36.3); fw.castShadow = true; cg.add(fw);
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 0.52), castleWindowCut);
        win.position.set(wx, fy + 2.8, -36.3); cg.add(win);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.7, 0.45), castlePlasterCut);
      lintel.position.set(0, fy + 4.35, -36.3); cg.add(lintel);

      // Grand Castle Entrance Archway Frame & Hinged Double Oak-and-Gold Doors
      const doorOakMat = new THREE.MeshStandardMaterial({ color: 0x6b3f28, roughness: 0.72, metalness: 0.08 });
      const doorPanelMat = new THREE.MeshStandardMaterial({ color: 0x522e1c, roughness: 0.78 });
      [-1.92, 1.92].forEach((jx) => {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.55, 0.62), marbleMat);
        jamb.position.set(jx, fy + 1.77, -36.3); jamb.castShadow = true; cg.add(jamb);
      });
      const archBeam = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.28, 0.66), marbleMat);
      archBeam.position.set(0, fy + 3.52, -36.3); cg.add(archBeam);
      const archGold = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.10, 0.70), goldMat);
      archGold.position.set(0, fy + 3.38, -36.3); cg.add(archGold);
      const buildDoorLeaf = (side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 1.78, fy, -36.3);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.74, 3.34, 0.16), doorOakMat);
        leaf.position.set(-side * 0.87, 1.67, 0); leaf.castShadow = true; pivot.add(leaf);
        [0.82, 2.38].forEach((py) => {
          const inset = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.05, 0.20), doorPanelMat);
          inset.position.set(-side * 0.87, py, 0); pivot.add(inset);
        });
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.10, 0.22), goldMat);
        band.position.set(-side * 0.87, 1.62, 0); pivot.add(band);
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 16), goldMat);
        handle.position.set(-side * 1.48, 1.48, 0.11); pivot.add(handle);
        const handleIn = handle.clone(); handleIn.position.z = -0.11; pivot.add(handleIn);
        cg.add(pivot);
        return pivot;
      };
      castleDoors.leftPivot = buildDoorLeaf(-1);
      castleDoors.rightPivot = buildDoorLeaf(1);

      // Interior Side Wing Arch Door Frames (East Study & West Workshop)
      [-8.2, 8.2].forEach((sx) => {
        [-41.78, -39.52].forEach((sz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.52, 3.25, 0.22), darkWoodMat);
          post.position.set(sx, fy + 1.62, sz); cg.add(post);
        });
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 2.52), darkWoodMat);
        topBar.position.set(sx, fy + 3.28, -40.65); cg.add(topBar);
      });

      const roofFront = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.30, 6.7), castleRoofCut);
      roofFront.position.set(0, fy + 6.4, -39.0); roofFront.rotation.x = 0.52;
      const roofBack = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.30, 6.7), castleRoofCut);
      roofBack.position.set(0, fy + 6.4, -44.6); roofBack.rotation.x = -0.52;
      cg.add(roofFront, roofBack);

      // Grand Royal Portico (Fluted Marble Colonnade, Gilded Arch Crest & Royal Banners)
      const pMarble = new THREE.MeshStandardMaterial({ color: 0xf2e8d8, roughness: 0.52, metalness: 0.06 });
      const pVelvet = new THREE.MeshStandardMaterial({ color: 0xa62642, roughness: 0.85, side: THREE.DoubleSide });
      const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.38, 2.8), pMarble);
      porticoRoof.position.set(0, fy + 4.85, -35.0); porticoRoof.castShadow = true; cg.add(porticoRoof);
      const porticoTrim = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.16, 2.95), goldMat);
      porticoTrim.position.set(0, fy + 5.10, -35.0); cg.add(porticoTrim);
      const porticoGable = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.2, 4), castleRoofCut);
      porticoGable.rotation.y = Math.PI * 0.25; porticoGable.scale.set(1.25, 1.0, 0.55);
      porticoGable.position.set(0, fy + 6.25, -35.0); cg.add(porticoGable); castleRoofProps.push(porticoGable, porticoRoof, porticoTrim);
      const crestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshStandardMaterial({
        color: 0x8beeff, emissive: new THREE.Color(0x42c2ff), emissiveIntensity: 0.72, roughness: 0.2
      }));
      crestGem.position.set(0, fy + 5.85, -33.75); cg.add(crestGem);
      [-2.9, -1.95, 1.95, 2.9].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.7, 12), pMarble);
        col.position.set(px, fy + 2.35, -34.1); col.castShadow = true; cg.add(col);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.24, 12), goldMat);
        cap.position.set(px, fy + 4.62, -34.1); cg.add(cap);
        colliders.push({ x: px, z: -34.1, r: 0.28 });
      });
      [-2.45, 2.45].forEach((bx) => {
        const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 2.4), pVelvet);
        banner.position.set(bx, fy + 3.25, -33.82); cg.add(banner);
        const bGold = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 2.4), goldMat);
        bGold.position.set(bx, fy + 3.25, -33.80); cg.add(bGold);
        const lampOrb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), warmWindowMat);
        lampOrb.position.set(bx, fy + 1.55, -33.7); cg.add(lampOrb);
      });

      // Soaring Central Palace Bell/Clock Spire & Upper Gallery (Makes the Castle Truly Majestic!)
      const spireGroup = new THREE.Group();
      spireGroup.position.set(0, fy + 7.2, -41.8);
      const upperHall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 6.2), castlePlasterCut);
      upperHall.position.y = 1.6; upperHall.castShadow = true; spireGroup.add(upperHall);
      const upperTrim = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.22, 6.5), goldMat);
      upperTrim.position.y = 3.45; spireGroup.add(upperTrim);
      const roseWin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.24, 18), warmWindowMat);
      roseWin.rotation.x = Math.PI * 0.5; roseWin.position.set(0, 1.85, 3.12); spireGroup.add(roseWin);
      const roseRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.10, 8, 24), goldMat);
      roseRing.position.set(0, 1.85, 3.20); spireGroup.add(roseRing);
      const bellTower = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.55, 4.4, 12), castlePlasterCut);
      bellTower.position.y = 5.4; bellTower.castShadow = true; spireGroup.add(bellTower);
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.65, 0.10), warmWindowMat);
        pane.position.set(Math.sin(a) * 2.32, 5.5, Math.cos(a) * 2.32); pane.rotation.y = a;
        spireGroup.add(pane);
      }
      const grandSpire = new THREE.Mesh(new THREE.ConeGeometry(2.95, 6.8, 12), blueRoofMat);
      grandSpire.position.y = 10.9; grandSpire.castShadow = true; spireGroup.add(grandSpire);
      const spireCrown = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.14, 8, 24), goldMat);
      spireCrown.rotation.x = Math.PI * 0.5; spireCrown.position.y = 7.62; spireGroup.add(spireCrown);
      const spireRod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 2.4, 8), goldMat);
      spireRod.position.y = 15.1; spireGroup.add(spireRod);
      const spireStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: 0xffe28a }));
      spireStar.position.y = 16.4; spireGroup.add(spireStar);
      const spireFlag = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.72, 0.06), pVelvet);
      spireFlag.position.set(0.95, 15.5, 0); spireGroup.add(spireFlag);
      cg.add(spireGroup); castleRoofProps.push(spireGroup);

      // Flanking Royal Corner Turrets framing the Central Palace
      [-8.3, 8.3].forEach((tx) => {
        const tur = new THREE.Group();
        tur.position.set(tx, fy, -36.1);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.56, 8.8, 12), castlePlasterCut);
        shaft.position.y = 4.4; shaft.castShadow = true; tur.add(shaft);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.22, 12), goldMat);
        band.position.y = 8.6; tur.add(band);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.88, 4.5, 12), castleRoofCut);
        cone.position.y = 11.0; cone.castShadow = true; tur.add(cone);
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), goldMat);
        finial.position.y = 13.4; tur.add(finial);
        cg.add(tur);
        colliders.push({ x: tx, z: -36.1, r: 1.52 });
      });

      // Luxury Hall Crystal Chandelier inside the Grand Manor
      const chand = new THREE.Group();
      chand.position.set(0.3, fy + 4.25, -41.5);
      chand.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 8), goldMat));
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 8, 24), goldMat);
      cRing.rotation.x = Math.PI * 0.5; cRing.position.y = -0.55; chand.add(cRing);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const cndl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), warmWindowMat);
        cndl.position.set(Math.cos(a) * 0.95, -0.42, Math.sin(a) * 0.95); chand.add(cndl);
      }
      cg.add(chand);

      // --- AUTHENTIC 4-STATION MANOR KITCHEN (Left Wing) ---
      const brickMat = new THREE.MeshStandardMaterial({ color: 0x994f42, roughness: 0.86 });
      const copperMat = new THREE.MeshStandardMaterial({ color: 0xcf753e, roughness: 0.36, metalness: 0.56 });

      // Station 1: Prep Cutting Counter + Flour Sack + Egg Basket + Veggie Crate (x=-6.8, z=-38.8)
      const prepCounter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.88, 1.9), woodMat);
      prepCounter.position.set(-6.9, fy + 0.44, -38.8); prepCounter.castShadow = true; cg.add(prepCounter);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.92), new THREE.MeshStandardMaterial({ color: 0xd9b786, roughness: 0.78 }));
      board.position.set(-6.75, fy + 0.91, -38.8); cg.add(board);
      const flourProp = window.ISLE_MODELS.createFlour3D(1.0);
      flourProp.position.set(-7.15, fy + 1.02, -37.9); cg.add(flourProp);
      const eggProp = window.ISLE_MODELS.createEgg3D(1.05);
      eggProp.position.set(-6.8, fy + 0.98, -39.65); cg.add(eggProp);

      // Station 2: Iron Skillet Frying Range (x=-6.9, z=-42.2)
      const fryRange = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.90, 1.8), brickMat);
      fryRange.position.set(-6.9, fy + 0.45, -42.2); fryRange.castShadow = true; cg.add(fryRange);
      const skillet = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.12, 16), ironMat);
      skillet.position.set(-6.75, fy + 0.98, -42.0); cg.add(skillet);
      const skilletHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 6), ironMat);
      skilletHandle.rotation.z = Math.PI * 0.5; skilletHandle.position.set(-6.2, fy + 1.0, -42.0); cg.add(skilletHandle);
      const burnerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.28, 8), new THREE.MeshBasicMaterial({ color: 0xff852e }));
      burnerFlame.position.set(-6.75, fy + 0.92, -42.0); cg.add(burnerFlame);
      kitchenRig.flameMesh = burnerFlame;

      // Station 3: Copper Soup Stockpot Hearth (x=-4.6, z=-45.8)
      const soupHearth = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.94, 1.45), brickMat);
      soupHearth.position.set(-4.6, fy + 0.47, -45.8); cg.add(soupHearth);
      const stockPot = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.44, 16), copperMat);
      stockPot.position.set(-4.6, fy + 1.15, -45.7); stockPot.castShadow = true; cg.add(stockPot);
      const soupSurface = new THREE.Mesh(
        new THREE.CylinderGeometry(0.41, 0.41, 0.04, 16),
        new THREE.MeshStandardMaterial({ color: 0xf0be54, emissive: new THREE.Color(0xd9801c), emissiveIntensity: 0.35, roughness: 0.25 })
      );
      soupSurface.position.set(-4.6, fy + 1.35, -45.7); cg.add(soupSurface);
      kitchenRig.soupMesh = soupSurface;

      // Station 4: Brick Wood-Fired Baking Oven (x=-1.8, z=-45.8)
      const ovenBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 1.55), brickMat);
      ovenBase.position.set(-1.8, fy + 0.58, -45.8); cg.add(ovenBase);
      const ovenDome = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 1.35, 14, 1, false, 0, Math.PI), brickMat);
      ovenDome.rotation.z = Math.PI * 0.5; ovenDome.rotation.y = Math.PI * 0.5;
      ovenDome.position.set(-1.8, fy + 1.15, -45.8); cg.add(ovenDome);
      const ovenMouth = new THREE.Mesh(
        new THREE.CircleGeometry(0.46, 12, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xff9a3c, emissive: new THREE.Color(0xe66519), emissiveIntensity: 0.95 })
      );
      ovenMouth.position.set(-1.8, fy + 1.18, -45.01); cg.add(ovenMouth);
      kitchenRig.ovenGlow = ovenMouth;
      const chimPos = new THREE.Vector3(-1.8, fy + 6.8, -46.0);
      chimneyEmitters.push(chimPos);

      // Center Serving Island Counter
      const serveIsland = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.86, 1.1), woodMat);
      serveIsland.position.set(-3.4, fy + 0.43, -38.6); serveIsland.castShadow = true; cg.add(serveIsland);colliders.push({box:true,minX:-4.38,maxX:-2.42,minZ:-39.15,maxZ:-38.05});
      kitchenRig.servedDishSlot.position.set(-3.4, fy + 0.88, -38.6);
      kitchenRig.servedDishSlot.add(window.ISLE_MODELS.createDish3D('dish_berry_pancake', 0.95));
      cg.add(kitchenRig.servedDishSlot);

      // Kitchen Level 2 & Level 3 Gilded 3D Upgrades (visible when player upgrades the kitchen!)
      kitchenUpgradeGroups.lv2.visible = false;
      kitchenUpgradeGroups.lv3.visible = false;
      const rackBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.08), goldMat);
      rackBar.position.set(-3.4, fy + 2.85, -38.6); kitchenUpgradeGroups.lv2.add(rackBar);
      [-0.75, 0, 0.75].forEach((ox) => {
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.06, 12), copperMat);
        pan.rotation.x = Math.PI * 0.5; pan.position.set(-3.4 + ox, fy + 2.52, -38.6);
        kitchenUpgradeGroups.lv2.add(pan);
      });
      const kTrim1 = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.98), goldMat);
      kTrim1.position.set(-6.9, fy + 0.90, -38.8); kitchenUpgradeGroups.lv2.add(kTrim1);
      const kTrim2 = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.08, 1.88), goldMat);
      kTrim2.position.set(-6.9, fy + 0.91, -42.2); kitchenUpgradeGroups.lv2.add(kTrim2);
      const royalArch = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.09, 8, 22, Math.PI), goldMat);
      royalArch.position.set(-3.2, fy + 2.25, -45.5); kitchenUpgradeGroups.lv3.add(royalArch);
      [-4.6, -1.8].forEach((cx) => {
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: 0xffe488 }));
        gem.position.set(cx, fy + 2.35, -45.5); kitchenUpgradeGroups.lv3.add(gem);
      });
      const islandTrim = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 1.20), goldMat);
      islandTrim.position.set(-3.4, fy + 0.87, -38.6); kitchenUpgradeGroups.lv3.add(islandTrim);
      cg.add(kitchenUpgradeGroups.lv2, kitchenUpgradeGroups.lv3);

      const kitchenLight = new THREE.PointLight(0xf5a851, 1.45, 11.0, 1.5);
      kitchenLight.position.set(-4.4, fy + 3.0, -42.2); cg.add(kitchenLight);

      // --- BEDROOM & TAILOR LOOM (Right Wing) ---
      const bedGroup = new THREE.Group();
      bedGroup.position.set(5.2, fy, -43.4);
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.52, 3.3), woodMat); bedFrame.position.y = 0.26; bedGroup.add(bedFrame);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.32, 3.05), new THREE.MeshStandardMaterial({ color: 0xe6ddd3, roughness: 0.92 }));
      mattress.position.y = 0.62; bedGroup.add(mattress);
      const quilt = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.34, 2.15), new THREE.MeshStandardMaterial({ color: 0xd97b96, roughness: 0.9 }));
      quilt.position.set(0, 0.65, 0.46); bedGroup.add(quilt);
      cg.add(bedGroup);

      const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.45, 1.85), woodMat);
      wardrobe.position.set(7.1, fy + 1.22, -38.6); wardrobe.castShadow = true; cg.add(wardrobe);

      const loomGroup = new THREE.Group();
      loomGroup.position.set(1.8, fy, -45.4);
      const loomTable = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.82, 1.0), woodMat); loomTable.position.y = 0.41; loomGroup.add(loomTable);
      const spinWheel = new THREE.Group();
      spinWheel.position.set(-0.45, 1.25, 0);
      spinWheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 18), goldMat));
      for (let spk = 0; spk < 6; spk++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.82, 6), goldMat);
        bar.rotation.z = (spk / 6) * Math.PI; spinWheel.add(bar);
      }
      loomGroup.add(spinWheel);
      loomRig.wheelMesh = spinWheel;
      cg.add(loomGroup);

      const bedroomLight = new THREE.PointLight(0xf2ad7e, 1.3, 11.0, 1.5);
      bedroomLight.position.set(4.5, fy + 3.0, -41.5); cg.add(bedroomLight);
      worldGroup.add(cg);

      colliders.push({ box: true, minX: -8.6, maxX: 8.6, minZ: -47.7, maxZ: -46.8 });

      colliders.push({ box: true, minX: -8.6, maxX: -1.85, minZ: -36.7, maxZ: -35.9 });
      colliders.push({ box: true, minX: 1.85, maxX: 8.6, minZ: -36.7, maxZ: -35.9 });
      colliders.push({ box: true, minX: -7.7, maxX: -6.1, minZ:-43.1,maxZ:-41.3 });
      colliders.push({box:true,minX:-7.7,maxX:-6.1,minZ:-39.75,maxZ:-37.82 });
      colliders.push({ box: true, minX: -5.9, maxX: -0.6, minZ: -46.6, maxZ: -44.9 });
      colliders.push({ box: true, minX: 3.8, maxX: 6.7, minZ: -45.1, maxZ: -41.7 });
      colliders.push({ box: true, minX: 6.45, maxX: 7.75, minZ: -39.6, maxZ: -37.6 });
      colliders.push({ box: true, minX: 0.70, maxX: 2.90, minZ: -45.95, maxZ: -44.85 });
      colliders.push({ box: true, minX: 5.15, maxX: 6.85, minZ: -32.85, maxZ: -31.55 });
    })();

    // =========================================================================
    // REGION 4: GRAND STARGAZING LIGHTHOUSE & FUTURE EXPANSION MIST COMPASS!
    // =========================================================================
    const lhX = 30.5, lhZ = -34.5, lhY = getTerrainHeight(lhX, lhZ) - 0.08;
    const lhGroup = new THREE.Group();
    lhGroup.position.set(lhX, lhY, lhZ);
    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.95, 2.2, 14), stoneMat); lhBase.position.y = 1.1; lhGroup.add(lhBase);
    const lhTower = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.48, 7.6, 14), plasterMat); lhTower.position.y = 5.9; lhTower.castShadow = true; lhGroup.add(lhTower);
    const lhStripe = new THREE.Mesh(new THREE.CylinderGeometry(1.19, 1.30, 2.1, 14), new THREE.MeshStandardMaterial({ color: 0xbf4d4d, roughness: 0.82 }));
    lhStripe.position.y = 6.2; lhGroup.add(lhStripe);
    const lhRoomMat = new THREE.MeshStandardMaterial({ color: 0x7d8a9e, emissive: new THREE.Color(0xe6952e), emissiveIntensity: 0.15, roughness: 0.3 });
    const lhRoom = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 1.5, 12), lhRoomMat); lhRoom.position.y = 10.6; lhGroup.add(lhRoom);
    const lhDome = new THREE.Mesh(new THREE.ConeGeometry(1.22, 1.35, 14), castleRoofMat); lhDome.position.y = 12.0; lhGroup.add(lhDome);
    const lighthouseGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.lanternGlow, color: 0xffc85e, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    lighthouseGlow.scale.set(7.2, 7.2, 1); lighthouseGlow.position.y = 10.6; lhGroup.add(lighthouseGlow);

    // Sweeping Starlight Searchlight Beam (Activates when Grand Lighthouse is restored!)
    const lighthouseBeam = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 24.0, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd275, transparent: true, opacity: 0.18, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    lighthouseBeam.rotation.z = Math.PI * 0.46;
    lighthouseBeam.position.set(11.5, 9.6, 0);
    const beamPivot = new THREE.Group();
    beamPivot.visible = false;
    beamPivot.add(lighthouseBeam);
    lhGroup.add(beamPivot);

    worldGroup.add(lhGroup);
    colliders.push({ x: lhX, z: lhZ, r: 2.1 });

    // Distant Mist Horizon Compass (Teasing Future Updates: 翡翠温泉秘境 · 苍穹浮空城!)
    const futureHorizonBeacon = (function buildFutureCompass() {
      const fx = 34.2, fz = -38.8, fy = getTerrainHeight(fx, fz);
      const fg = new THREE.Group();
      fg.position.set(fx, fy, fz);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.9, 8), warmStoneMat);
      plinth.position.y = 0.45; fg.add(plinth);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({
        color: 0x62d4f5, emissive: new THREE.Color(0x3195c4), emissiveIntensity: 0.65
      }));
      orb.position.y = 1.35; fg.add(orb);
      regionGroups.region_lighthouse.add(fg);
      return { x: fx, y: fy, z: fz, orb };
    })();

    // Cozy Resident Cottages across all 4 core regions (so islanders have real homes!)
    const residentHomes = [];
    function createCottage(x, z, rotY, w, d, h, parentGrp, customY, useRoofMat, regionId) {
      const g = new THREE.Group();
      const y = (typeof customY === 'number' ? customY : getTerrainHeight(x, z)) - 0.08;
      g.position.set(x, y, z);
      g.rotation.y = rotY;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 1.35, d + 0.3), stoneMat);
      plinth.position.y = -0.12; plinth.receiveShadow = true; g.add(plinth);
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plasterMat);
      body.position.y = 0.5 + h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const roofH = h * 0.72, overhang = 0.55;
      const slopeLen = Math.hypot(w * 0.5 + overhang, roofH);
      const slopeAng = Math.atan2(roofH, w * 0.5 + overhang);
      const rMat = useRoofMat || roofMat;
      [-1, 1].forEach((side) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.18, d + overhang * 1.5), rMat);
        panel.position.set(side * (w * 0.5 + overhang) * 0.5, 0.5 + h + roofH * 0.46, 0);
        panel.rotation.z = -side * slopeAng; panel.castShadow = true; g.add(panel);
      });
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.16), warmWindowMat);
      win.position.set(0, 0.5 + h * 0.52, d * 0.5 + 0.03); g.add(win);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 0.92), woodMat);
      door.position.set(w * 0.5 + 0.02, 0.5 + 0.78, -d * 0.22); g.add(door);
      const chim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.35, 0.48), stoneMat);
      chim.position.set(-w * 0.26, 0.5 + h + roofH * 0.65, -d * 0.22); g.add(chim);
      (parentGrp || worldGroup).add(g);
      const doorX = x + Math.cos(rotY) * (w * 0.5 + 1.15);
      const doorZ = z - Math.sin(rotY) * (w * 0.5 + 1.15);
      residentHomes.push({ region: regionId || 'region_home', x, z, doorX, doorZ });
      colliders.push({ x, z, r: Math.max(w, d) * 0.59, region: regionId || 'region_home' });
    }
    // Region 1 (Home) Cottages
    createCottage(-7.2, 26.2, 0.14, 3.8, 4.0, 2.6, worldGroup, null, roofMat, 'region_home');
    createCottage(-8.8, 1.8, 0.36, 4.2, 4.4, 2.75, worldGroup, null, roofMat, 'region_home');
    createCottage(6.8, -4.5, -0.42, 3.8, 4.0, 2.55, worldGroup, null, castleRoofMat, 'region_home');
    createCottage(-11.4, 36.2, 0.25, 3.4, 3.6, 2.4, worldGroup, null, blueRoofMat, 'region_home');
    // Region 2 (Forest Grove) Resident Cottages
    createCottage(-21.6, 17.6, -0.45, 3.5, 3.6, 2.45, regionGroups.region_grove, null, roofMat, 'region_grove');
    createCottage(-31.2, -6.4, 0.52, 3.4, 3.6, 2.45, regionGroups.region_grove, null, castleRoofMat, 'region_grove');
    // Region 3 (Ancient Harbor) Seaside Resident Houses
    createCottage(22.4, 36.2, -0.35, 3.0, 3.0, 2.35, regionGroups.region_harbor, HARBOR_ISLE.cy, blueRoofMat, 'region_harbor');
    createCottage(33.6, 37.4, -1.15, 3.0, 3.0, 2.35, regionGroups.region_harbor, HARBOR_ISLE.cy, blueRoofMat, 'region_harbor');
    // Region 4 (Lighthouse Ridge) Alpine Cottages
    createCottage(24.0, -35.6, 0.45, 3.2, 3.3, 2.4, regionGroups.region_lighthouse, null, blueRoofMat, 'region_lighthouse');
    createCottage(35.0, -31.0, -0.75, 3.2, 3.3, 2.4, regionGroups.region_lighthouse, null, castleRoofMat, 'region_lighthouse');

    // Sakura & Pine Trees
    function addCherryBlossomTree(x, z, scale, customY, parentGrp) {
      const y = (typeof customY === 'number' ? customY : getTerrainHeight(x, z)) - 0.08;
      const tg = new THREE.Group();
      tg.position.set(x, y, z);
      tg.scale.setScalar(scale);

      const treeSakuraMat = new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.86, emissive: new THREE.Color(0x4a1930), emissiveIntensity: 0.14,
        transparent: true, opacity: 1.0
      });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.5, 10), trunkMat);
      trunk.position.set(0, 1.2, 0); trunk.rotation.z = -0.09; trunk.castShadow = true; tg.add(trunk);

      const puffs = [
        [0, 3.7, 0, 1.44], [-1.0, 3.3, 0.4, 1.12], [1.02, 3.35, 0.3, 1.1],
        [0.25, 3.4, -0.92, 1.15], [-0.72, 3.45, -0.78, 1.05], [-0.2, 3.18, 1.0, 1.05]
      ];
      const topPink = new THREE.Color('#f7b5cd'), midPink = new THREE.Color('#eb7ca4'), deepPink = new THREE.Color('#c2517b'), cTmp = new THREE.Color();
      puffs.forEach(([px, py, pz, pr]) => {
        const pGeo = new THREE.SphereGeometry(pr, 12, 9);
        const pos = pGeo.attributes.position;
        const cols = new Float32Array(pos.count * 3);
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
          pos.setXYZ(i, vx * 1.08, vy * 0.85, vz * 1.08);
          const ny = THREE.MathUtils.clamp((vy / pr) * 0.5 + 0.5, 0, 1);
          if (ny > 0.5) cTmp.copy(midPink).lerp(topPink, (ny - 0.5) * 2.0);
          else cTmp.copy(deepPink).lerp(midPink, ny * 2.0);
          cols[i * 3] = cTmp.r; cols[i * 3 + 1] = cTmp.g; cols[i * 3 + 2] = cTmp.b;
        }
        pGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
        pGeo.computeVertexNormals();
        const puff = new THREE.Mesh(pGeo, treeSakuraMat);
        puff.position.set(px, py, pz); puff.castShadow = true; tg.add(puff);
      });

      (parentGrp || worldGroup).add(tg);
      if (!parentGrp || parentGrp === worldGroup) {
        colliders.push({ x, z, r: 0.62 * scale });
        blossomCenters.push(new THREE.Vector3(x, y + 1.8 * scale, z));
      }
      canopyGroups.push({ center: new THREE.Vector3(x, y + 3.4 * scale, z), radius: 2.7 * scale, mat: treeSakuraMat });
      return tg;
    }

    const pineMats = [
      new THREE.MeshStandardMaterial({ color: 0x2d634c, roughness: 0.88 }),
      new THREE.MeshStandardMaterial({ color: 0x37755a, roughness: 0.88 }),
      new THREE.MeshStandardMaterial({ color: 0x24523f, roughness: 0.88 })
    ];
    function addPineTree(x, z, scale, toneIdx) {
      const y = getTerrainHeight(x, z) - 0.1;
      const pg = new THREE.Group();
      pg.position.set(x, y, z); pg.scale.setScalar(scale);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 1.4, 7), trunkMat);
      trunk.position.y = 0.7; pg.add(trunk);
      const mat = pineMats[toneIdx % pineMats.length];
      for (let tier = 0; tier < 4; tier++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.48 - tier * 0.28, 1.55 - tier * 0.15, 9), mat);
        cone.position.y = 1.55 + tier * 0.92; cone.castShadow = true; pg.add(cone);
      }
      worldGroup.add(pg);
      colliders.push({ x, z, r: 0.58 * scale });
    }

    [
      [-5.6, 19.2, 1.18], [-6.5, 13.2, 1.1], [4.6, 14.5, 0.95],
      [-5.5, -2.5, 1.12], [4.5, -9.2, 0.98], [-11.5, -17.0, 1.10],
      [-21.8, -27.5, 1.12], [15.4, -27.5, 1.08]
    ].forEach(([tx, tz, ts]) => addCherryBlossomTree(tx, tz, ts));

    [
      [-13.5, 41.0, 1.2], [-22.5, 38.0, 1.3], [-35.5, 14.0, 1.35], [-36.5, 4.0, 1.4],
      [-35.0, -5.0, 1.35], [-23.4, -19.5, 1.3], [-23.6, -35.5, 1.3],
      [-11.5, -49.5, 1.35], [0, -51.0, 1.4], [11.5, -49.5, 1.35], [18.8, -49.0, 1.2]
    ].forEach(([px, pz, ps], i) => addPineTree(px, pz, ps, i));

    // Street Lanterns across regions
    function addStreetLantern(def, parentGrp) {
      const y = typeof def.y === 'number' ? def.y : (def.onDock ? 0.62 : getTerrainHeight(def.x, def.z));
      const lg = new THREE.Group();
      lg.position.set(def.x, y, def.z);
      lg.rotation.y = def.rotY || 0;
      if (!def.isCustom) colliders.push({ x: def.x, z: def.z, r: 0.24, region: def.region || 'region_home' });

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.75, 0.22), woodMat);
      post.position.y = 1.35; post.castShadow = true; lg.add(post);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.16), woodMat);
      arm.position.set(0.38, 2.62, 0); lg.add(arm);

      const hangGroup = new THREE.Group();
      hangGroup.position.set(0.74, 2.52, 0); lg.add(hangGroup);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 6), ironMat);
      cap.position.y = -0.3; hangGroup.add(cap);

      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x6f7e94, emissive: new THREE.Color(0x000000), emissiveIntensity: 0.0,
        roughness: 0.28, transparent: true, opacity: 0.88
      });
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.38, 6), glassMat);
      glass.position.y = -0.52; hangGroup.add(glass);

      const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.lanternGlow, color: 0xffb84d, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glowSprite.scale.set(2.4, 2.4, 1); glowSprite.position.y = -0.52; hangGroup.add(glowSprite);

      const unlitSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: PAL.textures.unlitGlow, color: 0x99c8ff, transparent: true, opacity: 0.45,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      unlitSprite.scale.set(1.25, 1.25, 1); unlitSprite.position.y = -0.52; hangGroup.add(unlitSprite);

      const headWorld = new THREE.Vector3(0.74, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), def.rotY || 0);
      const gx = def.x + headWorld.x, gz = def.z + headWorld.z;
      const poolMat = new THREE.MeshBasicMaterial({
        map: PAL.textures.lanternGlow, color: 0xffaa44, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const poolMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 4.0), poolMat);
      poolMesh.rotation.x = -Math.PI / 2; poolMesh.position.set(gx, y + 0.05, gz);
      const rId = def.region || 'region_home';
      const grp = parentGrp || regionGroups[rId];
      grp.add(poolMesh, lg);

      const lanObj = {
        id: lanterns.length + 1,
        region: rId,
        name: def.name || '引航星灯',
        x: def.x, y, z: def.z,
        group: lg, poolMesh,
        lightPos: new THREE.Vector3(gx, y + 2.0, gz),
        lit: !!def.preLit,
        oil: def.oil || 0,
        hangGroup, glassMat, glowSprite, unlitSprite, poolMat,
        phase: (lanterns.length + 1) * 1.37,
        isCustom: !!def.isCustom
      };
      lanterns.push(lanObj);
      return lanObj;
    }

    [
      { name: '菜园灯', region: 'region_home', x: -1.2, z: 33.4, rotY: 0.3, preLit: true, oil: 0.9 },
      { name: '樱途灯', region: 'region_home', x: 2.05, z: 23.2, rotY: -Math.PI * 0.78, preLit: true, oil: 0.85 },
      { name: '栈桥灯', region: 'region_home', x: 19.6, z: 13.6, rotY: 0, preLit: false, oil: 0.0, onDock: true },
      { name: '浅滩灯', region: 'region_home', x: 9.8,  z: 27.6, rotY: -1.5, preLit: false, oil: 0.0 },
      { name: '工坊灯', region: 'region_home', x: 3.1,  z: 6.5,  rotY: -2.4, preLit: true, oil: 0.8 },
      { name: '庄园前灯', region: 'region_home', x: -2.4, z: -34.5, rotY: 0.4, preLit: false, oil: 0.0 },
      { name: '水田灯', region: 'region_grove', x: -22.8, z: 10.5, rotY: 0.4, preLit: false, oil: 0.0 },
      { name: '牧场灯', region: 'region_grove', x: -29.2, z: 4.5,  rotY: 1.2, preLit: false, oil: 0.0 },
      { name: '水族馆灯', region: 'region_harbor', x: 24.5, z: 35.0, y: HARBOR_ISLE.cy, rotY: 0.6, preLit: false, oil: 0.0 },
      { name: '酒馆夜市灯', region: 'region_harbor', x: 31.8, z: 33.5, y: HARBOR_ISLE.cy, rotY: -1.2, preLit: false, oil: 0.0 },
      { name: '矿脉灯', region: 'region_lighthouse', x: 25.8, z: -29.5, rotY: 0.5, preLit: false, oil: 0.0 },
      { name: '灯塔引航灯', region: 'region_lighthouse', x: 27.2, z: -33.8, rotY: 0.8, preLit: false, oil: 0.0 }
    ].forEach((d) => addStreetLantern(d));

    const pointLightPool = [];
    for (let i = 0; i < 8; i++) {
      const pl = new THREE.PointLight(0xffad48, 0, 12.0, 1.6);
      worldGroup.add(pl);
      pointLightPool.push(pl);
    }

    // Resource Nodes (Wood, Amethyst Crystal Ore, Sea Pearls) across Regions
    const woodNodes = [];
    function addWoodNode(wx, wy, wz, regionId) {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.65, 10), trunkMat);
      stump.position.y = 0.32; stump.castShadow = true; wg.add(stump);
      const topRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 10), woodMat);
      topRing.position.y = 0.64; wg.add(topRing);
      const logSide = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.88, 8), trunkMat);
      logSide.rotation.z = Math.PI * 0.46; logSide.position.set(0.32, 0.22, 0.25); logSide.castShadow = true; wg.add(logSide);
      regionGroups[regionId].add(wg);
      const obj = { id: woodNodes.length, region: regionId, x: wx, y: wy, z: wz, group: wg, hp: 2, maxHp: 2, respawn: 0, bounce: 0 };
      woodNodes.push(obj);
      return obj;
    }
    [
      [-9.6, 28.5, 'region_home'], [3.6, 31.8, 'region_home'], [-8.4, 15.8, 'region_home'],
      [-5.2, 4.2, 'region_home'], [5.4, -12.5, 'region_home'],
      [-21.8, 15.5, 'region_grove'], [-31.0, 0.5, 'region_grove'], [-25.5, -10.5, 'region_grove']
    ].forEach(([wx, wz, rId]) => addWoodNode(wx, getTerrainHeight(wx, wz), wz, rId));

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xb068f7, emissive: new THREE.Color(0x7032d9), emissiveIntensity: 0.55,
      roughness: 0.24, metalness: 0.22, flatShading: true
    });
    const oreNodes = [];
    function addOreNode(ox, oy, oz, regionId) {
      const og = new THREE.Group();
      og.position.set(ox, oy, oz);
      const rockBase = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), stoneMat);
      rockBase.scale.y = 0.62; rockBase.position.y = 0.20; og.add(rockBase);
      [[0, 0.52, 0, 0.22, 0.75, 0.08], [-0.22, 0.42, 0.14, 0.16, 0.55, -0.35], [0.24, 0.40, -0.12, 0.15, 0.52, 0.38]].forEach(([cx, cy, cz, cr, ch, tilt]) => {
        const shard = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 6), crystalMat);
        shard.position.set(cx, cy, cz); shard.rotation.z = tilt; shard.castShadow = true; og.add(shard);
      });
      regionGroups[regionId].add(og);
      const obj = { id: oreNodes.length, region: regionId, x: ox, y: oy, z: oz, group: og, hp: 2, maxHp: 2, respawn: 0, bounce: 0 };
      oreNodes.push(obj);
      return obj;
    }
    [
      [5.5, -2.5, 'region_home'], [-10.5, -4.5, 'region_home'],
      [-32.5, -2.2, 'region_grove'], [-26.8, -11.5, 'region_grove'],
      [25.2, -31.8, 'region_lighthouse'], [27.5, -36.5, 'region_lighthouse'],
      [33.2, -31.5, 'region_lighthouse'], [32.0, -37.2, 'region_lighthouse']
    ].forEach(([ox, oz, rId]) => addOreNode(ox, getTerrainHeight(ox, oz), oz, rId));

    const pearlNodes = [];
    function addPearlNode(px, py, pz, regionId) {
      const pg = new THREE.Group();
      pg.position.set(px, py, pz);
      pg.add(window.ISLE_MODELS.createPearl3D(1.75));
      regionGroups[regionId].add(pg);
      const obj = { id: pearlNodes.length, region: regionId, x: px, y: py, z: pz, group: pg, ready: true, respawn: 0 };
      pearlNodes.push(obj);
      return obj;
    }
    [
      [13.8, 29.8, 'region_home'],
      [36.5, 38.2, 'region_harbor'], [23.8, 38.8, 'region_harbor'],
      [26.2, -26.5, 'region_lighthouse'], [34.5, -35.0, 'region_lighthouse']
    ].forEach(([px, pz, rId]) => {
      const py = rId === 'region_harbor' ? HARBOR_ISLE.cy : Math.max(0.2, getTerrainHeight(px, pz));
      addPearlNode(px, py, pz, rId);
    });

    // Ground road coins intentionally removed in v8 for realistic economy (collectibles array retained for save compatibility).

    // =========================================================================
    // 3 PROGRESSIVE REGION EXPANSION GATES / BEACON SIGNPOSTS!
    // =========================================================================
    function makeExpansionSignpost(x, z, rotY, themeHex) {
      const sy = Math.max(0.6, getTerrainHeight(x, z));
      const sg = new THREE.Group();
      sg.position.set(x, sy, z);
      sg.rotation.y = rotY || 0;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 8), darkWoodMat);
      p.position.y = 0.67; sg.add(p);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.66, 0.12), woodMat);
      board.position.y = 1.22; board.castShadow = true; sg.add(board);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), new THREE.MeshStandardMaterial({
        color: themeHex, emissive: new THREE.Color(themeHex), emissiveIntensity: 0.68, roughness: 0.25
      }));
      crystal.position.y = 1.92; sg.add(crystal);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.75, 1.0, 26),
        new THREE.MeshBasicMaterial({ color: themeHex, transparent: true, opacity: 0.68, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ring.rotation.x = -Math.PI * 0.5; ring.position.y = 0.06; sg.add(ring);
      worldGroup.add(sg);
      return { group: sg, crystal, ring, x, y: sy, z };
    }

    const regionGates = {
      region_grove: {
        id: 'region_grove',
        sign: makeExpansionSignpost(-12.2, 6.0, Math.PI * 0.5, 0x5ce6a0)
      },
      region_harbor: {
        id: 'region_harbor',
        sign: makeExpansionSignpost(14.5, 27.6, -0.7, 0x5cc8ff)
      },
      region_lighthouse: {
        id: 'region_lighthouse',
        sign: makeExpansionSignpost(7.8, -15.6, -0.8, 0xd488ff)
      }
    };

    function setRegionUnlocked(regionId, unlocked, animateRise) {
      if (!regionGroups[regionId]) return false;
      regionFlags[regionId] = !!unlocked;
      const grp = regionGroups[regionId];
      grp.visible = !!unlocked;
      if (regionGates[regionId]) {
        regionGates[regionId].sign.group.visible = !unlocked;
      }
      farmPlots.forEach((pl) => { if (pl.region === regionId) pl.active = !!unlocked; });
      if (unlocked && animateRise && grp !== worldGroup) {
        let t = 0;
        grp.position.y = -4.5;
        const step = () => {
          t = Math.min(1, t + 0.045);
          const ease = 1 - Math.pow(1 - t, 3);
          grp.position.y = (1 - ease) * -4.5;
          if (t < 1) requestAnimationFrame(step);
          else grp.position.y = 0;
        };
        requestAnimationFrame(step);
      }
      return true;
    }

    function setLighthouseRestored(restored) {
      beamPivot.visible = !!restored;
      lhRoomMat.color.setHex(restored ? 0xffe08a : 0x7d8a9e);
      lhRoomMat.emissiveIntensity = restored ? 1.35 : 0.15;
      lighthouseGlow.material.opacity = restored ? 0.85 : 0.25;
    }

    // HOMESTEAD SANDBOX BUILDABLES [F]
    function placeSandboxObject(kind, x, z, rotY) {
      const y = getWalkHeight(x, z);
      let ref = null, group = null;
      if (kind === 'plot') {
        ref = addFarmPlot(x, y, z, 'dryland', null, 0, 'region_home');
        group = ref.group;
      } else if (kind === 'sprinkler') {
        group = window.ISLE_MODELS.createSprinklerTower3D(1.0);
        group.position.set(x, y, z);
        worldGroup.add(group);
        ref = { x, y, z, group, timer: 0.4, active: true };
        sprinklerTowers.push(ref);
      } else if (kind === 'lantern') {
        ref = addStreetLantern({ name: '庭院星灯', region: 'region_home', x, y, z, rotY: rotY || 0, preLit: true, oil: 1.0, isCustom: true }, worldGroup);
        group = ref.group;
      } else if (kind === 'bench') {
        group = window.ISLE_MODELS.createBench3D(1.0);
        group.position.set(x, y, z);
        worldGroup.add(group);
        ref = { x, y, z, group };
        benches.push(ref);
      } else if (kind === 'firework') {
        group = window.ISLE_MODELS.createFireworkTube3D(1.0);
        group.position.set(x, y, z);
        worldGroup.add(group);
        ref = { x, y, z, group, active: true };
        fireworkTubes.push(ref);
      } else if (kind === 'sakura') {
        group = addCherryBlossomTree(x, z, 0.92, y, worldGroup);
        ref = { group };
      } else if (kind === 'heater') {
        group = window.ISLE_MODELS.createHeater3D(1.0);
        group.position.set(x, y, z);
        worldGroup.add(group);
        ref = { x, y, z, group, active: true };
        heaters.push(ref);
      } else if (kind === 'swing') {
        group = window.ISLE_MODELS.createSwing3D(1.0);
        group.position.set(x, y, z);
        worldGroup.add(group);
        ref = { x, y, z, group };
        swings.push(ref);
      } else if (kind === 'turret') {
        group = window.ISLE_MODELS.createTurret3D(1.0);
        group.position.set(x, y, z);
        worldGroup.add(group);
        ref = { x, y, z, group, cd: 0, active: true };
        turrets.push(ref);
      } else if (kind === 'observatory') {
        group = window.ISLE_MODELS.createObservatory3D(1.0);
        group.position.set(x, y, z);
        worldGroup.add(group);
        ref = { x, y, z, group, active: true };
        observatories.push(ref);
      } else if (kind === 'arch') {
        group = window.ISLE_MODELS.createArch3D(1.0);
        group.position.set(x, y, z);
        worldGroup.add(group);
        ref = { x, y, z, group };
      }
      if (!group) return null;
      group.rotation.y = rotY || 0;
      const colR = { heater: 0.72, turret: 0.68, observatory: 1.28, sprinkler: 0.42, lantern: 0.28, firework: 0.38 }[kind] || 0;
      let col = null;
      if (colR > 0) { col = { x, z, r: colR }; colliders.push(col); }
      const entry = { kind, x, y, z, rotY: rotY || 0, group, ref, col, damaged: false, dmgMark: null };
      placedSandboxItems.push(entry);
      return entry;
    }

    function setSandboxDamaged(entry, isDamaged) {
      if (!entry || !entry.group) return;
      entry.damaged = !!isDamaged;
      entry.group.rotation.z = entry.damaged ? 0.24 : 0;
      if (entry.ref && typeof entry.ref.active === 'boolean') entry.ref.active = !entry.damaged;
      if (entry.damaged && !entry.dmgMark) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: PAL.textures.lanternGlow, color: 0xff7052, transparent: true, opacity: 0.78,
          blending: THREE.AdditiveBlending, depthWrite: false
        }));
        sp.scale.set(1.25, 1.25, 1);
        sp.position.set(0, 1.35, 0);
        entry.group.add(sp);
        entry.dmgMark = sp;
      } else if (!entry.damaged && entry.dmgMark) {
        entry.group.remove(entry.dmgMark);
        entry.dmgMark.material.dispose();
        entry.dmgMark = null;
      }
    }

    function removeNearestSandboxObject(x, z, maxDist) {
      let bestIdx = -1, bestD = maxDist || 2.8;
      for (let i = 0; i < placedSandboxItems.length; i++) {
        const it = placedSandboxItems[i];
        const d = Math.hypot(it.x - x, it.z - z);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      if (bestIdx < 0) return null;
      const removed = placedSandboxItems.splice(bestIdx, 1)[0];
      removed.group.removeFromParent();
      if (removed.ref && removed.ref.poolMesh) worldGroup.remove(removed.ref.poolMesh);
      const stripFrom = (arr) => { const idx = arr.indexOf(removed.ref); if (idx >= 0) arr.splice(idx, 1); };
      stripFrom(farmPlots);
      stripFrom(sprinklerTowers);
      stripFrom(lanterns);
      stripFrom(fireworkTubes);
      stripFrom(benches);
      stripFrom(heaters);
      stripFrom(swings);
      stripFrom(turrets);
      stripFrom(observatories);
      if (removed.col) { const ci = colliders.indexOf(removed.col); if (ci >= 0) colliders.splice(ci, 1); }
      return removed;
    }

    return {
      worldGroup,
      regionFlags,
      regionGroups,
      regionGates,
      setRegionUnlocked,
      colliders,
      lanterns,
      pointLightPool,
      blossomCenters,
      canopyGroups,
      chimneyEmitters,
      collectibles,
      farmPlots,
      refreshPlotVisual,
      chickenCoop,
      dairyBarn,
      aquariumInfo,
      aquariumFishAnchors,
      syncAquariumFishModels,
      tavernInfo,
      lighthouseInfo: { x: lhX - 1.8, y: lhY, z: lhZ + 2.2, beamPivot, glow: lighthouseGlow },
      setLighthouseRestored,
      futureHorizonBeacon,
      windmillSails,
      woodNodes,
      oreNodes,
      pearlNodes,
      appleTrees,
      nightMushrooms,
      fishingSpots,
      sprinklerTowers,
      fireworkTubes,
      benches,
      heaters,
      swings,
      turrets,
      observatories,
      fountainDrops,
      residentHomes,
      vaultPos: { x: 6.0, z: -32.2 },
      placedSandboxItems,
      placeSandboxObject,
      setSandboxDamaged,
      removeNearestSandboxObject,
      castleStations,
      kitchenRig,
      loomRig,
      castleCutawayMats,
      castleRoofProps,
      castleDoors,
      setKitchenLevel(lv) {
        kitchenUpgradeGroups.lv2.visible = lv >= 2;
        kitchenUpgradeGroups.lv3.visible = lv >= 3;
      },
      boatGroup,
      rainbowGroup,
      auroraUniforms,
      skyUniforms,
      waterUniforms,
      getTerrainHeight,
      getWalkHeight,
      isOnHarborDock,
      getMainPathX
    };
  }

  window.ISLE_WORLD = { buildWorld };
})();
