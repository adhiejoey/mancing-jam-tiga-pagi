// fish-art.js — every fish in Mancing Jam Tiga Pagi is drawn with paths, no images.
// drawFish paints one fish centred on the origin, nose to the right, `len` pixels
// long; the caller translates/rotates. Species colours and pattern come from
// species.js, so a kakap never looks like a lele.

function bodyPath(ctx, len, fat) {
  const h = len * 0.30 * fat;              // half-height of the body
  ctx.beginPath();
  ctx.moveTo(len * 0.50, 0);               // nose
  ctx.bezierCurveTo(len * 0.30, -h, -len * 0.18, -h * 1.05, -len * 0.38, -h * 0.28);
  ctx.lineTo(-len * 0.38, h * 0.28);
  ctx.bezierCurveTo(-len * 0.18, h * 1.05, len * 0.30, h, len * 0.50, 0);
  ctx.closePath();
}

function tailPath(ctx, len, wag) {
  const bx = -len * 0.36;
  const tipX = -len * 0.62;
  const spread = len * 0.30;
  ctx.beginPath();
  ctx.moveTo(bx, 0);
  ctx.quadraticCurveTo(bx - len * 0.10, -spread * 0.55 + wag, tipX, -spread + wag);
  ctx.quadraticCurveTo(bx - len * 0.16, wag * 0.4, tipX, spread + wag);
  ctx.quadraticCurveTo(bx - len * 0.10, spread * 0.55 + wag, bx, 0);
  ctx.closePath();
}

function paintPattern(ctx, sp, len, fat) {
  const h = len * 0.30 * fat;
  ctx.save();
  bodyPath(ctx, len, fat);
  ctx.clip();
  // pale belly, darker back: the two-tone every canal fish wears at 3 a.m.
  const grad = ctx.createLinearGradient(0, -h, 0, h);
  grad.addColorStop(0, sp.color);
  grad.addColorStop(0.55, sp.color);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.fillRect(-len * 0.7, -h * 1.2, len * 1.4, h * 2.4);
  ctx.fillStyle = sp.accent;
  ctx.globalAlpha = 0.75;
  if (sp.pattern === 'stripes') {
    for (let i = 0; i < 5; i++) {
      const x = len * (0.28 - i * 0.15);
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.035, h * 1.05, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'bands') {
    for (let i = 0; i < 3; i++) {
      const x = len * (0.22 - i * 0.24);
      ctx.fillRect(x - len * 0.05, -h * 1.1, len * 0.10, h * 2.2);
    }
  } else if (sp.pattern === 'spots') {
    // deterministic pseudo-random spots, seeded by species id length
    let seed = sp.id.length * 7919 + len;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 26; i++) {
      const x = len * (0.42 - rnd() * 0.78);
      const y = (rnd() - 0.5) * h * 1.5;
      ctx.beginPath();
      ctx.arc(x, y, len * (0.012 + rnd() * 0.02), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // wet sheen along the flank
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(len * 0.05, -h * 0.42, len * 0.34, h * 0.30, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFish(ctx, sp, len, t = 0, opts = {}) {
  const fat = opts.fat ?? 1;
  const wag = Math.sin(t * (opts.wagSpeed ?? 9)) * len * 0.05 * (opts.wagAmp ?? 1);
  ctx.save();
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.shadow) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#04101f'; }
  // tail fin behind the body
  ctx.fillStyle = opts.shadow ? '#04101f' : sp.accent;
  ctx.globalAlpha = opts.shadow ? 0.35 : 0.9;
  tailPath(ctx, len, wag);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -len * 0.24 * fat);
  ctx.quadraticCurveTo(-len * 0.05, -len * 0.46 * fat, -len * 0.26, -len * 0.20 * fat);
  ctx.quadraticCurveTo(-len * 0.05, -len * 0.26 * fat, len * 0.16, -len * 0.24 * fat);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (opts.shadow) {
    bodyPath(ctx, len, fat);
    ctx.fillStyle = '#04101f';
    ctx.fill();
  } else {
    paintPattern(ctx, sp, len, fat);
    bodyPath(ctx, len, fat);
    ctx.strokeStyle = 'rgba(4,16,31,0.45)';
    ctx.lineWidth = Math.max(1, len * 0.012);
    ctx.stroke();
  }
  // pectoral fin, fanning with the tail beat
  ctx.save();
  ctx.translate(len * 0.16, len * 0.10 * fat);
  ctx.rotate(0.7 + Math.sin(t * 9) * 0.25);
  ctx.fillStyle = opts.shadow ? '#04101f' : sp.accent;
  ctx.globalAlpha = opts.shadow ? 0.35 : 0.85;
  ctx.beginPath();
  ctx.ellipse(len * 0.09, 0, len * 0.11, len * 0.045, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (!opts.shadow) {
    // gill curve
    ctx.strokeStyle = 'rgba(4,16,31,0.35)';
    ctx.lineWidth = Math.max(1, len * 0.014);
    ctx.beginPath();
    ctx.arc(len * 0.30, 0, len * 0.17 * fat, -1.1, 1.1);
    ctx.stroke();
    // eye: white, iris, and the 3 a.m. glint
    const ex = len * 0.37, ey = -len * 0.07 * fat, er = Math.max(2.2, len * 0.038);
    ctx.fillStyle = '#f4f1e4';
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10131c';
    ctx.beginPath(); ctx.arc(ex + er * 0.2, ey, er * 0.58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex + er * 0.42, ey - er * 0.35, er * 0.22, 0, Math.PI * 2); ctx.fill();
    // mouth, slightly open when hooked
    ctx.strokeStyle = 'rgba(4,16,31,0.55)';
    ctx.lineWidth = Math.max(1.2, len * 0.016);
    ctx.beginPath();
    if (opts.hooked) ctx.arc(len * 0.47, len * 0.02, len * 0.035, 0, Math.PI * 2);
    else { ctx.moveTo(len * 0.50, len * 0.01); ctx.quadraticCurveTo(len * 0.44, len * 0.05, len * 0.40, len * 0.03); }
    ctx.stroke();
    // lele/sembilang whiskers when the species asks for them
    if (sp.whiskers) {
      ctx.strokeStyle = sp.accent;
      ctx.lineWidth = Math.max(1, len * 0.012);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, s * len * 0.02);
        ctx.quadraticCurveTo(len * 0.66, s * len * 0.10, len * 0.78, s * len * 0.20 + wag * 0.3);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// A small leaping silhouette for the cover moment: fish + spray arc.
export function drawLeapSpray(ctx, x, y, t, n = 26) {
  ctx.save();
  ctx.fillStyle = 'rgba(190,225,255,0.85)';
  let seed = 424243;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI;
    const r = 18 + rnd() * 74 * ((t * 0.7 + rnd() * 0.3) % 1);
    const px = x + Math.cos(a) * r * 1.25;
    const py = y - Math.sin(a) * r * 0.8 + r * r * 0.004;
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.beginPath();
    ctx.arc(px, py, 1.4 + rnd() * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
