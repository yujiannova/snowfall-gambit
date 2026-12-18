// Rendering: snow, plum branches, cards, HUD.
import { suitOf, label } from './deck.js';

export function startSnow(canvas) {
  const ctx = canvas.getContext('2d');
  const flakes = Array.from({ length: 170 }, () => ({
    x: Math.random() * 1280, y: Math.random() * 800, r: 1 + Math.random() * 2.6, s: 0.4 + Math.random() * 1.1,
  }));
  const branch = (x, y, len, ang, w) => {
    if (len < 14 || w < 0.6) return;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    ctx.strokeStyle = '#2c1d16'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    if (Math.random() < 0.75) { // plum blossom
      ctx.fillStyle = '#e88ca0';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(x2 + Math.cos(a) * 5, y2 + Math.sin(a) * 5, 4.6, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x2, y2, 2.4, 0, 7); ctx.fill();
    }
    branch(x2, y2, len * 0.72, ang - 0.42, w * 0.68);
    branch(x2, y2, len * 0.72, ang + 0.34, w * 0.68);
  };
  const draw = () => {
    const g = ctx.createLinearGradient(0, 0, 0, 800);
    g.addColorStop(0, '#0b1626'); g.addColorStop(0.62, '#16304f'); g.addColorStop(1, '#274b73');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = '#f7ecd2'; ctx.beginPath(); ctx.arc(1150, 96, 44, 0, 7); ctx.fill(); // moon
    ctx.fillStyle = 'rgba(247,236,210,.18)'; ctx.beginPath(); ctx.arc(1150, 96, 74, 0, 7); ctx.fill();
    // snow court: roofline, stone lantern, ground
    ctx.fillStyle = '#12263f'; ctx.fillRect(0, 640, 1280, 160);
    ctx.fillStyle = '#e9f0f7'; ctx.beginPath(); ctx.ellipse(640, 812, 820, 120, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a3353';
    ctx.beginPath(); ctx.moveTo(60, 250); ctx.lineTo(330, 196); ctx.lineTo(600, 250); ctx.lineTo(560, 262); ctx.lineTo(100, 262); ctx.fill();
    ctx.fillStyle = '#e9f0f7';
    ctx.beginPath(); ctx.moveTo(60, 250); ctx.lineTo(330, 196); ctx.lineTo(600, 250); ctx.lineTo(570, 252); ctx.lineTo(330, 208); ctx.lineTo(90, 252); ctx.fill();
    branch(24, 130, 120, 0.5, 9); branch(1260, 90, 105, 2.55, 8);
    for (const f of flakes) {
      ctx.fillStyle = 'rgba(255,255,255,.88)';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
      f.y += f.s; f.x += Math.sin(f.y / 40) * 0.4;
      if (f.y > 800) { f.y = -4; f.x = Math.random() * 1280; }
    }
    requestAnimationFrame(draw);
  };
  draw();
}

export function cardEl(card, { back = false, playable = false, dim = false } = {}) {
  const el = document.createElement('div');
  el.className = 'card' + (back ? ' back' : '') + (playable ? ' playable' : '') + (dim ? ' dim' : '');
  if (back) { el.innerHTML = '<div class="suit">雪</div>'; return el; }
  const s = suitOf(card);
  el.style.color = s.color;
  el.innerHTML = `<div class="rank">${label(card.rank)}</div><div class="suit">${s.glyph}</div><div class="name">${s.name}</div>`;
  return el;
}

export const emptySlot = (text) => {
  const el = document.createElement('div'); el.className = 'empty'; el.textContent = text; return el;
};
