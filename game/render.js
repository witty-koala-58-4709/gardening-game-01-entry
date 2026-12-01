// render.js — drawing the garden on canvas: soil beds, crops at every
// growth stage, the gardener holding her watering can, and the pond.
// All art is drawn in code; there are no image files.

const BED_W = 148;
const BED_H = 96;
const BED_GAP_X = 14;
const BED_GAP_Y = 14;
const GARDEN_X = 24;
const GARDEN_Y = 18;

function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return {
    x: GARDEN_X + col * (BED_W + BED_GAP_X),
    y: GARDEN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

function drawGarden(ctx, state) {
  const season = seasonForDay(state.day);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Sky wash and grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = '#79b657';
  ctx.fillRect(0, GARDEN_Y + BED_ROWS * (BED_H + BED_GAP_Y) + 4, ctx.canvas.width, ctx.canvas.height);

  drawPond(ctx, state);
  for (let i = 0; i < BED_COUNT; i++) {
    drawBed(ctx, state, i);
  }
  drawGardener(ctx, state);
  drawDroplets(ctx, state);
}

function drawPond(ctx, state) {
  const x = ctx.canvas.width - 170;
  const y = GARDEN_Y + BED_ROWS * (BED_H + BED_GAP_Y) + 26;
  ctx.fillStyle = '#5fb2d9';
  ctx.beginPath();
  ctx.ellipse(x, y, 78, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fd0ea';
  ctx.beginPath();
  ctx.ellipse(x - 14, y - 6, 46, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d4e63';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POND — press R to refill the can', x, y + 48);
}

function drawBed(ctx, state, index) {
  const bed = state.beds[index];
  const r = bedRect(index);
  const wet = bed.moisture / 100;

  // Soil: darker when wet, pale and cracked when dry.
  const dryR = 176, dryG = 138, dryB = 96;
  const wetR = 96, wetG = 66, wetB = 40;
  const rr = Math.round(dryR + (wetR - dryR) * wet);
  const gg = Math.round(dryG + (wetG - dryG) * wet);
  const bb = Math.round(dryB + (wetB - dryB) * wet);
  ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let f = 1; f < 4; f++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f);
    ctx.stroke();
  }

  // Moisture bar along the bed's bottom edge.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(r.x + 8, r.y + r.h - 12, r.w - 16, 6);
  ctx.fillStyle = bed.moisture > 25 ? '#4aa3df' : '#d98a2b';
  ctx.fillRect(r.x + 8, r.y + r.h - 12, (r.w - 16) * wet, 6);

  if (bed.crop) {
    const crop = CROPS[bed.crop];
    const stage = cropStageOf(crop, bed.growth);
    drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + r.h / 2 - 4, bed.withered);
  }

  // Hover highlight for the bed under the mouse.
  if (state.hoverBed === index) {
    ctx.strokeStyle = state.tool === 'water' ? '#2f9be8' : '#ffd94d';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }

  // Ready-to-harvest sparkle.
  if (bed.crop && !bed.withered && cropIsReady(CROPS[bed.crop], bed.growth)) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ READY ✦', r.x + r.w / 2, r.y + 16);
  }
  if (bed.withered) {
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WITHERED — click to clear', r.x + r.w / 2, r.y + 16);
  }
}

function drawCrop(ctx, crop, stage, cx, cy, withered) {
  ctx.save();
  ctx.translate(cx, cy);
  if (withered) {
    ctx.strokeStyle = '#6b543a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 10); ctx.lineTo(-4, -12);
    ctx.moveTo(0, 10); ctx.lineTo(2, -8);
    ctx.moveTo(14, 10); ctx.lineTo(6, -10);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const leaf = crop.leaf;
  const fruit = crop.fruit;
  if (stage.id === 'seed') {
    ctx.fillStyle = '#f5e6c8';
    for (const [dx, dy] of [[-10, 6], [0, 10], [10, 6]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.id === 'sprout') {
    drawLeaves(ctx, leaf, 12);
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -4); ctx.stroke();
  } else if (stage.id === 'growing') {
    drawLeaves(ctx, leaf, 20);
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -14); ctx.stroke();
    if (crop.shape === 'tall') {
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -22); ctx.stroke();
    }
  } else {
    // Mature / ready: full plant with its fruit showing.
    const tall = crop.shape === 'tall' ? 1.5 : 1;
    drawLeaves(ctx, leaf, 26 * tall);
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -18 * tall); ctx.stroke();
    ctx.fillStyle = fruit;
    if (crop.shape === 'leafy') {
      ctx.beginPath(); ctx.arc(-8, 2, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, 2, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -6, 10, 0, Math.PI * 2); ctx.fill();
    } else if (crop.shape === 'root') {
      ctx.beginPath();
      ctx.moveTo(-7, -2); ctx.lineTo(7, -2); ctx.lineTo(3, 14); ctx.lineTo(-3, 14);
      ctx.closePath(); ctx.fill();
    } else if (crop.shape === 'tall') {
      ctx.beginPath(); ctx.arc(0, -24, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5a1d';
      ctx.beginPath(); ctx.arc(0, -24, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(-7, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -2, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -10, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (stage.id === 'ready') {
      ctx.fillStyle = '#fff6b0';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', -16, -22);
      ctx.fillText('✦', 16, -26);
    }
  }
  ctx.restore();
}

function drawLeaves(ctx, color, size) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(-size * 0.45, 2, size * 0.5, size * 0.28, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size * 0.45, 2, size * 0.5, size * 0.28, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -size * 0.35, size * 0.4, size * 0.3, 0, 0, Math.PI * 2); ctx.fill();
}

// The gardener stands at the garden's edge, watering can in hand.
function drawGardener(ctx, state) {
  const x = 60;
  const y = ctx.canvas.height - 66;
  // Body: straw hat, dress, boots.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(x, y - 52, 14, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 22, y - 54, 44, 4);
  ctx.fillStyle = '#f2c98a';
  ctx.beginPath(); ctx.arc(x, y - 40, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a90d9';
  ctx.fillRect(x - 12, y - 30, 24, 26);
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(x - 12, y - 4, 10, 8);
  ctx.fillRect(x + 2, y - 4, 10, 8);
  // Arm out to the can.
  ctx.strokeStyle = '#f2c98a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 8, y - 22); ctx.lineTo(x + 34, y - 16); ctx.stroke();
  drawWateringCan(ctx, x + 44, y - 20, state.tool === 'water');
  ctx.fillStyle = '#1d4e63';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Mira the gardener', x + 66, y - 12);
  ctx.fillText(state.tool === 'water' ? 'watering can in hand 💧' : 'holding seeds — press W for the can', x + 66, y + 4);
}

function drawWateringCan(ctx, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  if (active) ctx.rotate(-0.35);
  // Can body, spout and handle.
  ctx.fillStyle = '#3f8fbf';
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f6f9e';
  ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(28, -12); ctx.lineTo(28, -6); ctx.lineTo(12, 4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(28, -9, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f6f9e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-8, -6, 9, Math.PI * 0.6, Math.PI * 1.6); ctx.stroke();
  ctx.fillStyle = '#7cc4e8';
  ctx.fillRect(-14, -4, 10, 4);
  ctx.restore();
}

// Falling droplets while watering, and a faint sparkle on wet beds.
function drawDroplets(ctx, state) {
  if (!state.waterFx) return;
  const age = (Date.now() - state.waterFx.started) / 1000;
  if (age > 0.6) { state.waterFx = null; return; }
  const r = bedRect(state.waterFx.bed);
  ctx.fillStyle = '#4aa3df';
  for (let i = 0; i < 8; i++) {
    const dx = ((i * 37) % 90) - 45;
    const dy = age * 160 + (i % 3) * 12;
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2 + dx, r.y + 10 + dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
