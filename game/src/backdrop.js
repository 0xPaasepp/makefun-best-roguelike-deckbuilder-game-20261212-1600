// Layered canvas backdrop: the drowned observatory-library at night.
// Gradient sky, a huge moon behind broken arches, colonnades receding
// into mist, black water with a moon-road, drifting dust and embers.
// Deterministic star/dust fields; `time` drives only gentle motion, so a
// frozen time gives screenshot mode a settled frame.

import { Rng } from './rng.js';

const W = 1280;
const H = 720;

export class Backdrop {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    const rng = new Rng(20261212);
    this.stars = Array.from({ length: 170 }, () => ({
      x: rng.next() * W,
      y: rng.next() * H * 0.55,
      r: 0.6 + rng.next() * 1.6,
      tw: rng.next() * Math.PI * 2,
    }));
    this.dust = Array.from({ length: 70 }, () => ({
      x: rng.next() * W,
      y: rng.next() * H,
      r: 1 + rng.next() * 2.6,
      speed: 4 + rng.next() * 12,
      sway: rng.next() * Math.PI * 2,
      warm: rng.chance(0.35),
    }));
    this.shelves = Array.from({ length: 46 }, (_, i) => ({
      x: (i / 46) * W + rng.next() * 14,
      h: 90 + rng.next() * 150,
      w: 12 + rng.next() * 22,
    }));
  }

  draw(time, mood = 'combat') {
    const ctx = this.ctx;
    const t = time;

    // Sky: abyss indigo melting into teal at the waterline.
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#05081a');
    sky.addColorStop(0.42, '#101a42');
    sky.addColorStop(0.68, '#173a52');
    sky.addColorStop(0.82, '#0d2c3a');
    sky.addColorStop(1, '#06141f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars.
    for (const star of this.stars) {
      const alpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.7 + star.tw));
      ctx.fillStyle = `rgba(210,228,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    this.drawMoon(ctx, t, mood);
    this.drawArches(ctx, 0.16, '#0a1130', 1);
    this.drawShelves(ctx);
    this.drawArches(ctx, 0.5, '#060a20', 1.35);
    this.drawWater(ctx, t);
    this.drawMist(ctx, t);
    this.drawDust(ctx, t);
    this.drawVignette(ctx);
  }

  drawMoon(ctx, t, mood) {
    const x = W * 0.72;
    const y = H * 0.24;
    const r = mood === 'boss' ? 118 : 96;
    const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.1);
    halo.addColorStop(0, mood === 'boss' ? 'rgba(255,150,140,0.34)' : 'rgba(190,220,255,0.30)');
    halo.addColorStop(1, 'rgba(190,220,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);

    const disc = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    disc.addColorStop(0, '#fdf6dd');
    disc.addColorStop(0.75, mood === 'boss' ? '#f3d9b8' : '#e8e4c8');
    disc.addColorStop(1, mood === 'boss' ? '#d9a97e' : '#b9c4a8');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // Craters / drowned continents.
    ctx.fillStyle = 'rgba(140,150,130,0.35)';
    for (const [cx, cy, cr] of [[-0.3, -0.1, 0.2], [0.25, 0.3, 0.16], [0.1, -0.45, 0.12], [-0.5, 0.4, 0.1]]) {
      ctx.beginPath();
      ctx.arc(x + cx * r, y + cy * r, cr * r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Thin cloud veil drifting across.
    ctx.fillStyle = 'rgba(16,26,66,0.35)';
    const veilY = y + Math.sin(t * 0.05) * 10;
    ctx.beginPath();
    ctx.ellipse(x - r * 0.2, veilY + r * 0.35, r * 1.25, r * 0.22, -0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  // A colonnade of tall pointed arches, the observatory's ribcage.
  drawArches(ctx, alpha, color, scale) {
    ctx.save();
    ctx.globalAlpha = alpha + 0.55;
    ctx.fillStyle = color;
    const baseY = H * 0.84;
    const archW = 150 * scale;
    const archH = 470 * scale;
    for (let i = -1; i < 10; i++) {
      const x = i * archW + (scale > 1 ? -60 : 30);
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x, baseY - archH * 0.62);
      ctx.quadraticCurveTo(x, baseY - archH, x + archW * 0.5, baseY - archH);
      ctx.quadraticCurveTo(x + archW, baseY - archH, x + archW, baseY - archH * 0.62);
      ctx.lineTo(x + archW, baseY);
      ctx.lineTo(x + archW - 26 * scale, baseY);
      ctx.lineTo(x + archW - 26 * scale, baseY - archH * 0.6);
      ctx.quadraticCurveTo(x + archW - 26 * scale, baseY - archH * 0.88, x + archW * 0.5, baseY - archH * 0.88);
      ctx.quadraticCurveTo(x + 26 * scale, baseY - archH * 0.88, x + 26 * scale, baseY - archH * 0.6);
      ctx.lineTo(x + 26 * scale, baseY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Silhouetted bookshelves along the horizon, some leaning, some drowned.
  drawShelves(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,12,34,0.85)';
    const baseY = H * 0.845;
    for (const shelf of this.shelves) {
      ctx.fillRect(shelf.x, baseY - shelf.h, shelf.w, shelf.h);
      ctx.fillRect(shelf.x - 2, baseY - shelf.h - 5, shelf.w + 4, 5);
    }
    // A few lit windows in the stacks.
    ctx.fillStyle = 'rgba(255,190,90,0.5)';
    const rng = new Rng(777);
    for (let i = 0; i < 26; i++) {
      const x = rng.next() * W;
      const y = baseY - 30 - rng.next() * 150;
      ctx.fillRect(x, y, 3.5, 5);
    }
    ctx.restore();
  }

  drawWater(ctx, t) {
    const top = H * 0.845;
    const grad = ctx.createLinearGradient(0, top, 0, H);
    grad.addColorStop(0, 'rgba(23,74,92,0.9)');
    grad.addColorStop(1, 'rgba(4,16,28,0.98)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, top, W, H - top);
    // Moon-road shimmer.
    const rng = new Rng(4242);
    for (let i = 0; i < 90; i++) {
      const y = top + 4 + rng.next() * (H - top - 8);
      const spread = 30 + (y - top) * 1.5;
      const x = W * 0.72 + (rng.next() - 0.5) * spread * 2 + Math.sin(t * 1.3 + i) * 4;
      const len = 8 + rng.next() * 42 * ((y - top) / (H - top) + 0.3);
      ctx.fillStyle = `rgba(230,240,210,${0.05 + rng.next() * 0.16})`;
      ctx.fillRect(x - len / 2, y, len, 1.8);
    }
    // Teal glints elsewhere.
    for (let i = 0; i < 50; i++) {
      const x = rng.next() * W;
      const y = top + 3 + rng.next() * (H - top - 6);
      ctx.fillStyle = `rgba(63,216,200,${0.04 + rng.next() * 0.1})`;
      ctx.fillRect(x, y, 6 + rng.next() * 26, 1.5);
    }
    ctx.fillStyle = 'rgba(160,220,230,0.22)';
    ctx.fillRect(0, top, W, 1.6);
  }

  drawMist(ctx, t) {
    for (let band = 0; band < 4; band++) {
      const y = H * (0.58 + band * 0.1);
      const drift = Math.sin(t * 0.08 + band * 1.7) * 60;
      const grad = ctx.createLinearGradient(0, y - 34, 0, y + 34);
      grad.addColorStop(0, 'rgba(160,190,230,0)');
      grad.addColorStop(0.5, `rgba(160,190,230,${0.05 + band * 0.02})`);
      grad.addColorStop(1, 'rgba(160,190,230,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(W / 2 + drift, y, W * 0.62, 36, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawDust(ctx, t) {
    for (const mote of this.dust) {
      const y = ((mote.y - t * mote.speed) % H + H) % H;
      const x = mote.x + Math.sin(t * 0.4 + mote.sway) * 16;
      ctx.fillStyle = mote.warm ? 'rgba(255,200,110,0.55)' : 'rgba(180,220,255,0.4)';
      ctx.shadowColor = mote.warm ? '#ffb64c' : '#7fd8ff';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(x, y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  drawVignette(ctx) {
    const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(2,4,14,0.62)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
}
