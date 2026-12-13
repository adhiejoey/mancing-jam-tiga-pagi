// hud.js — the paper side of the night: clock, moon and tide readouts, the
// catch log Pak Rudi keeps in a school notebook, the bait-shop board, and the
// catch card that says what each fish is worth at the dawn market.
import { formatRupiah, tideLabel } from './species.js';
import { drawFish } from './fish-art.js';
import { W } from './scene.js';

export const INK = '#f2ead8';
export const GOLD = '#e8b13c';
export const PANEL = 'rgba(8,14,28,0.88)';

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.save();
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = 'rgba(232,177,60,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function clockText(clockH) {
  const h = Math.floor(clockH), m = Math.floor((clockH - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function drawTopBar(ctx, s) {
  panel(ctx, 18, 16, 612, 64);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(clockText(s.clockH), 36, 58);
  ctx.fillStyle = INK;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('WIB · Dermaga Muara Angke', 122, 40);
  ctx.fillStyle = 'rgba(242,234,216,0.75)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`Bulan ${s.moonLabel} ${(s.moonIllum * 100).toFixed(0)}% · Pasang ${s.tideM.toFixed(2)} m`, 122, 63);
  // dawn progress: 03:00 -> 06:00
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(448, 34, 158, 9);
  const p = Math.max(0, Math.min(1, (s.clockH - 3) / 3));
  const g = ctx.createLinearGradient(448, 0, 606, 0);
  g.addColorStop(0, '#3d5a8f'); g.addColorStop(1, '#f08c54');
  ctx.fillStyle = g;
  ctx.fillRect(448, 34, 158 * p, 9);
  ctx.fillStyle = 'rgba(242,234,216,0.75)';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('03:00', 448, 62);
  ctx.fillText('subuh 06:00', 540, 62);
  // wallet + cooler count, top right
  panel(ctx, W - 352, 16, 334, 64);
  ctx.fillStyle = INK;
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(formatRupiah(s.money), W - 332, 46);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(242,234,216,0.75)';
  ctx.fillText('dompet', W - 332, 66);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 19px system-ui, sans-serif';
  const cooler = s.log.reduce((a, c) => a + c.value, 0);
  ctx.fillText(`${s.log.length} ekor · ${formatRupiah(cooler)}`, W - 212, 46);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(242,234,216,0.75)';
  ctx.fillText('di box es, belum dijual', W - 212, 66);
}

export function drawHint(ctx, text, sub) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 25px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(4,8,18,0.55)';
  const w = ctx.measureText(text).width + 44;
  ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 640, w, sub ? 62 : 42, 12); ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillText(text, W / 2, 670);
  if (sub) {
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(242,234,216,0.8)';
    ctx.fillText(sub, W / 2, 692);
  }
  ctx.restore();
}

// Tension meter: keep the needle in the green while the fish runs.
export function drawTension(ctx, tension, fishName) {
  const x = W / 2 - 260, y = 152, w = 520, h = 30;
  panel(ctx, x - 16, y - 40, w + 32, 92);
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SENAR KETARIK — ${fishName}`, W / 2, y - 14);
  ctx.textAlign = 'left';
  const zones = [[0, 0.34, '#5b7fa6'], [0.34, 0.72, '#2fae5f'], [0.72, 0.88, '#e8b13c'], [0.88, 1, '#d64533']];
  for (const [a, b, c] of zones) { ctx.fillStyle = c; ctx.fillRect(x + a * w, y, (b - a) * w, h); }
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('KENDOR', x + 8, y + 20);
  ctx.fillText('PAS', x + w * 0.50, y + 20);
  ctx.fillText('PUTUS!', x + w - 58, y + 20);
  const nx = x + Math.max(0, Math.min(1, tension)) * w;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 22); ctx.lineTo(nx + 9, y - 22);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, y - 8, 4, h + 8);
}

export function drawCatchCard(ctx, c, t) {
  const w = 560, h = 330, x = W / 2 - w / 2, y = 150;
  panel(ctx, x, y, w, h, 18);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = c.species.rarity >= 4 ? GOLD : INK;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(c.species.rarity >= 5 ? '★ LEGENDA DERMAGA ★' : c.species.rarity >= 4 ? '★ TANGKAPAN BESAR ★' : 'DAPAT!', W / 2, y + 40);
  ctx.translate(W / 2, y + 128);
  ctx.rotate(Math.sin(t * 7) * 0.05);
  drawFish(ctx, c.species, Math.min(400, 190 + c.kg * 46), t, { hooked: true, wagAmp: 1.5 });
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(c.species.name, W / 2, y + 216);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(242,234,216,0.7)';
  ctx.fillText(c.species.latin, W / 2, y + 240);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`${c.kg.toFixed(2)} kg · ${formatRupiah(c.value)} di pasar subuh`, W / 2, y + 274);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(242,234,216,0.85)';
  ctx.fillText(`“${c.species.blurb}”`, W / 2, y + 300);
  ctx.restore();
}

// The notebook: every catch counted, weighed and priced — what the night is worth.
export function drawLog(ctx, s) {
  const x = 648, y = 104, w = 596, h = 520;
  panel(ctx, x, y, w, h, 16);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('BUKU CATATAN — MALAM INI', x + 26, y + 42);
  ctx.fillStyle = 'rgba(242,234,216,0.7)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Ditulis tangan. Harga = taksiran pasar ikan subuh, Muara Angke.', x + 26, y + 66);
  ctx.strokeStyle = 'rgba(232,177,60,0.35)';
  ctx.beginPath(); ctx.moveTo(x + 26, y + 80); ctx.lineTo(x + w - 26, y + 80); ctx.stroke();
  let yy = y + 112;
  if (s.log.length === 0) {
    ctx.fillStyle = INK; ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Box es masih kosong. Kopi sachet sudah habis dua.', x + 26, yy);
  }
  for (const c of s.log.slice(-9)) {
    ctx.save();
    ctx.translate(x + 80, yy - 8);
    drawFish(ctx, c.species, 64, 1.3, {});
    ctx.restore();
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(c.species.name, x + 118, yy);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(242,234,216,0.72)';
    ctx.fillText(`${clockText(c.atH)} · ${c.spotName}`, x + 118, yy + 19);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`${c.kg.toFixed(2)} kg`, x + w - 150, yy);
    ctx.fillStyle = GOLD;
    ctx.fillText(formatRupiah(c.value), x + w - 26, yy);
    ctx.textAlign = 'left';
    yy += 40;
  }
  const totalKg = s.log.reduce((a, c) => a + c.kg, 0);
  const totalRp = s.log.reduce((a, c) => a + c.value, 0);
  ctx.strokeStyle = 'rgba(232,177,60,0.35)';
  ctx.beginPath(); ctx.moveTo(x + 26, y + h - 84); ctx.lineTo(x + w - 26, y + h - 84); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`TOTAL ${s.log.length} ekor · ${totalKg.toFixed(2)} kg`, x + 26, y + h - 48);
  ctx.textAlign = 'right';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(formatRupiah(totalRp), x + w - 26, y + h - 48);
  ctx.textAlign = 'left';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(242,234,216,0.7)';
  ctx.fillText('Target malam ini: Rp 150.000 buat cicilan motor + beras.', x + 26, y + h - 22);
}

export function drawShop(ctx, s, baits, rods, spots) {
  const x = 648, y = 104, w = 596, h = 520;
  panel(ctx, x, y, w, h, 16);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('WARUNG UMPAN BU LASTRI', x + 26, y + 42);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(242,234,216,0.7)';
  ctx.fillText('Buka 24 jam. Bu Lastri nggak pernah tidur, katanya.', x + 26, y + 66);
  let yy = y + 104;
  ctx.fillStyle = INK; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('UMPAN (klik / tombol 1-4)', x + 26, yy); yy += 12;
  baits.forEach((b, i) => {
    yy += 34;
    const owned = s.baitStock[b.id] > 0, active = s.baitId === b.id;
    ctx.fillStyle = active ? 'rgba(232,177,60,0.20)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x + 20, yy - 24, w - 40, 32, 8); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${b.name}`, x + 34, yy);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(242,234,216,0.72)';
    ctx.fillText(b.desc, x + 250, yy);
    ctx.textAlign = 'right';
    ctx.fillStyle = owned ? '#7fd79a' : GOLD;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(owned ? `stok ${s.baitStock[b.id]}${active ? ' · dipakai' : ''}` : formatRupiah(b.price), x + w - 34, yy);
    ctx.textAlign = 'left';
  });
  yy += 44;
  ctx.fillStyle = INK; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('JORAN (klik / tombol 5-7)', x + 26, yy); yy += 12;
  rods.forEach((r, i) => {
    yy += 34;
    const owned = s.rodId === r.id;
    ctx.fillStyle = owned ? 'rgba(232,177,60,0.20)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x + 20, yy - 24, w - 40, 32, 8); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${i + 5}. ${r.name}`, x + 34, yy);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(242,234,216,0.72)';
    ctx.fillText(r.desc, x + 250, yy);
    ctx.textAlign = 'right';
    ctx.fillStyle = owned ? '#7fd79a' : GOLD;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(owned ? 'dipakai' : formatRupiah(r.price), x + w - 34, yy);
    ctx.textAlign = 'left';
  });
  yy += 44;
  ctx.fillStyle = INK; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('SPOT (klik / tombol Q-W-E)', x + 26, yy); yy += 12;
  spots.forEach((sp, i) => {
    yy += 34;
    const active = s.spotId === sp.id;
    ctx.fillStyle = active ? 'rgba(232,177,60,0.20)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x + 20, yy - 24, w - 40, 32, 8); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${'QWE'[i]}. ${sp.name}`, x + 34, yy);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(242,234,216,0.72)';
    ctx.fillText(sp.desc.slice(0, 52), x + 250, yy);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7fd79a'; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(active ? 'di sini' : '', x + w - 34, yy);
    ctx.textAlign = 'left';
  });
}
