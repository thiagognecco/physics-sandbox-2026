/** Pin joints keep two attachment points coincident while allowing spin. */
import { worldFromLocal } from './physics.js';

export function makePin(bodyA, lxA, lyA, bodyB, lxB, lyB) {
  return { bodyA, lxA, lyA, bodyB, lxB, lyB, stiffness: 0.65 };
}

export function solvePins(pins, gravityOn) {
  if (!gravityOn) return;
  for (const p of pins) {
    const wa = worldFromLocal(p.bodyA, p.lxA, p.lyA);
    const wb = worldFromLocal(p.bodyB, p.lxB, p.lyB);
    const dx = wb.x - wa.x;
    const dy = wb.y - wa.y;
    const k = p.stiffness;
    if (p.bodyA.invMass) {
      p.bodyA.x += dx * k * 0.5;
      p.bodyA.y += dy * k * 0.5;
    }
    if (p.bodyB.invMass) {
      p.bodyB.x -= dx * k * 0.5;
      p.bodyB.y -= dy * k * 0.5;
    }
    const rvx = p.bodyB.vx - p.bodyA.vx;
    const rvy = p.bodyB.vy - p.bodyA.vy;
    const damp = 0.12;
    if (p.bodyA.invMass) {
      p.bodyA.vx += rvx * damp * 0.5;
      p.bodyA.vy += rvy * damp * 0.5;
    }
    if (p.bodyB.invMass) {
      p.bodyB.vx -= rvx * damp * 0.5;
      p.bodyB.vy -= rvy * damp * 0.5;
    }
  }
}

export function autoConnectPin(pins, bodies, wx, wy, radius = 42) {
  const hits = [];
  for (const b of bodies) {
    if (b.static) continue;
    const d = Math.hypot(b.x - wx, b.y - wy);
    if (d < radius + Math.max(b.w, b.h)) hits.push({ b, d });
  }
  hits.sort((a, c) => a.d - c.d);
  if (hits.length < 2) return null;
  const a = hits[0].b;
  const c = hits[1].b;
  const pin = makePin(a, 0, 0, c, 0, 0);
  pins.push(pin);
  return pin;
}