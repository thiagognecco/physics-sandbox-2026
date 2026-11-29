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
    const chassis = makeBody('box', 980, 390, 70, 34, { userPlaced: true, color: '#6b5344' });
    const w1 = makeBody('wheel', 950, 415, 22, 22, { userPlaced: true, color: '#4a4f58' });
    const w2 = makeBody('wheel', 1010, 410, 22, 22, { userPlaced: true, color: '#4a4f58' });
    const beam = makeBody('beam', 990, 360, 100, 16, { userPlaced: true, color: '#9a7b3c', angle: -0.2 });
    bodies.push(chassis, w1, w2, beam);
    pins.push(makePin(chassis, -25, 12, w1, 0, 0));
    pins.push(makePin(chassis, 25, 12, w2, 0, 0));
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
    const box = makeBody('box', 698, 268, 56, 48, {
      userPlaced: true,
      color: '#6b5344',
      angle: 0.52,
    });
    const beam = makeBody('beam', 742, 228, 108, 16, {
      userPlaced: true,
      color: '#9a7b3c',
      angle: 0.95,
    });
    const w1 = makeBody('wheel', 662, 296, 22, 22, {
      userPlaced: true,
      color: '#4a4f58',
      angle: 3.8,
    });
    const w2 = makeBody('wheel', 728, 302, 22, 22, {
      userPlaced: true,
      color: '#4a4f58',
      angle: -2.6,
    });
    bodies.push(box, beam, w1, w2);
    pins.push(makePin(box, 22, -12, beam, -48, 4));
    pins.push(makePin(box, -20, 20, w1, 0, 0));
    pins.push(makePin(box, 16, 22, w2, 0, 0));
    world.distance = 118;
    world.resultStasis = true;
    return { gravityOn: true, frameDelay: 4, ready: 'flight' };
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