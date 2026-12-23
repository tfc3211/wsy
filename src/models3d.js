// src/models3d.js — Warm Storybook 3D Miniatures for Crops, Ranch Goods, 8 Fish Species, 10 Authentic Dishes, Farm Animals & Homestead Facilities
(function () {
  const matCache = {};
  function getMat(key, color, rough, metal, emissiveHex, emInt) {
    const k = `${key}_${color}_${emissiveHex || 0}_${emInt || 0}`;
    if (!matCache[k]) {
      matCache[k] = new THREE.MeshStandardMaterial({
        color,
        roughness: rough ?? 0.68,
        metalness: metal ?? 0.04,
        emissive: emissiveHex ? new THREE.Color(emissiveHex) : new THREE.Color(0x000000),
        emissiveIntensity: emInt ?? 0.0
      });
    }
    return matCache[k];
  }

  function createPumpkin3D(scale) {
    const g = new THREE.Group();
    const orangeMat = getMat('pump_o', 0xd97324, 0.64, 0.02);
    const grooveMat = getMat('pump_d', 0xb85a16, 0.72, 0.0);
    const stemMat = getMat('stem_g', 0x457030, 0.80, 0.0);
    const leafMat = getMat('leaf_g', 0x54943e, 0.74, 0.0);

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), grooveMat);
    core.scale.set(1.15, 0.78, 1.15);
    g.add(core);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), orangeMat);
      lobe.scale.set(0.88, 1.12, 1.25);
      lobe.position.set(Math.cos(a) * 0.105, 0, Math.sin(a) * 0.105);
      lobe.rotation.y = -a + Math.PI * 0.5;
      lobe.castShadow = true;
      g.add(lobe);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.042, 0.12, 7), stemMat);
    stem.position.set(0.015, 0.15, 0);
    stem.rotation.z = -0.28;
    g.add(stem);

    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), leafMat);
    leaf.scale.set(1.4, 0.25, 0.9);
    leaf.position.set(-0.055, 0.135, 0.03);
    leaf.rotation.z = 0.25;
    g.add(leaf);

    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTomato3D(scale) {
    const g = new THREE.Group();
    const redMat = getMat('tom_r', 0xd93b36, 0.42, 0.04);
    const leafMat = getMat('tom_l', 0x458738, 0.75, 0.0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), redMat);
    body.scale.set(1.08, 0.88, 1.08);
    body.castShadow = true;
    g.add(body);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.10, 4), leafMat);
      sepal.rotation.x = Math.PI * 0.48;
      sepal.rotation.z = -a;
      sepal.position.set(Math.cos(a) * 0.045, 0.125, Math.sin(a) * 0.045);
      g.add(sepal);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.06, 6), leafMat);
    stem.position.y = 0.145;
    g.add(stem);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createStrawberry3D(scale) {
    const g = new THREE.Group();
    const berryMat = getMat('str_r', 0xd93654, 0.48, 0.04);
    const pipMat = getMat('str_p', 0xe8cb72, 0.55, 0.06);
    const leafMat = getMat('leaf_g', 0x49943a, 0.74, 0.0);

    const geo = new THREE.SphereGeometry(0.14, 14, 12);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const taper = y < 0 ? 1.0 + (y / 0.14) * 0.48 : 1.0 - (y / 0.14) * 0.15;
      pos.setX(i, pos.getX(i) * taper);
      pos.setZ(i, pos.getZ(i) * taper);
      pos.setY(i, y * 1.18);
    }
    geo.computeVertexNormals();
    const body = new THREE.Mesh(geo, berryMat);
    body.castShadow = true;
    g.add(body);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const py = i % 2 === 0 ? 0.03 : -0.04;
      const r = py > 0 ? 0.125 : 0.098;
      const pip = new THREE.Mesh(new THREE.SphereGeometry(0.013, 5, 5), pipMat);
      pip.position.set(Math.cos(a) * r, py, Math.sin(a) * r);
      g.add(pip);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.10, 4), leafMat);
      sepal.rotation.x = Math.PI * 0.46;
      sepal.rotation.z = -a;
      sepal.position.set(Math.cos(a) * 0.05, 0.145, Math.sin(a) * 0.05);
      g.add(sepal);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createWheat3D(scale) {
    const g = new THREE.Group();
    const goldMat = getMat('wht_g', 0xdeb340, 0.62, 0.06);
    const stalkMat = getMat('wht_s', 0xc29534, 0.78, 0.0);
    const tieMat = getMat('wht_t', 0xc44b4b, 0.72, 0.0);

    [-0.06, 0, 0.06].forEach((ox, idx) => {
      const st = new THREE.Group();
      st.position.x = ox;
      st.rotation.z = -ox * 1.6;
      st.add(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.36, 6), stalkMat));
      g.add(st);
      for (let k = 0; k < 5; k++) {
        const side = k % 2 === 0 ? 1 : -1;
        const grain = new THREE.Mesh(new THREE.SphereGeometry(0.035, 7, 6), goldMat);
        grain.scale.set(0.8, 1.45, 0.8);
        grain.position.set(side * 0.02, 0.12 + k * 0.038, (idx - 1) * 0.01);
        grain.rotation.z = -side * 0.35;
        st.add(grain);
      }
    });
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.045, 10), tieMat);
    ribbon.position.y = -0.03;
    g.add(ribbon);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createRice3D(scale) {
    const g = new THREE.Group();
    const stalkMat = getMat('ric_s', 0x6ea64b, 0.76, 0.0);
    const grainMat = getMat('ric_g', 0xe6cf7e, 0.58, 0.05);
    [-0.05, 0.0, 0.05].forEach((ox, i) => {
      const arch = new THREE.Group();
      arch.position.x = ox;
      arch.rotation.z = (i - 1) * -0.28;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.32, 6), stalkMat);
      arch.add(stem);
      for (let k = 0; k < 4; k++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), grainMat);
        p.scale.set(0.75, 1.35, 0.75);
        p.position.set(0.03 + k * 0.022, 0.14 - k * 0.018, 0);
        p.rotation.z = -0.65;
        arch.add(p);
      }
      g.add(arch);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createLotus3D(scale) {
    const g = new THREE.Group();
    const padMat = getMat('lot_p', 0x458c56, 0.72, 0.0);
    const pinkMat = getMat('lot_f', 0xe586a6, 0.52, 0.04);
    const rootMat = getMat('lot_r', 0xd9c7ad, 0.72, 0.0);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.022, 14), padMat);
    pad.position.y = -0.02;
    g.add(pad);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 7), pinkMat);
      pet.scale.set(0.7, 1.5, 0.45);
      pet.position.set(Math.cos(a) * 0.05, 0.07, Math.sin(a) * 0.05);
      pet.rotation.y = -a + Math.PI * 0.5;
      pet.rotation.x = -0.3;
      g.add(pet);
    }
    [-0.08, 0.06].forEach((rx) => {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.05, 9, 8), rootMat);
      seg.scale.set(1.4, 0.8, 0.8);
      seg.position.set(rx, -0.07, 0.09);
      g.add(seg);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createCotton3D(scale) {
    const g = new THREE.Group();
    const warmCream = getMat('cot_w', 0xe8e0d2, 0.88, 0.0);
    const calyxMat = getMat('cot_c', 0x63402b, 0.88, 0.0);
    const cup = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.11, 5), calyxMat);
    cup.rotation.x = Math.PI;
    cup.position.y = -0.06;
    g.add(cup);
    [[0, 0.07, 0, 0.105], [-0.075, 0.03, 0.05, 0.09], [0.075, 0.03, 0.05, 0.09], [0, 0.03, -0.075, 0.09]].forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 11, 9), warmCream);
      puff.position.set(x, y, z);
      g.add(puff);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTulip3D(scale) {
    const g = new THREE.Group();
    const petalMat = getMat('tul_p', 0xd9629c, 0.52, 0.04, 0x8f2e5d, 0.18);
    const stemMat = getMat('tul_s', 0x45873e, 0.76, 0.0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.28, 7), stemMat);
    stem.position.y = -0.06;
    g.add(stem);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), petalMat);
      pet.scale.set(0.75, 1.52, 0.42);
      pet.position.set(Math.cos(a) * 0.05, 0.10, Math.sin(a) * 0.05);
      pet.rotation.y = -a + Math.PI * 0.5;
      pet.rotation.x = -0.22;
      g.add(pet);
    }
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), stemMat);
    leaf.scale.set(0.45, 1.85, 0.8);
    leaf.position.set(0.06, -0.06, 0);
    leaf.rotation.z = -0.45;
    g.add(leaf);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createHerb3D(scale) {
    const g = new THREE.Group();
    const herbMat = getMat('hrb_g', 0x4f9962, 0.70, 0.0);
    const stemMat = getMat('hrb_s', 0x6b533b, 0.82, 0.0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.30, 6), stemMat);
    g.add(stem);
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 6), herbMat);
      lf.scale.set(1.8, 0.42, 0.65);
      lf.position.set(side * 0.048, -0.08 + i * 0.024, (i % 3 - 1) * 0.015);
      lf.rotation.z = side * 0.45;
      g.add(lf);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createApple3D(scale) {
    const g = new THREE.Group();
    const redMat = getMat('app_r', 0xcf3838, 0.42, 0.04);
    const stemMat = getMat('app_s', 0x573522, 0.85, 0.0);
    const leafMat = getMat('leaf_g', 0x4f9c3d, 0.72, 0.0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), redMat);
      cheek.scale.set(0.95, 1.08, 0.95);
      cheek.position.set(Math.cos(a) * 0.038, 0, Math.sin(a) * 0.038);
      g.add(cheek);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.09, 6), stemMat);
    stem.position.y = 0.12;
    stem.rotation.z = 0.2;
    g.add(stem);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), leafMat);
    leaf.scale.set(1.4, 0.25, 0.75);
    leaf.position.set(0.045, 0.13, 0);
    leaf.rotation.z = 0.3;
    g.add(leaf);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createEgg3D(scale) {
    const g = new THREE.Group();
    const shellMat = getMat('egg_s', 0xebd7bc, 0.56, 0.02);
    const strawMat = getMat('egg_n', 0xb8924f, 0.88, 0.0);
    const nest = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 7, 14), strawMat);
    nest.rotation.x = Math.PI * 0.5;
    nest.position.y = -0.06;
    g.add(nest);
    const egg = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), shellMat);
    egg.scale.set(0.88, 1.22, 0.88);
    egg.position.y = 0.02;
    g.add(egg);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createMilk3D(scale) {
    const g = new THREE.Group();
    const milkMat = getMat('mlk_w', 0xe8e2d5, 0.32, 0.05);
    const glassRim = getMat('mlk_g', 0x9dc2cc, 0.22, 0.15);
    const corkMat = getMat('mlk_c', 0x8f5f3b, 0.85, 0.0);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.22, 12), milkMat);
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.088, 0.08, 12), glassRim);
    neck.position.y = 0.14;
    g.add(neck);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.05, 10), corkMat);
    cork.position.y = 0.195;
    g.add(cork);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createFlour3D(scale) {
    const g = new THREE.Group();
    const sackMat = getMat('flr_s', 0xc9ab82, 0.86, 0.0);
    const tieMat = getMat('flr_t', 0xb54848, 0.75, 0.0);
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), sackMat);
    sack.scale.set(1.05, 1.18, 0.85);
    g.add(sack);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 6, 12), tieMat);
    tie.rotation.x = Math.PI * 0.5;
    tie.position.y = 0.13;
    g.add(tie);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createButter3D(scale) {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.18), getMat('btr_p', 0xd6cfc4, 0.4, 0.05));
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.09, 0.12), getMat('btr_b', 0xe8c458, 0.52, 0.02));
    block.position.y = 0.06;
    g.add(plate, block);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createNightShroom3D(scale) {
    const g = new THREE.Group();
    const stemMat = getMat('ns_st', 0xd2d8e6, 0.72, 0.0);
    const capMat = getMat('ns_cp', 0x4fc4cf, 0.38, 0.08, 0x2ca8b8, 0.55);
    const dotMat = getMat('ns_dt', 0xccf7ff, 0.3, 0.0, 0x8ceeff, 0.5);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.22, 9), stemMat);
    stem.position.y = 0.11;
    g.add(stem);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
    cap.position.y = 0.20;
    g.add(cap);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), dotMat);
      d.position.set(Math.cos(a) * 0.09, 0.27, Math.sin(a) * 0.09);
      g.add(d);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  // 8 Distinct Aquatic & Fish Species
  function createFish3D(fishType, scale) {
    const g = new THREE.Group();

    if (fishType === 'fish_jelly') {
      const bellMat = getMat('fj_b', 0x8eb8f2, 0.25, 0.1, 0x5c8ae6, 0.48);
      const tentMat = getMat('fj_t', 0xc2a6ff, 0.35, 0.05, 0x8e66e6, 0.35);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), bellMat);
      bell.position.y = 0.06;
      g.add(bell);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.24, 6), tentMat);
        t.position.set(Math.cos(a) * 0.075, -0.06, Math.sin(a) * 0.075);
        g.add(t);
      }
      g.scale.setScalar(scale || 1.0);
      return g;
    }

    if (fishType === 'fish_crab' || fishType === 'fish_cray') {
      const shellMat = getMat('fc_s', 0xd64e33, 0.46, 0.08);
      const eyeMat = getMat('f_eye', 0x1a141c, 0.2, 0.1);
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), shellMat);
      shell.scale.set(1.25, 0.62, 1.05);
      g.add(shell);
      [-1, 1].forEach((s) => {
        const claw = new THREE.Mesh(new THREE.SphereGeometry(0.075, 9, 8), shellMat);
        claw.scale.set(1.4, 0.68, 0.85);
        claw.position.set(0.18, 0.02, s * 0.16);
        g.add(claw);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
        eye.position.set(0.15, 0.09, s * 0.06);
        g.add(eye);
        for (let l = 0; l < 3; l++) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.16, 5), shellMat);
          leg.rotation.x = s * 0.85;
          leg.position.set(-0.06 + l * 0.06, -0.04, s * 0.18);
          g.add(leg);
        }
      });
      g.scale.setScalar(scale || 1.0);
      return g;
    }

    let bodyHex = 0xe68198, finHex = 0xf0aab9, spotHex = null, emInt = 0.06;
    if (fishType === 'fish_koi') { bodyHex = 0xede2d2; finHex = 0xe68c28; spotHex = 0xd94334; }
    else if (fishType === 'fish_bass') { bodyHex = 0x4aa886; finHex = 0x31755e; }
    else if (fishType === 'fish_shrimp') { bodyHex = 0x7ac5eb; finHex = 0xb0e2fa; emInt = 0.32; }
    else if (fishType === 'fish_salmon') { bodyHex = 0x6fbce0; finHex = 0xb3e2f5; spotHex = 0xe6cf75; emInt = 0.24; }
    else if (fishType === 'fish_dragon') { bodyHex = 0xe8b944; finHex = 0xd9583b; spotHex = 0xfff0a8; emInt = 0.32; }

    const bodyMat = getMat('f_b_' + fishType, bodyHex, 0.36, 0.14, bodyHex, emInt);
    const finMat = getMat('f_f_' + fishType, finHex, 0.45, 0.06);
    const eyeMat = getMat('f_eye', 0x1a141c, 0.2, 0.1);
    const whiteMat = getMat('f_wh', 0xeae4dc, 0.45, 0.0);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), bodyMat);
    body.scale.set(fishType === 'fish_shrimp' ? 1.55 : 1.85, fishType === 'fish_shrimp' ? 0.65 : 0.95, 0.55);
    g.add(body);

    if (spotHex) {
      const spMat = getMat('f_sp_' + spotHex, spotHex, 0.38, 0.08);
      const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), spMat);
      p1.scale.set(1.2, 0.9, 0.88);
      p1.position.set(0.06, 0.05, 0);
      const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), spMat);
      p2.scale.set(1.1, 0.85, 0.88);
      p2.position.set(-0.10, -0.02, 0);
      g.add(p1, p2);
    }

    [-1, 1].forEach((s) => {
      const tailLobe = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 4), finMat);
      tailLobe.scale.z = 0.25;
      tailLobe.position.set(-0.34, s * 0.075, 0);
      tailLobe.rotation.z = Math.PI * 0.5 - s * 0.42;
      g.add(tailLobe);
    });

    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(fishType === 'fish_dragon' ? 0.11 : 0.075, fishType === 'fish_dragon' ? 0.24 : 0.16, 4), finMat);
    dorsal.scale.z = 0.22;
    dorsal.position.set(-0.02, 0.17, 0);
    dorsal.rotation.z = 0.35;
    g.add(dorsal);

    [-1, 1].forEach((s) => {
      const wh = new THREE.Mesh(new THREE.SphereGeometry(0.030, 8, 8), whiteMat);
      wh.position.set(0.20, 0.035, s * 0.068);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), eyeMat);
      pup.position.set(0.215, 0.035, s * 0.078);
      g.add(wh, pup);
    });

    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createWoodLog3D(scale) {
    const g = new THREE.Group();
    const bark = getMat('wd_b', 0x66412b, 0.88, 0.0);
    const ring = getMat('wd_r', 0xd4b78c, 0.82, 0.0);
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 10), bark);
    log.rotation.z = Math.PI * 0.5;
    g.add(log);
    [-0.172, 0.172].forEach((x) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.01, 10), ring);
      cap.rotation.z = Math.PI * 0.5;
      cap.position.x = x;
      g.add(cap);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createCrystal3D(scale) {
    const g = new THREE.Group();
    const cMat = getMat('cry_m', 0xa966e6, 0.24, 0.22, 0x6e2ec2, 0.42);
    [[0, 0.04, 0, 0.09, 0.30, 0], [-0.08, 0, 0.04, 0.065, 0.22, 0.35], [0.08, 0, -0.04, 0.065, 0.20, -0.35]].forEach(([x, y, z, r, h, rz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.01, r, h, 6), cMat);
      p.position.set(x, y, z);
      p.rotation.z = rz;
      g.add(p);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createPearl3D(scale) {
    const g = new THREE.Group();
    const shMat = getMat('prl_s', 0xe0a2b8, 0.55, 0.08);
    const prMat = getMat('prl_p', 0xebe6dc, 0.18, 0.28, 0x7ac7db, 0.28);
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), shMat);
    base.scale.set(1.15, 0.35, 0.95);
    base.position.y = -0.04;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), prMat);
    pearl.position.y = 0.03;
    g.add(base, pearl);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  // 10 Authentic Cooked Dishes
  function createDish3D(dishId, scale) {
    const g = new THREE.Group();
    const plateMat = getMat('d_pl', 0xe8e0d3, 0.34, 0.06);
    const goldRim = getMat('d_gr', 0xdba842, 0.38, 0.52);

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.04, 18), plateMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.015, 8, 22), goldRim);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 0.02;
    g.add(plate, rim);

    if (dishId === 'dish_berry_pancake' || dishId === 'dish_pancake_tower' || dishId === 'dish_millefeuille' || dishId === 'dish_souffle' || dishId === 'dish_pudding' || dishId === 'dish_cheese_tart') {
      const cakeMat = getMat('d_ck_' + dishId, dishId === 'dish_pudding' ? 0xf2c968 : dishId === 'dish_souffle' ? 0xf5d68a : 0xd68c36, 0.65, 0.02);
      const creamMat = getMat('d_cr', 0xede3d3, 0.62, 0.0);
      const layers = dishId === 'dish_pancake_tower' ? 4 : dishId === 'dish_pudding' ? 1 : 3;
      for (let i = 0; i < layers; i++) {
        const layer = new THREE.Mesh(new THREE.CylinderGeometry(0.15 - i * 0.012, 0.16 - i * 0.01, dishId === 'dish_pudding' ? 0.12 : 0.045, 14), cakeMat);
        layer.position.y = (dishId === 'dish_pudding' ? 0.08 : 0.045) + i * 0.046;
        g.add(layer);
      }
      const cream = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), dishId === 'dish_pudding' ? getMat('d_caramel', 0x9c481e, 0.3, 0.05) : creamMat);
      cream.scale.y = 0.62;
      cream.position.y = dishId === 'dish_pudding' ? 0.145 : 0.06 + layers * 0.044;
      g.add(cream);
      const topBerry = createStrawberry3D(0.42);
      topBerry.position.y = cream.position.y + 0.055;
      g.add(topBerry);
    } else if (dishId === 'dish_seafood_pot' || dishId === 'dish_truffle_soup' || dishId === 'dish_mystery') {
      const bowlMat = getMat('d_bw_' + dishId, dishId === 'dish_mystery' ? 0x4c3563 : 0x8f4e32, 0.55, 0.12);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.13, 16), bowlMat);
      bowl.position.y = 0.085;
      g.add(bowl);
      const col = dishId === 'dish_mystery' ? 0x9b5de5 : dishId === 'dish_truffle_soup' ? 0xc7a882 : 0xf0be54;
      const soupTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.028, 14), getMat('d_sp_' + col, col, 0.25, 0.05));
      soupTop.position.y = 0.145;
      g.add(soupTop);
    } else if (false && dishId === 'dish_berry_pancake') {
      const cakeMat = getMat('d_ck', 0xd68c36, 0.72, 0.0);
      const creamMat = getMat('d_cr', 0xede3d3, 0.62, 0.0);
      for (let i = 0; i < 3; i++) {
        const layer = new THREE.Mesh(new THREE.CylinderGeometry(0.15 - i * 0.01, 0.155 - i * 0.01, 0.045, 14), cakeMat);
        layer.position.y = 0.045 + i * 0.048;
        g.add(layer);
      }
      const cream = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), creamMat);
      cream.scale.y = 0.65;
      cream.position.y = 0.18;
      g.add(cream);
      const topBerry = createStrawberry3D(0.45);
      topBerry.position.y = 0.23;
      g.add(topBerry);
    } else if (dishId === 'dish_pumpkin_soup' || dishId === 'dish_fish_soup' || dishId === 'dish_lotus_soup') {
      const bowlMat = getMat('d_bw', 0x6e4e3a, 0.65, 0.05);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.12, 16), bowlMat);
      bowl.position.y = 0.08;
      g.add(bowl);
      const col = dishId === 'dish_pumpkin_soup' ? 0xe3a83b : dishId === 'dish_fish_soup' ? 0xd96448 : 0xcfb997;
      const soupTop = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.025, 14), getMat('d_sp_' + col, col, 0.28, 0.04));
      soupTop.position.y = 0.135;
      g.add(soupTop);
      const garnish = createHerb3D(0.32);
      garnish.rotation.z = 1.2;
      garnish.position.set(0, 0.155, 0);
      g.add(garnish);
    } else if (dishId === 'dish_royal_pie' || dishId === 'dish_apple_pie' || dishId === 'dish_crab_gratin') {
      const crustHex = dishId === 'dish_crab_gratin' ? 0xe6b84c : 0xd68631;
      const crustMat = getMat('d_pie_' + crustHex, crustHex, 0.65, 0.04);
      const pieBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.09, 16), crustMat);
      pieBase.position.y = 0.065;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), crustMat);
      dome.scale.y = 0.42;
      dome.position.y = 0.10;
      g.add(pieBase, dome);
    } else if (dishId === 'dish_tomato_egg' || dishId === 'dish_moon_shrimp') {
      const riceDome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), getMat('d_rc', 0xeae3d5, 0.78, 0.0));
      riceDome.scale.y = 0.58;
      riceDome.position.y = 0.06;
      const eggTop = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), getMat('d_eg', 0xe8bd42, 0.55, 0.0));
      eggTop.scale.y = 0.42;
      eggTop.position.set(0.02, 0.11, 0.02);
      const redBit = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), getMat('d_tm', dishId === 'dish_moon_shrimp' ? 0x7ac5eb : 0xd94136, 0.42, 0.0));
      redBit.position.set(-0.04, 0.13, -0.02);
      g.add(riceDome, eggTop, redBit);
    } else {
      // Pan-seared fish steak with butter & herb
      const steak = createFish3D('fish_bream', 0.72);
      steak.rotation.x = Math.PI * 0.5;
      steak.position.y = 0.065;
      const butterPat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.06), getMat('d_lem', 0xe8c84d, 0.5, 0.0));
      butterPat.position.set(0.06, 0.09, 0.04);
      g.add(steak, butterPat);
    }

    g.scale.setScalar(scale || 1.0);
    return g;
  }

  // Ranch Animals: 3D Plump Farm Hen & Dairy Cow
  function createChicken3D(scale) {
    const g = new THREE.Group();
    const featherMat = getMat('chk_f', 0xe6d6be, 0.85, 0.0);
    const combMat = getMat('chk_c', 0xd64545, 0.65, 0.0);
    const beakMat = getMat('chk_b', 0xe3a23b, 0.6, 0.0);
    const eyeMat = getMat('f_eye', 0x1a141c, 0.2, 0.1);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), featherMat);
    body.scale.set(0.95, 0.9, 1.2);
    body.position.y = 0.20;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), featherMat);
    head.position.set(0, 0.34, 0.13);
    g.add(head);

    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.07, 0.10), combMat);
    comb.position.set(0, 0.45, 0.13);
    g.add(comb);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 6), beakMat);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, 0.33, 0.26);
    g.add(beak);

    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
      eye.position.set(s * 0.085, 0.36, 0.21);
      g.add(eye);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createCow3D(scale) {
    const g = new THREE.Group();
    const creamMat = getMat('cow_w', 0xe5dfd3, 0.86, 0.0);
    const spotMat = getMat('cow_b', 0x383230, 0.86, 0.0);
    const muzzleMat = getMat('cow_m', 0xe3a8a8, 0.80, 0.0);
    const hornMat = getMat('cow_h', 0xcfb98e, 0.65, 0.05);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 0.88), creamMat);
    body.position.y = 0.48;
    body.castShadow = true;
    g.add(body);

    const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.24, 0.32), spotMat);
    spot1.position.set(0, 0.54, 0.08);
    const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.22, 0.24), spotMat);
    spot2.position.set(0, 0.44, -0.24);
    g.add(spot1, spot2);

    [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.32, 8), spotMat);
      leg.position.set(lx, 0.16, lz);
      g.add(leg);
    });

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.36), creamMat);
    head.position.set(0, 0.66, 0.54);
    head.castShadow = true;
    g.add(head);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.12), muzzleMat);
    muzzle.position.set(0, 0.58, 0.72);
    g.add(muzzle);

    [-1, 1].forEach((s) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), hornMat);
      horn.position.set(s * 0.16, 0.88, 0.50);
      horn.rotation.z = -s * 0.3;
      g.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 7), spotMat);
      eye.position.set(s * 0.16, 0.70, 0.68);
      g.add(eye);
    });

    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTreasureChest3D() {
    const g = new THREE.Group();
    const wood = getMat('ch_w', 0x78482d, 0.82, 0.04);
    const gold = getMat('ch_g', 0xdeb040, 0.36, 0.60);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.58), wood);
    base.position.y = 0.23;
    base.castShadow = true;
    g.add(base);

    [-0.32, 0.32].forEach((bx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.61), gold);
      strap.position.set(bx, 0.23, 0);
      g.add(strap);
    });
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.08), gold);
    lock.position.set(0, 0.42, 0.30);
    g.add(lock);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.46, -0.29);
    const lidBox = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.86, 12, 1, false, 0, Math.PI), wood);
    lidBox.rotation.z = Math.PI * 0.5;
    lidBox.rotation.y = Math.PI * 0.5;
    lidBox.position.set(0, 0, 0.29);
    lidBox.castShadow = true;
    lidPivot.add(lidBox);
    g.add(lidPivot);
    g.userData.lidPivot = lidPivot;
    return g;
  }

  function createSprinklerTower3D(scale) {
    const g = new THREE.Group();
    const baseMat = getMat('spr_b', 0x704e38, 0.82, 0.04);
    const goldMat = getMat('spr_g', 0xdba948, 0.36, 0.58);
    const aquaMat = getMat('spr_a', 0x4ec5db, 0.24, 0.20, 0x2692b0, 0.42);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.45, 10), baseMat);
    base.position.y = 0.22;
    base.castShadow = true;
    g.add(base);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.65, 10), goldMat);
    pillar.position.y = 0.72;
    g.add(pillar);

    const rotor = new THREE.Group();
    rotor.position.y = 1.18;
    rotor.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), aquaMat));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.36, 6), goldMat);
      nozzle.rotation.z = Math.PI * 0.5;
      nozzle.rotation.y = a;
      nozzle.position.set(Math.cos(a) * 0.22, -0.05, Math.sin(a) * 0.22);
      rotor.add(nozzle);
    }
    g.add(rotor);
    g.userData.rotor = rotor;
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createBench3D(scale) {
    const g = new THREE.Group();
    const wood = getMat('bn_w', 0x785038, 0.85, 0.04);
    const iron = getMat('bn_i', 0x3b3b45, 0.6, 0.35);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.10, 0.52), wood);
    seat.position.y = 0.44;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 0.08), wood);
    back.position.set(0, 0.72, -0.22);
    back.rotation.x = -0.14;
    g.add(seat, back);
    [-0.62, 0.62].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 0.48), iron);
      leg.position.set(lx, 0.22, 0);
      g.add(leg);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createFireworkTube3D(scale) {
    const g = new THREE.Group();
    const redMat = getMat('fw_r', 0xc9424f, 0.55, 0.08);
    const goldMat = getMat('fw_g', 0xdeb248, 0.36, 0.60);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.14, 12), goldMat);
    stand.position.y = 0.07;
    g.add(stand);

    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.78, 14), redMat);
    tube.position.y = 0.48;
    tube.castShadow = true;
    g.add(tube);

    [0.24, 0.74].forEach((ry) => {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.028, 8, 18), goldMat);
      hoop.rotation.x = Math.PI * 0.5;
      hoop.position.y = ry;
      g.add(hoop);
    });
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createSkyLantern3D(scale) {
    const g = new THREE.Group();
    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xf0be6e,
      emissive: new THREE.Color(0xd97a26),
      emissiveIntensity: 0.95,
      roughness: 0.55,
      transparent: true,
      opacity: 0.90
    });
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.42, 8), paperMat));
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.14, 8), paperMat);
    cap.position.y = 0.28;
    g.add(cap);
    g.scale.setScalar(scale || 1.0);
    return g;
  }


  function createHeater3D(scale) {
    const g = new THREE.Group();
    const stone = getMat('ht_s', 0x6f7582, 0.86, 0.08);
    const gold = getMat('ht_g', 0xe6b450, 0.34, 0.56);
    const core = getMat('ht_c', 0xff9238, 0.25, 0.05, 0xff6e1f, 0.92);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.52, 12), stone);
    base.position.y = 0.26; base.castShadow = true; g.add(base);
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.36, 12), gold);
    brazier.position.y = 0.70; g.add(brazier);
    const ember = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), core);
    ember.position.y = 1.05; g.add(ember);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.03, 8, 22), gold);
    ring.rotation.x = Math.PI * 0.5; ring.position.y = 0.96; g.add(ring);
    g.userData.ember = ember;
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createSwing3D(scale) {
    const g = new THREE.Group();
    const wood = getMat('sw_w', 0x7a4e36, 0.84, 0.04);
    const oak = getMat('sw_o', 0xb67e52, 0.80, 0.04);
    const petal = getMat('sw_p', 0xf4a0bc, 0.70, 0.02);
    const rope = getMat('sw_r', 0xdcc399, 0.9, 0.0);
    [-1.15, 1.15].forEach((sx) => {
      [-0.52, 0.52].forEach((sz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.55, 8), wood);
        leg.position.set(sx, 1.22, sz * 0.65);
        leg.rotation.x = sz > 0 ? -0.24 : 0.24;
        leg.castShadow = true;
        g.add(leg);
      });
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 10), wood);
    beam.rotation.z = Math.PI * 0.5; beam.position.y = 2.42; beam.castShadow = true; g.add(beam);
    for (let i = -4; i <= 4; i++) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 7), i % 2 ? petal : getMat('sw_l', 0x4ea35d, 0.8, 0));
      fl.position.set(i * 0.27, 2.48 + Math.sin(i) * 0.04, 0.06); g.add(fl);
    }
    const seatPivot = new THREE.Group();
    seatPivot.position.set(0, 2.38, 0);
    [-0.68, 0.68].forEach((rx) => {
      const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.72, 6), rope);
      rp.position.set(rx, -0.86, 0); seatPivot.add(rp);
    });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.10, 0.56), oak);
    seat.position.set(0, -1.72, 0); seat.castShadow = true; seatPivot.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.42, 0.08), oak);
    back.position.set(0, -1.48, -0.24); seatPivot.add(back);
    g.add(seatPivot);
    g.userData.seatPivot = seatPivot;
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createTurret3D(scale) {
    const g = new THREE.Group();
    const stone = getMat('tr_s', 0x757b88, 0.86, 0.12);
    const wood = getMat('tr_w', 0x734933, 0.85, 0.04);
    const gold = getMat('tr_g', 0xebb952, 0.34, 0.58);
    const gem = getMat('tr_gem', 0x6ae8ff, 0.2, 0.2, 0x3ec8f2, 0.72);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.68, 1.75, 8), stone);
    base.position.y = 0.875; base.castShadow = true; g.add(base);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.62, 0.24, 8), wood);
    deck.position.y = 1.85; g.add(deck);
    const head = new THREE.Group();
    head.position.set(0, 2.15, 0);
    const bow = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.14), gold);
    bow.position.set(0, 0.08, 0.18); head.add(bow);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.92), wood);
    rail.position.set(0, 0.06, 0.12); head.add(rail);
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), gem);
    crystal.position.set(0, 0.26, 0.02); head.add(crystal);
    g.add(head);
    g.userData.turretHead = head;
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createObservatory3D(scale) {
    const g = new THREE.Group();
    const marble = getMat('ob_m', 0xe5dccd, 0.72, 0.05);
    const gold = getMat('ob_g', 0xebb952, 0.30, 0.65);
    const star = getMat('ob_s', 0x8beeff, 0.2, 0.1, 0x57d6ff, 0.78);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.38, 0.42, 16), marble);
    plinth.position.y = 0.21; plinth.receiveShadow = true; plinth.castShadow = true; g.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 1.35, 12), marble);
    col.position.y = 1.08; g.add(col);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.45, 12), gold);
    scope.position.set(0, 1.88, 0.12); scope.rotation.x = -0.68; g.add(scope);
    const rings = new THREE.Group();
    rings.position.set(0, 2.45, 0);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.032, 8, 28), gold);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.026, 8, 24), gold);
    r2.rotation.x = Math.PI * 0.4;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), star);
    rings.add(r1, r2, orb);
    g.add(rings);
    g.userData.rings = rings;
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createArch3D(scale) {
    const g = new THREE.Group();
    const wood = getMat('ar_w', 0x7d5139, 0.85, 0.04);
    const pink = getMat('ar_p', 0xf6a8c6, 0.75, 0.02);
    const leaf = getMat('ar_l', 0x4ca158, 0.82, 0.0);
    [-1.18, 1.18].forEach((x) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.4, 8), wood);
      p.position.set(x, 1.2, 0); p.castShadow = true; g.add(p);
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.09, 8, 20, Math.PI), wood);
    arc.position.set(0, 2.35, 0); g.add(arc);
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 7), i % 3 ? pink : leaf);
      b.position.set(Math.cos(a) * 1.22, 2.35 + Math.sin(a) * 1.22, (i % 2 ? 0.08 : -0.08));
      g.add(b);
    }
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createVault3D(level) {
    const g = new THREE.Group();
    const lv = level || 1;
    const bodyMat = lv === 1 ? getMat('vt_1', 0x7d4c31, 0.8, 0.08) : lv === 2 ? getMat('vt_2', 0x45586e, 0.55, 0.42) : getMat('vt_3', 0x264166, 0.36, 0.58);
    const trimMat = lv >= 3 ? getMat('vt_t3', 0xffd570, 0.25, 0.72, 0xe8a832, 0.24) : getMat('vt_t1', 0xdfb24c, 0.36, 0.62);
    const gemMat = lv >= 3 ? getMat('vt_g3', 0x7ef0ff, 0.18, 0.2, 0x42d4ff, 0.85) : getMat('vt_g1', 0xffc857, 0.25, 0.2, 0xeb9b26, 0.55);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, 1.25), getMat('vt_st', 0xbdb09d, 0.88, 0.04));
    plinth.position.y = 0.11; plinth.receiveShadow = true; g.add(plinth);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.86, 0.88), bodyMat);
    box.position.y = 0.64; box.castShadow = true; g.add(box);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.36, 12, 1, false, 0, Math.PI), bodyMat);
    lid.rotation.z = Math.PI * 0.5; lid.rotation.y = Math.PI * 0.5; lid.position.y = 1.07; g.add(lid);
    [-0.46, 0.46].forEach((bx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.93), trimMat);
      strap.position.set(bx, 0.65, 0); g.add(strap);
    });
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(lv >= 3 ? 0.24 : 0.16, 0), gemMat);
    crest.position.set(0, lv >= 3 ? 1.75 : 1.56, 0); g.add(crest);
    if (lv >= 2) {
      [-0.78, 0.78].forEach((px) => {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.35, 8), trimMat);
        pil.position.set(px, 0.72, 0.46); g.add(pil);
      });
    }
    g.userData.crest = crest;
    return g;
  }

  function createBottle3D(scale) {
    const g = new THREE.Group();
    const glass = new THREE.MeshStandardMaterial({ color: 0x9ce8f5, roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.72, emissive: new THREE.Color(0x42b4d9), emissiveIntensity: 0.35 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.30, 12), glass);
    body.position.y = 0.15; g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 0.14, 10), glass);
    neck.position.y = 0.35; g.add(neck);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.08, 8), getMat('bt_c', 0x8f5b38, 0.85, 0));
    cork.position.y = 0.44; g.add(cork);
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.20, 8), getMat('bt_s', 0xfff0c8, 0.7, 0, 0xffd578, 0.35));
    scroll.position.set(0, 0.16, 0); scroll.rotation.z = 0.25; g.add(scroll);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createIceFlower3D(scale) {
    const g = new THREE.Group();
    const iceMat = getMat('icf_p', 0x98f2ff, 0.22, 0.15, 0x5cd8ff, 0.65);
    const coreMat = getMat('icf_c', 0xfff3c4, 0.25, 0.1, 0xffdf80, 0.75);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 5), iceMat);
      pet.position.set(Math.cos(a) * 0.10, 0.12, Math.sin(a) * 0.10);
      pet.rotation.z = -Math.cos(a) * 0.55; pet.rotation.x = Math.sin(a) * 0.55;
      g.add(pet);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), coreMat);
    core.position.y = 0.14; g.add(core);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createStarIngot3D(scale) {
    const g = new THREE.Group();
    const steel = getMat('si_b', 0x9ecbe8, 0.26, 0.72, 0x3f7ca6, 0.22);
    const gold = getMat('si_g', 0xffd56b, 0.25, 0.75, 0xe8a832, 0.42);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.16), steel);
    g.add(bar);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), gold);
    star.position.y = 0.08; g.add(star);
    g.scale.setScalar(scale || 1.0);
    return g;
  }

  function createItemMesh3D(itemId, scale) {
    const s = scale || 1.0;
    if (itemId === 'pumpkin' || itemId === 'seed_pumpkin') return createPumpkin3D(s);
    if (itemId === 'tomato' || itemId === 'seed_tomato') return createTomato3D(s);
    if (itemId === 'berry' || itemId === 'seed_berry') return createStrawberry3D(s);
    if (itemId === 'wheat' || itemId === 'seed_wheat') return createWheat3D(s);
    if (itemId === 'rice' || itemId === 'seed_rice') return createRice3D(s);
    if (itemId === 'lotus' || itemId === 'seed_lotus') return createLotus3D(s);
    if (itemId === 'cotton' || itemId === 'seed_cotton') return createCotton3D(s);
    if (itemId === 'tulip' || itemId === 'seed_tulip') return createTulip3D(s);
    if (itemId === 'herb' || itemId === 'seed_herb') return createHerb3D(s);
    if (itemId === 'apple') return createApple3D(s);
    if (itemId === 'egg') return createEgg3D(s);
    if (itemId === 'milk') return createMilk3D(s);
    if (itemId === 'flour') return createFlour3D(s);
    if (itemId === 'butter') return createButter3D(s);
    if (itemId === 'night_shroom') return createNightShroom3D(s);
    if (itemId === 'wood') return createWoodLog3D(s);
    if (itemId === 'crystal') return createCrystal3D(s);
    if (itemId === 'pearl') return createPearl3D(s);
    if (itemId === 'ice_flower') return createIceFlower3D(s);
    if (itemId === 'star_ingot') return createStarIngot3D(s);
    if (itemId === 'bottle') return createBottle3D(s);
    if (itemId && itemId.startsWith('fish_')) return createFish3D(itemId, s);
    if (itemId && itemId.startsWith('dish_')) return createDish3D(itemId, s);

    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * s, 0.14 * s, 0.045 * s, 14),
      getMat('coin_g', 0xdeb038, 0.35, 0.62, 0x7a5200, 0.18)
    );
    coin.rotation.x = Math.PI * 0.5;
    return coin;
  }

  window.ISLE_MODELS = {
    createPumpkin3D,
    createTomato3D,
    createStrawberry3D,
    createWheat3D,
    createRice3D,
    createLotus3D,
    createCotton3D,
    createTulip3D,
    createHerb3D,
    createApple3D,
    createEgg3D,
    createMilk3D,
    createFlour3D,
    createButter3D,
    createNightShroom3D,
    createFish3D,
    createWoodLog3D,
    createCrystal3D,
    createPearl3D,
    createDish3D,
    createChicken3D,
    createCow3D,
    createTreasureChest3D,
    createSprinklerTower3D,
    createBench3D,
    createFireworkTube3D,
    createSkyLantern3D,
    createHeater3D,
    createSwing3D,
    createTurret3D,
    createObservatory3D,
    createArch3D,
    createVault3D,
    createBottle3D,
    createIceFlower3D,
    createStarIngot3D,
    createItemMesh3D
  };
})();
