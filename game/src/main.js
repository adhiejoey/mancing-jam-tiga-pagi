// main.js — Mancing Jam Tiga Pagi.
// Pak Rudi, driver ojol, has had no order since 01:40. So from 03:00 until the
// dawn market opens he fishes the Muara Angke dock: cast by charge-and-release,
// read the bobber, strike on the sink, then reel against a living tension
// needle. Every catch is weighed, priced in rupiah and written in the notebook.
// At 06:00 the fish sell — and the phone finally buzzes.
import { SPECIES, SPOTS, BAITS, RODS, pickSpecies, rollWeight, formatRupiah, moonPhase, tideHeight } from './species.js';
import { SoundBank } from './audio.js';
import { drawFish, drawLeapSpray } from './fish-art.js';
import { W, H, WATER_Y, HAND, drawScene, drawRod } from './scene.js';
import { drawTopBar, drawHint, drawTension, drawCatchCard, drawLog, drawShop, panel, clockText, INK, GOLD } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = Number(params.get('seed') || 20261213);
const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const sound = new SoundBank();
const moon = moonPhase(new Date());

const S = {
  phase: 'title',           // title|aim|charge|cast|wait|bite|reel|caught|log|shop|dawn
  clockH: 3.0, money: 75000, night: 1,
  moonIllum: moon.illum, moonLabel: moon.label, tideM: tideHeight(3),
  spotId: 'dermaga', baitId: 'cacing', rodId: 'bambu',
  baitStock: { cacing: 8, udang: 0, cumi: 0, kepiting: 0 },
  log: [], pose: 'idle', rodAngle: -0.62, rodBend: 0.04, reelSpin: 0, phoneGlow: false,
  aimX: 880, power: 0, powerDir: 1,
  bobber: null, castT: 0, castFrom: null, castTo: null,
  biteIn: 0, nibbleIn: 0, biteWindow: 0, shadows: [],
  fish: null, fishKg: 0, dist: 0, tension: 0, snapTimer: 0, runBurst: 0,
  caught: null, caughtT: 0, ripples: [], splashes: [], msg: '', msgT: 0,
  holding: false, started: false,
};
const rod = () => RODS.find(r => r.id === S.rodId);
const spot = () => SPOTS.find(s => s.id === S.spotId);
const say = (m) => { S.msg = m; S.msgT = 3.2; statusEl.textContent = m; };

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
}
addEventListener('resize', resize); resize();

function advanceClock(minutes) {
  S.clockH += minutes / 60;
  S.tideM = tideHeight(S.clockH);
  if (S.clockH >= 6 && S.phase !== 'dawn') endNight();
}
function endNight() {
  S.clockH = 6; S.phase = 'dawn'; S.phoneGlow = true; S.pose = 'idle'; S.rodBend = 0.02;
  sound.dawnChorus();
  say('Subuh. Pasar buka, dan HP akhirnya bunyi.');
}
function newNight() {
  S.night++; S.clockH = 3; S.log = []; S.phase = 'aim'; S.phoneGlow = false;
  S.tideM = tideHeight(3); S.bobber = null; S.fish = null;
  if (S.baitStock[S.baitId] <= 0) S.baitId = 'cacing';
  if (S.baitStock.cacing < 4) S.baitStock.cacing = 4;
  say(`Malam ke-${S.night}. Orderan sepi lagi, dermaga lagi.`);
}

function startCast() {
  if (S.baitStock[S.baitId] <= 0) { say('Umpan habis! Buka warung Bu Lastri (B).'); S.phase = 'shop'; return; }
  S.baitStock[S.baitId]--;
  const dist = 0.25 + S.power * 0.75;
  S.castTo = { x: 470 + dist * 720, y: WATER_Y + 26 + dist * 120 };
  S.castFrom = { x: HAND.x + 250, y: HAND.y - 190 };
  S.castT = 0; S.phase = 'cast'; S.pose = 'cast'; S.rodAngle = -1.05;
  sound.splash(false);
}
function landBobber() {
  S.bobber = { x: S.castTo.x, y: S.castTo.y, dip: 0 };
  S.phase = 'wait'; S.pose = 'idle'; S.rodAngle = -0.62; S.rodBend = 0.05;
  const rate = spot().biteRate * (0.75 + S.tideM * 0.35) * (0.8 + S.moonIllum * 0.5);
  S.biteIn = (3.5 + rng() * 6) / rate;
  S.nibbleIn = 1 + rng() * 2;
  S.shadows = [];
  for (let i = 0; i < 3; i++) S.shadows.push({
    sp: SPECIES[Math.floor(rng() * 8)], x: 520 + rng() * 640,
    y: WATER_Y + 70 + rng() * 170, dir: rng() > 0.5 ? 1 : -1, sp2: 14 + rng() * 26, len: 60 + rng() * 90,
  });
  ripple(S.bobber.x, S.bobber.y, 1);
  sound.splash(true);
  advanceClock(2);
}
function ripple(x, y, big = 0) { S.ripples.push({ x, y, r: 6, a: 0.75, big }); }
function splash(x, y, n = 22) {
  for (let i = 0; i < n; i++) S.splashes.push({
    x, y, vx: (rng() - 0.5) * 260, vy: -60 - rng() * 230, life: 0.7 + rng() * 0.4,
  });
}
function strike() {
  if (S.phase !== 'bite') return;
  S.fish = pickSpecies(S.spotId, S.baitId, S.moonIllum, S.tideM, rng);
  S.fishKg = rollWeight(S.fish, rng);
  S.dist = 0.45 + (S.bobber.x - 470) / 720 * 0.55;
  S.tension = 0.42; S.snapTimer = 0; S.runBurst = 0;
  S.phase = 'reel'; S.pose = 'reel';
  splash(S.bobber.x, S.bobber.y, 30);
  sound.splash(true);
  say(`Kena! ${S.fish.name} — tahan gulungan, jaga jarum di hijau!`);
}
function landFish() {
  const value = Math.round(S.fishKg * S.fish.pricePerKg / 500) * 500;
  S.caught = { species: S.fish, kg: S.fishKg, value, atH: S.clockH, spotName: spot().name };
  S.log.push(S.caught);
  S.phase = 'caught'; S.caughtT = 0; S.pose = 'hold'; S.rodBend = 0.1; S.bobber = null;
  sound.catchJingle(S.fish.rarity);
  say(`Dapat ${S.fish.name} ${S.fishKg.toFixed(2)} kg, ${formatRupiah(value)}.`);
  advanceClock(6 + S.fishKg * 2);
}
function loseFish(why) {
  S.phase = 'aim'; S.pose = 'idle'; S.rodBend = 0.04; S.bobber = null; S.fish = null;
  sound.snapLine();
  say(why);
  advanceClock(4);
}
function sellAll() {
  if (!S.log.length) { say('Box es kosong, belum ada yang dijual.'); return; }
  const total = S.log.reduce((a, c) => a + c.value, 0);
  S.money += total; S.log = [];
  sound.coin();
  say(`Terjual semua: ${formatRupiah(total)}. Bu Lastri ikut senyum.`);
}

// ---- input ---------------------------------------------------------------
function press() {
  sound.startAmbience();
  if (S.phase === 'title') { S.phase = 'aim'; S.started = true; say('Tahan klik / SPASI buat ngumpulin tenaga lemparan.'); return; }
  if (S.phase === 'aim') { S.phase = 'charge'; S.power = 0; S.powerDir = 1; S.pose = 'cast'; S.rodAngle = -0.25; }
  else if (S.phase === 'bite') strike();
  else if (S.phase === 'caught') { S.phase = 'aim'; S.pose = 'idle'; }
  S.holding = true;
}
function release() {
  S.holding = false;
  if (S.phase === 'charge') startCast();
}
canvas.addEventListener('pointerdown', press);
addEventListener('pointerup', release);
canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  S.aimX = (e.clientX - r.left) / r.width * W;
});
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); press(); }
  else if (k === 'l' && ['aim', 'log', 'shop'].includes(S.phase)) S.phase = S.phase === 'log' ? 'aim' : 'log';
  else if (k === 'b' && ['aim', 'log', 'shop'].includes(S.phase)) S.phase = S.phase === 'shop' ? 'aim' : 'shop';
  else if (k === 's' && ['aim', 'log', 'shop'].includes(S.phase)) sellAll();
  else if (k === 'm') say(sound.toggleMute() ? 'Suara mati.' : 'Suara nyala.');
  else if (k === 'r' && S.phase === 'dawn') { sellAllSilent(); newNight(); }
  else if (['1', '2', '3', '4'].includes(k)) buyBait(BAITS[Number(k) - 1]);
  else if (['5', '6', '7'].includes(k)) buyRod(RODS[Number(k) - 5]);
  else if (k === 'q') setSpot('dermaga');
  else if (k === 'w') setSpot('muara');
  else if (k === 'e') setSpot('kapal');
});
addEventListener('keyup', (e) => { if (e.key === ' ') release(); });
function sellAllSilent() { S.money += S.log.reduce((a, c) => a + c.value, 0); S.log = []; }
function buyBait(b) {
  if (!['aim', 'shop', 'log'].includes(S.phase)) return;
  if (S.baitStock[b.id] > 0) { S.baitId = b.id; say(`Umpan: ${b.name} (stok ${S.baitStock[b.id]}).`); return; }
  if (S.money < b.price) { say(`Dompet kurang buat ${b.name} (${formatRupiah(b.price)}).`); return; }
  S.money -= b.price; S.baitStock[b.id] += 5; S.baitId = b.id;
  sound.coin(); say(`Beli ${b.name} x5 dari Bu Lastri. “Semangat, Di!”`);
}
function buyRod(r) {
  if (!['aim', 'shop', 'log'].includes(S.phase) || S.rodId === r.id) return;
  if (S.money < r.price) { say(`Belum cukup buat ${r.name} (${formatRupiah(r.price)}).`); return; }
  S.money -= r.price; S.rodId = r.id;
  sound.coin(); say(`Joran baru: ${r.name}. Senar berani lebih tegang sekarang.`);
}
function setSpot(id) {
  if (!['aim', 'shop', 'log'].includes(S.phase) || S.spotId === id) return;
  S.spotId = id; advanceClock(9);
  say(`Pindah ke ${spot().name}. ${spot().desc}`);
}

// ---- update --------------------------------------------------------------
function update(dt, t) {
  S.msgT = Math.max(0, S.msgT - dt);
  for (const r of S.ripples) { r.r += dt * (46 + r.big * 60); r.a -= dt * 0.55; }
  S.ripples = S.ripples.filter(r => r.a > 0);
  for (const p of S.splashes) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 640 * dt; p.life -= dt; }
  S.splashes = S.splashes.filter(p => p.life > 0);
  if (SHOT) return;
  if (S.phase === 'charge') {
    S.power += S.powerDir * dt * 0.85;
    if (S.power > 1) { S.power = 1; S.powerDir = -1; }
    if (S.power < 0) { S.power = 0; S.powerDir = 1; }
    S.rodAngle = -0.25 - S.power * 0.35;
  } else if (S.phase === 'cast') {
    S.castT += dt * 1.5;
    S.rodAngle = -1.05 + S.castT * 0.4;
    if (S.castT >= 1) landBobber();
  } else if (S.phase === 'wait' || S.phase === 'bite') {
    for (const f of S.shadows) {
      f.x += f.dir * f.sp2 * dt;
      if (f.x > 1240) f.dir = -1; if (f.x < 430) f.dir = 1;
    }
    S.nibbleIn -= dt;
    if (S.nibbleIn <= 0 && S.phase === 'wait') {
      S.nibbleIn = 1.2 + rng() * 2.4;
      if (S.bobber) { S.bobber.dip = 0.45; ripple(S.bobber.x, S.bobber.y); sound.plip(); }
    }
    if (S.bobber) S.bobber.dip = Math.max(0, S.bobber.dip - dt * 2.2);
    if (S.phase === 'wait') {
      S.biteIn -= dt;
      if (S.biteIn <= 0) {
        S.phase = 'bite'; S.biteWindow = 0.95;
        if (S.bobber) S.bobber.dip = 1;
        ripple(S.bobber.x, S.bobber.y, 1); splash(S.bobber.x, S.bobber.y, 12);
        sound.biteAlarm();
        say('PELAMPUNG TENGGELAM — SENTAK SEKARANG!');
      }
    } else {
      S.biteWindow -= dt;
      if (S.biteWindow <= 0) {
        if (rng() < 0.3) loseFish('Umpan dicuri. Ikan-ikan sini sekolahnya tinggi.');
        else { S.phase = 'wait'; S.biteIn = 2.5 + rng() * 4; say('Telat sentak… dia masih di bawah sana. Tunggu lagi.'); }
      }
    }
  } else if (S.phase === 'reel') {
    const strength = 0.35 + S.fish.strength * 0.75 + Math.min(0.5, S.fishKg * 0.09);
    S.runBurst -= dt;
    if (S.runBurst <= -1.6 - rng() * 2.2) { S.runBurst = 0.7 + rng() * 0.7; splash(fishPos(t).x, WATER_Y + 30, 14); }
    const running = S.runBurst > 0;
    if (S.holding) {
      S.dist -= dt * 0.115 * rod().power / strength;
      S.tension += dt * (running ? 0.62 : 0.30) * strength / rod().power;
      S.reelSpin += dt * 14;
      sound.reelTick(S.tension);
    } else {
      S.tension -= dt * 0.55;
      S.dist += dt * (running ? 0.055 : 0.012) * strength;
    }
    if (running && !S.holding) S.tension += dt * 0.10;
    S.tension = Math.max(0, Math.min(1.08, S.tension));
    S.rodBend = 0.18 + S.tension * 0.72;
    if (S.tension >= 1) {
      S.snapTimer += dt;
      if (S.snapTimer > 0.38) loseFish('SENAR PUTUS! Dia pergi bawa kail dan harga diri.');
    } else S.snapTimer = Math.max(0, S.snapTimer - dt * 2);
    if (S.dist >= 1.12) loseFish('Dia lari ke tiang pancang. Senar nyangkut, ikan pamit.');
    else if (S.dist <= 0) landFish();
  } else if (S.phase === 'caught') {
    S.caughtT += dt;
    if (S.caughtT > 4.2) { S.phase = 'aim'; S.pose = 'idle'; }
  }
}
function fishPos(t) {
  const x = 400 + S.dist * 760;
  const leap = S.phase === 'reel' && S.runBurst > 0.35;
  const y = leap ? WATER_Y - 46 - Math.sin(t * 6) * 16 : WATER_Y + 44 + Math.sin(t * 2.4) * 12;
  return { x, y, leap };
}

// ---- draw ----------------------------------------------------------------
function drawLine(tip, to, sag) {
  ctx.save();
  ctx.strokeStyle = 'rgba(235,242,255,0.85)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + to.x) / 2, Math.max(tip.y, to.y) + sag, to.x, to.y);
  ctx.stroke();
  ctx.restore();
}
function drawBobber(x, y, dip, t) {
  const yy = y + Math.sin(t * 2.1 + x * 0.01) * 3 + dip * 15;
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(Math.sin(t * 1.7) * 0.14 + dip * 0.5);
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath(); ctx.arc(0, 4, 10, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d64533';
  ctx.beginPath(); ctx.arc(0, 4, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#22262e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -26); ctx.stroke();
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath(); ctx.arc(0, -28, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return yy - 28;
}
function drawTitle(t) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(4,8,18,0.42)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('DERMAGA MUARA ANGKE · JAKARTA · 03:00 WIB', W / 2, 128);
  ctx.fillStyle = INK;
  ctx.font = '900 92px system-ui, sans-serif';
  ctx.fillText('MANCING JAM', W / 2, 216);
  ctx.fillText('TIGA PAGI', W / 2, 308);
  ctx.font = '21px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(242,234,216,0.92)';
  ctx.fillText('Pak Rudi, driver ojol. Orderan terakhir jam 01:40. Daripada bengong,', W / 2, 356);
  ctx.fillText('dia mancing sampai subuh — hasilnya dijual ke pasar ikan.', W / 2, 386);
  panel(ctx, W / 2 - 330, 420, 660, 128);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('TAHAN klik/SPASI = tenaga lemparan, LEPAS = lempar umpan', W / 2, 456);
  ctx.fillText('Pelampung tenggelam = SENTAK!  ·  TAHAN = gulung, jaga jarum di hijau', W / 2, 488);
  ctx.fillText('L = buku catatan · B = warung umpan · Q/W/E = spot · S = jual · M = suara', W / 2, 520);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  if (Math.sin(t * 3) > -0.35) ctx.fillText('KLIK BUAT MULAI — TARGET MALAM INI Rp 150.000', W / 2, 606);
  ctx.restore();
}
function drawDawn() {
  const total = S.log.reduce((a, c) => a + c.value, 0);
  const kg = S.log.reduce((a, c) => a + c.kg, 0);
  panel(ctx, W / 2 - 320, 120, 640, 420, 18);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('SUBUH — PASAR IKAN BUKA', W / 2, 176);
  ctx.fillStyle = INK;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Semalam: ${S.log.length} ekor · ${kg.toFixed(2)} kg`, W / 2, 224);
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(formatRupiah(total), W / 2, 282);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(total >= 150000
    ? 'Target tercapai! Cicilan motor aman, beras aman.'
    : 'Belum sampai target Rp 150.000. Besok malam coba lagi.', W / 2, 318);
  ctx.fillText('…dan tepat jam 06:00, HP di atas krat akhirnya bunyi:', W / 2, 356);
  ctx.font = 'bold 23px system-ui, sans-serif';
  ctx.fillStyle = '#7fd79a';
  ctx.fillText('“ORDER MASUK — 1,2 km · Muara Angke → Pluit”', W / 2, 394);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(242,234,216,0.85)';
  ctx.fillText('Ikan dijual, jaket dipakai lagi. Gas, Di.', W / 2, 432);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('Tekan R buat malam berikutnya (dompet & joran tetap)', W / 2, 492);
  ctx.restore();
}
function draw(t) {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#060b18';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  drawScene(ctx, S, t);
  // fish shadows under the surface while waiting
  if (['wait', 'bite'].includes(S.phase)) {
    for (const f of S.shadows) {
      ctx.save();
      ctx.translate(f.x, f.y);
      drawFish(ctx, f.sp, f.len, t + f.x * 0.01, { shadow: true, flip: f.dir < 0 });
      ctx.restore();
    }
  }
  const tip = drawRod(ctx, S, t);
  if (S.phase === 'cast') {
    const k = S.castT;
    const x = S.castFrom.x + (S.castTo.x - S.castFrom.x) * k;
    const y = S.castFrom.y + (S.castTo.y - S.castFrom.y) * k - Math.sin(k * Math.PI) * 190;
    drawLine(tip, { x, y }, 26);
    drawBobber(x, y + 24, 0, t);
  } else if (S.bobber && ['wait', 'bite'].includes(S.phase)) {
    const topY = drawBobber(S.bobber.x, S.bobber.y, S.bobber.dip, t);
    drawLine(tip, { x: S.bobber.x, y: topY }, 44);
    if (S.phase === 'bite') {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '900 54px system-ui, sans-serif';
      ctx.fillStyle = '#ffd23c';
      ctx.strokeStyle = 'rgba(60,20,0,0.8)'; ctx.lineWidth = 7;
      const yy = S.bobber.y - 92 + Math.sin(t * 16) * 4;
      ctx.strokeText('SENTAK!', S.bobber.x, yy);
      ctx.fillText('SENTAK!', S.bobber.x, yy);
      ctx.restore();
    }
  } else if (S.phase === 'reel' && S.fish) {
    const fp = fishPos(t);
    drawLine(tip, { x: fp.x + 40, y: fp.y }, S.tension > 0.7 ? 2 : 30);
    ctx.save();
    ctx.translate(fp.x, fp.y);
    ctx.rotate(fp.leap ? -0.5 + Math.sin(t * 6) * 0.22 : Math.sin(t * 3.2) * 0.12);
    drawFish(ctx, S.fish, 132 + Math.min(104, S.fishKg * 27), t, { hooked: true, wagAmp: 1.7, wagSpeed: 13, fat: 0.82 });
    ctx.restore();
    if (fp.leap) drawLeapSpray(ctx, fp.x, WATER_Y + 18, t);
    ripple(fp.x, WATER_Y + 26);
  } else if (S.phase === 'caught' && S.caught) {
    drawLine(tip, { x: 470, y: 300 }, 10);
  }
  for (const r of S.ripples) {
    ctx.strokeStyle = `rgba(190,225,255,${Math.max(0, r.a)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.30, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(200,232,255,0.9)';
  for (const p of S.splashes) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fill(); }
  drawTopBar(ctx, S);
  if (S.phase === 'title') drawTitle(t);
  else if (S.phase === 'aim') {
    drawHint(ctx, 'TAHAN klik / SPASI buat lempar umpan',
      `${spot().name} · umpan ${BAITS.find(b => b.id === S.baitId).name} (stok ${S.baitStock[S.baitId]}) · L catatan · B warung · S jual hasil`);
  } else if (S.phase === 'charge') {
    const x = W / 2 - 230, y = 596;
    panel(ctx, x - 14, y - 34, 488, 74);
    ctx.fillStyle = INK; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TENAGA LEMPARAN — lepas di zona emas buat lemparan jauh', W / 2, y - 10);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(x, y, 460, 20);
    ctx.fillStyle = 'rgba(232,177,60,0.5)'; ctx.fillRect(x + 460 * 0.72, y, 460 * 0.28, 20);
    ctx.fillStyle = '#2fae5f'; ctx.fillRect(x, y, 460 * S.power, 20);
  } else if (S.phase === 'wait') drawHint(ctx, 'Tunggu… baca pelampungnya', 'Ikan kecil nyolek-nyolek dulu. Yang tenggelam beneran, baru sentak.');
  else if (S.phase === 'reel') {
    drawTension(ctx, S.tension, `${S.fish.name} ${S.fishKg.toFixed(1)} kg`);
    drawHint(ctx, S.holding ? 'GULUNG TERUS — tapi jangan sampai merah!' : 'TAHAN buat gulung · lepas sebentar buat nurunin tegangan');
  } else if (S.phase === 'caught' && S.caught) {
    drawCatchCard(ctx, S.caught, t);
    drawHint(ctx, 'Masuk box es. Klik buat lempar lagi', `Sudah ${S.log.length} ekor malam ini · L lihat buku catatan`);
  } else if (S.phase === 'log') { drawLog(ctx, S); drawHint(ctx, 'L tutup catatan · S jual semua sekarang'); }
  else if (S.phase === 'shop') { drawShop(ctx, S, BAITS, RODS, SPOTS); drawHint(ctx, 'B tutup warung · angka 1-7 beli/pakai · Q/W/E pindah spot'); }
  else if (S.phase === 'dawn') drawDawn();
  if (S.msgT > 0 && S.phase !== 'title') {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 19px system-ui, sans-serif';
    const w = ctx.measureText(S.msg).width + 40;
    ctx.fillStyle = 'rgba(4,8,18,0.72)';
    ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 92, w, 38, 10); ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(S.msg, W / 2, 117);
    ctx.restore();
  }
}

// ---- screenshot staging (real renders of this same code) ------------------
function stageShot() {
  const byId = (id) => SPECIES.find(s => s.id === id);
  const mk = (id, kg, atH, spotName) => {
    const sp = byId(id);
    return { species: sp, kg, value: Math.round(kg * sp.pricePerKg / 500) * 500, atH, spotName };
  };
  S.started = true;
  if (SHOT === 'cover') {
    S.clockH = 4.78; S.tideM = tideHeight(S.clockH); S.phase = 'reel'; S.pose = 'reel';
    S.fish = byId('kakap'); S.fishKg = 3.84; S.dist = 0.52; S.tension = 0.63; S.runBurst = 0.8;
    S.rodBend = 0.64; S.money = 92500;
    S.log = [mk('belanak', 0.42, 3.22, 'Dermaga Beton'), mk('mujair', 0.68, 3.55, 'Dermaga Beton'),
      mk('lele', 1.35, 4.05, 'Mulut Muara'), mk('bandeng', 1.12, 4.4, 'Mulut Muara'),
      mk('baronang', 0.74, 4.62, 'Mulut Muara')];
    S.spotId = 'muara'; S.holding = true;
  } else if (SHOT === 'reel') {
    S.clockH = 3.62; S.tideM = tideHeight(S.clockH); S.phase = 'reel'; S.pose = 'reel';
    S.fish = byId('kerapu'); S.fishKg = 2.47; S.dist = 0.78; S.tension = 0.83; S.runBurst = 0;
    S.rodBend = 0.78; S.spotId = 'kapal'; S.holding = true;
    S.log = [mk('sembilang', 0.91, 3.3, 'Bawah Kapal Nelayan')];
  } else if (SHOT === 'log') {
    S.clockH = 5.35; S.tideM = tideHeight(S.clockH); S.phase = 'log'; S.money = 61000;
    S.log = [mk('belanak', 0.42, 3.22, 'Dermaga Beton'), mk('mujair', 0.68, 3.55, 'Dermaga Beton'),
      mk('lele', 1.35, 4.05, 'Mulut Muara'), mk('bandeng', 1.12, 4.4, 'Mulut Muara'),
      mk('baronang', 0.74, 4.62, 'Mulut Muara'), mk('kakap', 3.84, 4.78, 'Mulut Muara'),
      mk('nila', 0.87, 5.08, 'Dermaga Beton'), mk('gabus', 1.58, 5.28, 'Mulut Muara')];
  } else if (SHOT === 'dawn') {
    S.clockH = 6; S.tideM = tideHeight(6); S.phase = 'dawn'; S.phoneGlow = true; S.money = 48000;
    S.log = [mk('belanak', 0.42, 3.22, 'Dermaga Beton'), mk('lele', 1.35, 4.05, 'Mulut Muara'),
      mk('kakap', 3.84, 4.78, 'Mulut Muara'), mk('gabus', 1.58, 5.28, 'Mulut Muara'),
      mk('kerapu', 2.47, 5.61, 'Bawah Kapal Nelayan')];
  }
}
if (SHOT) stageShot();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = SHOT ? 12.34 : now / 1000;
  update(dt, t);
  draw(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
