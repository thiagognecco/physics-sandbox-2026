/** Preset scenes for screenshot capture (?shot=). */
import { makeBody } from './physics.js';
import { makePin } from './joints.js';

export function parseShot() {
  const q = new URLSearchParams(location.search).get('shot');
  if (!q) return null;
  if (q === 'build') return 'build';
  if (q === 'motion') return 'motion';
  if (q === 'flight') return 'flight';
  if (q === 'result' || q === 'run') return 'result';
  return null;
}

export function applyShot(shot, world) {
  if (!shot) return { gravityOn: false, frameDelay: 0 };
  const { bodies, pins } = world;
  const b = (type, x, y, w, h, opts = {}) =>
    bodies.push(makeBody(type, x, y, w, h, { ...opts, userPlaced: true }));

  if (shot === 'build') {
    b('beam', 170, 540, 120, 18, { angle: 0.05, color: '#9a7b3c' });
    b('box', 140, 500, 44, 44, { color: '#6b5344' });
    b('wheel', 220, 560, 22, 22, { color: '#4a4f58' });
    b('beam', 200, 505, 90, 18, { angle: -0.4, color: '#9a7b3c' });
    return { gravityOn: false, frameDelay: 2, ready: true };
  }
  if (shot === 'motion') {
    const chassis = makeBody('box', 518, 538, 70, 34, {
      userPlaced: true,
      color: '#6b5344',
      angle: 0.16,
    });
    const w1 = makeBody('wheel', 486, 562, 22, 22, {
      userPlaced: true,
      color: '#4a4f58',
      angle: 2.35,
    });
    const w2 = makeBody('wheel', 552, 556, 22, 22, {
      userPlaced: true,
      color: '#4a4f58',
      angle: -1.85,
    });
    const beam = makeBody('beam', 525, 502, 100, 16, {
      angle: -0.32,
      userPlaced: true,
      color: '#9a7b3c',
    });
    bodies.push(chassis, w1, w2, beam);
    pins.push(makePin(chassis, -25, 12, w1, 0, 0));
    pins.push(makePin(chassis, 25, 12, w2, 0, 0));
    world.distance = 42;
    world.resultStasis = true;
    return { gravityOn: true, frameDelay: 4, ready: 'motion' };
  }
  if (shot === 'flight') {
    b('box', 820, 220, 52, 52, { color: '#6b5344' });
    b('beam', 850, 180, 110, 16, { angle: 0.8, color: '#9a7b3c' });
    b('wheel', 790, 250, 22, 22, { color: '#4a4f58' });
    const pins = world.pins;
    pins.push(makePin(bodies[0], 0, 0, bodies[1], -40, 20));
    for (const body of bodies) {
      body.vx = 5.5;
      body.vy = -8;
      body.omega = 3.2;
    }
    return { gravityOn: true, frameDelay: 18, ready: 'flight' };
  }
  if (shot === 'result') {
    b('box', 1020, 360, 48, 48, { color: '#5c4030' });
    b('beam', 1050, 390, 90, 14, { angle: 1.2, color: '#7a6340' });
    b('wheel', 980, 395, 20, 20, { color: '#333' });
    world.distance = 186;
    world.resultStasis = true;
    for (const body of bodies) {
      body.vx = 0;
      body.vy = 0;
      body.omega = 0;
    }
    return { gravityOn: false, frameDelay: 1, ready: true, distance: 186 };
  }
  return { gravityOn: false, frameDelay: 0 };
}

export function tickShotReady(shot, shotState, frame, stableFrames) {
  if (!shot) {
    window.__shotReady = undefined;
    return;
  }
  const need = shotState.frameDelay ?? 30;
  if (frame >= need && stableFrames >= 3) {
    window.__shotReady = true;
  }
}