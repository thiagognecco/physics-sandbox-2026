/** Pointer and keyboard routing for Hillscrap. */
import { PARTS, hitTestToolbar } from './toolbar.js';

export function createInput(canvas, hooks) {
  const state = {
    selected: 0,
    dragging: null,
    dragOffX: 0,
    dragOffY: 0,
    mx: 0,
    my: 0,
  };

  function canvasPos(ev) {
    const r = canvas.getBoundingClientRect();
    const scaleX = canvas.width / r.width;
    const scaleY = canvas.height / r.height;
    return {
      x: (ev.clientX - r.left) * scaleX,
      y: (ev.clientY - r.top) * scaleY,
    };
  }

  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = canvasPos(ev);
    state.mx = x;
    state.my = y;
    const t = hitTestToolbar(x, y, canvas.width, canvas.height);
    if (t >= 0) {
      state.selected = t;
      hooks.onSelect?.(t);
      return;
    }
    if (hooks.onCanvasDown?.(x, y, state.selected, PARTS[state.selected])) return;
    const hit = hooks.pickBody?.(x, y);
    if (hit) {
      state.dragging = hit;
      state.dragOffX = x - hit.x;
      state.dragOffY = y - hit.y;
    }
  });

  canvas.addEventListener('pointermove', (ev) => {
    const { x, y } = canvasPos(ev);
    state.mx = x;
    state.my = y;
    if (state.dragging && hooks.canDrag?.()) {
      state.dragging.x = x - state.dragOffX;
      state.dragging.y = y - state.dragOffY;
      state.dragging.vx = 0;
      state.dragging.vy = 0;
      state.dragging.omega = 0;
    }
  });

  window.addEventListener('pointerup', () => {
    state.dragging = null;
  });

  window.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if (k === ' ') {
      ev.preventDefault();
      hooks.onDrop?.();
    } else if (k === 'r' || k === 'R') {
      hooks.onReset?.();
    } else {
      const idx = PARTS.findIndex((p) => p.key === k);
      if (idx >= 0) {
        state.selected = idx;
        hooks.onSelect?.(idx);
      }
    }
  });

  return state;
}