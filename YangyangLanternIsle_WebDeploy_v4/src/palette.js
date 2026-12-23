// src/palette.js — Vibrant & Crisp Storybook 3D Palette (Rich Colorful Chroma, Cool Magical Glows, Zero Pure-White Glare!)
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

  function makeGlowTexture(innerHex, midHex, outerAlpha) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, innerHex);
    g.addColorStop(0.34, midHex);
    g.addColorStop(0.72, outerAlpha || 'rgba(255, 165, 55, 0.14)');
    g.addColorStop(1.0, 'rgba(255, 140, 40, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return setSRGBTexture(new THREE.CanvasTexture(c));
  }

  function makeStarSparkleTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 58);
    g.addColorStop(0.0, 'rgba(255, 245, 190, 0.96)');
    g.addColorStop(0.28, 'rgba(255, 214, 105, 0.80)');
    g.addColorStop(0.65, 'rgba(255, 140, 205, 0.22)');
    g.addColorStop(1.0, 'rgba(255, 140, 205, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(255, 246, 195, 0.94)';
    ctx.beginPath();
    ctx.moveTo(64, 8);
    ctx.quadraticCurveTo(68, 60, 120, 64);
    ctx.quadraticCurveTo(68, 68, 64, 120);
    ctx.quadraticCurveTo(60, 68, 8, 64);
    ctx.quadraticCurveTo(60, 60, 64, 8);
    ctx.fill();
    return setSRGBTexture(new THREE.CanvasTexture(c));
  }

  // Lush vibrant storybook meadow grass (rich emerald & spring green without white washout)
  const grassTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5ba153';
    ctx.fillRect(0, 0, w, h);
    const tones = ['#69b05e', '#4f914a', '#74ba66', '#56994f', '#7cc26d'];
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = tones[i % tones.length];
      ctx.globalAlpha = 0.30;
      const x = (Math.sin(i * 78.233) * 0.5 + 0.5) * w;
      const y = (Math.sin(i * 41.137) * 0.5 + 0.5) * h;
      const r = 10 + (i % 22);
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.3, r * 0.75, (i % 7) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 ? '#84c973' : '#437d44';
      ctx.fillRect((i * 53) % w, (i * 97) % h, 3, 8);
    }
  });
  grassTex.repeat.set(16, 16);

  const dirtTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b88d68';
    ctx.fillRect(0, 0, w, h);
    const edgeGrad = ctx.createLinearGradient(0, 0, w, 0);
    edgeGrad.addColorStop(0.0, 'rgba(116, 82, 56, 0.55)');
    edgeGrad.addColorStop(0.18, 'rgba(184, 141, 104, 0.0)');
    edgeGrad.addColorStop(0.82, 'rgba(184, 141, 104, 0.0)');
    edgeGrad.addColorStop(1.0, 'rgba(116, 82, 56, 0.55)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, w, h);

    const patches = ['#c49974', '#a67d5b', '#cc9f7a', '#9c7353'];
    for (let i = 0; i < 250; i++) {
      ctx.fillStyle = patches[i % patches.length];
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.ellipse((i * 73) % w, (i * 131) % h, 16 + (i % 18), 10 + (i % 11), (i % 5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.34;
    for (let i = 0; i < 85; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#d1b090' : '#856046';
      const x = 24 + ((i * 149 + 19) % (w - 48));
      const y = (i * 89 + 37) % h;
      ctx.beginPath();
      ctx.ellipse(x, y, 4 + (i % 5), 3 + (i % 3), i, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  dirtTex.repeat.set(1, 18);

  const woodTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#734c38';
    ctx.fillRect(0, 0, w, h);
    const planks = 4;
    const pw = w / planks;
    for (let p = 0; p < planks; p++) {
      ctx.fillStyle = ['#7a513c', '#6c4633', '#825841', '#66412f'][p % 4];
      ctx.fillRect(p * pw, 0, pw - 2, h);
      ctx.fillStyle = '#472c1f';
      ctx.fillRect((p + 1) * pw - 2, 0, 2, h);
      ctx.globalAlpha = 0.16;
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = g % 2 ? '#91654d' : '#523325';
        ctx.fillRect(p * pw + ((g * 13) % (pw - 6)), 0, 2, h);
      }
      ctx.globalAlpha = 1.0;
    }
  });
  woodTex.repeat.set(2, 2);

  const roofTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#69423d';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6;
      const cw = w / cols;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = ['#734842', '#613c37', '#7d4f48', '#67403b'][(r + c + 4) % 4];
        ctx.beginPath();
        drawRoundRect(ctx, c * cw + off + 1, r * rh + 1, cw - 3, rh - 2, 5);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(40,20,18,0.28)';
      ctx.fillRect(0, (r + 1) * rh - 2, w, 2);
    }
  });
  roofTex.repeat.set(3, 3);

  const castleRoofTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#994e64';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6;
      const cw = w / cols;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = ['#a6566e', '#8c4559', '#b05f77', '#944a60'][(r + c + 4) % 4];
        ctx.beginPath();
        drawRoundRect(ctx, c * cw + off + 1, r * rh + 1, cw - 3, rh - 2, 6);
        ctx.fill();
      }
    }
  });
  castleRoofTex.repeat.set(3, 3);

  const blueRoofTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#34698a';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6;
      const cw = w / cols;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = ['#3b7499', '#2e5d7a', '#4480a6', '#356887'][(r + c + 4) % 4];
        ctx.beginPath();
        drawRoundRect(ctx, c * cw + off + 1, r * rh + 1, cw - 3, rh - 2, 6);
        ctx.fill();
      }
    }
  });
  blueRoofTex.repeat.set(3, 3);

  // Warm golden-biscuit plaster (rich and sunny, never pure white!)
  const plasterTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dcc8ab';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 ? '#e3d0b4' : '#d1bc9e';
      ctx.globalAlpha = 0.25;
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
      blueRoof: blueRoofTex,
      plaster: plasterTex,
      lanternGlow: makeGlowTexture('rgba(255, 236, 172, 0.96)', 'rgba(255, 178, 62, 0.56)', 'rgba(255, 136, 38, 0.14)'),
      fireflyGlow: makeGlowTexture('rgba(248, 255, 180, 0.96)', 'rgba(198, 248, 98, 0.62)', 'rgba(145, 228, 72, 0.08)'),
      unlitGlow: makeGlowTexture('rgba(185, 218, 255, 0.80)', 'rgba(120, 175, 248, 0.30)', 'rgba(100, 145, 245, 0.0)'),
      starGlow: makeStarSparkleTexture()
    }
  };
})();
