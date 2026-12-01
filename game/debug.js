// debug.js — screenshot staging presets. These set up a garden in a chosen
// state so the screenshot script can photograph real renders of the game.
// They only run when a test or screenshot script calls window.__game.stage().

function setBedCrop(bedIndex, cropId, growth, moisture) {
  const bed = state.beds[bedIndex];
  bed.crop = cropId;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.withered = false;
}

function stageForScreenshot(name) {
  if (state.screen === 'title') startGame();
  document.getElementById('summaryOverlay').classList.add('hidden');
  document.getElementById('finaleOverlay').classList.add('hidden');
  state.screen = 'playing';

  if (name === 'midday') {
    // A busy mid-day garden: every growth stage visible at once.
    state.day = 5;
    state.inv.coins = 86;
    state.inv.seeds = { radish: 4, lettuce: 3, tomato: 2, pumpkin: 1, sunflower: 2, carrot: 3 };
    state.inv.harvest = { radish: 2, lettuce: 1, tomato: 0, pumpkin: 0, sunflower: 0, carrot: 0 };
    state.inv.earned = 48;
    state.canWater = 75;
    state.tool = 'water';
    state.selectedSeed = 'tomato';
    state.beds = newBeds();
    setBedCrop(0, 'radish', 0, 80);
    setBedCrop(1, 'radish', 1, 70);
    setBedCrop(2, 'lettuce', 1, 65);
    setBedCrop(3, 'lettuce', 2, 90);
    setBedCrop(4, 'tomato', 2, 85);
    setBedCrop(5, 'tomato', 4, 60);
    setBedCrop(6, 'carrot', 1, 75);
    setBedCrop(7, 'carrot', 3, 55);
    setBedCrop(8, 'sunflower', 2, 80);
    setBedCrop(9, 'sunflower', 5, 70);
    setBedCrop(10, 'pumpkin', 2, 85);
    setBedCrop(11, 'pumpkin', 4, 65);
    setBedCrop(12, 'radish', 2, 40);
    setBedCrop(13, 'lettuce', 3, 30);
    setBedCrop(14, 'tomato', 1, 95);
    setBedCrop(15, 'carrot', 2, 45);
    setBedCrop(16, 'sunflower', 3, 60);
    setBedCrop(17, 'pumpkin', 6, 80);
    state.stats = { planted: 18, watered: 24, harvested: 3, withered: 0 };
    state.waterFx = { bed: 4, started: Date.now() };
  } else if (name === 'harvest') {
    // Harvest morning: ripe crops everywhere, a full basket, coins climbing.
    state.day = 9;
    state.inv.coins = 142;
    state.inv.seeds = { radish: 8, lettuce: 5, tomato: 4, pumpkin: 2, sunflower: 3, carrot: 5 };
    state.inv.harvest = { radish: 6, lettuce: 4, tomato: 3, pumpkin: 1, sunflower: 2, carrot: 4 };
    state.inv.earned = 126;
    state.canWater = 50;
    state.tool = 'harvest';
    state.selectedSeed = 'pumpkin';
    state.beds = newBeds();
    setBedCrop(0, 'radish', 2, 70);
    setBedCrop(1, 'radish', 2, 65);
    setBedCrop(2, 'lettuce', 3, 75);
    setBedCrop(3, 'lettuce', 3, 60);
    setBedCrop(4, 'tomato', 4, 80);
    setBedCrop(5, 'tomato', 4, 55);
    setBedCrop(6, 'carrot', 3, 70);
    setBedCrop(7, 'carrot', 3, 65);
    setBedCrop(8, 'sunflower', 5, 75);
    setBedCrop(9, 'pumpkin', 6, 85);
    setBedCrop(10, 'pumpkin', 6, 80);
    setBedCrop(11, 'sunflower', 5, 60);
    setBedCrop(12, 'radish', 1, 50);
    setBedCrop(13, 'lettuce', 2, 55);
    setBedCrop(14, 'tomato', 3, 70);
    state.stats = { planted: 31, watered: 47, harvested: 20, withered: 1 };
  } else if (name === 'newseason') {
    // First morning of Summer: fresh beds, the calendar on day 1, tomatoes thriving.
    state.day = 8;
    state.inv.coins = 96;
    state.inv.seeds = { radish: 5, lettuce: 4, tomato: 6, pumpkin: 3, sunflower: 5, carrot: 2 };
    state.inv.harvest = { radish: 3, lettuce: 2, tomato: 0, pumpkin: 0, sunflower: 0, carrot: 1 };
    state.inv.earned = 64;
    state.canWater = 100;
    state.tool = 'seed';
    state.selectedSeed = 'tomato';
    state.beds = newBeds();
    setBedCrop(0, 'tomato', 0, 90);
    setBedCrop(1, 'tomato', 0, 90);
    setBedCrop(2, 'sunflower', 0, 90);
    setBedCrop(3, 'sunflower', 1, 85);
    setBedCrop(4, 'radish', 1, 80);
    setBedCrop(5, 'radish', 2, 75);
    setBedCrop(6, 'lettuce', 2, 85);
    setBedCrop(7, 'carrot', 2, 70);
    setBedCrop(8, 'pumpkin', 1, 80);
    setBedCrop(9, 'tomato', 1, 85);
    state.stats = { planted: 24, watered: 33, harvested: 6, withered: 0 };
    state.waterFx = { bed: 0, started: Date.now() };
  } else if (name === 'finale') {
    // Late autumn: a thriving garden, pumpkins ready, the goal in sight.
    state.day = 21;
    state.inv.coins = 468;
    state.inv.seeds = { radish: 6, lettuce: 4, tomato: 3, pumpkin: 4, sunflower: 2, carrot: 5 };
    state.inv.harvest = { radish: 8, lettuce: 5, tomato: 4, pumpkin: 2, sunflower: 3, carrot: 6 };
    state.inv.earned = 412;
    state.canWater = 60;
    state.tool = 'water';
    state.selectedSeed = 'pumpkin';
    state.beds = newBeds();
    setBedCrop(0, 'pumpkin', 6, 85);
    setBedCrop(1, 'pumpkin', 6, 80);
    setBedCrop(2, 'pumpkin', 5, 75);
    setBedCrop(3, 'pumpkin', 4, 70);
    setBedCrop(4, 'sunflower', 5, 60);
    setBedCrop(5, 'sunflower', 4, 65);
    setBedCrop(6, 'tomato', 4, 70);
    setBedCrop(7, 'tomato', 3, 55);
    setBedCrop(8, 'carrot', 3, 80);
    setBedCrop(9, 'carrot', 3, 75);
    setBedCrop(10, 'radish', 2, 70);
    setBedCrop(11, 'radish', 2, 65);
    setBedCrop(12, 'lettuce', 3, 70);
    setBedCrop(13, 'lettuce', 2, 60);
    setBedCrop(14, 'pumpkin', 3, 75);
    setBedCrop(15, 'sunflower', 3, 70);
    setBedCrop(16, 'carrot', 2, 65);
    setBedCrop(17, 'tomato', 2, 60);
    state.stats = { planted: 64, watered: 98, harvested: 52, withered: 2 };
  }
  buildSeedShop();
  updateHUD();
}
