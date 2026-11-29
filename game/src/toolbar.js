/** Build palette and HUD for Hillscrap. */
export const PARTS = [
  { id: 'beam', label: 'Beam', key: '1', w: 120, h: 18, color: '#9a7b3c' },
  { id: 'box', label: 'Crate', key: '2', w: 44, h: 44, color: '#6b5344' },
  { id: 'wheel', label: 'Wheel', key: '3', w: 22, h: 22, color: '#4a4f58' },
  { id: 'pin', label: 'Pin', key: '4', w: 10, h: 10, color: '#c44d2a' },
];

export function hitTestToolbar(mx, my, canvasW, canvasH) {
  const barY = canvasH - 88;
  const pad = 24;
  const slotW = 140;
  for (let i = 0; i < PARTS.length; i++) {
    const x = pad + i * (slotW + 12);
    if (mx >= x && mx <= x + slotW && my >= barY && my <= barY + 64) return i;
  }
  return -1;
}

export function drawToolbar(ctx, canvasW, canvasH, selected, gravityOn, distance, state) {
  const barY = canvasH - 96;
  ctx.fillStyle = 'rgba(18, 14, 10, 0.92)';
  ctx.fillRect(0, barY - 8, canvasW, 104);
  ctx.strokeStyle = '#5c4636';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, barY - 6, canvasW - 2, 100);

  const pad = 24;
  const slotW = 140;
  PARTS.forEach((p, i) => {
    const x = pad + i * (slotW + 12);
    const sel = i === selected;
    ctx.fillStyle = sel ? '#3d3228' : '#2a221c';
    ctx.fillRect(x, barY, slotW, 64);
    ctx.strokeStyle = sel ? '#e8c56a' : '#6d5a48';
    ctx.lineWidth = sel ? 3 : 1;
    ctx.strokeRect(x + 1, barY + 1, slotW - 2, 62);

    ctx.fillStyle = '#f4e8d6';
    ctx.font = 'bold 16px system-ui';
    ctx.fillText(`${p.key} · ${p.label}`, x + 10, barY + 22);

    ctx.fillStyle = p.color;
    if (p.id === 'wheel') {
      ctx.beginPath();
      ctx.arc(x + 32, barY + 44, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#889';
      ctx.stroke();
    } else if (p.id === 'pin') {
      ctx.beginPath();
      ctx.arc(x + 32, barY + 44, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(x + 14, barY + 34, p.id === 'beam' ? 56 : 28, p.id === 'beam' ? 8 : 22);
    }
  });

  const btnX = canvasW - 260;
  ctx.fillStyle = gravityOn ? '#3a5f3a' : '#8a3c2a';
  ctx.fillRect(btnX, barY + 8, 110, 48);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui';
  ctx.fillText(gravityOn ? 'Rolling…' : 'Drop (Space)', btnX + 10, barY + 38);

  ctx.fillStyle = '#f0dcc4';
  ctx.font = 'bold 22px system-ui';
  ctx.fillText(`Run: ${Math.floor(distance)} m`, btnX + 130, barY + 40);

  ctx.fillStyle = '#b8a896';
  ctx.font = '13px system-ui';
  const hint = state === 'build' ? 'Click place · drag move · R reset' : 'Watch the scrap roll downhill';
  ctx.fillText(hint, pad, barY - 16);
}