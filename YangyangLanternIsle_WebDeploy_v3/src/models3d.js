// src/models3d.js — Complete 3D Miniature Sculptures for Farming, Ranching (Cow/Hen/Milk/Egg), Culinary Ingredients, Fish, Museum Relics, Butterflies & Pets!
(function () {
  const matCache = {};
  function getMat(key, color, rough, metal, emissiveHex, emInt) {
    const k = `${key}_${color}_${emissiveHex || 0}`;
    if (!matCache[k]) {
      matCache[k] = new THREE.MeshStandardMaterial({
        color,
        roughness: rough ?? 0.72,
        metalness: metal ?? 0.05,
        emissive: emissiveHex ? new THREE.Color(emissiveHex) : new THREE.Color(0x000000),
        emissiveIntensity: emInt ?? 0.0
      });
    }
    return matCache[k];
  }

  // --- CROPS & RANCH PRODUCE ---
  function createPumpkin3D(scale) {
    const g = new THREE.Group();
    const orangeMat = getMat('pump_o', 0xd97524, 0.65, 0.02);
    const grooveMat = getMat('pump_d', 0xb85c16, 0.75, 0.0);
    const stemMat = getMat('stem_g', 0x457030, 0.8, 0.0);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), grooveMat);
    core.scale.set(1.15, 0.78, 1.15); g.add(core);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), orangeMat);
      lobe.scale.set(0.88, 1.1, 1.22);
      lobe.position.set(Math.cos(a) * 0.10, 0, Math.sin(a) * 0.10);
      lobe.rotation.y = -a + Math.PI * 0.5;
      g.add(lobe);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.11, 7), stemMat);
    stem.position.set(0.015, 0.14, 0); stem.rotation.z = -0.25; g.add(stem);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTomato3D(scale) {
    const g = new THREE.Group();
    const redMat = getMat('tom_r', 0xd93b3b, 0.42, 0.05);
    const leafMat = getMat('leaf_g', 0x458538, 0.75, 0.0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), redMat);
    body.scale.set(1.08, 0.88, 1.08);
    g.add(body);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 4), leafMat);
      sepal.rotation.x = Math.PI * 0.48;
      sepal.rotation.z = -a;
      sepal.position.set(Math.cos(a) * 0.04, 0.12, Math.sin(a) * 0.04);
      g.add(sepal);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createPotato3D(scale) {
    const g = new THREE.Group();
    const potMat = getMat('pot_b', 0xb88b58, 0.88, 0.0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), potMat);
    body.scale.set(1.32, 0.85, 0.96);
    g.add(body);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createWheat3D(scale) {
    const g = new THREE.Group();
    const goldMat = getMat('wht_g', 0xdfb448, 0.65, 0.05);
    const stalkMat = getMat('wht_s', 0xc29534, 0.8, 0.0);
    const tieMat = getMat('wht_t', 0xc44949, 0.75, 0.0);
    [-0.055, 0, 0.055].forEach((ox, idx) => {
      const st = new THREE.Group();
      st.position.x = ox; st.rotation.z = -ox * 1.5;
      st.add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.34, 6), stalkMat));
      for (let k = 0; k < 4; k++) {
        const side = k % 2 === 0 ? 1 : -1;
        const grain = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), goldMat);
        grain.scale.set(0.8, 1.4, 0.8);
        grain.position.set(side * 0.02, 0.11 + k * 0.04, (idx - 1) * 0.01);
        st.add(grain);
      }
      g.add(st);
    });
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), tieMat);
    ribbon.position.y = -0.03; g.add(ribbon);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createStrawberry3D(scale) {
    const g = new THREE.Group();
    const berryMat = getMat('str_r', 0xd93856, 0.48, 0.04);
    const leafMat = getMat('leaf_g', 0x458c38, 0.75, 0.0);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 12), berryMat);
    body.rotation.x = Math.PI;
    g.add(body);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.09, 4), leafMat);
      sepal.rotation.x = Math.PI * 0.46; sepal.rotation.z = -a;
      sepal.position.set(Math.cos(a) * 0.045, 0.12, Math.sin(a) * 0.045);
      g.add(sepal);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTeaLeaf3D(scale) {
    const g = new THREE.Group();
    const teaMat = getMat('tea_g', 0x4d9954, 0.65, 0.02);
    [-1, 0, 1].forEach((s) => {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), teaMat);
      lf.scale.set(0.65, 1.65, 0.3);
      lf.position.set(s * 0.06, Math.abs(s) * -0.02, 0);
      lf.rotation.z = -s * 0.48;
      g.add(lf);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createCotton3D(scale) {
    const g = new THREE.Group();
    const whiteMat = getMat('cot_w', 0xefe9df, 0.9, 0.0);
    const calyxMat = getMat('cot_c', 0x63402b, 0.88, 0.0);
    const cup = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.10, 5), calyxMat);
    cup.rotation.x = Math.PI; cup.position.y = -0.05; g.add(cup);
    [[0, 0.06, 0, 0.10], [-0.07, 0.03, 0.04, 0.085], [0.07, 0.03, 0.04, 0.085], [0, 0.03, -0.07, 0.085]].forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), whiteMat);
      puff.position.set(x, y, z); g.add(puff);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTulip3D(scale, hexCol) {
    const g = new THREE.Group();
    const col = hexCol || 0xe0639f;
    const petalMat = getMat('tul_p_' + col, col, 0.52, 0.04, col, hexCol ? 0.28 : 0.12);
    const stemMat = getMat('tul_s', 0x45883e, 0.78, 0.0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 7), stemMat);
    stem.position.y = -0.05; g.add(stem);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.07, 9, 8), petalMat);
      pet.scale.set(0.75, 1.5, 0.42);
      pet.position.set(Math.cos(a) * 0.05, 0.09, Math.sin(a) * 0.05);
      pet.rotation.y = -a + Math.PI * 0.5; pet.rotation.x = -0.22;
      g.add(pet);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createApple3D(scale) {
    const g = new THREE.Group();
    const redMat = getMat('app_r', 0xd43838, 0.42, 0.05);
    const stemMat = getMat('app_s', 0x5c3824, 0.85, 0.0);
    const leafMat = getMat('leaf_g', 0x4e993c, 0.72, 0.0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), redMat);
    body.scale.set(1.05, 0.96, 1.05); g.add(body);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.08, 6), stemMat);
    stem.position.y = 0.12; g.add(stem);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), leafMat);
    leaf.scale.set(1.3, 0.25, 0.7); leaf.position.set(0.04, 0.12, 0); g.add(leaf);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createMilkBottle3D(scale) {
    const g = new THREE.Group();
    const milkMat = getMat('mlk_w', 0xf3ede2, 0.3, 0.05);
    const capMat = getMat('mlk_c', 0xd46a6a, 0.6, 0.0);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 0.22, 12), milkMat);
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.08, 12), milkMat);
    neck.position.y = 0.14; g.add(neck);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 12), capMat);
    cap.position.y = 0.19; g.add(cap);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createEgg3D(scale) {
    const g = new THREE.Group();
    const eggMat = getMat('egg_c', 0xf2dfc4, 0.55, 0.02);
    const egg = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), eggMat);
    egg.scale.set(0.88, 1.22, 0.88);
    g.add(egg);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTruffleMushroom3D(scale) {
    const g = new THREE.Group();
    const stemMat = getMat('trf_s', 0xeadbc5, 0.8, 0.0);
    const capMat = getMat('trf_c', 0xc88d32, 0.52, 0.1, 0x6e470b, 0.15);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 10), stemMat);
    st.position.y = -0.04; g.add(st);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
    cap.position.y = 0.04; g.add(cap);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  // --- FISH & AQUATIC ---
  function createFish3D(fishType, scale) {
    const g = new THREE.Group();
    let bodyHex = 0xe07b91, finHex = 0xf0a3b4, spotHex = null, emInt = 0.06;
    if (fishType === 'fish_koi') { bodyHex = 0xf4ebe0; finHex = 0xe68a2e; spotHex = 0xd94334; }
    else if (fishType === 'fish_bass') { bodyHex = 0x4da885; finHex = 0x34785e; }
    else if (fishType === 'fish_salmon') { bodyHex = 0x6ec2e6; finHex = 0xaee2f5; spotHex = 0xf0d575; emInt = 0.25; }
    else if (fishType === 'fish_cray') { bodyHex = 0xd44d35; finHex = 0xa83520; }
    else if (fishType === 'fish_squid') { bodyHex = 0x7a9cf0; finHex = 0xa6c4ff; emInt = 0.32; }
    else if (fishType === 'fish_dragon') { bodyHex = 0xebb93b; finHex = 0xffe082; spotHex = 0xe85d4a; emInt = 0.35; }

    const bodyMat = getMat('f_b_' + fishType, bodyHex, 0.38, 0.12, bodyHex, emInt);
    const finMat = getMat('f_f_' + fishType, finHex, 0.48, 0.05);
    const eyeMat = getMat('f_eye', 0x1a141c, 0.2, 0.1);
    const whiteMat = getMat('f_wh', 0xf2eee9, 0.4, 0.0);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), bodyMat);
    body.scale.set(1.85, 0.92, 0.54);
    g.add(body);

    if (spotHex) {
      const spMat = getMat('f_sp_' + spotHex, spotHex, 0.4, 0.08);
      const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 9, 8), spMat);
      p1.scale.set(1.2, 0.9, 0.88); p1.position.set(0.05, 0.05, 0);
      g.add(p1);
    }

    [-1, 1].forEach((s) => {
      const tailLobe = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.21, 4), finMat);
      tailLobe.scale.z = 0.25;
      tailLobe.position.set(-0.32, s * 0.07, 0);
      tailLobe.rotation.z = Math.PI * 0.5 - s * 0.42;
      g.add(tailLobe);

      const wh = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), whiteMat);
      wh.position.set(0.19, 0.03, s * 0.065);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
      pup.position.set(0.205, 0.03, s * 0.074);
      g.add(wh, pup);
    });

    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.15, 4), finMat);
    dorsal.scale.z = 0.22; dorsal.position.set(-0.02, 0.16, 0); dorsal.rotation.z = 0.35;
    g.add(dorsal);

    g.scale.setScalar(scale || 1.0);
    return g;
  }

  // --- MATERIALS & MUSEUM RELICS ---
  function createWoodLog3D(scale) {
    const g = new THREE.Group();
    const bark = getMat('wd_b', 0x66422c, 0.88, 0.0);
    const ring = getMat('wd_r', 0xd6b88e, 0.82, 0.0);
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.32, 10), bark);
    log.rotation.z = Math.PI * 0.5; g.add(log);
    [-0.162, 0.162].forEach((x) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.01, 10), ring);
      cap.rotation.z = Math.PI * 0.5; cap.position.x = x; g.add(cap);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createStoneBlock3D(scale) {
    const g = new THREE.Group();
    const stMat = getMat('stn_g', 0x828088, 0.9, 0.05);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), stMat);
    rock.scale.set(1.15, 0.82, 1.0);
    g.add(rock);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createCrystal3D(scale, hexCol) {
    const g = new THREE.Group();
    const c = hexCol || 0xa663e0;
    const cMat = getMat('cry_' + c, c, 0.25, 0.2, c, 0.35);
    [[0, 0.04, 0, 0.085, 0.28, 0], [-0.07, 0, 0.04, 0.06, 0.20, 0.35], [0.07, 0, -0.04, 0.06, 0.18, -0.35]].forEach(([x, y, z, r, h, rz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.01, r, h, 6), cMat);
      p.position.set(x, y, z); p.rotation.z = rz; g.add(p);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createRelic3D(relicId, scale) {
    const g = new THREE.Group();
    const gold = getMat('rel_g', 0xe0b048, 0.32, 0.65, 0x705000, 0.15);
    const jade = getMat('rel_j', 0x4dbf99, 0.28, 0.15, 0x1e6e53, 0.22);
    const shell = getMat('rel_s', 0xe89eb8, 0.45, 0.12);

    if (relicId === 'relic_nautilus') {
      const spiral = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.065, 10, 18), shell);
      g.add(spiral);
    } else if (relicId === 'relic_jade' || relicId === 'relic_amber') {
      const col = relicId === 'relic_amber' ? 0xe08d2b : 0x4dbf99;
      const m = getMat('rel_gem_' + col, col, 0.22, 0.15, col, 0.28);
      g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), m));
    } else if (relicId === 'relic_meteor') {
      const m = getMat('rel_met', 0x6c7ae0, 0.3, 0.5, 0x4b58c4, 0.38);
      g.add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), m));
    } else {
      // Astrolabe / Coin / MusicBox / Scroll
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 20), gold);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), jade);
      g.add(ring1, core);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createButterfly3D(scale) {
    const g = new THREE.Group();
    const wingMat = getMat('btf_w', 0x52d1a2, 0.4, 0.05, 0x268c68, 0.25);
    [-1, 1].forEach((s) => {
      const w = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), wingMat);
      w.material.side = THREE.DoubleSide;
      w.position.set(s * 0.09, 0, 0);
      w.rotation.y = s * 0.35;
      g.add(w);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  // --- PLATED CULINARY DISHES ---
  function createDish3D(dishId, scale) {
    const g = new THREE.Group();
    const plateMat = getMat('d_pl', 0xf0eae0, 0.32, 0.06);
    const goldRim = getMat('d_gr', 0xdca946, 0.38, 0.55);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.04, 18), plateMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.015, 8, 22), goldRim);
    rim.rotation.x = Math.PI * 0.5; rim.position.y = 0.02;
    g.add(plate, rim);

    if (dishId === 'dish_egg_tomato') {
      const eggM = getMat('d_et_y', 0xebb842, 0.5, 0.0);
      const tomM = getMat('d_et_r', 0xd6423a, 0.45, 0.0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), i % 2 ? eggM : tomM);
        p.scale.y = 0.6;
        p.position.set(Math.cos(a) * 0.08, 0.06, Math.sin(a) * 0.08);
        g.add(p);
      }
    } else if (dishId === 'dish_muffin') {
      const cakeMat = getMat('d_ck', 0xd98f38, 0.72, 0.0);
      for (let i = 0; i < 3; i++) {
        const layer = new THREE.Mesh(new THREE.CylinderGeometry(0.14 - i * 0.01, 0.15 - i * 0.01, 0.042, 14), cakeMat);
        layer.position.y = 0.045 + i * 0.045; g.add(layer);
      }
      const topBerry = createStrawberry3D(0.42);
      topBerry.position.y = 0.21; g.add(topBerry);
    } else if (dishId === 'dish_soup' || dishId === 'dish_stew') {
      const bowl = createPumpkin3D(0.9);
      bowl.position.y = 0.10; g.add(bowl);
      const soupCol = dishId === 'dish_stew' ? 0xd95840 : 0xe8b848;
      const soupTop = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.03, 14), getMat('d_sp_' + soupCol, soupCol, 0.3, 0.05));
      soupTop.position.y = 0.20; g.add(soupTop);
    } else if (dishId === 'dish_pie') {
      const crustMat = getMat('d_pie', 0xd48832, 0.68, 0.05);
      const pieBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.08, 16), crustMat);
      pieBase.position.y = 0.06;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), crustMat);
      dome.scale.y = 0.42; dome.position.y = 0.095;
      g.add(pieBase, dome);
    } else if (dishId === 'dish_tea') {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.072, 0.13, 14), plateMat);
      cup.position.set(-0.04, 0.085, 0);
      const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 12), getMat('d_tea', 0xc95f52, 0.25, 0.05));
      tea.position.set(-0.04, 0.145, 0);
      const miniApple = createApple3D(0.42);
      miniApple.position.set(0.10, 0.07, 0.04);
      g.add(cup, tea, miniApple);
    } else {
      const steak = createFish3D('fish_bream', 0.7);
      steak.rotation.x = Math.PI * 0.5; steak.position.y = 0.065;
      const pot = createPotato3D(0.45);
      pot.position.set(0.10, 0.07, 0.07);
      g.add(steak, pot);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  // --- RANCH ANIMALS (DAIRY COW & HEN) ---
  function createDairyCow3D(scale) {
    const g = new THREE.Group();
    const whiteM = getMat('cow_w', 0xf2ece1, 0.85, 0.0);
    const spotM = getMat('cow_b', 0x3b322e, 0.88, 0.0);
    const pinkM = getMat('cow_p', 0xe8a0a8, 0.8, 0.0);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.52, 1.08), whiteM);
    body.position.y = 0.56; body.castShadow = true; g.add(body);
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.34, 0.44), spotM);
    patch.position.set(0, 0.62, -0.1); g.add(patch);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.44), whiteM);
    head.position.set(0, 0.76, 0.66); head.castShadow = true; g.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.22, 0.16), pinkM);
    snout.position.set(0, 0.66, 0.90); g.add(snout);

    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), spotM);
      eye.position.set(s * 0.18, 0.82, 0.88); g.add(eye);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), getMat('cow_h', 0xd6c098, 0.7, 0.0));
      horn.position.set(s * 0.16, 1.02, 0.64); g.add(horn);
    });
    [[-0.24, -0.38], [0.24, -0.38], [-0.24, 0.38], [0.24, 0.38]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.36, 8), whiteM);
      leg.position.set(lx, 0.18, lz); g.add(leg);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createHen3D(scale) {
    const g = new THREE.Group();
    const bodyM = getMat('hen_w', 0xf4e8d4, 0.85, 0.0);
    const redM = getMat('hen_r', 0xd94848, 0.7, 0.0);
    const beakM = getMat('hen_y', 0xe6a838, 0.65, 0.0);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), bodyM);
    body.scale.set(0.92, 0.88, 1.18); body.position.y = 0.24; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), bodyM);
    head.position.set(0, 0.42, 0.16); g.add(head);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.14), redM);
    comb.position.set(0, 0.56, 0.16); g.add(comb);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.10, 6), beakM);
    beak.rotation.x = Math.PI * 0.5; beak.position.set(0, 0.40, 0.32); g.add(beak);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTreasureChest3D() {
    const g = new THREE.Group();
    const wood = getMat('ch_w', 0x78472b, 0.82, 0.05);
    const gold = getMat('ch_g', 0xdfb040, 0.36, 0.62);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.58), wood);
    base.position.y = 0.23; base.castShadow = true; g.add(base);
    [-0.32, 0.32].forEach((bx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.61), gold);
      strap.position.set(bx, 0.23, 0); g.add(strap);
    });
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.08), gold);
    lock.position.set(0, 0.42, 0.30); g.add(lock);
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.46, -0.29);
    const lidBox = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.86, 12, 1, false, 0, Math.PI), wood);
    lidBox.rotation.z = Math.PI * 0.5; lidBox.rotation.y = Math.PI * 0.5; lidBox.position.set(0, 0, 0.29);
    lidPivot.add(lidBox);
    g.add(lidPivot);
    g.userData.lidPivot = lidPivot;
    return g;
  }

  function createSprinklerTower3D(scale) {
    const g = new THREE.Group();
    const baseMat = getMat('spr_b', 0x6e4c36, 0.82, 0.05);
    const goldMat = getMat('spr_g', 0xdca946, 0.36, 0.6);
    const aquaMat = getMat('spr_a', 0x56b8cf, 0.25, 0.2, 0x28859c, 0.35);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.38, 0.42, 10), baseMat);
    base.position.y = 0.21; g.add(base);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.58, 10), goldMat);
    pillar.position.y = 0.66; g.add(pillar);
    const rotor = new THREE.Group();
    rotor.position.y = 1.08;
    rotor.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), aquaMat));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.32, 6), goldMat);
      nozzle.rotation.z = Math.PI * 0.5; nozzle.rotation.y = a;
      nozzle.position.set(Math.cos(a) * 0.19, -0.04, Math.sin(a) * 0.19);
      rotor.add(nozzle);
    }
    g.add(rotor);
    g.userData.rotor = rotor;
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createGardenBench3D(scale) {
    const g = new THREE.Group();
    const wMat = getMat('bnc_w', 0x7a5138, 0.82, 0.05);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.52), wMat);
    seat.position.y = 0.44; seat.castShadow = true; g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.08), wMat);
    back.position.set(0, 0.72, -0.22); back.rotation.x = -0.15; g.add(back);
    [-0.62, 0.62].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.46), getMat('bnc_i', 0x3b3842, 0.7, 0.3));
      leg.position.set(lx, 0.22, 0); g.add(leg);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createItemMesh3D(itemId, scale) {
    const s = scale || 1.0;
    if (itemId === 'pumpkin' || itemId === 'seed_pumpkin') return createPumpkin3D(s);
    if (itemId === 'tomato' || itemId === 'seed_tomato') return createTomato3D(s);
    if (itemId === 'potato' || itemId === 'seed_potato') return createPotato3D(s);
    if (itemId === 'wheat' || itemId === 'seed_wheat') return createWheat3D(s);
    if (itemId === 'berry' || itemId === 'seed_berry') return createStrawberry3D(s);
    if (itemId === 'tea' || itemId === 'seed_tea') return createTeaLeaf3D(s);
    if (itemId === 'cotton' || itemId === 'seed_cotton') return createCotton3D(s);
    if (itemId === 'tulip' || itemId === 'seed_tulip') return createTulip3D(s);
    if (itemId === 'moonflower') return createTulip3D(s, 0x8cc8ff);
    if (itemId === 'apple') return createApple3D(s);
    if (itemId === 'milk') return createMilkBottle3D(s);
    if (itemId === 'egg') return createEgg3D(s);
    if (itemId === 'truffle') return createTruffleMushroom3D(s);
    if (itemId === 'butterfly' || itemId === 'king_firefly') return createButterfly3D(s);
    if (itemId === 'wood') return createWoodLog3D(s);
    if (itemId === 'stone') return createStoneBlock3D(s);
    if (itemId === 'crystal') return createCrystal3D(s);
    if (itemId && itemId.startsWith('relic_')) return createRelic3D(itemId, s);
    if (itemId && itemId.startsWith('fish_')) return createFish3D(itemId, s);
    if (itemId && itemId.startsWith('dish_')) return createDish3D(itemId, s);

    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13 * s, 0.13 * s, 0.04 * s, 14),
      getMat('coin_g', 0xdfb23d, 0.35, 0.65, 0x805800, 0.18)
    );
    coin.rotation.x = Math.PI * 0.5;
    return coin;
  }

  window.ISLE_MODELS = {
    createPumpkin3D,
    createTomato3D,
    createPotato3D,
    createWheat3D,
    createStrawberry3D,
    createTeaLeaf3D,
    createCotton3D,
    createTulip3D,
    createApple3D,
    createMilkBottle3D,
    createEgg3D,
    createTruffleMushroom3D,
    createFish3D,
    createWoodLog3D,
    createStoneBlock3D,
    createCrystal3D,
    createRelic3D,
    createButterfly3D,
    createDish3D,
    createDairyCow3D,
    createHen3D,
    createTreasureChest3D,
    createSprinklerTower3D,
    createGardenBench3D,
    createItemMesh3D
  };
})();
