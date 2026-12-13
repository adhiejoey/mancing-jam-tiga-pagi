// scene.js — Dermaga Muara Angke at 3 a.m.: sky that thins toward dawn, a moon
// with its real phase, Jakarta's skyline and port cranes across the water,
// fishing boats asleep, and Pak Rudi on a crate with his motorbike parked
// behind him, phone dark, waiting for an order that is not coming.

export const W = 1280, H = 720;
export const WATER_Y = 452;                 // surface line
export const DOCK_X = 300;                  // dock edge; water to the right
export const HAND = { x: 258, y: 400 };     // Pak Rudi's rod hand

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  return `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')})`;
}
// dawnT: 0 at 03:00, 1 at 06:00
export function dawnT(clockH) { return Math.max(0, Math.min(1, (clockH - 3) / 3)); }

function drawSky(ctx, s, t) {
  const d = dawnT(s.clockH);
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, mix([5, 10, 32], [38, 52, 96], d));
  g.addColorStop(0.62, mix([13, 28, 58], [96, 84, 110], d));
  g.addColorStop(1, mix([24, 48, 80], [238, 140, 84], Math.pow(d, 1.6)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  // stars, thinning as dawn comes
  ctx.fillStyle = '#dfe9ff';
  let seed = 987654;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 150; i++) {
    const x = rnd() * W, y = rnd() * 330;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ctx.globalAlpha = (1 - d) * tw * 0.9;
    ctx.fillRect(x, y, i % 9 === 0 ? 2.2 : 1.3, i % 9 === 0 ? 2.2 : 1.3);
  }
  ctx.globalAlpha = 1;
  // moon with tonight's actual phase, sinking toward the cranes
  const mx = lerp(1050, 880, d), my = lerp(96, 300, d), mr = 40;
  const illum = s.moonIllum ?? 0.8;
  const glow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.4);
  glow.addColorStop(0, `rgba(240,238,210,${0.30 * (1 - d * 0.7)})`);
  glow.addColorStop(1, 'rgba(240,238,210,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - mr * 3.4, my - mr * 3.4, mr * 6.8, mr * 6.8);
  ctx.save();
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = mix([16, 24, 52], [80, 74, 104], d);
  ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  ctx.fillStyle = '#e9e4c8';
  ctx.beginPath();
  ctx.arc(mx + mr * 2 * (1 - illum) * 0.82, my, mr * 0.96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,155,130,0.5)';
  for (const [cx, cy, cr] of [[-12, -8, 7], [10, 12, 5], [16, -16, 4], [-20, 14, 4]]) {
    ctx.beginPath(); ctx.arc(mx + cx, my + cy, cr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  s._moon = { x: mx, y: my };
}

function drawSkyline(ctx, s, t) {
  const d = dawnT(s.clockH);
  ctx.fillStyle = mix([9, 16, 34], [52, 48, 74], d);
  // Jakarta towers far left-to-centre, port cranes to the right
  const towers = [[330, 150, 34], [372, 210, 26], [406, 120, 40], [456, 240, 30], [494, 170, 24],
    [526, 265, 36], [572, 140, 28], [608, 200, 44], [662, 160, 26], [696, 225, 32], [738, 130, 38]];
  for (const [x, h, w] of towers) ctx.fillRect(x, WATER_Y - h, w, h);
  // lit windows: the city that is also awake
  let seed = 13579;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const [x, h, w] of towers) {
    for (let wy = WATER_Y - h + 12; wy < WATER_Y - 14; wy += 16) {
      for (let wx = x + 5; wx < x + w - 6; wx += 11) {
        if (rnd() > 0.42) continue;
        ctx.fillStyle = rnd() > 0.3 ? 'rgba(255,205,120,0.85)' : 'rgba(190,220,255,0.8)';
        ctx.fillRect(wx, wy, 4.5, 6);
      }
    }
  }
  ctx.fillStyle = mix([8, 14, 30], [46, 42, 66], d);
  for (const cx of [860, 1010, 1160]) {       // gantry cranes of the port
    ctx.fillRect(cx, WATER_Y - 190, 10, 190);
    ctx.fillRect(cx + 64, WATER_Y - 190, 10, 190);
    ctx.fillRect(cx - 34, WATER_Y - 206, 150, 12);
    ctx.fillRect(cx + 96, WATER_Y - 194, 3, 74 + Math.sin(t * 0.3 + cx) * 4);
    ctx.fillRect(cx + 84, WATER_Y - 122 + Math.sin(t * 0.3 + cx) * 4, 27, 16);
    ctx.fillStyle = Math.sin(t * 2 + cx) > 0 ? '#ff5544' : '#7a2018';
    ctx.beginPath(); ctx.arc(cx + 37, WATER_Y - 214, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = mix([8, 14, 30], [46, 42, 66], d);
  }
  // sleeping fishing boats, masts and one lamp each
  for (const [bx, s2, hue] of [[560, 1, '#274b63'], [790, 0.8, '#3d3550'], [1090, 1.15, '#23403c']]) {
    ctx.save();
    ctx.translate(bx, WATER_Y + 4 + Math.sin(t * 0.8 + bx) * 2.2);
    ctx.scale(s2, s2);
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.moveTo(-86, 0); ctx.lineTo(86, 0); ctx.lineTo(58, 26); ctx.lineTo(-58, 26);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-34, -30, 52, 30);
    ctx.strokeStyle = 'rgba(10,16,30,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(28, -104); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(28, -104); ctx.lineTo(84, -2); ctx.moveTo(28, -104); ctx.lineTo(-80, -2); ctx.stroke();
    const lamp = ctx.createRadialGradient(28, -96, 2, 28, -96, 44);
    lamp.addColorStop(0, 'rgba(255,190,90,0.75)'); lamp.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = lamp; ctx.fillRect(-16, -140, 88, 88);
    ctx.fillStyle = '#ffcf8a';
    ctx.beginPath(); ctx.arc(28, -96, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (s.spotId === 'kapal') {                 // the wreck he fishes beside
    ctx.save();
    ctx.translate(1135, WATER_Y + 26);
    ctx.rotate(0.10);
    ctx.fillStyle = '#1d2733';
    ctx.beginPath();
    ctx.moveTo(-150, 0); ctx.lineTo(120, -34); ctx.lineTo(150, 6); ctx.lineTo(-110, 34);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-40, -86, 64, 56);
    ctx.strokeStyle = '#141c26'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(66, -30); ctx.lineTo(96, -150); ctx.stroke();
    ctx.restore();
  }
  if (s.spotId === 'muara') {                 // mangrove silhouettes
    ctx.fillStyle = mix([7, 20, 22], [30, 44, 40], d);
    for (const [x, h] of [[1010, 74], [1075, 96], [1145, 80], [1215, 100], [1265, 72]]) {
      ctx.beginPath();
      ctx.ellipse(x, WATER_Y - h, 46, h * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 5, WATER_Y - h, 10, h);
    }
  }
}

function drawWater(ctx, s, t) {
  const d = dawnT(s.clockH);
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, mix([16, 42, 72], [64, 74, 104], d));
  g.addColorStop(0.25, mix([10, 32, 58], [44, 56, 86], d));
  g.addColorStop(1, mix([4, 14, 30], [22, 32, 58], d));
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // moon glitter path
  const mx = s._moon ? s._moon.x : 1000;
  let seed = 24680;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 90; i++) {
    const y = WATER_Y + 6 + rnd() * (H - WATER_Y - 16);
    const spread = 26 + (y - WATER_Y) * 0.55;
    const x = mx + (rnd() - 0.5) * spread * 2 + Math.sin(t * 1.6 + y * 0.08) * 7;
    ctx.fillStyle = `rgba(238,232,196,${(0.34 - (y - WATER_Y) / 900) * (1 - d * 0.55)})`;
    ctx.fillRect(x, y, 8 + rnd() * 30, 2);
  }
  // city light smears
  for (let i = 0; i < 46; i++) {
    const x = 320 + rnd() * 900, y = WATER_Y + 4 + rnd() * 90;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,196,110,0.20)' : 'rgba(150,200,255,0.16)';
    ctx.fillRect(x + Math.sin(t * 1.3 + y) * 5, y, 5 + rnd() * 20, 1.8);
  }
  // slow swell lines
  ctx.strokeStyle = 'rgba(160,205,240,0.13)';
  ctx.lineWidth = 1.6;
  for (let r = 0; r < 7; r++) {
    const y = WATER_Y + 26 + r * 34;
    ctx.beginPath();
    for (let x = DOCK_X - 40; x <= W; x += 26) {
      const yy = y + Math.sin(x * 0.012 + t * (0.7 + r * 0.08) + r * 2.1) * 3.2;
      x === DOCK_X - 40 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawDockAndRudi(ctx, s, t) {
  const d = dawnT(s.clockH);
  // concrete dock with wet sheen and painted edge line
  ctx.fillStyle = mix([26, 30, 40], [66, 62, 72], d);
  ctx.beginPath();
  ctx.moveTo(0, 470); ctx.lineTo(DOCK_X + 66, 470); ctx.lineTo(DOCK_X + 10, H); ctx.lineTo(0, H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(240,190,60,0.75)';
  ctx.beginPath();
  ctx.moveTo(DOCK_X + 40, 470); ctx.lineTo(DOCK_X + 58, 470); ctx.lineTo(DOCK_X + 2, H); ctx.lineTo(DOCK_X - 16, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 512 + i * 46); ctx.lineTo(DOCK_X + 46 - i * 12, 512 + i * 46);
    ctx.stroke();
  }
  // bollards + rope into the dark
  for (const bx of [330, 120]) {
    ctx.fillStyle = '#151a24';
    ctx.fillRect(bx - 13, 442, 26, 34);
    ctx.beginPath(); ctx.ellipse(bx, 442, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // his motorbike, parked, helmet on the mirror — the other office
  ctx.save();
  ctx.translate(96, 512);
  ctx.strokeStyle = '#0d1119'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-44, 44, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(52, 44, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#123f2c';
  ctx.beginPath();
  ctx.moveTo(-52, 40); ctx.quadraticCurveTo(-30, -6, 6, -8);
  ctx.quadraticCurveTo(38, -10, 52, 34); ctx.lineTo(30, 42);
  ctx.quadraticCurveTo(0, 22, -30, 44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0d1119';
  ctx.fillRect(-46, -20, 58, 11);                       // seat
  ctx.strokeStyle = '#0d1119'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(40, -6); ctx.lineTo(56, -38); ctx.stroke();
  ctx.fillStyle = '#1db954';                            // ojol-green helmet
  ctx.beginPath(); ctx.arc(58, -44, 17, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(40, -46, 36, 5);
  ctx.fillStyle = 'rgba(255,220,140,0.9)';
  ctx.beginPath(); ctx.arc(56, -16, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // cooler box: where the money sleeps
  ctx.fillStyle = '#c33d2e';
  ctx.fillRect(120, 566, 92, 58);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(114, 552, 104, 18);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(120, 592, 92, 5);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('ES + IKAN', 132, 590);
  // bait bucket
  ctx.fillStyle = '#24506e';
  ctx.beginPath();
  ctx.moveTo(238, 588); ctx.lineTo(292, 588); ctx.lineTo(284, 634); ctx.lineTo(246, 634);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fc4e8';
  ctx.beginPath(); ctx.ellipse(265, 588, 27, 6, 0, 0, Math.PI * 2); ctx.fill();
  // ---- Pak Rudi on his crate ----
  const bob = Math.sin(t * 1.1) * 1.6;
  const lean = s.pose === 'reel' ? 7 : s.pose === 'cast' ? -6 : 0;
  ctx.save();
  ctx.translate(212 + lean, 470 + bob);
  ctx.fillStyle = '#5a4632';                            // crate
  ctx.fillRect(-34, 52, 72, 44);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
  ctx.strokeRect(-34, 52, 72, 44);
  ctx.beginPath(); ctx.moveTo(-34, 74); ctx.lineTo(38, 74); ctx.stroke();
  // legs: jeans, sandals, one foot up on the bollard
  ctx.strokeStyle = '#2c3e5e'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 46); ctx.lineTo(38, 62); ctx.lineTo(46, 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 46); ctx.lineTo(16, 76); ctx.lineTo(96, 34); ctx.stroke();
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(46, 98); ctx.lineTo(64, 100); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(96, 32); ctx.lineTo(114, 26); ctx.stroke();
  // torso: green ojol jacket with reflective stripe
  ctx.fillStyle = '#0e7a3d';
  ctx.beginPath();
  ctx.moveTo(-30, 52); ctx.quadraticCurveTo(-38, -34, -12, -58);
  ctx.quadraticCurveTo(20, -66, 30, -34); ctx.quadraticCurveTo(34, 16, 26, 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#cfe8d8';
  ctx.fillRect(-31, -6, 62, 7);
  ctx.fillStyle = '#0a5c2e';
  ctx.fillRect(-4, -58, 6, 110);
  // head: cap, tired eyes, cigarette ember (he quit; it's a candy stick now)
  ctx.fillStyle = '#a06a42';
  ctx.beginPath(); ctx.arc(4, -82, 23, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#123524';
  ctx.beginPath(); ctx.arc(2, -90, 24, Math.PI * 0.95, Math.PI * 2.02); ctx.closePath(); ctx.fill();
  ctx.fillRect(14, -94, 30, 6);
  ctx.fillStyle = '#10131c';
  ctx.beginPath(); ctx.arc(16, -80, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(16,19,28,0.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(14, -66); ctx.quadraticCurveTo(21, -63, 27, -67); ctx.stroke();
  // arms to the rod hand
  ctx.strokeStyle = '#0e7a3d'; ctx.lineWidth = 15;
  const hx = HAND.x - 212 - lean, hy = HAND.y - 470 - bob;
  ctx.beginPath(); ctx.moveTo(20, -44); ctx.quadraticCurveTo(44, -16, hx, hy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -30); ctx.quadraticCurveTo(34, 2, hx - 16, hy + 22); ctx.stroke();
  ctx.fillStyle = '#a06a42';
  ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hx - 16, hy + 22, 8.5, 0, Math.PI * 2); ctx.fill();
  // phone on the crate, screen dark: no orders since 01:40
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(-58, 44, 26, 44);
  ctx.fillStyle = s.phoneGlow ? '#bfe3ff' : '#1a2233';
  ctx.fillRect(-55, 48, 20, 34);
  if (s.phoneGlow) {
    ctx.fillStyle = '#0b3d22';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText('ORDER!', -56, 62);
  }
  ctx.restore();
  // dock lamp: one warm cone over the whole scene
  const lampG = ctx.createRadialGradient(52, 150, 8, 52, 150, 430);
  lampG.addColorStop(0, `rgba(255,196,110,${0.34 * (1 - dawnT(s.clockH) * 0.8)})`);
  lampG.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = lampG;
  ctx.fillRect(0, 0, 560, 620);
  ctx.strokeStyle = '#10151f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(26, 470); ctx.lineTo(26, 150); ctx.lineTo(58, 150); ctx.stroke();
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath(); ctx.arc(58, 156, 9, 0, Math.PI * 2); ctx.fill();
}

export function drawScene(ctx, s, t) {
  drawSky(ctx, s, t);
  drawSkyline(ctx, s, t);
  drawWater(ctx, s, t);
  drawDockAndRudi(ctx, s, t);
}

// The rod: two segments with a bend that deepens under load. Returns tip pos.
export function drawRod(ctx, s, t) {
  const bend = s.rodBend ?? 0;                          // 0 straight .. 1 doubled over
  const ang = s.rodAngle ?? -0.62;                      // radians from horizontal
  const len = 330;
  const hx = HAND.x, hy = HAND.y;
  const midA = ang + bend * 0.34;
  const tipA = ang + bend * 0.95;
  const mx = hx + Math.cos(midA) * len * 0.55;
  const my = hy + Math.sin(midA) * len * 0.55;
  const tx = mx + Math.cos(tipA) * len * 0.48;
  const ty = my + Math.sin(tipA) * len * 0.48;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(hx - 34, hy + 26); ctx.lineTo(hx + 8, hy - 4); ctx.stroke();
  ctx.strokeStyle = '#6e4f2a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
  ctx.strokeStyle = '#8a683c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo((mx + tx) / 2, (my + ty) / 2, tx, ty); ctx.stroke();
  // reel spool, spinning while he cranks
  ctx.fillStyle = '#222a38';
  ctx.beginPath(); ctx.arc(hx - 4, hy + 20, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8d2e0'; ctx.lineWidth = 3;
  const ra = s.reelSpin ?? 0;
  ctx.beginPath();
  ctx.moveTo(hx - 4, hy + 20);
  ctx.lineTo(hx - 4 + Math.cos(ra) * 20, hy + 20 + Math.sin(ra) * 20);
  ctx.stroke();
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath(); ctx.arc(hx - 4 + Math.cos(ra) * 20, hy + 20 + Math.sin(ra) * 20, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return { x: tx, y: ty };
}
