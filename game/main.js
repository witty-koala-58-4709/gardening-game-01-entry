// main.js — Sunnybrook Garden: game state, the day cycle, input, and the
// HUD. Boots the canvas, wires keyboard + mouse, and runs the loop.

const CAN_W = 1024;
const CAN_H = 560;
const WATER_PER_USE = 25;
const CAN_CAPACITY = 100;
const GOAL_COINS = 500;

let canvas, ctx;
let state;

function newGameState() {
  return {
    screen: 'title', // title | playing | paused | summary | finale
    day: 1,
    beds: newBeds(),
    inv: newInventory(),
    tool: 'seed',
    selectedSeed: 'radish',
    canWater: CAN_CAPACITY,
    hoverBed: -1,
    mouse: { x: 0, y: 0 },
    waterFx: null,
    stats: { planted: 0, watered: 0, harvested: 0, withered: 0 },
    lastNight: null,
    message: '',
    messageUntil: 0,
  };
}

function initGame() {
  canvas = document.getElementById('garden');
  ctx = canvas.getContext('2d');
  state = newGameState();
  wireInput();
  buildSeedShop();
  updateHUD();
  requestAnimationFrame(gameLoop);
}

function gameLoop() {
  if (state.screen === 'playing' || state.screen === 'paused') {
    drawGarden(ctx, state);
  }
  requestAnimationFrame(gameLoop);
}

// ---------- input ----------

function wireInput() {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouse.x = (e.clientX - rect.left) * (CAN_W / rect.width);
    state.mouse.y = (e.clientY - rect.top) * (CAN_H / rect.height);
    state.hoverBed = bedAt(state.mouse.x, state.mouse.y);
  });
  canvas.addEventListener('click', () => {
    ensureAudio();
    if (state.screen !== 'playing') return;
    clickBed(state.hoverBed);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && state.screen === 'title') { startGame(); return; }
    if (e.key === 'Enter' && state.screen === 'summary') { closeSummary(); return; }
    if (e.key === 'Enter' && state.screen === 'finale') { restartGame(); return; }
    if (state.screen !== 'playing' && state.screen !== 'paused') return;
    if (e.key === 'p' || e.key === 'P') { togglePause(); return; }
    if (state.screen === 'paused') return;
    if (e.key === 'w' || e.key === 'W') { setTool('water'); return; }
    if (e.key === 'h' || e.key === 'H') { setTool('harvest'); return; }
    if (e.key === 'r' || e.key === 'R') { refillCan(); return; }
    if (e.key === 's' || e.key === 'S') { sellAll(); return; }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endDay(); return; }
    const seedKeys = { '1': 'radish', '2': 'lettuce', '3': 'carrot', '4': 'tomato', '5': 'sunflower', '6': 'pumpkin' };
    if (seedKeys[e.key]) { selectSeed(seedKeys[e.key]); }
  });
  document.getElementById('endDayBtn').addEventListener('click', () => { ensureAudio(); endDay(); });
  document.getElementById('sellBtn').addEventListener('click', () => { ensureAudio(); sellAll(); });
  document.getElementById('pauseBtn').addEventListener('click', () => togglePause());
  document.getElementById('restartBtn').addEventListener('click', () => restartGame());
  document.getElementById('refillBtn').addEventListener('click', () => refillCan());
  document.getElementById('startBtn').addEventListener('click', () => { ensureAudio(); startGame(); });
}

function bedAt(x, y) {
  for (let i = 0; i < BED_COUNT; i++) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function setTool(tool) {
  state.tool = tool;
  updateHUD();
}

function selectSeed(cropId) {
  state.selectedSeed = cropId;
  state.tool = 'seed';
  buildSeedShop();
  updateHUD();
}

// ---------- bed actions ----------

function clickBed(index) {
  if (index < 0) return;
  const bed = state.beds[index];
  if (bed.withered) {
    clearBed(bed);
    showMessage('Cleared a withered plant.');
    soundPlant();
    updateHUD();
    return;
  }
  if (state.tool === 'water') { waterSelectedBed(bed, index); return; }
  if (state.tool === 'harvest') { harvestSelectedBed(bed); return; }
  plantInBed(bed);
}

function plantInBed(bed) {
  if (bed.crop) {
    if (cropIsReady(CROPS[bed.crop], bed.growth)) harvestSelectedBed(bed);
    else { showMessage('Something is already growing here.'); soundError(); }
    return;
  }
  const cropId = state.selectedSeed;
  if (!spendSeed(state.inv, cropId)) {
    showMessage('No ' + CROPS[cropId].name + ' seeds left — buy more in the shop!');
    soundError();
    return;
  }
  plantSeed(bed, cropId);
  state.stats.planted++;
  showMessage('Planted ' + CROPS[cropId].name + '. Water it!');
  soundPlant();
  buildSeedShop();
  updateHUD();
}

function waterSelectedBed(bed, index) {
  if (state.canWater < WATER_PER_USE) {
    showMessage('The can is empty! Press R or visit the pond to refill.');
    soundError();
    return;
  }
  state.canWater -= WATER_PER_USE;
  waterBed(bed, 45);
  state.waterFx = { bed: index, started: Date.now() };
  state.stats.watered++;
  soundWater();
  updateHUD();
}

function harvestSelectedBed(bed) {
  const id = harvestBed(bed);
  if (!id) {
    showMessage('Nothing ripe to harvest here yet.');
    soundError();
    return;
  }
  addHarvest(state.inv, id);
  state.stats.harvested++;
  showMessage('Harvested a ' + CROPS[id].name + '! Sell it at the stall (S).');
  soundHarvest();
  updateHUD();
}

function refillCan() {
  if (state.screen !== 'playing') return;
  state.canWater = CAN_CAPACITY;
  showMessage('Watering can refilled at the pond.');
  soundWater();
  updateHUD();
}

function sellAll() {
  if (state.screen !== 'playing') return;
  const total = sellHarvest(state.inv);
  if (total > 0) {
    showMessage('Sold the harvest for ' + total + ' coins!');
    soundCoin();
  } else {
    showMessage('Nothing to sell yet — harvest a ripe crop first.');
    soundError();
  }
  updateHUD();
}

// ---------- the day cycle ----------

function endDay() {
  if (state.screen !== 'playing') return;
  const season = seasonForDay(state.day);
  let grew = 0, stalled = 0, withered = 0, ready = 0;
  for (const bed of state.beds) {
    const report = growBedOvernight(bed, season.id);
    if (report.grew) grew++;
    if (report.stalled) stalled++;
    if (report.withered) { withered++; state.stats.withered++; }
    if (report.ready) ready++;
  }
  state.lastNight = { grew, stalled, withered, ready, day: state.day, season: season.name };
  if (withered > 0) soundWither(); else soundDayEnd();
  state.day++;
  if (isFinalDay(state.day - 1)) {
    state.screen = 'finale';
    showFinale();
  } else {
    state.screen = 'summary';
    showSummary();
  }
  updateHUD();
}

function closeSummary() {
  state.screen = 'playing';
  document.getElementById('summaryOverlay').classList.add('hidden');
  updateHUD();
}

function startGame() {
  state.screen = 'playing';
  document.getElementById('titleOverlay').classList.add('hidden');
  document.getElementById('finaleOverlay').classList.add('hidden');
  updateHUD();
}

function restartGame() {
  const keep = state;
  state = newGameState();
  state.screen = 'playing';
  document.getElementById('titleOverlay').classList.add('hidden');
  document.getElementById('summaryOverlay').classList.add('hidden');
  document.getElementById('finaleOverlay').classList.add('hidden');
  buildSeedShop();
  updateHUD();
}

function togglePause() {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    document.getElementById('pauseOverlay').classList.remove('hidden');
  } else if (state.screen === 'paused') {
    state.screen = 'playing';
    document.getElementById('pauseOverlay').classList.add('hidden');
  }
  updateHUD();
}

function showMessage(text) {
  state.message = text;
  state.messageUntil = Date.now() + 3000;
  const el = document.getElementById('message');
  el.textContent = text;
  el.classList.remove('hidden');
  setTimeout(() => { if (Date.now() >= state.messageUntil) el.classList.add('hidden'); }, 3100);
}

// ---------- HUD ----------

function updateHUD() {
  const season = seasonForDay(state.day);
  document.getElementById('dayLabel').textContent = 'Day ' + state.day + ' / ' + TOTAL_DAYS;
  document.getElementById('seasonLabel').textContent = season.name;
  document.getElementById('seasonLabel').style.background = season.color;
  document.getElementById('seasonBlurb').textContent = season.blurb;
  document.getElementById('coinsLabel').textContent = state.inv.coins + ' coins';
  document.getElementById('goalLabel').textContent = 'Goal: ' + GOAL_COINS + ' coins by Winter\'s end';
  document.getElementById('canLabel').textContent = '💧 Can: ' + state.canWater + '%';
  document.getElementById('canFill').style.width = state.canWater + '%';
  document.getElementById('toolLabel').textContent =
    state.tool === 'water' ? 'Tool: Watering can (W)' :
    state.tool === 'harvest' ? 'Tool: Harvest hands (H)' :
    'Tool: Planting ' + CROPS[state.selectedSeed].name + ' (1–6 to switch seed)';
  document.getElementById('statsLabel').textContent =
    'Planted ' + state.stats.planted + ' · Watered ' + state.stats.watered +
    ' · Harvested ' + state.stats.harvested + ' · Withered ' + state.stats.withered;

  const cells = calendarCells(state.day);
  const strip = document.getElementById('calendarStrip');
  strip.innerHTML = '';
  for (const cell of cells) {
    const d = document.createElement('div');
    d.className = 'cal-day' + (cell.current ? ' current' : '') + (cell.past ? ' past' : '');
    d.textContent = cell.day;
    strip.appendChild(d);
  }
  document.getElementById('seasonName').textContent = season.name + ' — Day ' + dayInSeason(state.day) + ' of 7';

  const inv = document.getElementById('harvestList');
  inv.innerHTML = '';
  let any = false;
  for (const id of Object.keys(CROPS)) {
    const n = state.inv.harvest[id];
    if (n > 0) {
      any = true;
      const row = document.createElement('div');
      row.className = 'harvest-row';
      row.textContent = CROPS[id].name + ' × ' + n + '  (' + CROPS[id].sellPrice + 'c each)';
      inv.appendChild(row);
    }
  }
  if (!any) {
    const row = document.createElement('div');
    row.className = 'harvest-row empty';
    row.textContent = 'Nothing harvested yet — ripe crops sparkle ✦';
    inv.appendChild(row);
  }
  document.getElementById('earnedLabel').textContent = 'Earned so far: ' + state.inv.earned + ' coins';
}

function buildSeedShop() {
  const shop = document.getElementById('seedShop');
  shop.innerHTML = '';
  const season = seasonForDay(state.day);
  for (const id of Object.keys(CROPS)) {
    const crop = CROPS[id];
    const card = document.createElement('button');
    card.className = 'seed-card' + (state.selectedSeed === id ? ' selected' : '');
    const tag = season.id === crop.seasonThrive ? ' ★ thrives now!' :
      season.id === crop.seasonWither ? ' ⚠ withers now' : '';
    card.innerHTML =
      '<span class="seed-dot" style="background:' + crop.fruit + '"></span>' +
      '<span class="seed-name">' + crop.name + '</span>' +
      '<span class="seed-count">seeds × ' + (state.inv.seeds[id] || 0) + '</span>' +
      '<span class="seed-info">' + crop.daysToMature + ' days · sells ' + crop.sellPrice + 'c' + tag + '</span>' +
      '<span class="seed-buy">buy ' + crop.seedPrice + 'c</span>';
    card.addEventListener('click', () => {
      if (state.selectedSeed === id && state.screen === 'playing') {
        if (buySeed(state.inv, id)) { soundCoin(); showMessage('Bought a ' + crop.name + ' seed.'); }
        else { showMessage('Not enough coins for a ' + crop.name + ' seed.'); soundError(); }
      } else {
        selectSeed(id);
      }
      buildSeedShop();
      updateHUD();
    });
    shop.appendChild(card);
  }
}

function showSummary() {
  const n = state.lastNight;
  document.getElementById('summaryTitle').textContent = 'Night ' + n.day + ' — ' + n.season;
  document.getElementById('summaryBody').innerHTML =
    '<p>🌱 <b>' + n.grew + '</b> crops grew overnight.</p>' +
    (n.ready > 0 ? '<p>✦ <b>' + n.ready + '</b> crops are ready to harvest!</p>' : '') +
    (n.stalled > 0 ? '<p>🏜 <b>' + n.stalled + '</b> crops stalled — their soil was dry. Water every day!</p>' : '') +
    (n.withered > 0 ? '<p>🥀 <b>' + n.withered + '</b> crops withered in the wrong season.</p>' : '') +
    '<p>Day ' + state.day + ' of ' + TOTAL_DAYS + ' begins. ' + seasonForDay(state.day).name + ' is here.</p>';
  document.getElementById('summaryOverlay').classList.remove('hidden');
}

function showFinale() {
  const inv = state.inv;
  const goalMet = inv.earned + inv.coins - STARTING_COINS >= GOAL_COINS || inv.coins >= GOAL_COINS;
  document.getElementById('finaleTitle').textContent = goalMet ? '🏆 A Bountiful Year!' : '🌻 The Year Is Done';
  document.getElementById('finaleBody').innerHTML =
    '<p>You tended Sunnybrook Garden for ' + TOTAL_DAYS + ' days, through Spring, Summer, Autumn and Winter.</p>' +
    '<p>💰 Coins: <b>' + inv.coins + '</b> &nbsp;·&nbsp; Earned: <b>' + inv.earned + '</b> &nbsp;·&nbsp; Spent: <b>' + inv.spent + '</b></p>' +
    '<p>🌱 Planted ' + state.stats.planted + ' · 💧 Watered ' + state.stats.watered +
    ' · ✦ Harvested ' + state.stats.harvested + ' · 🥀 Withered ' + state.stats.withered + '</p>' +
    (goalMet ? '<p><b>You beat the ' + GOAL_COINS + '-coin goal!</b></p>' : '<p>The ' + GOAL_COINS + '-coin goal waits for next year. Try planting pumpkins in autumn!</p>');
  document.getElementById('finaleOverlay').classList.remove('hidden');
}

// Debug hooks for the play-test and screenshot scripts (not part of play).
window.__game = {
  get state() { return state; },
  start: startGame,
  endDay: endDay,
  closeSummary: closeSummary,
  restart: restartGame,
  setTool: setTool,
  selectSeed: selectSeed,
  refillCan: refillCan,
  sellAll: sellAll,
  clickBed: clickBed,
  stage: stageForScreenshot,
};

document.addEventListener('DOMContentLoaded', initGame);
