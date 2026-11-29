/** Canvas scene drawing for Hillscrap. */
import { worldFromLocal } from './physics.js';

export function buildTerrain(width) {
  const segs = [];
  const add = (x1, y1, x2, y2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    segs.push({
      x1, y1, x2, y2,
      len,
      nx: len ? -dy / len : 0,
      ny: len ? dx / len : 1,
    });
  };
  add(0, 620, width, 620);
  add(320, 620, 720, 480);
  add(720, 480, 1180, 380);
  add(1180, 380, width, 340);
  add(0, 0, 0, 720);
  add(width, 0, width, 720);
  return segs;
}

export function drawScene(ctx, w, h, segments, bodies, pins, selectedPart) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#5b8fbf');
  sky.addColorStop(0.55, '#c9a66b');
  sky.addColorStop(1, '#7a5a38');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#2f5230';
  ctx.fillRect(0, 520, w, 60);
  for (let i = 0; i < w; i += 48) {
    ctx.fillStyle = i % 96 === 0 ? '#3e6a3f' : '#2f5230';
    ctx.fillRect(i, 530, 40, 14);
  }

  ctx.strokeStyle = '#4a3628';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(320, 620);
  ctx.lineTo(720, 480);
  ctx.lineTo(1180, 380);
  ctx.stroke();

  ctx.fillStyle = 'rgba(74, 54, 40, 0.45)';
  ctx.beginPath();
  ctx.moveTo(320, 620);
  ctx.lineTo(720, 480);
  ctx.lineTo(1180, 380);
  ctx.lineTo(1180, 620);
  ctx.lineTo(320, 620);
  ctx.fill();

  ctx.fillStyle = '#7d634c';
  ctx.fillRect(40, 380, 240, 240);
  ctx.strokeStyle = '#5a4635';
  ctx.strokeRect(40, 380, 240, 240);
  ctx.fillStyle = '#e8d4b8';
  ctx.font = 'bold 28px system-ui';
  ctx.fillText('HILLSCRAP YARD', 58, 420);
  ctx.font = '15px system-ui';
  ctx.fillStyle = '#3a2e24';
  ctx.fillText('Build · Drop · Roll furthest', 58, 448);

  for (const b of bodies) drawBody(ctx, b);
  for (const p of pins) drawPin(ctx, p);

  if (selectedPart && selectedPart.id !== 'pin') {
    ctx.globalAlpha = 0.35;
    drawGhost(ctx, selectedPart, w * 0.14, 300);
    ctx.globalAlpha = 1;
  }
}

function drawBody(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.angle);
  if (b.shape === 'wheel') {
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(0, 0, b.w, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#ccc';
    ctx.beginPath();
    ctx.moveTo(-b.w, 0);
    ctx.lineTo(b.w, 0);
    ctx.moveTo(0, -b.w);
    ctx.lineTo(0, b.w);
    ctx.stroke();
  } else {
    ctx.fillStyle = b.color;
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    if (b.type === 'beam') {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, 4);
    }
  }
  ctx.restore();
}

function drawPin(ctx, p) {
  const a = worldFromLocal(p.bodyA, p.lxA, p.lyA);
  const bx = worldFromLocal(p.bodyB, p.lxB, p.lyB);
  ctx.strokeStyle = '#e85d32';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(bx.x, bx.y);
  ctx.stroke();
  ctx.fillStyle = '#ff8c4a';
  ctx.beginPath();
  ctx.arc(a.x, a.y, 5, 0, Math.PI * 2);
  ctx.arc(bx.x, bx.y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawGhost(ctx, part, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = part.color;
  if (part.id === 'wheel') {
    ctx.beginPath();
    ctx.arc(0, 0, part.w, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(-part.w / 2, -part.h / 2, part.w, part.h);
  }
  ctx.restore();
}