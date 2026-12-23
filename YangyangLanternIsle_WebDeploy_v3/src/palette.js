// src/palette.js — Eye-Comfort Warm Storybook Palette & Soft Procedural Textures (Low-glare, zero harsh white!)
(function () {
  function setSRGBTexture(tex) {
    if ('colorSpace' in tex && THREE.SRGBColorSpace) {
      tex.colorSpace = THREE.SRGBColorSpace;
    } else if (THREE.sRGBEncoding) {
      tex.encoding = THREE.sRGBEncoding;
    }
    return tex;
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function makeCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = setSRGBTexture(new THREE.CanvasTexture(c));
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Soft, gentle amber/jade glow sprite texture (low peak alpha so lights never flash or hurt eyes!)
  function makeGlowTexture(innerRgba, midRgba, outerRgba) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
    g.addColorStop(0.0, innerRgba);
    g.addColorStop(0.36, midRgba);
    g.addColorStop(0.72, outerRgba || 'rgba(220, 145, 55, 0.08)');
    g.addColorStop(1.0, 'rgba(180, 110, 40, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return setSRGBTexture(new THREE.CanvasTexture(c));
  }

  // Eye-soothing muted mossy-sage meadow grass texture
  const grassTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4e7c4b';
    ctx.fillRect(0, 0, w, h);
    const tones = ['#578752', '#457044', '#5f8f58', '#4b7648', '#64945c'];
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = tones[i % tones.length];
      ctx.globalAlpha = 0.28;
      const x = (Math.sin(i * 78.233) * 0.5 + 0.5) * w;
      const y = (Math.sin(i * 41.137) * 0.5 + 0.5) * h;
      const r = 10 + (i % 22);
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.3, r * 0.75, (i % 7) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 2 ? '#6c9c62' : '#3c633d';
      ctx.fillRect((i * 53) % w, (i * 97) % h, 3, 8);
    }
  });
  grassTex.repeat.set(16, 16);

  // Warm muted earth & pebble road texture
  const dirtTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9e7b5c';
    ctx.fillRect(0, 0, w, h);
    const edgeGrad = ctx.createLinearGradient(0, 0, w, 0);
    edgeGrad.addColorStop(0.0, 'rgba(92, 66, 46, 0.55)');
    edgeGrad.addColorStop(0.2, 'rgba(158, 123, 92, 0.0)');
    edgeGrad.addColorStop(0.8, 'rgba(158, 123, 92, 0.0)');
    edgeGrad.addColorStop(1.0, 'rgba(92, 66, 46, 0.55)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, w, h);

    const patches = ['#a88464', '#8f6d50', '#b28e6e', '#846348'];
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = patches[i % patches.length];
      ctx.globalAlpha = 0.26;
      ctx.beginPath();
      ctx.ellipse((i * 73) % w, (i * 131) % h, 16 + (i % 18), 10 + (i % 11), (i % 5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  dirtTex.repeat.set(1, 18);

  // Warm walnut plank texture
  const woodTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#664331';
    ctx.fillRect(0, 0, w, h);
    const planks = 4;
    const pw = w / planks;
    for (let p = 0; p < planks; p++) {
      ctx.fillStyle = ['#6d4835', '#5f3e2d', '#754e3a', '#593929'][p % 4];
      ctx.fillRect(p * pw, 0, pw - 2, h);
      ctx.fillStyle = '#3f261b';
      ctx.fillRect((p + 1) * pw - 2, 0, 2, h);
    }
  });
  woodTex.repeat.set(2, 2);

  const roofTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5c3b36';
    ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6, cw = w / cols, off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = ['#63403a', '#543531', '#6d4740', '#5a3934'][(r + c + 4) % 4];
        ctx.beginPath();
        drawRoundRect(ctx, c * cw + off + 1, r * rh + 1, cw - 3, rh - 2, 5);
        ctx.fill();
      }
    }
  });
  roofTex.repeat.set(3, 3);

  const castleRoofTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#824356';
    ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6, cw = w / cols, off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = ['#8c495d', '#753b4d', '#965066', '#7e4053'][(r + c + 4) % 4];
        ctx.beginPath();
        drawRoundRect(ctx, c * cw + off + 1, r * rh + 1, cw - 3, rh - 2, 6);
        ctx.fill();
      }
    }
  });
  castleRoofTex.repeat.set(3, 3);

  // Soft warm oatmeal-limestone plaster (zero white glare!)
  const plasterTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cbb79c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 ? '#d4c1a7' : '#bfa98e';
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.arc((i * 83) % w, (i * 139) % h, 12 + (i % 16), 0, Math.PI * 2);
      ctx.fill();
    }
  });

  window.ISLE_PALETTE = {
    setSRGBTexture,
    textures: {
      grass: grassTex,
      dirt: dirtTex,
      wood: woodTex,
      roof: roofTex,
      castleRoof: castleRoofTex,
      plaster: plasterTex,
      lanternGlow: makeGlowTexture('rgba(245, 205, 130, 0.72)', 'rgba(225, 150, 58, 0.36)', 'rgba(200, 115, 35, 0.08)'),
      fireflyGlow: makeGlowTexture('rgba(235, 240, 155, 0.78)', 'rgba(180, 225, 95, 0.42)', 'rgba(130, 195, 65, 0.06)'),
      unlitGlow: makeGlowTexture('rgba(165, 198, 235, 0.55)', 'rgba(110, 155, 215, 0.22)', 'rgba(90, 130, 200, 0.0)'),
      softSparkle: makeGlowTexture('rgba(245, 220, 155, 0.75)', 'rgba(225, 165, 110, 0.34)', 'rgba(195, 125, 90, 0.05)')
    }
  };
})();
