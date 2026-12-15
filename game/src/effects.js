// Juice: expanding marker rings on both panels, confetti sparks, floating
// score text, a fading red X for a miss, and the hint's breathing pulse.

import { circle, star, strokeLine } from './painters.js';
import { easeOutCubic } from './rng.js';

const SPARK_COLOURS = ['#ffd166', '#ff8fa3', '#7fc4d8', '#8fd07a', '#fff3c4'];

export class Effects {
  constructor() {
    this.sparks = [];
    this.rings = [];
    this.texts = [];
    this.misses = [];
    this.hintPulses = [];
  }

  burst(x, y, count = 26) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 60 + Math.random() * 190;
      this.sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 70,
        life: 0, ttl: 0.65 + Math.random() * 0.5,
        size: 2.4 + Math.random() * 3.6,
        colour: SPARK_COLOURS[i % SPARK_COLOURS.length],
        star: i % 5 === 0,
        spin: Math.random() * Math.PI * 2,
      });
    }
  }

  ring(x, y, radius) { this.rings.push({ x, y, radius, life: 0 }); }
  floatText(x, y, text, colour = '#fff3c4') {
    this.texts.push({ x, y, text, colour, life: 0 });
  }
  miss(x, y) { this.misses.push({ x, y, life: 0 }); }
  hint(x, y, radius) { this.hintPulses.push({ x, y, radius, life: 0 }); }

  update(dt) {
    for (const s of this.sparks) {
      s.life += dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.vy += 340 * dt; s.vx *= 0.985; s.spin += dt * 6;
    }
    this.sparks = this.sparks.filter((s) => s.life < s.ttl);
    for (const r of this.rings) r.life += dt;
    this.rings = this.rings.filter((r) => r.life < 0.75);
    for (const t of this.texts) t.life += dt;
    this.texts = this.texts.filter((t) => t.life < 1.25);
    for (const m of this.misses) m.life += dt;
    this.misses = this.misses.filter((m) => m.life < 0.8);
    for (const h of this.hintPulses) h.life += dt;
    this.hintPulses = this.hintPulses.filter((h) => h.life <= 2.6);
  }

  draw(ctx) {
    for (const r of this.rings) {
      const k = easeOutCubic(Math.min(1, r.life / 0.75));
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius * (0.35 + 0.85 * k), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,209,102,${0.9 * (1 - k)})`;
      ctx.lineWidth = 5 * (1 - k) + 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius * (0.2 + 0.6 * k), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - k)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    for (const h of this.hintPulses) {
      const pulse = 1 + 0.16 * Math.sin(h.life * 7);
      const fade = Math.min(1, (2.6 - h.life) / 0.6);
      for (const [scale, alpha] of [[1.28, 0.35], [1.02, 0.65]]) {
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius * scale * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(127,196,216,${alpha * fade})`;
        ctx.lineWidth = 3.5;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -h.life * 36;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      star(ctx, h.x, h.y - h.radius * 1.5 * pulse, 11, `rgba(255,209,102,${fade})`);
    }
    for (const m of this.misses) {
      const k = m.life / 0.8;
      const a = 1 - k, s = 15 + k * 7;
      strokeLine(ctx, m.x - s, m.y - s, m.x + s, m.y + s, `rgba(255,84,104,${a})`, 6);
      strokeLine(ctx, m.x + s, m.y - s, m.x - s, m.y + s, `rgba(255,84,104,${a})`, 6);
      ctx.beginPath(); ctx.arc(m.x, m.y, s + 9, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,84,104,${a * 0.55})`; ctx.lineWidth = 3; ctx.stroke();
    }
    for (const s of this.sparks) {
      const a = 1 - s.life / s.ttl;
      ctx.globalAlpha = a;
      if (s.star) star(ctx, s.x, s.y, s.size * 1.7, s.colour, s.spin);
      else circle(ctx, s.x, s.y, s.size, s.colour);
      ctx.globalAlpha = 1;
    }
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      const k = t.life / 1.25;
      ctx.globalAlpha = 1 - k * k;
      ctx.font = '800 25px "Trebuchet MS", Verdana, sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(30,20,55,0.85)';
      const y = t.y - easeOutCubic(k) * 52;
      ctx.strokeText(t.text, t.x, y);
      ctx.fillStyle = t.colour;
      ctx.fillText(t.text, t.x, y);
      ctx.globalAlpha = 1;
    }
  }
}

// The permanent marker left on a found difference, drawn on both panels:
// a gold ring with a soft white edge and a small check badge.
export function drawFoundMarker(ctx, x, y, radius, timeSeconds, popAge = 99) {
  const pop = popAge < 0.45 ? 1 + 0.35 * Math.sin((popAge / 0.45) * Math.PI) : 1;
  const r = radius * pop;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,209,102,0.13)'; ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(43,30,70,0.55)'; ctx.stroke();
  ctx.lineWidth = 4.5; ctx.strokeStyle = '#ffd166'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r - 5, 0, Math.PI * 2);
  ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
  const bx = x + r * 0.72, by = y - r * 0.72;
  circle(ctx, bx, by, 12, '#57b26a');
  ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  strokeLine(ctx, bx - 5.5, by + 0.5, bx - 1.5, by + 4.5, '#ffffff', 3.2);
  strokeLine(ctx, bx - 1.5, by + 4.5, bx + 6, by - 4.5, '#ffffff', 3.2);
}
