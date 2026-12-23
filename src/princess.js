// src/princess.js — Princess Yangyang (Soft Eye-Care Materials & 5 Role Outfits), 7 Specialized NPCs, 4 Working Servants & 4 Purchasable 3D Pets
(function () {
  const PAL = window.ISLE_PALETTE;

  function drawKawaiiFace(ctx, w, h, expr) {
    ctx.clearRect(0, 0, w, h);

    // Warm soft peach skin (never overexposed white)
    ctx.fillStyle = '#efd0bc';
    ctx.fillRect(0, 0, w, h);

    const topGrad = ctx.createLinearGradient(0, 0, 0, h);
    topGrad.addColorStop(0.0, 'rgba(210, 152, 128, 0.28)');
    topGrad.addColorStop(0.25, 'rgba(239, 208, 188, 0.0)');
    topGrad.addColorStop(0.82, 'rgba(239, 208, 188, 0.0)');
    topGrad.addColorStop(1.0, 'rgba(210, 148, 128, 0.22)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h);

    [138, 374].forEach((cx) => {
      const cy = 236;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56);
      const hot = expr === 'delight';
      g.addColorStop(0.0, hot ? 'rgba(235, 105, 132, 0.72)' : 'rgba(230, 124, 142, 0.52)');
      g.addColorStop(0.6, 'rgba(235, 140, 156, 0.20)');
      g.addColorStop(1.0, 'rgba(235, 150, 165, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 56, 36, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = '#5c362e';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    [-1, 1].forEach((s) => {
      const ex = 256 + s * 96;
      const ey = expr === 'delight' ? 122 : expr === 'sleepy' ? 136 : 130;
      ctx.beginPath();
      ctx.moveTo(ex - s * 28, ey + (expr === 'sleepy' ? -3 : 4));
      ctx.quadraticCurveTo(ex, ey - 9, ex + s * 26, ey + 5);
      ctx.stroke();
    });

    function drawAnimeEye(cx, cy, side, mode) {
      if (mode === 'blink' || mode === 'sleepy') {
        ctx.strokeStyle = '#3d2020';
        ctx.lineWidth = 8.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (mode === 'sleepy') {
          ctx.moveTo(cx - 34, cy - 2);
          ctx.quadraticCurveTo(cx, cy + 16, cx + 34, cy - 2);
        } else {
          ctx.moveTo(cx - 34, cy + 6);
          ctx.quadraticCurveTo(cx, cy - 14, cx + 34, cy + 6);
        }
        ctx.stroke();
        return;
      }

      if (mode === 'happy_arc') {
        ctx.strokeStyle = '#3b1e1f';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 36, cy + 12);
        ctx.quadraticCurveTo(cx, cy - 24, cx + 36, cy + 10);
        ctx.stroke();
        return;
      }

      ctx.fillStyle = '#f5ede8';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 41, 44, 0, 0, Math.PI * 2);
      ctx.fill();

      const irisGrad = ctx.createLinearGradient(cx, cy - 36, cx, cy + 40);
      irisGrad.addColorStop(0.0, '#361a24');
      irisGrad.addColorStop(0.42, '#663044');
      irisGrad.addColorStop(0.78, '#ab5668');
      irisGrad.addColorStop(1.0, '#e38f88');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 33, 38, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#26111a';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 17, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f7f2ed';
      ctx.beginPath();
      ctx.ellipse(cx - side * 12, cy - 14, 11.0, 12.5, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx + side * 14, cy + 16, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#301719';
      ctx.lineWidth = 11.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy - 6);
      ctx.quadraticCurveTo(cx, cy - 48, cx + 42, cy - 4);
      ctx.stroke();
    }

    if (expr === 'wink') {
      drawAnimeEye(162, 188, -1, 'normal');
      drawAnimeEye(350, 188, 1, 'happy_arc');
    } else if (expr === 'delight') {
      drawAnimeEye(162, 188, -1, 'delight');
      drawAnimeEye(350, 188, 1, 'delight');
    } else if (expr === 'blink') {
      drawAnimeEye(162, 188, -1, 'blink');
      drawAnimeEye(350, 188, 1, 'blink');
    } else if (expr === 'sleepy') {
      drawAnimeEye(162, 192, -1, 'sleepy');
      drawAnimeEye(350, 192, 1, 'sleepy');
    } else {
      drawAnimeEye(162, 188, -1, 'normal');
      drawAnimeEye(350, 188, 1, 'normal');
    }

    ctx.fillStyle = 'rgba(188, 120, 106, 0.55)';
    ctx.beginPath();
    ctx.ellipse(256, 232, 3.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (expr === 'delight' || expr === 'wink') {
      ctx.fillStyle = '#d96272';
      ctx.strokeStyle = '#662d32';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(232, 265);
      ctx.quadraticCurveTo(256, 270, 280, 265);
      ctx.quadraticCurveTo(275, 296, 256, 296);
      ctx.quadraticCurveTo(237, 296, 232, 265);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#733539';
      ctx.lineWidth = 5.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(236, 270);
      ctx.quadraticCurveTo(256, 282, 276, 270);
      ctx.stroke();
    }
  }

  function createPrincess(scene) {
    const root = new THREE.Group();
    scene.add(root);

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // 5 Functional Role & Noble Outfits (softened tones, zero glare)
    const allOutfits = [
      { id: 'linen',   name: '初心亚麻裙', cape: 0x997d64, dressTop: 0x826852, dressSkirt: 0xdfd5c5, trim: 0xc9a97c, ribbon: 0xb86e62, boots: 0x543a2e },
      { id: 'farmer',  name: '田园农艺装', cape: 0x4e8260, dressTop: 0x5c916d, dressSkirt: 0xe3dcc8, trim: 0xdba948, ribbon: 0xd98a3d, boots: 0x573d2b },
      { id: 'chef',    name: '皇家主厨装', cape: 0xb84944, dressTop: 0xc7564e, dressSkirt: 0xe8dfd3, trim: 0xdeb04e, ribbon: 0xd64f61, boots: 0x543328 },
      { id: 'angler',  name: '沧海渔歌裙', cape: 0x3976a1, dressTop: 0x458cb3, dressSkirt: 0xd4e6ed, trim: 0xe3cc88, ribbon: 0x62bec7, boots: 0x2e516b },
      { id: 'empress', name: '星夜领主装', cape: 0x443570, dressTop: 0x34275c, dressSkirt: 0xd8d2eb, trim: 0xe6be4c, ribbon: 0xad68e3, boots: 0x2a2145 }
    ];

    const mats = {
      skin: new THREE.MeshStandardMaterial({ color: 0xefd0bc, emissive: new THREE.Color(0xc48b70), emissiveIntensity: 0.06, roughness: 0.92 }),
      hair: new THREE.MeshStandardMaterial({ color: 0x422724, roughness: 0.86 }),
      cape: new THREE.MeshStandardMaterial({ color: 0x997d64, roughness: 0.86 }),
      dressTop: new THREE.MeshStandardMaterial({ color: 0x826852, roughness: 0.86 }),
      dressSkirt: new THREE.MeshStandardMaterial({ color: 0xdfd5c5, roughness: 0.9 }),
      trim: new THREE.MeshStandardMaterial({ color: 0xc9a97c, roughness: 0.45, metalness: 0.40 }),
      ribbon: new THREE.MeshStandardMaterial({ color: 0xb86e62, roughness: 0.82 }),
      boots: new THREE.MeshStandardMaterial({ color: 0x543a2e, roughness: 0.88 }),
      crownGold: new THREE.MeshStandardMaterial({ color: 0xe3b44c, roughness: 0.35, metalness: 0.65 }),
      crownGem: new THREE.MeshStandardMaterial({ color: 0xe0527e, emissive: new THREE.Color(0xc23862), emissiveIntensity: 0.32, roughness: 0.28 })
    };

    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.44, 20),
      new THREE.MeshBasicMaterial({ color: 0x161220, transparent: true, opacity: 0.30, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.03;
    root.add(shadowDisc);

    // Legs & Boots
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.13, 0.32, 0);
    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.13, 0.32, 0);

    [leftLeg, rightLeg].forEach((leg) => {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.26, 12), mats.boots);
      boot.position.y = -0.17;
      boot.castShadow = true;
      leg.add(boot);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), mats.boots);
      toe.scale.set(0.95, 0.72, 1.28);
      toe.position.set(0, -0.26, 0.045);
      leg.add(toe);
      bodyPivot.add(leg);
    });

    // Skirt, Bodice, Capelet & Bow
    const petticoat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, 0.48, 22), mats.dressSkirt);
    petticoat.position.y = 0.44;
    petticoat.castShadow = true;
    petticoat.receiveShadow = true;
    bodyPivot.add(petticoat);

    const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.465, 0.028, 8, 24), mats.trim);
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.position.y = 0.21;
    bodyPivot.add(hemTrim);

    const overskirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.38, 0.28, 18), mats.dressTop);
    overskirt.position.y = 0.57;
    overskirt.castShadow = true;
    bodyPivot.add(overskirt);

    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.3, 16), mats.dressTop);
    bodice.position.y = 0.78;
    bodice.castShadow = true;
    bodyPivot.add(bodice);

    const capelet = new THREE.Mesh(new THREE.ConeGeometry(0.40, 0.34, 20, 1, true), mats.cape);
    capelet.material.side = THREE.DoubleSide;
    capelet.position.y = 0.82;
    capelet.castShadow = true;
    bodyPivot.add(capelet);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.04, 8, 18), mats.dressSkirt);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.93;
    bodyPivot.add(collar);

    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), mats.crownGem);
    brooch.position.set(0, 0.90, 0.19);
    bodyPivot.add(brooch);

    const backBow = new THREE.Group();
    backBow.position.set(0, 0.66, -0.23);
    [-1, 1].forEach((s) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mats.ribbon);
      wing.scale.set(1.25, 0.78, 0.45);
      wing.position.x = s * 0.105;
      wing.rotation.z = -s * 0.25;
      backBow.add(wing);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.27, 0.025), mats.ribbon);
      tail.position.set(s * 0.072, -0.15, -0.01);
      tail.rotation.z = s * 0.24;
      backBow.add(tail);
    });
    backBow.add(new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), mats.trim));
    bodyPivot.add(backBow);

    // Arms & Held Tools
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.24, 0.88, 0);
    const leftPuff = new THREE.Mesh(new THREE.SphereGeometry(0.108, 10, 10), mats.dressSkirt);
    leftPuff.position.y = -0.04;
    leftArm.add(leftPuff);
    const leftFore = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.25, 10), mats.skin);
    leftFore.position.y = -0.18;
    leftArm.add(leftFore);
    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), mats.skin);
    leftHand.position.y = -0.30;
    leftArm.add(leftHand);
    leftArm.rotation.z = 0.25;
    bodyPivot.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.24, 0.88, 0);
    const rightPuff = new THREE.Mesh(new THREE.SphereGeometry(0.108, 10, 10), mats.dressSkirt);
    rightPuff.position.y = -0.04;
    rightArm.add(rightPuff);
    const rightFore = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.25, 10), mats.skin);
    rightFore.position.set(0, -0.16, 0.06);
    rightFore.rotation.x = -0.52;
    rightArm.add(rightFore);
    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), mats.skin);
    rightHand.position.set(0, -0.25, 0.16);
    rightArm.add(rightHand);
    rightArm.rotation.x = -0.45;
    rightArm.rotation.z = -0.18;
    bodyPivot.add(rightArm);

    // Gentle Hand Lantern
    const lanternPivot = new THREE.Group();
    lanternPivot.position.set(0.03, -0.26, 0.20);
    rightArm.add(lanternPivot);
    const handleRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12), mats.crownGold);
    handleRing.position.y = -0.04;
    lanternPivot.add(handleRing);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.11, 6), mats.crownGold);
    lCap.position.y = -0.13;
    lanternPivot.add(lCap);

    const handGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf5d68a, emissive: new THREE.Color(0xe6952e), emissiveIntensity: 1.05,
      roughness: 0.28, transparent: true, opacity: 0.92
    });
    const lGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.21, 6), handGlassMat);
    lGlass.position.y = -0.26;
    lanternPivot.add(lGlass);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.05, 6), mats.crownGold);
    lBase.position.y = -0.38;
    lanternPivot.add(lBase);

    const handGlowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.lanternGlow, color: 0xeba94b, transparent: true, opacity: 0.45,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    handGlowSprite.scale.set(1.35, 1.35, 1);
    handGlowSprite.position.y = -0.26;
    lanternPivot.add(handGlowSprite);

    const handLight = new THREE.PointLight(0xebaa4b, 1.15, 9.5, 1.6);
    handLight.position.set(0.22, 0.42, 0.40);
    lanternPivot.add(handLight);

    const wateringCan = new THREE.Group();
    wateringCan.position.set(0.0, -0.26, 0.24);
    wateringCan.visible = false;
    wateringCan.add(new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.20, 12), mats.crownGold));
    const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.22, 8), mats.crownGold);
    canSpout.position.set(0, 0.04, 0.15);
    canSpout.rotation.x = 0.9;
    wateringCan.add(canSpout);
    rightArm.add(wateringCan);

    const fishingRod = new THREE.Group();
    fishingRod.position.set(0.0, -0.24, 0.18);
    fishingRod.visible = false;
    const rodShaftMat = new THREE.MeshStandardMaterial({ color: 0x8f6842, roughness: 0.78 });
    const rodShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.028, 1.65, 8), rodShaftMat);
    rodShaft.position.set(0, 0.42, 0.65);
    rodShaft.rotation.x = 1.02;
    fishingRod.add(rodShaft);
    const rodTipMarker = new THREE.Object3D();
    rodTipMarker.position.set(0, 0.86, 1.35);
    fishingRod.add(rodTipMarker);
    rightArm.add(fishingRod);

    const pickaxeGroup = new THREE.Group();
    pickaxeGroup.position.set(0.0, -0.24, 0.18);
    pickaxeGroup.visible = false;
    const pickHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.58, 8), new THREE.MeshStandardMaterial({ color: 0x704a30, roughness: 0.85 }));
    pickHandle.position.set(0, 0.14, 0.16);
    pickHandle.rotation.x = 0.85;
    pickaxeGroup.add(pickHandle);
    const pickHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.065, 0.075), mats.crownGold);
    pickHead.position.set(0, 0.34, 0.36);
    pickaxeGroup.add(pickHead);
    rightArm.add(pickaxeGroup);

    const chefSpoon = new THREE.Group();
    chefSpoon.position.set(0.0, -0.24, 0.18);
    chefSpoon.visible = false;
    const spoonWood = new THREE.MeshStandardMaterial({ color: 0xa87044, roughness: 0.75 });
    const spShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 8), spoonWood);
    spShaft.position.set(0, 0.05, 0.25);
    spShaft.rotation.x = 1.25;
    chefSpoon.add(spShaft);
    const spBowl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), spoonWood);
    spBowl.scale.y = 0.45;
    spBowl.position.set(0, -0.05, 0.54);
    chefSpoon.add(spBowl);
    rightArm.add(chefSpoon);

    const overheadSlot = new THREE.Group();
    overheadSlot.position.set(0, 1.72, 0.24);
    bodyPivot.add(overheadSlot);
    const overheadHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.lanternGlow, color: 0xebd078, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    overheadHalo.scale.set(1.2, 1.2, 1);
    overheadHalo.visible = false;
    overheadSlot.add(overheadHalo);

    const empressHalo = new THREE.Group();
    empressHalo.position.set(0, 0.95, 0);
    empressHalo.visible = false;
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.016, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xe6c873, transparent: true, opacity: 0.65 })
    );
    haloRing.rotation.x = Math.PI * 0.42;
    empressHalo.add(haloRing);
    bodyPivot.add(empressHalo);

    // Head & Face
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.24, 0);
    bodyPivot.add(headGroup);

    const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.31, 26, 22), mats.skin);
    headBase.scale.set(1.05, 0.98, 0.99);
    headBase.castShadow = true;
    headGroup.add(headBase);

    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), mats.skin);
      ear.scale.set(0.55, 0.95, 0.75);
      ear.position.set(s * 0.315, -0.02, 0.02);
      headGroup.add(ear);
    });

    const faceCanvas = document.createElement('canvas');
    faceCanvas.width = 512;
    faceCanvas.height = 384;
    const faceCtx = faceCanvas.getContext('2d');
    drawKawaiiFace(faceCtx, 512, 384, 'normal');

    const faceTex = PAL.setSRGBTexture(new THREE.CanvasTexture(faceCanvas));
    const faceShellGeo = new THREE.SphereGeometry(
      0.313, 28, 22,
      Math.PI * 0.5 - 0.82, 1.64,
      Math.PI * 0.25, Math.PI * 0.52
    );
    const faceShellMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      emissive: new THREE.Color(0xd9a891),
      emissiveMap: faceTex,
      emissiveIntensity: 0.08,
      roughness: 0.92,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    const faceShell = new THREE.Mesh(faceShellGeo, faceShellMat);
    faceShell.scale.set(1.05, 0.98, 0.99);
    headGroup.add(faceShell);

    let currentExpr = 'normal';
    function setExpression(expr) {
      if (expr === currentExpr) return;
      currentExpr = expr;
      drawKawaiiFace(faceCtx, 512, 384, expr);
      faceTex.needsUpdate = true;
    }

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.332, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.60), mats.hair);
    hairCap.position.set(0, 0.03, -0.02);
    hairCap.rotation.x = -0.18;
    hairCap.castShadow = true;
    headGroup.add(hairCap);

    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.315, 20, 16), mats.hair);
    hairBack.scale.set(1.06, 1.04, 0.88);
    hairBack.position.set(0, -0.04, -0.09);
    hairBack.castShadow = true;
    headGroup.add(hairBack);

    [
      [0, 0.215, 0.235, 0.092, 0],
      [-0.12, 0.20, 0.22, 0.09, 0.28],
      [0.12, 0.20, 0.22, 0.09, -0.28],
      [-0.25, 0.07, 0.16, 0.092, 0.36],
      [0.25, 0.07, 0.16, 0.092, -0.36],
      [-0.29, -0.08, 0.12, 0.075, 0.15],
      [0.29, -0.08, 0.12, 0.075, -0.15]
    ].forEach(([bx, by, bz, br, rz]) => {
      const bang = new THREE.Mesh(new THREE.SphereGeometry(br, 12, 10), mats.hair);
      bang.scale.set(0.95, 1.25, 0.68);
      bang.position.set(bx, by, bz);
      bang.rotation.z = rz;
      headGroup.add(bang);
    });

    const ahoge = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 8), mats.hair);
    ahoge.position.set(0.04, 0.37, 0.08);
    ahoge.rotation.z = -0.35;
    headGroup.add(ahoge);

    const hairTails = [];
    [-1, 1].forEach((s) => {
      const tp = new THREE.Group();
      tp.position.set(s * 0.22, -0.06, -0.18);
      const tie = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), mats.ribbon);
      tie.scale.set(1.35, 0.85, 0.85);
      tp.add(tie);
      const lock1 = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), mats.hair);
      lock1.scale.set(0.85, 1.55, 0.85);
      lock1.position.set(s * 0.04, -0.17, -0.03);
      lock1.castShadow = true;
      tp.add(lock1);
      const lock2 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.23, 10), mats.hair);
      lock2.rotation.x = Math.PI;
      lock2.position.set(s * 0.05, -0.33, -0.04);
      tp.add(lock2);
      headGroup.add(tp);
      hairTails.push(tp);
    });

    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.32, 0.03);
    crownGroup.rotation.x = 0.08;
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.068, 16, 1, true), mats.crownGold);
    crownBase.material.side = THREE.DoubleSide;
    crownGroup.add(crownBase);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const isFront = i === 0;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(isFront ? 0.05 : 0.038, isFront ? 0.13 : 0.088, 4), mats.crownGold);
      spike.position.set(Math.sin(a) * 0.135, isFront ? 0.09 : 0.07, Math.cos(a) * 0.135);
      spike.rotation.y = a;
      crownGroup.add(spike);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(isFront ? 0.025 : 0.016, 8, 8), isFront ? mats.crownGem : mats.crownGold);
      pearl.position.set(Math.sin(a) * 0.135, isFront ? 0.155 : 0.115, Math.cos(a) * 0.135);
      crownGroup.add(pearl);
    }
    headGroup.add(crownGroup);

    let outfitIdx = 0;
    function setOutfit(idx) {
      outfitIdx = ((idx % allOutfits.length) + allOutfits.length) % allOutfits.length;
      const o = allOutfits[outfitIdx];
      mats.cape.color.setHex(o.cape);
      mats.dressTop.color.setHex(o.dressTop);
      mats.dressSkirt.color.setHex(o.dressSkirt);
      mats.trim.color.setHex(o.trim);
      mats.ribbon.color.setHex(o.ribbon);
      mats.boots.color.setHex(o.boots);
      empressHalo.visible = outfitIdx === 4;
      return o.name;
    }

    function setRodUpgraded(upgraded) {
      rodShaftMat.color.setHex(upgraded ? 0x3a92b8 : 0x8f6842);
    }

    function setHeldTool(tool) {
      lanternPivot.visible = tool === 'lantern';
      wateringCan.visible = tool === 'water';
      fishingRod.visible = tool === 'rod';
      pickaxeGroup.visible = tool === 'pickaxe';
      chefSpoon.visible = tool === 'spoon';
    }

    let showcaseItem = null;
    let actionState = null;
    let poseMode = 'stand';
    let exprOverrideTimer = 0;
    let walkCycle = 0;
    let swingX = 0;
    let swingZ = 0;
    let blinkTimer = 2.5;
    let stepSoundPhase = 0;

    function triggerHoldShowcase(mesh3D, duration) {
      if (showcaseItem) {
        overheadSlot.remove(showcaseItem);
        showcaseItem = null;
      }
      showcaseItem = mesh3D;
      overheadSlot.add(mesh3D);
      overheadHalo.visible = true;
      const dur = duration || 1.6;
      actionState = { type: 'hold_show', timer: 0, duration: dur };
      setHeldTool('none');
      setExpression('delight');
      exprOverrideTimer = dur + 0.2;
    }

    function triggerAction(type, duration) {
      actionState = { type, timer: 0, duration: duration || 0.9 };
      if (type === 'twirl') {
        setExpression('wink');
        exprOverrideTimer = 1.2;
      } else if (type === 'wave' || type === 'cheer') {
        setExpression('delight');
        exprOverrideTimer = 1.4;
      } else if (type === 'water') {
        setHeldTool('water');
        setExpression('delight');
        exprOverrideTimer = 0.9;
      } else if (type === 'swing_tool') {
        setHeldTool('pickaxe');
        setExpression('wink');
        exprOverrideTimer = 0.65;
      } else if (type === 'jump') {
        setExpression('delight');
        exprOverrideTimer = 0.55;
      }
    }

    function setPoseMode(mode) {
      poseMode = mode;
      if (mode === 'fishing') {
        setHeldTool('rod');
        setExpression('normal');
      } else if (mode === 'cooking_stir') {
        setHeldTool('spoon');
        setExpression('wink');
      } else if (mode === 'tailor_spin') {
        setHeldTool('none');
        setExpression('delight');
      } else if (mode === 'sleeping') {
        setHeldTool('none');
        setExpression('sleepy');
      } else if (mode === 'riding') {
        setHeldTool('lantern');
        setExpression('delight');
      } else {
        setHeldTool('lantern');
        setExpression('normal');
      }
    }

    function getRodTipWorld(targetVec) {
      rodTipMarker.getWorldPosition(targetVec);
      return targetVec;
    }

    function update(dt, time, speedRatio, turnRate, oilRatio, isDaytime) {
      bodyPivot.position.set(0,0,0);
      for(const limb of [leftArm,rightArm,leftLeg,rightLeg])limb.rotation.set(0,0,0);
      for(const t of hairTails)t.rotation.x=.14;
      bodyPivot.rotation.set(0, 0, 0);
      headGroup.rotation.set(0, 0, 0);
      shadowDisc.visible = poseMode !== 'sleeping' && poseMode !== 'riding';

      if (poseMode === 'sleeping') {
        setExpression('sleepy');
      } else if (exprOverrideTimer > 0) {
        exprOverrideTimer -= dt;
        if (exprOverrideTimer <= 0) setExpression('normal');
      } else {
        blinkTimer -= dt;
        if (blinkTimer <= 0) {
          setExpression('blink');
          if (blinkTimer <= -0.13) {
            setExpression('normal');
            blinkTimer = 2.6 + Math.random() * 2.8;
          }
        }
      }

      if (poseMode === 'sleeping') {
        bodyPivot.position.set(0, 0.25, 0);
        bodyPivot.rotation.x = -Math.PI * 0.48;
        leftArm.rotation.set(-0.2, 0, 0.15);
        rightArm.rotation.set(-0.2, 0, -0.15);
        leftLeg.rotation.x = 0;
        rightLeg.rotation.x = 0;
        return;
      }

      if (poseMode === 'riding') {
        const gallop = Math.abs(Math.sin(time * 13.0)) * 0.08 * Math.min(1.2, speedRatio + 0.2);
        bodyPivot.position.set(0, 0.54 + gallop, 0);
        bodyPivot.rotation.x = 0.12 * speedRatio;
        leftLeg.rotation.set(-0.75, 0, -0.38);
        rightLeg.rotation.set(-0.75, 0, 0.38);
        leftArm.rotation.set(-0.6, 0, 0.22);
        rightArm.rotation.set(-0.55, 0, -0.2);
        return;
      }

      if (poseMode === 'cooking_stir') {
        const stirA = time * 8.5;
        bodyPivot.position.y = Math.abs(Math.sin(stirA * 0.5)) * 0.04;
        bodyPivot.rotation.x = 0.14;
        leftArm.rotation.set(-0.65, 0, 0.32);
        rightArm.rotation.set(-1.05 + Math.sin(stirA) * 0.24, Math.cos(stirA) * 0.28, -0.15 + Math.cos(stirA) * 0.22);
        headGroup.rotation.z = Math.sin(stirA * 0.5) * 0.07;
        return;
      }

      if (poseMode === 'tailor_spin') {
        bodyPivot.position.y = 0.24 + Math.sin(time * 5.0) * 0.06;
        bodyPivot.rotation.y = time * 5.8;
        leftArm.rotation.set(-0.5, 0, 1.1);
        rightArm.rotation.set(-0.5, 0, -1.1);
        return;
      }

      if (poseMode === 'fishing') {
        bodyPivot.position.y = Math.sin(time * 2.2) * 0.02;
        leftArm.rotation.set(-0.3, 0, 0.2);
        rightArm.rotation.set(-0.85 + Math.sin(time * 2.0) * 0.04, 0, -0.1);
        leftLeg.rotation.x = 0;
        rightLeg.rotation.x = 0;
        return;
      }

      let jumpY = 0;
      if (speedRatio > 0.03) {
        const freq = root.userData.sprint ? 18.6 : 7 + speedRatio * 3.5;
        walkCycle += dt * freq;
        bodyPivot.position.y = Math.abs(Math.sin(walkCycle)) * 0.075 * speedRatio;
        bodyPivot.rotation.z = Math.sin(walkCycle) * 0.05 * speedRatio;
        bodyPivot.rotation.x = 0.06 * speedRatio;

        leftLeg.rotation.x = Math.sin(walkCycle) * 0.62 * speedRatio;
        rightLeg.rotation.x = -Math.sin(walkCycle) * 0.62 * speedRatio;
        leftArm.rotation.x = -Math.sin(walkCycle) * 0.48 * speedRatio;
        leftArm.rotation.z = 0.25;
        rightArm.rotation.x = -0.48 + Math.sin(walkCycle) * 0.16 * speedRatio;
        rightArm.rotation.z = -0.18;

        hairTails[0].rotation.x = 0.16 + Math.abs(Math.sin(walkCycle + 0.6)) * 0.28 * speedRatio;
        hairTails[1].rotation.x = 0.16 + Math.abs(Math.sin(walkCycle + 0.9)) * 0.28 * speedRatio;

        const curStep = Math.floor(walkCycle / Math.PI);
        if (curStep !== stepSoundPhase) {
          stepSoundPhase = curStep;
          if (window.COZY_AUDIO && !root.userData.air) window.COZY_AUDIO.playStep(root.userData.sprint?1.18:0.94);
        }
      } else {
        bodyPivot.position.y = Math.sin(time * 2.2) * 0.018;
        leftLeg.rotation.x *= 0.82;
        rightLeg.rotation.x *= 0.82;
        leftArm.rotation.set(Math.sin(time * 1.8) * 0.05, 0, 0.25);
        rightArm.rotation.set(-0.45 + Math.sin(time * 2.1) * 0.04, 0, -0.18);
        headGroup.rotation.z = Math.sin(time * 1.2) * 0.03;
      }

      if (actionState) {
        actionState.timer += dt;
        const p = THREE.MathUtils.clamp(actionState.timer / actionState.duration, 0, 1);
        if (actionState.type === 'jump') {
          jumpY = Math.sin(p * Math.PI) * 0.36;
          leftArm.rotation.z = 0.68;
          rightArm.rotation.z = -0.54;
        } else if (actionState.type === 'twirl') {
          jumpY = Math.sin(p * Math.PI) * 0.20;
          bodyPivot.rotation.y = p * Math.PI * 2;
        } else if (actionState.type === 'wave') {
          jumpY = Math.abs(Math.sin(p * Math.PI * 2)) * 0.10;
          leftArm.rotation.set(-2.3, 0, 0.42 + Math.sin(p * Math.PI * 6) * 0.38);
        } else if (actionState.type === 'cheer') {
          jumpY = Math.abs(Math.sin(p * Math.PI * 2)) * 0.22;
          leftArm.rotation.set(-2.35, 0, 0.38);
          rightArm.rotation.set(-2.15, 0, -0.38);
        } else if (actionState.type === 'water') {
          bodyPivot.rotation.x = Math.sin(p * Math.PI) * 0.30;
          rightArm.rotation.set(-0.95 - Math.sin(p * Math.PI * 3) * 0.18, 0, -0.1);
        } else if (actionState.type === 'hold_show') {
          jumpY = p < 0.22 ? Math.sin((p / 0.22) * Math.PI) * 0.22 : Math.sin(time * 5.0) * 0.025;
          leftArm.rotation.set(-2.6, 0, 0.25);
          rightArm.rotation.set(-2.6, 0, -0.25);
          if (showcaseItem) {
            showcaseItem.scale.setScalar(Math.min(1.0, p * 4.2));
            showcaseItem.rotation.y += dt * 2.6;
          }
        } else if (actionState.type === 'swing_tool') {
          const swingArc = p < 0.38 ? -2.1 * (p / 0.38) : -2.1 + 2.4 * ((p - 0.38) / 0.62);
          bodyPivot.rotation.x = p > 0.35 ? 0.22 * Math.sin(p * Math.PI) : -0.14;
          rightArm.rotation.set(-0.5 + swingArc, 0, -0.12);
        }
        bodyPivot.position.y += jumpY;
        if (p >= 1) {
          if (['water', 'swing_tool', 'hold_show'].includes(actionState.type)) setHeldTool('lantern');
          if (showcaseItem) {
            overheadSlot.remove(showcaseItem);
            showcaseItem = null;
            overheadHalo.visible = false;
          }
          actionState = null;
        }
      }

      if (empressHalo.visible) empressHalo.rotation.y = time * 1.2;

      const targetSwingZ = THREE.MathUtils.clamp(-turnRate * 0.28 + Math.sin(walkCycle) * 0.12 * speedRatio, -0.38, 0.38);
      const targetSwingX = THREE.MathUtils.clamp(0.10 * speedRatio + Math.cos(walkCycle * 2) * 0.07 * speedRatio, -0.28, 0.28);
      swingZ += (targetSwingZ - swingZ) * Math.min(1, dt * 10);
      swingX += (targetSwingX - swingX) * Math.min(1, dt * 10);
      lanternPivot.rotation.z = swingZ;
      lanternPivot.rotation.x = 0.45 + swingX;

      const flicker = 0.95 + 0.05 * Math.sin(time * 9.3);
      const glowFactor = (0.30 + 0.70 * THREE.MathUtils.clamp(oilRatio, 0, 1)) * flicker;
      handLight.intensity = 1.15 * glowFactor * (isDaytime ? 0.18 : 1.0);
      handGlassMat.emissiveIntensity = (0.35 + 0.85 * glowFactor) * (isDaytime ? 0.45 : 1.0);
      handGlowSprite.material.opacity = (0.15 + 0.38 * glowFactor) * (isDaytime ? 0.22 : 1.0);
    }

    return {
      rig:{bodyPivot,leftArm,rightArm,leftLeg,rightLeg,hairTails,capelet,headGroup,lanternPivot},
      root,
      setOutfit,
      getOutfitIndex: () => outfitIdx,
      setRodUpgraded,
      setExpression,
      setHeldTool,
      triggerAction,
      triggerHoldShowcase,
      setPoseMode,
      getPoseMode: () => poseMode,
      getRodTipWorld,
      update
    };
  }

  // Helper to build stylized chibi humanoid for NPCs & Servants
  function buildChibiPerson(coatHex, hatHex, hairHex, hatStyle) {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xedd0bc, roughness: 0.9 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairHex || 0x4a342b, roughness: 0.86 });
    const coatMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.86 });
    const hatMat = new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.82 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x24181a });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xe38696, transparent: true, opacity: 0.48 });

    const sh = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 16),
      new THREE.MeshBasicMaterial({ color: 0x181322, transparent: true, opacity: 0.26, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    g.add(sh);

    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.72, 14), coatMat);
    tunic.position.y = 0.44;
    tunic.castShadow = true;
    g.add(tunic);

    const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.29, 0.46, 12, 1, false, -0.9, 1.8), new THREE.MeshStandardMaterial({ color: 0xdfd5c5, roughness: 0.9 }));
    apron.position.y = 0.38;
    if (hatStyle === 'straw' || hatStyle === 'chef') g.add(apron);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 16), skinMat);
    head.position.y = 1.02;
    head.castShadow = true;
    g.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.265, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 1.05, -0.02);
    hair.rotation.x = -0.18;
    g.add(hair);

    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
      eye.position.set(s * 0.088, 1.02, 0.23);
      g.add(eye);
      const bl = new THREE.Mesh(new THREE.CircleGeometry(0.036, 10), blushMat);
      bl.position.set(s * 0.135, 0.97, 0.22);
      bl.rotation.y = s * 0.35;
      g.add(bl);
    });

    if (hatStyle === 'straw') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 0.04, 14), hatMat);
      brim.position.y = 1.22;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 12), hatMat);
      top.position.y = 1.30;
      g.add(brim, top);
    } else if (hatStyle === 'chef') {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.12, 12), hatMat);
      band.position.y = 1.25;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), hatMat);
      puff.scale.y = 0.78;
      puff.position.y = 1.38;
      g.add(band, puff);
    } else if (hatStyle === 'cone') {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.34, 12), hatMat);
      cone.position.y = 1.34;
      g.add(cone);
    } else {
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.29, 0.16, 12), hatMat);
      hat.position.y = 1.25;
      hat.rotation.x = -0.08;
      g.add(hat);
    }
    const neck=new THREE.Group();neck.position.y=.81;g.add(neck);
    for(const o of [...g.children])if(o!==neck && o.position.y>.8){neck.add(o);o.position.y-=.81}
    const arms=[],legs=[];
    for(const s of [-1,1]){
      const a=new THREE.Group();a.position.set(.217*s,.726,0);
      const sleeve=new THREE.Mesh(new THREE.CylinderGeometry(.084,.069,.29,9),coatMat);
      sleeve.position.y=-.135;const palm=new THREE.Mesh(new THREE.SphereGeometry(.075,9,7),skinMat);
      palm.position.y=-.299;a.add(sleeve,palm);g.add(a);arms.push(a);
      const foot=new THREE.Mesh(new THREE.SphereGeometry(.099,10,7),hairMat);
      foot.position.set(s*.135,.085,.074);foot.scale.z=1.44;legs.push(foot);g.add(foot)
    }
    g.userData.rig={arms,neck,legs};
    return g;
  }

  // 7 Specialized Named NPCs across the 4 Regions
  function createVillagers(scene, world) {
    const defs = [
      { id: 'steward',    name: '总管·顾伯',   title: '主线指引·招募佣人', region: 'region_home',       x: -3.2,  z: -32.2, rotY: 0.25, coat: 0x56426e, hat: 0xd4af58, hatStyle: 'top',   role: 'steward' },
      { id: 'carpenter',  name: '大匠·言初',   title: '版图扩建·家园建造', region: 'region_home',       x: 5.2,   z: 8.8,   rotY: -0.6, coat: 0x4f785c, hat: 0xc99c52, hatStyle: 'straw', role: 'carpenter' },
      { id: 'pet_keeper', name: '培育师·团团', title: '萌宠购买与领养',   region: 'region_home',       x: 4.8,   z: 22.8,  rotY: -0.5, coat: 0xc96b88, hat: 0xe6bccb, hatStyle: 'chef',  role: 'pet_shop' },
      { id: 'captain',    name: '船长·奥文',   title: '旱地种子·特产商行', region: 'region_home',       x: 14.2,  z: 15.8,  onDock: true, rotY: -Math.PI * 0.5, coat: 0x355e82, hat: 0x263f59, hatStyle: 'top', role: 'dock_trader' },
      { id: 'agronomist', name: '农艺师·青禾', title: '水田花圃·牧场良种', region: 'region_grove',      x: -22.2, z: 7.2,   rotY: 0.85, coat: 0x4f8a5b, hat: 0xd6b76e, hatStyle: 'straw', role: 'agronomist' },
      { id: 'curator',    name: '馆长·博雅',   title: '水族收藏·精工钓竿', region: 'region_harbor',     x: 25.4,  z: 33.2,  customY: 0.95, rotY: -0.8, coat: 0x366885, hat: 0xdbe3eb, hatStyle: 'top', role: 'curator' },
      { id: 'keeper',     name: '守塔人·星澜', title: '观星灯塔·星夜庆典', region: 'region_lighthouse', x: 28.0,  z: -32.0, rotY: -0.4, coat: 0x3d3866, hat: 0xe0be5e, hatStyle: 'cone',  role: 'lighthouse_keeper' }
    ];

    return defs.map((d, idx) => {
      const g = buildChibiPerson(d.coat, d.hat, 0x4a342b, d.hatStyle);
      const y = typeof d.customY === 'number' ? d.customY : (d.onDock ? 0.62 : world.getTerrainHeight(d.x, d.z));
      g.position.set(d.x, y, d.z);
      g.rotation.y = d.rotY;
      g.visible = d.region === 'region_home';
      scene.add(g);
      return { ...d, y, group: g, homeRot: d.rotY, hopTimer: 0, phase: idx * 1.3 };
    });
  }

  // 4 Recruitable Working Servants who walk and work on the 3D Island!
  function createServants(scene, world) {
    const defs = [
      { id: 'srv_farmer',  name: '农夫·阿穗',   roleLabel: '自动浇水·收获农牧', cost: 110, x: -5.2, z: 29.5, coat: 0x558c5a, hat: 0xd9b968, hatStyle: 'straw' },
      { id: 'srv_miner',   name: '矿木工·铁柱', roleLabel: '自动伐木·开采紫晶', cost: 150, x: 4.5,  z: 14.5, coat: 0x7d583a, hat: 0xd69e3a, hatStyle: 'top' },
      { id: 'srv_lighter', name: '巡灯人·阿星', roleLabel: '夜间巡岛点灯·捕萤', cost: 130, x: 0.8,  z: 18.0, coat: 0x3c4a78, hat: 0xd9b24c, hatStyle: 'cone' },
      { id: 'srv_chef',    name: '侍者·小桃',   roleLabel: '厨房增幅·夜市自动售菜', cost: 170, x: -3.6, z: -38.8, coat: 0xc95b54, hat: 0xebe3d5, hatStyle: 'chef' }
    ];

    return defs.map((d, idx) => {
      const g = buildChibiPerson(d.coat, d.hat, 0x3d2822, d.hatStyle);
      const y = world.getWalkHeight(d.x, d.z);
      g.position.set(d.x, y, d.z);
      g.visible = false;
      scene.add(g);
      return {
        ...d,
        hired: false,
        working: true,
        group: g,
        y,
        homeX: d.x,
        homeZ: d.z,
        targetX: d.x,
        targetZ: d.z,
        workTimer: 2.0 + idx * 0.8,
        statusText: '待命中',
        phase: idx * 1.7
      };
    });
  }

  // 4 Purchasable / Adoptable Cute 3D Pets (Fox, Lucky Cat, Ranch Shiba Dog, Night Snow Owl)
  function createPets(scene) {
    const pets = [];
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x221418 });

    // 1. Flame Fox (糖糖) — Loot collector & Mountable steed
    const foxGroup = new THREE.Group();
    const foxMat = new THREE.MeshStandardMaterial({ color: 0xd97034, roughness: 0.86 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xebe0cf, roughness: 0.9 });
    const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), foxMat);
    fBody.scale.set(0.95, 0.85, 1.35); fBody.position.y = 0.24; fBody.castShadow = true; foxGroup.add(fBody);
    const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), foxMat);
    fHead.position.set(0, 0.44, 0.18); fHead.castShadow = true; foxGroup.add(fHead);
    const fSnout = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 10), creamMat);
    fSnout.rotation.x = Math.PI * 0.5; fSnout.position.set(0, 0.40, 0.38); foxGroup.add(fSnout);
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.19, 6), foxMat);
      ear.position.set(s * 0.13, 0.64, 0.16); ear.rotation.z = -s * 0.25; foxGroup.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
      eye.position.set(s * 0.085, 0.46, 0.36); foxGroup.add(eye);
    });
    const fTail = new THREE.Group();
    fTail.position.set(0, 0.26, -0.24);
    const tailMain = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), foxMat);
    tailMain.scale.set(0.85, 0.85, 1.65); tailMain.position.set(0, 0.06, -0.16); fTail.add(tailMain);
    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), creamMat);
    tailTip.position.set(0, 0.09, -0.32); fTail.add(tailTip);
    foxGroup.add(fTail);
    const saddleRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 24), new THREE.MeshBasicMaterial({ color: 0xdec05b, transparent: true, opacity: 0.72 }));
    saddleRing.rotation.x = Math.PI * 0.5; saddleRing.position.y = 0.06; saddleRing.visible = false;
    foxGroup.add(saddleRing);
    scene.add(foxGroup);
    pets.push({
      id: 'fox', icon: '🦊', name: '赤焰灵狐·糖糖', cost: 90,
      perk: '自动拾取大范围掉落物，且可按 [R] 骑乘加速跑图',
      group: foxGroup, tail: fTail, saddleRing,
      homeX: 6.2, homeZ: 23.6, x: 6.2, z: 23.6, rotY: -0.4, phase: 0, happyTimer: 0
    });

    // 2. Lucky Calico Cat (布丁) — Fishing & Tavern tip booster
    const catGroup = new THREE.Group();
    const catCream = new THREE.MeshStandardMaterial({ color: 0xebe2d3, roughness: 0.88 });
    const catOrange = new THREE.MeshStandardMaterial({ color: 0xd98a3c, roughness: 0.86 });
    const bellGold = new THREE.MeshStandardMaterial({ color: 0xe3b948, roughness: 0.3, metalness: 0.65 });
    const cBody = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), catCream);
    cBody.scale.set(0.95, 0.88, 1.22); cBody.position.y = 0.21; cBody.castShadow = true; catGroup.add(cBody);
    const cPatch = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), catOrange);
    cPatch.position.set(0.06, 0.26, -0.04); catGroup.add(cPatch);
    const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), catCream);
    cHead.position.set(0, 0.41, 0.14); cHead.castShadow = true; catGroup.add(cHead);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 14), new THREE.MeshStandardMaterial({ color: 0xc94242 }));
    collar.rotation.x = Math.PI * 0.5; collar.position.set(0, 0.29, 0.12); catGroup.add(collar);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), bellGold);
    bell.position.set(0, 0.27, 0.25); catGroup.add(bell);
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.14, 5), catOrange);
      ear.position.set(s * 0.12, 0.58, 0.13); ear.rotation.z = -s * 0.22; catGroup.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
      eye.position.set(s * 0.08, 0.43, 0.31); catGroup.add(eye);
    });
    const cTail = new THREE.Group();
    cTail.position.set(0, 0.24, -0.20);
    const ctMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.32, 8), catOrange);
    ctMesh.position.set(0, 0.12, -0.08); ctMesh.rotation.x = -0.6; cTail.add(ctMesh);
    catGroup.add(cTail);
    scene.add(catGroup);
    pets.push({
      id: 'cat', icon: '🐱', name: '招财橘猫·布丁', cost: 110,
      perk: '钓鱼咬钩提速35%且稀有鱼概率提升，市集与夜市售卖收益 +15%',
      group: catGroup, tail: cTail,
      homeX: 6.8, homeZ: 21.8, x: 6.8, z: 21.8, rotY: -0.7, phase: 1.6, happyTimer: 0
    });

    // 3. Ranch Shiba Dog (旺财) — Farm & Ranch bonus yield + mood comfort
    const dogGroup = new THREE.Group();
    const dogTan = new THREE.MeshStandardMaterial({ color: 0xcf964e, roughness: 0.86 });
    const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), dogTan);
    dBody.scale.set(0.96, 0.90, 1.28); dBody.position.y = 0.23; dBody.castShadow = true; dogGroup.add(dBody);
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 12), dogTan);
    dHead.position.set(0, 0.43, 0.16); dHead.castShadow = true; dogGroup.add(dHead);
    const dMuzzle = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), creamMat);
    dMuzzle.position.set(0, 0.39, 0.32); dogGroup.add(dMuzzle);
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.13, 5), dogTan);
      ear.position.set(s * 0.12, 0.59, 0.15); ear.rotation.z = -s * 0.18; dogGroup.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
      eye.position.set(s * 0.08, 0.45, 0.32); dogGroup.add(eye);
    });
    const dTail = new THREE.Group();
    dTail.position.set(0, 0.32, -0.22);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.032, 7, 12, Math.PI * 1.3), dogTan);
    curl.rotation.y = Math.PI * 0.5; dTail.add(curl);
    dogGroup.add(dTail);
    scene.add(dogGroup);
    pets.push({
      id: 'dog', icon: '🐶', name: '牧羊柴犬·旺财', cost: 100,
      perk: '收获农作物、鸡蛋、鲜奶时有 35% 概率额外叼回 +1 份，并持续恢复心情',
      group: dogGroup, tail: dTail,
      homeX: 5.2, homeZ: 24.8, x: 5.2, z: 24.8, rotY: -0.2, phase: 3.1, happyTimer: 0
    });

    // 4. Starlight Snow Owl (雪球) — Night lantern & auto-firefly/night-shroom scout
    const owlGroup = new THREE.Group();
    const owlFeather = new THREE.MeshStandardMaterial({ color: 0xdfe4ed, roughness: 0.85 });
    const owlWing = new THREE.MeshStandardMaterial({ color: 0x9aa8c2, roughness: 0.84 });
    const owlGold = new THREE.MeshStandardMaterial({ color: 0xe3b84a, emissive: new THREE.Color(0xc28e24), emissiveIntensity: 0.35, roughness: 0.4 });
    const oBody = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), owlFeather);
    oBody.scale.set(0.95, 1.18, 0.92); oBody.position.y = 0.46; oBody.castShadow = true; owlGroup.add(oBody);
    [-1, 1].forEach((s) => {
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), owlWing);
      w.scale.set(0.38, 1.1, 0.78); w.position.set(s * 0.17, 0.45, 0); owlGroup.add(w);
      const eyeRing = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), owlGold);
      eyeRing.position.set(s * 0.072, 0.54, 0.14); owlGroup.add(eyeRing);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
      pup.position.set(s * 0.074, 0.54, 0.175); owlGroup.add(pup);
    });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 5), owlGold);
    beak.rotation.x = Math.PI * 0.55; beak.position.set(0, 0.50, 0.19); owlGroup.add(beak);
    scene.add(owlGroup);
    pets.push({
      id: 'owl', icon: '🦉', name: '星夜雪鸮·雪球', cost: 140,
      perk: '夜晚自动伴飞提灯、自动捕捉大范围萤火虫补灯油，并使夜光灵菇产量翻倍',
      group: owlGroup, tail: null, isFlying: true,
      homeX: 3.6, homeZ: 24.4, x: 3.6, z: 24.4, rotY: 0.3, phase: 4.5, happyTimer: 0
    });

    return pets;
  }

  window.ISLE_PRINCESS = { buildChibiPerson, createPrincess, createVillagers, createServants, createPets };
})();
