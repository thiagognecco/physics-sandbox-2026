/** Rigid bodies, gravity integration, and segment collisions for Hillscrap. */
export const GRAVITY = 520;
const SLOP = 0.5;
const BAUMGARTE = 0.35;

export function bodyMass(shape, w, h, density = 1) {
  if (shape === 'wheel') return Math.PI * w * w * density * 0.15;
  return w * h * density * 0.002;
}

export function makeBody(type, x, y, w, h, opts = {}) {
  const shape = type === 'wheel' ? 'wheel' : 'box';
  const mass = opts.mass ?? bodyMass(shape, w, h);
  return {
    id: opts.id ?? Math.random().toString(36).slice(2, 9),
    type,
    shape,
    x,
    y,
    w,
    h,
    angle: opts.angle ?? 0,
    vx: 0,
    vy: 0,
    omega: 0,
    mass,
    invMass: opts.static ? 0 : 1 / mass,
    invInertia: opts.static ? 0 : 12 / (mass * (w * w + h * h)),
    static: !!opts.static,
    sleeping: false,
    friction: type === 'wheel' ? 0.85 : 0.55,
    restitution: type === 'wheel' ? 0.15 : 0.08,
    color: opts.color ?? '#8b6914',
    userPlaced: !!opts.userPlaced,
  };
}

export function worldFromLocal(b, lx, ly) {
  const c = Math.cos(b.angle);
  const s = Math.sin(b.angle);
  return { x: b.x + lx * c - ly * s, y: b.y + lx * s + ly * c };
}

function supportV(b, wx, wy) {
  const rcx = wx - b.x;
  const rcy = wy - b.y;
  return { x: b.vx - b.omega * rcy, y: b.vy + b.omega * rcx };
}

function applyImpulse(b, ix, iy, px, py) {
  if (b.invMass === 0) return;
  b.vx += ix * b.invMass;
  b.vy += iy * b.invMass;
  const rcx = px - b.x;
  const rcy = py - b.y;
  b.omega += (rcx * iy - rcy * ix) * b.invInertia;
}

function closestPointOnSegment(ax, ay, bx, by, px, py) {
  const abx = bx - ax;
  const aby = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby + 1e-9)));
  return { x: ax + abx * t, y: ay + aby * t, t };
}

function collideCircleSegment(b, seg) {
  const r = b.w;
  const cp = closestPointOnSegment(seg.x1, seg.y1, seg.x2, seg.y2, b.x, b.y);
  const dx = b.x - cp.x;
  const dy = b.y - cp.y;
  const dist = Math.hypot(dx, dy);
  if (dist >= r + SLOP) return;
  const nx = dist > 1e-6 ? dx / dist : (seg.nx ?? 0);
  const ny = dist > 1e-6 ? dy / dist : (seg.ny ?? -1);
  const penetration = r - dist;
  if (b.invMass > 0) {
    b.x += nx * penetration;
    b.y += ny * penetration;
  }
  const sv = supportV(b, cp.x, cp.y);
  const vDot = sv.x * nx + sv.y * ny;
  if (vDot > 0) return;
  const j = (-(1 + b.restitution) * vDot) / (b.invMass + r * r * b.invInertia);
  applyImpulse(b, j * nx, j * ny, cp.x, cp.y);
  const tx = -ny;
  const ty = nx;
  const vt = sv.x * tx + sv.y * ty;
  const fj = -vt * b.friction * b.mass * 0.02;
  applyImpulse(b, fj * tx, fj * ty, cp.x, cp.y);
}

function collideBoxSegment(b, seg) {
  const hw = b.w / 2;
  const hh = b.h / 2;
  const corners = [
    [-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh],
  ];
  let deepest = null;
  let maxPen = 0;
  for (const [lx, ly] of corners) {
    const w = worldFromLocal(b, lx, ly);
    const cp = closestPointOnSegment(seg.x1, seg.y1, seg.x2, seg.y2, w.x, w.y);
    const dx = w.x - cp.x;
    const dy = w.y - cp.y;
    const dist = Math.hypot(dx, dy);
    const along = (cp.x - seg.x1) * (seg.x2 - seg.x1) + (cp.y - seg.y1) * (seg.y2 - seg.y1);
    if (along < 0 || along > seg.len * seg.len) continue;
    const nx = seg.ny;
    const ny = -seg.nx;
    const pen = -((w.x - cp.x) * nx + (w.y - cp.y) * ny);
    if (pen > maxPen) {
      maxPen = pen;
      deepest = { w, cp, nx, ny, pen };
    }
  }
  if (!deepest || deepest.pen < SLOP) return;
  const { w, cp, nx, ny, pen } = deepest;
  if (b.invMass > 0) {
    b.x -= nx * pen * 0.5;
    b.y -= ny * pen * 0.5;
  }
  const sv = supportV(b, w.x, w.y);
  const vDot = sv.x * nx + sv.y * ny;
  if (vDot > 0) return;
  const denom = b.invMass + (w.x - b.x) ** 2 * b.invInertia + (w.y - b.y) ** 2 * b.invInertia;
  const j = (-(1 + b.restitution) * vDot) / denom;
  applyImpulse(b, j * nx, j * ny, w.x, w.y);
}

export function stepPhysics(bodies, segments, dt, gravityOn) {
  const substeps = 3;
  const h = dt / substeps;
  for (let s = 0; s < substeps; s++) {
    for (const b of bodies) {
      if (b.static || !gravityOn) continue;
      b.vy += GRAVITY * h;
      b.omega *= 0.998;
    }
    for (const b of bodies) {
      if (b.static) continue;
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.angle += b.omega * h;
    }
    for (const b of bodies) {
      if (b.static) continue;
      for (const seg of segments) {
        if (b.shape === 'wheel') collideCircleSegment(b, seg);
        else collideBoxSegment(b, seg);
      }
    }
  }
}

export function furthestRunDistance(bodies, startX) {
  let best = 0;
  for (const b of bodies) {
    if (!b.userPlaced || b.static) continue;
    best = Math.max(best, b.x - startX);
  }
  return Math.max(0, best);
}