/** Hillscrap — build scrap vehicles and roll the ramp. */
import { makeBody, stepPhysics, furthestRunDistance } from './physics.js';
import { solvePins, autoConnectPin } from './joints.js';
import { createInput } from './input.js';
import { buildTerrain, drawScene } from './render.js';
import { PARTS, drawToolbar } from './toolbar.js';
import { parseShot, applyShot, tickShotReady } from './shots.js';

const canvas = document.getElementById('hillscrap');
const ctx = canvas.getContext('2d');

const world = {
  bodies: [],
  pins: [],
  segments: buildTerrain(canvas.width),
  gravityOn: false,
  distance: 0,
  startX: 140,
  pinClicks: [],
  resultStasis: false,
};

const shot = parseShot();
const shotState = shot ? applyShot(shot, world) : null;
if (shotState) {
  world.gravityOn = shotState.gravityOn;
  if (shotState.distance) world.distance = shotState.distance;
}

let frame = 0;
let stableFrames = 0;
let selected = 0;

function resetWorld() {
  world.bodies.length = 0;
  world.pins.length = 0;
  world.gravityOn = false;
  world.distance = 0;
  world.pinClicks.length = 0;
  world.resultStasis = false;
  frame = 0;
  stableFrames = 0;
  if (shot) {
    const s = applyShot(shot, world);
    world.gravityOn = s.gravityOn;
    if (s.distance) world.distance = s.distance;
  }
}

function pickBody(x, y) {
  if (world.gravityOn) return null;
  for (let i = world.bodies.length - 1; i >= 0; i--) {
    const b = world.bodies[i];
    if (b.static) continue;
    if (b.shape === 'wheel') {
      if (Math.hypot(b.x - x, b.y - y) <= b.w + 6) return b;
    } else {
      const c = Math.cos(-b.angle);
      const s = Math.sin(-b.angle);
      const lx = (x - b.x) * c - (y - b.y) * s;
      const ly = (x - b.x) * s + (y - b.y) * c;
      if (Math.abs(lx) <= b.w / 2 + 4 && Math.abs(ly) <= b.h / 2 + 4) return b;
    }
  }
  return null;
}

function placePart(x, y, part) {
  if (x < 280 || y < 360 || y > 600) return;
  if (part.id === 'pin') {
    autoConnectPin(world.pins, world.bodies, x, y, 55);
    return;
  }
  const type = part.id === 'beam' ? 'beam' : part.id === 'wheel' ? 'wheel' : 'box';
  world.bodies.push(
    makeBody(type, x, y, part.w, part.h, {
      userPlaced: true,
      color: part.color,
      angle: type === 'beam' ? -0.15 : 0,
    }),
  );
}

createInput(canvas, {
  onSelect: (i) => { selected = i; },
  pickBody,
  canDrag: () => !world.gravityOn,
  onCanvasDown: (x, y, sel, part) => {
    if (world.gravityOn) return false;
    placePart(x, y, part);
    return true;
  },
  onDrop: () => {
    if (!shot || shot === 'build') {
      world.gravityOn = true;
      world.startX = 160;
    }
  },
  onReset: () => resetWorld(),
});

let lastT = performance.now();
function loop(t) {
  const dt = Math.min(0.033, (t - lastT) / 1000);
  lastT = t;
  frame++;

  if (world.gravityOn && !world.resultStasis) {
  if (!(world.motionSnap && frame > world.motionSnap)) {
    stepPhysics(world.bodies, world.segments, dt, true);
    solvePins(world.pins, true);
  }
    world.distance = Math.max(
      world.distance,
      furthestRunDistance(world.bodies, world.startX),
    );
    const kin = world.bodies.some(
      (b) => b.userPlaced && (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.omega)) > 0.08,
    );
    stableFrames = kin ? 0 : stableFrames + 1;
  } else {
    stableFrames++;
  }

  if (shotState) tickShotReady(shot, shotState, frame, stableFrames);
  else window.__shotReady = undefined;

  drawScene(
    ctx,
    canvas.width,
    canvas.height,
    world.segments,
    world.bodies,
    world.pins,
    shot ? null : PARTS[selected],
  );
  drawToolbar(
    ctx,
    canvas.width,
    canvas.height,
    selected,
    world.gravityOn,
    world.distance,
    world.gravityOn ? 'run' : 'build',
  );
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
canvas.focus();