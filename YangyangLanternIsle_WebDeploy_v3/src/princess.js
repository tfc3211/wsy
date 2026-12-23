// src/princess.js — Eye-Comfort Chibi Princess Yangyang, 7 Specialized NPCs, 4 Working 3D Servants & 4 Adoptable Skill Pets!
(function () {
  const PAL = window.ISLE_PALETTE;
  const MODELS = window.ISLE_MODELS;

  function drawKawaiiFace(ctx, w, h, expr) {
    ctx.clearRect(0, 0, w, h);

    // Warm soft porcelain skin (gentle tone, zero harsh white glare)
    ctx.fillStyle = '#f2d3be';
    ctx.fillRect(0, 0, w, h);

    const topGrad = ctx.createLinearGradient(0, 0, 0, h);
    topGrad.addColorStop(0.0, 'rgba(215, 155, 130, 0.26)');
    topGrad.addColorStop(0.25, 'rgba(242, 211, 190, 0.0)');
    topGrad.addColorStop(0.82, 'rgba(242, 211, 190, 0.0)');
    topGrad.addColorStop(1.0, 'rgba(215, 148, 128, 0.22)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h);

    [138, 374].forEach((cx) => {
      const cy = 236;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 54);
      g.addColorStop(0.0, expr === 'delight' ? 'rgba(235, 108, 132, 0.65)' : 'rgba(235, 122, 142, 0.48)');
      g.addColorStop(0.6, 'rgba(235, 140, 156, 0.18)');
      g.addColorStop(1.0, 'rgba(235, 150, 165, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 54, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = '#5c362e';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    [-1, 1].forEach((s) => {
      const ex = 256 + s * 96;
      const ey = expr === 'delight' ? 124 : expr === 'sleepy' ? 136 : 130;
      ctx.beginPath();
      ctx.moveTo(ex - s * 28, ey + (expr === 'sleepy' ? -3 : 4));
      ctx.quadraticCurveTo(ex, ey - 9, ex + s * 26, ey + 5);
      ctx.stroke();
    });

    function drawAnimeEye(cx, cy, side, mode) {
      if (mode === 'blink' || mode === 'sleepy') {
        ctx.strokeStyle = '#3d201f';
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
        ctx.strokeStyle = '#3b1d1e';
        ctx.lineWidth = 9.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 35, cy + 11);
        ctx.quadraticCurveTo(cx, cy - 22, cx + 35, cy + 10);
        ctx.stroke();
        return;
      }

      ctx.fillStyle = '#f7efe9';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 40, 43, 0, 0, Math.PI * 2);
      ctx.fill();

      const irisGrad = ctx.createLinearGradient(cx, cy - 36, cx, cy + 40);
      irisGrad.addColorStop(0.0, '#361a25');
      irisGrad.addColorStop(0.45, '#663044');
      irisGrad.addColorStop(0.8, '#a85465');
      irisGrad.addColorStop(1.0, '#e38f88');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 32, 37, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#261019';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 16, 19, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f7f2ec';
      ctx.beginPath();
      ctx.ellipse(cx - side * 12, cy - 13, 10.5, 12, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx + side * 13, cy + 15, 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#301719';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 41, cy - 6);
      ctx.quadraticCurveTo(cx, cy - 46, cx + 41, cy - 4);
      ctx.stroke();
    }

    if (expr === 'wink') {
      drawAnimeEye(162, 188, -1, 'normal');
      drawAnimeEye(350, 188, 1, 'happy_arc');
    } else if (expr === 'delight') {
      drawAnimeEye(162, 188, -1, 'normal');
      drawAnimeEye(350, 188, 1, 'normal');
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

    ctx.fillStyle = 'rgba(190, 120, 108, 0.52)';
    ctx.beginPath();
    ctx.ellipse(256, 232, 3.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (expr === 'delight' || expr === 'wink') {
      ctx.fillStyle = '#d96272';
      ctx.strokeStyle = '#662d32';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(234, 266);
      ctx.quadraticCurveTo(256, 270, 278, 266);
      ctx.quadraticCurveTo(274, 294, 256, 294);
      ctx.quadraticCurveTo(238, 294, 234, 266);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'sleepy') {
      ctx.fillStyle = '#d47882';
      ctx.beginPath();
      ctx.ellipse(256, 274, 7.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#733438';
      ctx.lineWidth = 5.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(235, 269);
      ctx.quadraticCurveTo(245, 280, 256, 272);
      ctx.quadraticCurveTo(267, 280, 277, 269);
      ctx.stroke();
    }
  }

  function createPrincess(scene) {
    const root = new THREE.Group();
    scene.add(root);

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const allOutfits = [
      { id: 'linen', name: '初心亚麻田园裙', cape: 0x997d64, dressTop: 0x826852, dressSkirt: 0xe6dccb, trim: 0xc9a87a, ribbon: 0xb86e62, boots: 0x52382c },
      { id: 'sakura', name: '绯樱提灯巡游裙', cape: 0xc44d47, dressTop: 0xcf5b50, dressSkirt: 0xf0e0d4, trim: 0xdfa948, ribbon: 0xd45266, boots: 0x523228 },
      { id: 'harvest', name: '丰收金穗农艺装', cape: 0x4b7d5e, dressTop: 0x5b8f6e, dressSkirt: 0xeee6d0, trim: 0xdfb444, ribbon: 0xd98f40, boots: 0x543b2a },
      { id: 'mermaid', name: '人鱼星海垂钓装', cape: 0x3877a3, dressTop: 0x448eb5, dressSkirt: 0xd8ecf2, trim: 0xe8d58c, ribbon: 0x67c4cf, boots: 0x2d526b },
      { id: 'empress', name: '星夜女皇加冕服', cape: 0x423370, dressTop: 0x322559, dressSkirt: 0xdcd6f0, trim: 0xe6be4c, ribbon: 0xaf6be0, boots: 0x271f42 }
    ];

    const mats = {
      skin: new THREE.MeshStandardMaterial({ color: 0xffe2cf, emissive: new THREE.Color(0xd99e82), emissiveIntensity: 0.26, roughness: 0.92 }),
      hair: new THREE.MeshStandardMaterial({ color: 0x422623, emissive: new THREE.Color(0x201012), emissiveIntensity: 0.22, roughness: 0.88 }),
      cape: new THREE.MeshStandardMaterial({ color: 0x997d64, roughness: 0.88 }),
      dressTop: new THREE.MeshStandardMaterial({ color: 0x826852, roughness: 0.88 }),
      dressSkirt: new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.9 }),
      trim: new THREE.MeshStandardMaterial({ color: 0xc9a87a, roughness: 0.48, metalness: 0.38 }),
      ribbon: new THREE.MeshStandardMaterial({ color: 0xb86e62, roughness: 0.85 }),
      boots: new THREE.MeshStandardMaterial({ color: 0x52382c, roughness: 0.9 }),
      crownGold: new THREE.MeshStandardMaterial({ color: 0xe6b84c, roughness: 0.35, metalness: 0.65 }),
      crownGem: new THREE.MeshStandardMaterial({ color: 0xe0527e, emissive: new THREE.Color(0xc43b68), emissiveIntensity: 0.32, roughness: 0.3 })
    };

    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.44, 20),
      new THREE.MeshBasicMaterial({ color: 0x161120, transparent: true, opacity: 0.30, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.03;
    root.add(shadowDisc);

    const leftLeg = new THREE.Group(); leftLeg.position.set(-0.13, 0.32, 0);
    const rightLeg = new THREE.Group(); rightLeg.position.set(0.13, 0.32, 0);
    [leftLeg, rightLeg].forEach((leg) => {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.26, 12), mats.boots);
      boot.position.y = -0.17; boot.castShadow = true; leg.add(boot);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), mats.boots);
      toe.scale.set(0.95, 0.72, 1.28); toe.position.set(0, -0.26, 0.045); leg.add(toe);
      bodyPivot.add(leg);
    });

    const petticoat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, 0.48, 22), mats.dressSkirt);
    petticoat.position.y = 0.44; petticoat.castShadow = true; petticoat.receiveShadow = true; bodyPivot.add(petticoat);
    const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.465, 0.028, 8, 24), mats.trim);
    hemTrim.rotation.x = Math.PI / 2; hemTrim.position.y = 0.21; bodyPivot.add(hemTrim);
    const overskirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.38, 0.28, 18), mats.dressTop);
    overskirt.position.y = 0.57; overskirt.castShadow = true; bodyPivot.add(overskirt);
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.3, 16), mats.dressTop);
    bodice.position.y = 0.78; bodice.castShadow = true; bodyPivot.add(bodice);
    const capelet = new THREE.Mesh(new THREE.ConeGeometry(0.40, 0.34, 20, 1, true), mats.cape);
    capelet.material.side = THREE.DoubleSide; capelet.position.y = 0.82; capelet.castShadow = true; bodyPivot.add(capelet);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.04, 8, 18), mats.dressSkirt);
    collar.rotation.x = Math.PI / 2; collar.position.y = 0.93; bodyPivot.add(collar);
    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), mats.crownGem);
    brooch.position.set(0, 0.90, 0.19); bodyPivot.add(brooch);

    const backBow = new THREE.Group();
    backBow.position.set(0, 0.66, -0.23);
    [-1, 1].forEach((s) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mats.ribbon);
      wing.scale.set(1.25, 0.78, 0.45); wing.position.x = s * 0.105; wing.rotation.z = -s * 0.25; backBow.add(wing);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.27, 0.025), mats.ribbon);
      tail.position.set(s * 0.072, -0.15, -0.01); tail.rotation.z = s * 0.24; backBow.add(tail);
    });
    backBow.add(new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), mats.trim));
    bodyPivot.add(backBow);

    // ARMS & PROPS
    const leftArm = new THREE.Group(); leftArm.position.set(-0.24, 0.88, 0);
    const leftPuff = new THREE.Mesh(new THREE.SphereGeometry(0.108, 10, 10), mats.dressSkirt); leftPuff.position.y = -0.04; leftArm.add(leftPuff);
    const leftFore = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.25, 10), mats.skin); leftFore.position.y = -0.18; leftArm.add(leftFore);
    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), mats.skin); leftHand.position.y = -0.30; leftArm.add(leftHand);
    leftArm.rotation.z = 0.25;
    bodyPivot.add(leftArm);

    const rightArm = new THREE.Group(); rightArm.position.set(0.24, 0.88, 0);
    const rightPuff = new THREE.Mesh(new THREE.SphereGeometry(0.108, 10, 10), mats.dressSkirt); rightPuff.position.y = -0.04; rightArm.add(rightPuff);
    const rightFore = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.25, 10), mats.skin);
    rightFore.position.set(0, -0.16, 0.06); rightFore.rotation.x = -0.52; rightArm.add(rightFore);
    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), mats.skin);
    rightHand.position.set(0, -0.25, 0.16); rightArm.add(rightHand);
    rightArm.rotation.x = -0.45; rightArm.rotation.z = -0.18;
    bodyPivot.add(rightArm);

    // Handheld Lantern (Soft Warm Glow, non-blinding!)
    const lanternPivot = new THREE.Group();
    lanternPivot.position.set(0.03, -0.26, 0.20);
    rightArm.add(lanternPivot);
    const handleRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12), mats.crownGold);
    handleRing.position.y = -0.04; lanternPivot.add(handleRing);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.11, 6), mats.crownGold);
    lCap.position.y = -0.13; lanternPivot.add(lCap);
    const handGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf2d288, emissive: new THREE.Color(0xe0922b), emissiveIntensity: 1.05,
      roughness: 0.3, transparent: true, opacity: 0.92
    });
    const lGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.21, 6), handGlassMat);
    lGlass.position.y = -0.26; lanternPivot.add(lGlass);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.05, 6), mats.crownGold);
    lBase.position.y = -0.38; lanternPivot.add(lBase);
    const handGlowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: PAL.textures.lanternGlow, color: 0xebb052, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    handGlowSprite.scale.set(1.35, 1.35, 1); handGlowSprite.position.y = -0.26; lanternPivot.add(handGlowSprite);
    const handLight = new THREE.PointLight(0xffbe59, 2.2, 11.0, 1.5);
    handLight.position.set(0.22, 0.42, 0.40); lanternPivot.add(handLight);

    const wateringCan = new THREE.Group();
    wateringCan.position.set(0.0, -0.26, 0.24); wateringCan.visible = false;
    wateringCan.add(new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.20, 12), mats.crownGold));
    const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.22, 8), mats.crownGold);
    canSpout.position.set(0, 0.04, 0.15); canSpout.rotation.x = 0.9; wateringCan.add(canSpout);
    rightArm.add(wateringCan);

    const fishingRod = new THREE.Group();
    fishingRod.position.set(0.0, -0.24, 0.18); fishingRod.visible = false;
    const rodShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.028, 1.65, 8), new THREE.MeshStandardMaterial({ color: 0x8f6842, roughness: 0.8 }));
    rodShaft.position.set(0, 0.42, 0.65); rodShaft.rotation.x = 1.02; fishingRod.add(rodShaft);
    const rodTipMarker = new THREE.Object3D(); rodTipMarker.position.set(0, 0.86, 1.35); fishingRod.add(rodTipMarker);
    rightArm.add(fishingRod);

    const pickaxeGroup = new THREE.Group();
    pickaxeGroup.position.set(0.0, -0.24, 0.18); pickaxeGroup.visible = false;
    const pickHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.58, 8), new THREE.MeshStandardMaterial({ color: 0x704a30, roughness: 0.85 }));
    pickHandle.position.set(0, 0.14, 0.16); pickHandle.rotation.x = 0.85; pickaxeGroup.add(pickHandle);
    const pickHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.065, 0.075), mats.crownGold);
    pickHead.position.set(0, 0.34, 0.36); pickaxeGroup.add(pickHead);
    rightArm.add(pickaxeGroup);

    // Kitchen Cutting Knife (for realistic prep cutting board step!)
    const chefKnife = new THREE.Group();
    chefKnife.position.set(0.0, -0.24, 0.20); chefKnife.visible = false;
    const kHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0x6e472d, roughness: 0.8 }));
    kHandle.rotation.x = Math.PI * 0.5; chefKnife.add(kHandle);
    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 0.24), new THREE.MeshStandardMaterial({ color: 0xd8dce0, metalness: 0.6, roughness: 0.3 }));
    kBlade.position.set(0, -0.02, 0.18); chefKnife.add(kBlade);
    rightArm.add(chefKnife);

    const chefSpoon = new THREE.Group();
    chefSpoon.position.set(0.0, -0.24, 0.18); chefSpoon.visible = false;
    const spoonWood = new THREE.MeshStandardMaterial({ color: 0xa87044, roughness: 0.78 });
    const spShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 8), spoonWood);
    spShaft.position.set(0, 0.05, 0.25); spShaft.rotation.x = 1.25; chefSpoon.add(spShaft);
    const spBowl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), spoonWood);
    spBowl.scale.y = 0.45; spBowl.position.set(0, -0.05, 0.54); chefSpoon.add(spBowl);
    rightArm.add(chefSpoon);

    const overheadSlot = new THREE.Group();
    overheadSlot.position.set(0, 1.72, 0.24);
    bodyPivot.add(overheadSlot);

    const empressHalo = new THREE.Group();
    empressHalo.position.set(0, 0.95, 0); empressHalo.visible = false;
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.016, 8, 32), new THREE.MeshBasicMaterial({ color: 0xe6c86e, transparent: true, opacity: 0.55 }));
    haloRing.rotation.x = Math.PI * 0.42; empressHalo.add(haloRing);
    bodyPivot.add(empressHalo);

    // HEAD & FACE
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.24, 0);
    bodyPivot.add(headGroup);

    const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.31, 26, 22), mats.skin);
    headBase.scale.set(1.05, 0.98, 0.99); headBase.castShadow = true; headGroup.add(headBase);

    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), mats.skin);
      ear.scale.set(0.55, 0.95, 0.75); ear.position.set(s * 0.315, -0.02, 0.02); headGroup.add(ear);
    });

    const faceCanvas = document.createElement('canvas');
    faceCanvas.width = 512; faceCanvas.height = 384;
    const faceCtx = faceCanvas.getContext('2d');
    drawKawaiiFace(faceCtx, 512, 384, 'normal');
    const faceTex = PAL.setSRGBTexture(new THREE.CanvasTexture(faceCanvas));

    const faceShellGeo = new THREE.SphereGeometry(0.313, 28, 22, Math.PI * 0.5 - 0.82, 1.64, Math.PI * 0.25, Math.PI * 0.52);
    const faceShellMat = new THREE.MeshStandardMaterial({
      map: faceTex, emissive: new THREE.Color(0xd9a890), emissiveMap: faceTex, emissiveIntensity: 0.28,
      roughness: 0.92, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -1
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
    hairCap.position.set(0, 0.03, -0.02); hairCap.rotation.x = -0.18; hairCap.castShadow = true; headGroup.add(hairCap);
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.315, 20, 16), mats.hair);
    hairBack.scale.set(1.06, 1.04, 0.88); hairBack.position.set(0, -0.04, -0.09); hairBack.castShadow = true; headGroup.add(hairBack);

    [[0, 0.215, 0.235, 0.092, 0], [-0.12, 0.20, 0.22, 0.09, 0.28], [0.12, 0.20, 0.22, 0.09, -0.28],
     [-0.25, 0.07, 0.16, 0.092, 0.36], [0.25, 0.07, 0.16, 0.092, -0.36], [-0.29, -0.08, 0.12, 0.075, 0.15], [0.29, -0.08, 0.12, 0.075, -0.15]].forEach(([bx, by, bz, br, rz]) => {
      const bang = new THREE.Mesh(new THREE.SphereGeometry(br, 12, 10), mats.hair);
      bang.scale.set(0.95, 1.25, 0.68); bang.position.set(bx, by, bz); bang.rotation.z = rz; headGroup.add(bang);
    });

    const hairTails = [];
    [-1, 1].forEach((s) => {
      const tp = new THREE.Group(); tp.position.set(s * 0.22, -0.06, -0.18);
      const tie = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), mats.ribbon); tie.scale.set(1.35, 0.85, 0.85); tp.add(tie);
      const lock1 = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), mats.hair);
      lock1.scale.set(0.85, 1.55, 0.85); lock1.position.set(s * 0.04, -0.17, -0.03); tp.add(lock1);
      const lock2 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.23, 10), mats.hair);
      lock2.rotation.x = Math.PI; lock2.position.set(s * 0.05, -0.33, -0.04); tp.add(lock2);
      headGroup.add(tp);
      hairTails.push(tp);
    });

    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.32, 0.03); crownGroup.rotation.x = 0.08;
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.068, 16, 1, true), mats.crownGold);
    crownBase.material.side = THREE.DoubleSide; crownGroup.add(crownBase);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2, isFront = i === 0;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(isFront ? 0.05 : 0.038, isFront ? 0.13 : 0.088, 4), mats.crownGold);
      spike.position.set(Math.sin(a) * 0.135, isFront ? 0.09 : 0.07, Math.cos(a) * 0.135); spike.rotation.y = a; crownGroup.add(spike);
    }
    headGroup.add(crownGroup);

    let outfitIdx = 0;
    function setOutfit(idx) {
      outfitIdx = ((idx % allOutfits.length) + allOutfits.length) % allOutfits.length;
      const o = allOutfits[outfitIdx];
      mats.cape.color.setHex(o.cape); mats.dressTop.color.setHex(o.dressTop); mats.dressSkirt.color.setHex(o.dressSkirt);
      mats.trim.color.setHex(o.trim); mats.ribbon.color.setHex(o.ribbon); mats.boots.color.setHex(o.boots);
      empressHalo.visible = outfitIdx === 4;
      return o.name;
    }

    function setHeldTool(tool) {
      lanternPivot.visible = tool === 'lantern';
      wateringCan.visible = tool === 'water';
      fishingRod.visible = tool === 'rod';
      pickaxeGroup.visible = tool === 'pickaxe';
      chefKnife.visible = tool === 'knife';
      chefSpoon.visible = tool === 'spoon';
    }

    let showcaseItem = null, showcaseTimer = 0, actionState = null, poseMode = 'stand';
    let exprOverrideTimer = 0, walkCycle = 0, swingX = 0, swingZ = 0, blinkTimer = 2.5, stepSoundPhase = 0;

    function triggerHoldShowcase(mesh3D, duration) {
      if (showcaseItem) { overheadSlot.remove(showcaseItem); showcaseItem = null; }
      showcaseItem = mesh3D;
      overheadSlot.add(mesh3D);
      showcaseTimer = duration || 1.6;
      actionState = { type: 'hold_show', timer: 0, duration: showcaseTimer };
      setHeldTool('none');
      setExpression('delight');
      exprOverrideTimer = showcaseTimer + 0.2;
    }

    function triggerAction(type, duration) {
      actionState = { type, timer: 0, duration: duration || 1.0 };
      if (type === 'twirl') { setExpression('wink'); exprOverrideTimer = 1.3; }
      else if (type === 'wave' || type === 'cheer') { setExpression('delight'); exprOverrideTimer = 1.4; }
      else if (type === 'water') { setHeldTool('water'); setExpression('delight'); exprOverrideTimer = 0.9; }
      else if (type === 'swing_tool') { setHeldTool('pickaxe'); setExpression('wink'); exprOverrideTimer = 0.65; }
      else if (type === 'jump') { setExpression('delight'); exprOverrideTimer = 0.55; }
    }

    function setPoseMode(mode) {
      poseMode = mode;
      if (mode === 'fishing') { setHeldTool('rod'); setExpression('normal'); }
      else if (mode === 'cooking_chop') { setHeldTool('knife'); setExpression('wink'); }
      else if (mode === 'cooking_stir') { setHeldTool('spoon'); setExpression('delight'); }
      else if (mode === 'tailor_spin') { setHeldTool('none'); setExpression('delight'); }
      else if (mode === 'sleeping') { setHeldTool('none'); setExpression('sleepy'); }
      else if (mode === 'sitting') { setHeldTool('none'); setExpression('delight'); }
      else { setHeldTool('lantern'); setExpression('normal'); }
    }

    function getRodTipWorld(targetVec) {
      rodTipMarker.getWorldPosition(targetVec);
      return targetVec;
    }

    function update(dt, time, speedRatio, turnRate, oilRatio, isDaytime) {
      bodyPivot.rotation.set(0, 0, 0);
      headGroup.rotation.set(0, 0, 0);
      shadowDisc.visible = poseMode !== 'sleeping';

      if (poseMode === 'sleeping') setExpression('sleepy');
      else if (exprOverrideTimer > 0) {
        exprOverrideTimer -= dt;
        if (exprOverrideTimer <= 0) setExpression('normal');
      } else {
        blinkTimer -= dt;
        if (blinkTimer <= 0) {
          setExpression('blink');
          if (blinkTimer <= -0.13) { setExpression('normal'); blinkTimer = 2.4 + Math.random() * 2.8; }
        }
      }

      if (poseMode === 'sleeping') {
        bodyPivot.position.set(0, 0.25, 0); bodyPivot.rotation.x = -Math.PI * 0.48;
        leftArm.rotation.set(-0.2, 0, 0.15); rightArm.rotation.set(-0.2, 0, -0.15);
        leftLeg.rotation.x = 0; rightLeg.rotation.x = 0;
        return;
      }
      if (poseMode === 'sitting') {
        const sw = Math.sin(time * 2.5);
        bodyPivot.position.set(0, -0.08, 0); bodyPivot.rotation.x = sw * 0.14;
        leftLeg.rotation.x = -0.85 + sw * 0.35; rightLeg.rotation.x = -0.85 - sw * 0.35;
        leftArm.rotation.set(-0.35, 0, 0.22); rightArm.rotation.set(-0.35, 0, -0.22);
        return;
      }
      if (poseMode === 'cooking_chop') {
        const ch = time * 18.0;
        bodyPivot.position.y = Math.abs(Math.sin(ch)) * 0.03;
        bodyPivot.rotation.x = 0.16;
        leftArm.rotation.set(-0.85, 0, 0.25);
        rightArm.rotation.set(-0.95 + Math.sin(ch) * 0.42, 0, -0.1);
        return;
      }
      if (poseMode === 'cooking_stir') {
        const stirA = time * 8.5;
        bodyPivot.position.y = Math.abs(Math.sin(stirA * 0.5)) * 0.04;
        bodyPivot.rotation.x = 0.14;
        leftArm.rotation.set(-0.65, 0, 0.32);
        rightArm.rotation.set(-1.05 + Math.sin(stirA) * 0.24, Math.cos(stirA) * 0.28, -0.15 + Math.cos(stirA) * 0.22);
        return;
      }
      if (poseMode === 'tailor_spin') {
        bodyPivot.position.y = 0.25 + Math.sin(time * 5.0) * 0.07;
        bodyPivot.rotation.y = time * 6.0;
        leftArm.rotation.set(-0.5, 0, 1.1); rightArm.rotation.set(-0.5, 0, -1.1);
        return;
      }
      if (poseMode === 'fishing') {
        bodyPivot.position.y = Math.sin(time * 2.2) * 0.02;
        leftArm.rotation.set(-0.3, 0, 0.2);
        rightArm.rotation.set(-0.85 + Math.sin(time * 2.0) * 0.04, 0, -0.1);
        leftLeg.rotation.x = 0; rightLeg.rotation.x = 0;
        return;
      }

      let jumpY = 0;
      if (speedRatio > 0.03) {
        walkCycle += dt * (9.8 + speedRatio * 4.2);
        bodyPivot.position.y = Math.abs(Math.sin(walkCycle)) * 0.075 * speedRatio;
        bodyPivot.rotation.z = Math.sin(walkCycle) * 0.05 * speedRatio;
        bodyPivot.rotation.x = 0.06 * speedRatio;
        leftLeg.rotation.x = Math.sin(walkCycle) * 0.62 * speedRatio;
        rightLeg.rotation.x = -Math.sin(walkCycle) * 0.62 * speedRatio;
        leftArm.rotation.x = -Math.sin(walkCycle) * 0.50 * speedRatio; leftArm.rotation.z = 0.25;
        rightArm.rotation.x = -0.48 + Math.sin(walkCycle) * 0.18 * speedRatio; rightArm.rotation.z = -0.18;
        hairTails[0].rotation.x = 0.18 + Math.abs(Math.sin(walkCycle + 0.6)) * 0.3 * speedRatio;
        hairTails[1].rotation.x = 0.18 + Math.abs(Math.sin(walkCycle + 0.9)) * 0.3 * speedRatio;
        const curStep = Math.floor(walkCycle / Math.PI);
        if (curStep !== stepSoundPhase) {
          stepSoundPhase = curStep;
          if (window.COZY_AUDIO) window.COZY_AUDIO.playStep();
        }
      } else {
        bodyPivot.position.y = Math.sin(time * 2.2) * 0.02;
        leftLeg.rotation.x *= 0.82; rightLeg.rotation.x *= 0.82;
        leftArm.rotation.set(Math.sin(time * 1.8) * 0.05, 0, 0.25);
        rightArm.rotation.set(-0.45 + Math.sin(time * 2.1) * 0.04, 0, -0.18);
        headGroup.rotation.z = Math.sin(time * 1.2) * 0.035;
      }

      if (actionState) {
        actionState.timer += dt;
        const p = THREE.MathUtils.clamp(actionState.timer / actionState.duration, 0, 1);
        if (actionState.type === 'jump') { jumpY = Math.sin(p * Math.PI) * 0.52; leftArm.rotation.z = 0.65; rightArm.rotation.z = -0.55; }
        else if (actionState.type === 'twirl') { jumpY = Math.sin(p * Math.PI) * 0.22; bodyPivot.rotation.y = p * Math.PI * 2; leftArm.rotation.set(-0.4, 0, 1.0); rightArm.rotation.set(-0.6, 0, -0.8); }
        else if (actionState.type === 'wave') { jumpY = Math.abs(Math.sin(p * Math.PI * 2)) * 0.10; leftArm.rotation.set(-2.35, 0, 0.45 + Math.sin(p * Math.PI * 6) * 0.4); }
        else if (actionState.type === 'cheer') { jumpY = Math.abs(Math.sin(p * Math.PI * 2)) * 0.24; leftArm.rotation.set(-2.4, 0, 0.4); rightArm.rotation.set(-2.2, 0, -0.4); }
        else if (actionState.type === 'water') { bodyPivot.rotation.x = Math.sin(p * Math.PI) * 0.32; rightArm.rotation.set(-0.95 - Math.sin(p * Math.PI * 3) * 0.2, 0, -0.1); }
        else if (actionState.type === 'hold_show') {
          jumpY = p < 0.22 ? Math.sin((p / 0.22) * Math.PI) * 0.25 : 0;
          leftArm.rotation.set(-2.6, 0, 0.25); rightArm.rotation.set(-2.6, 0, -0.25);
          if (showcaseItem) { showcaseItem.scale.setScalar(Math.min(1.0, p * 4.5)); showcaseItem.rotation.y += dt * 2.8; }
        } else if (actionState.type === 'swing_tool') {
          const swingArc = p < 0.38 ? -2.1 * (p / 0.38) : -2.1 + 2.4 * ((p - 0.38) / 0.62);
          rightArm.rotation.set(-0.5 + swingArc, 0, -0.12);
        }
        bodyPivot.position.y += jumpY;
        if (p >= 1) {
          if (['water', 'swing_tool', 'hold_show'].includes(actionState.type)) setHeldTool('lantern');
          if (showcaseItem) { overheadSlot.remove(showcaseItem); showcaseItem = null; }
          actionState = null;
        }
      }

      if (empressHalo.visible) empressHalo.rotation.y = time * 1.2;

      const targetSwingZ = THREE.MathUtils.clamp(-turnRate * 0.3 + Math.sin(walkCycle) * 0.12 * speedRatio, -0.38, 0.38);
      const targetSwingX = THREE.MathUtils.clamp(0.1 * speedRatio + Math.cos(walkCycle * 2) * 0.06 * speedRatio, -0.28, 0.28);
      swingZ += (targetSwingZ - swingZ) * Math.min(1, dt * 10);
      swingX += (targetSwingX - swingX) * Math.min(1, dt * 10);
      lanternPivot.rotation.z = swingZ; lanternPivot.rotation.x = 0.45 + swingX;

      const flicker = 0.95 + 0.05 * Math.sin(time * 9.3);
      const glowFactor = (0.3 + 0.7 * THREE.MathUtils.clamp(oilRatio, 0, 1)) * flicker;
      const dayScale = isDaytime ? 0.35 : 1.0;
      handLight.intensity = 2.4 * glowFactor * dayScale;
      handGlassMat.emissiveIntensity = (0.45 + 1.05 * glowFactor) * (isDaytime ? 0.45 : 1.0);
      handGlowSprite.material.opacity = (0.22 + 0.55 * glowFactor) * (isDaytime ? 0.30 : 1.0);
    }

    return {
      root, setOutfit, getOutfitIndex: () => outfitIdx, setExpression, setHeldTool,
      triggerAction, triggerHoldShowcase, setPoseMode, getPoseMode: () => poseMode, getRodTipWorld, update
    };
  }

  // Helper to sculpt chibi humanoids (NPCs & Recruited Servants)
  function buildChibiPerson(coatHex, hatHex, hairHex) {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7dbca, emissive: new THREE.Color(0xc9967a), emissiveIntensity: 0.22, roughness: 0.9 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairHex || 0x473229, roughness: 0.88 });
    const coatMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.86 });
    const hatMat = new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.84 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x24181a });

    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), new THREE.MeshBasicMaterial({ color: 0x161120, transparent: true, opacity: 0.26, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh);

    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.72, 14), coatMat);
    tunic.position.y = 0.44; tunic.castShadow = true; g.add(tunic);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 14), skinMat);
    head.position.y = 1.02; head.castShadow = true; g.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 1.05, -0.02); hair.rotation.x = -0.18; g.add(hair);

    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
      eye.position.set(s * 0.086, 1.02, 0.225); g.add(eye);
    });

    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.29, 0.16, 12), hatMat);
    hat.position.y = 1.24; hat.rotation.x = -0.08; g.add(hat);
    return g;
  }

  // 7 CLEAR DIVISION-OF-LABOR ISLAND NPCs
  function createVillagers(scene, world) {
    const defs = [
      { id: 'florist',    name: '月禾', title: '🌾 种子农艺师', x: -1.8, z: 29.8, rotY: 0.4,  coat: 0xc46885, hat: 0xe3b8c6, role: 'seed_shop' },
      { id: 'captain',    name: '奥文', title: '⚓ 海港船长',   x: 14.2, z: 15.8, rotY: -1.5, coat: 0x355f82, hat: 0x243d57, role: 'dock_trader', onDock: true },
      { id: 'pet_keeper', name: '桃桃', title: '🐾 萌宠店长',   x: 4.5,  z: 19.2, rotY: -0.7, coat: 0xd98a54, hat: 0xf0cfa8, role: 'pet_shop' },
      { id: 'carpenter',  name: '言初', title: '🔨 营造工匠',   x: 3.6,  z: 6.2,  rotY: -0.8, coat: 0x4f785c, hat: 0xc79e54, role: 'builder_shop' },
      { id: 'curator',    name: '苏墨', title: '🏛️ 博物馆长',   x: -4.2, z: -13.2,rotY: 0.85, coat: 0x4a588a, hat: 0xd6be7c, role: 'museum_curator' },
      { id: 'astronomer', name: '星澜', title: '🔭 观星司辰',   x: 4.6,  z: -19.8,rotY: -0.6, coat: 0x5c467a, hat: 0x32264d, role: 'time_sage' },
      { id: 'steward',    name: '顾伯', title: '🧹 皇家总管',   x: -3.6, z: -28.6,rotY: 0.45, coat: 0x5a456e, hat: 0xd9b45b, role: 'servant_steward' }
    ];

    return defs.map((d, idx) => {
      const g = buildChibiPerson(d.coat, d.hat);
      const y = d.onDock ? 0.58 : world.getTerrainHeight(d.x, d.z);
      g.position.set(d.x, y, d.z);
      g.rotation.y = d.rotY;
      scene.add(g);
      return { ...d, y, group: g, homeRot: d.rotY, hopTimer: 0, phase: idx * 1.1 };
    });
  }

  // 4 RECRUITABLE 3D WORKING SERVANTS (Physically patrol & gather resources into Royal Chest!)
  function createServants(scene, world) {
    const defs = [
      {
        id: 'sv_farmer', name: '阿禾', title: '👩‍🌾 农夫佣人', cost: 60,
        desc: '自动巡逻菜园浇水，定期采收小麦/番茄/南瓜存入管家储物箱',
        coat: 0x6b9458, hat: 0xd9b972,
        waypoints: [[-6.0, 31.2], [-3.2, 31.2], [-3.2, 35.8], [-6.5, 35.8]],
        interval: 16.0
      },
      {
        id: 'sv_rancher', name: '小芸', title: '🐄 牧场饲养员', cost: 70,
        desc: '照料奶牛与母鸡，定期收集鲜牛奶、土鸡蛋与甜莓存入储物箱',
        coat: 0xc97b84, hat: 0xebd8c8,
        waypoints: [[-5.2, 49.5], [-2.5, 51.5], [-5.8, 53.0]],
         fallbackWaypoints: [[-4.2, 27.5], [-6.5, 27.8]],
        interval: 18.0
      },
      {
        id: 'sv_miner', name: '铁柱', title: '🪓 采石伐木工', cost: 80,
        desc: '巡回林地与矿区劳作，定期产出暖木、青石与伴生矿石存入储物箱',
        coat: 0x7a5c43, hat: 0x5c5863,
        waypoints: [[-9.0, 22.0], [-7.5, 14.5], [-9.2, 6.8]],
        interval: 17.0
      },
      {
        id: 'sv_fisher', name: '阿海', title: '🎣 渔夫佣人', cost: 90,
        desc: '驻守海港码头垂钓，定期捕获海鲈、真鲷或夜间柔鱼存入储物箱',
        coat: 0x3f7894, hat: 0xc9a86a, onDock: true,
        waypoints: [[20.5, 14.2], [23.2, 14.2]],
        interval: 19.0
      }
    ];

    return defs.map((d, idx) => {
      const g = buildChibiPerson(d.coat, d.hat);
      g.visible = false;
      const startPt = d.waypoints[0];
      const y = d.onDock ? 0.62 : world.getWalkHeight(startPt[0], startPt[1]);
      g.position.set(startPt[0], y, startPt[1]);
      scene.add(g);
      return {
        ...d,
        hired: false,
        group: g,
        x: startPt[0],
        y,
        z: startPt[1],
        wpIdx: 0,
        workTimer: d.interval * 0.6,
        phase: idx * 1.7
      };
    });
  }

  // 4 ADOPTABLE SKILL PETS (Fox 糖糖, Bunny 糯米, Shiba 旺财, Night Owl 咕咕!)
  function createPets(scene) {
    const pets = [];
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x221418 });

    // 1. Fox "糖糖"
    const foxGroup = new THREE.Group();
    const foxMat = new THREE.MeshStandardMaterial({ color: 0xd97034, roughness: 0.86 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xefe3d2, roughness: 0.9 });
    const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), foxMat);
    fBody.scale.set(0.95, 0.85, 1.35); fBody.position.y = 0.24; fBody.castShadow = true; foxGroup.add(fBody);
    const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), foxMat);
    fHead.position.set(0, 0.43, 0.18); foxGroup.add(fHead);
    const fSnout = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 10), creamMat);
    fSnout.rotation.x = Math.PI * 0.5; fSnout.position.set(0, 0.39, 0.36); foxGroup.add(fSnout);
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 6), foxMat);
      ear.position.set(s * 0.12, 0.62, 0.16); ear.rotation.z = -s * 0.25; foxGroup.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
      eye.position.set(s * 0.08, 0.45, 0.35); foxGroup.add(eye);
    });
    const fTail = new THREE.Group(); fTail.position.set(0, 0.26, -0.24);
    const tailMain = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), foxMat);
    tailMain.scale.set(0.85, 0.85, 1.6); tailMain.position.set(0, 0.06, -0.15); fTail.add(tailMain);
    foxGroup.add(fTail);
    scene.add(foxGroup);
    pets.push({
      id: 'fox', name: '小橘狐·糖糖', icon: '🦊', cost: 25, owned: false,
      perk: '自动帮你跑去捡附近的金币与掉落物',
      group: foxGroup, tail: fTail, homeX: 5.5, homeZ: 20.2, x: 5.5, z: 20.2, phase: 0, happyTimer: 0
    });

    // 2. Bunny "糯米"
    const bunGroup = new THREE.Group();
    const bunMat = new THREE.MeshStandardMaterial({ color: 0xf0e8e2, roughness: 0.9 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xe098ab, roughness: 0.85 });
    const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 10), bunMat);
    bBody.scale.set(1.0, 0.9, 1.16); bBody.position.y = 0.20; bunGroup.add(bBody);
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), bunMat);
    bHead.position.set(0, 0.37, 0.12); bunGroup.add(bHead);
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), bunMat);
      ear.scale.set(0.65, 2.1, 0.5); ear.position.set(s * 0.14, 0.36, 0.08); ear.rotation.z = s * 0.35; bunGroup.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), pinkMat);
      eye.position.set(s * 0.072, 0.39, 0.26); bunGroup.add(eye);
    });
    const puffTail = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), bunMat);
    puffTail.position.set(0, 0.22, -0.21); bunGroup.add(puffTail);
    scene.add(bunGroup);
    pets.push({
      id: 'bunny', name: '垂耳兔·糯米', icon: '🐰', cost: 65, owned: false,
      perk: '草木丰收祝福：采收蔬菜、水果、茶叶时 +35% 概率多得一份',
      group: bunGroup, tail: puffTail, homeX: 6.8, homeZ: 19.6, x: 6.8, z: 19.6, phase: 1.6, happyTimer: 0
    });

    // 3. Shiba Puppy "旺财"
    const dogGroup = new THREE.Group();
    const dogMat = new THREE.MeshStandardMaterial({ color: 0xd99b4e, roughness: 0.85 });
    const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), dogMat);
    dBody.scale.set(0.95, 0.9, 1.32); dBody.position.y = 0.26; dogGroup.add(dBody);
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), dogMat);
    dHead.position.set(0, 0.46, 0.19); dogGroup.add(dHead);
    const dSnout = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), creamMat);
    dSnout.position.set(0, 0.42, 0.35); dogGroup.add(dSnout);
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.15, 5), dogMat);
      ear.position.set(s * 0.12, 0.63, 0.17); dogGroup.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
      eye.position.set(s * 0.08, 0.48, 0.36); dogGroup.add(eye);
    });
    const dTail = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.035, 8, 12, Math.PI * 1.3), dogMat);
    dTail.position.set(0, 0.36, -0.24); dTail.rotation.y = Math.PI * 0.5; dogGroup.add(dTail);
    scene.add(dogGroup);
    pets.push({
      id: 'shiba', name: '小柴犬·旺财', icon: '🐕', cost: 95, owned: false,
      perk: '活力领跑：公主移速 +18%，且牧场鲜奶与鸡蛋每次双倍产出',
      group: dogGroup, tail: dTail, homeX: 6.2, homeZ: 18.0, x: 6.2, z: 18.0, phase: 3.1, happyTimer: 0
    });

    // 4. Starlight Night Owl "咕咕"
    const owlGroup = new THREE.Group();
    const owlMat = new THREE.MeshStandardMaterial({ color: 0x8a7da6, roughness: 0.85 });
    const goldEye = new THREE.MeshBasicMaterial({ color: 0xf2c94c });
    const oBody = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), owlMat);
    oBody.scale.set(1.0, 1.18, 0.92); oBody.position.y = 0.55; owlGroup.add(oBody);
    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), goldEye);
      eye.position.set(s * 0.075, 0.62, 0.16); owlGroup.add(eye);
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), owlMat);
      wing.scale.set(0.35, 1.1, 0.7); wing.position.set(s * 0.19, 0.54, 0); owlGroup.add(wing);
    });
    scene.add(owlGroup);
    pets.push({
      id: 'owl', name: '夜羽猫头鹰·咕咕', icon: '🦉', cost: 130, owned: false,
      perk: '星夜守护：夜晚提灯免耗油，且夜钓稀有收藏鱼与古物概率翻倍',
      group: owlGroup, tail: null, isFlying: true, homeX: 7.4, homeZ: 18.8, x: 7.4, z: 18.8, phase: 4.5, happyTimer: 0
    });

    return pets;
  }

  window.ISLE_PRINCESS = { createPrincess, createVillagers, createServants, createPets };
})();
