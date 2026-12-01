// inventory.js — seeds, harvested produce and coins: the player's stores,
// the seed shop, and selling the harvest at the market stall.

const STARTING_COINS = 40;

function newInventory() {
  return {
    coins: STARTING_COINS,
    seeds: { radish: 6, lettuce: 4, tomato: 3, pumpkin: 2, sunflower: 3, carrot: 4 },
    harvest: { radish: 0, lettuce: 0, tomato: 0, pumpkin: 0, sunflower: 0, carrot: 0 },
    earned: 0,
    spent: 0,
  };
}

function buySeed(inv, cropId) {
  const crop = CROPS[cropId];
  if (!crop || inv.coins < crop.seedPrice) return false;
  inv.coins -= crop.seedPrice;
  inv.spent += crop.seedPrice;
  inv.seeds[cropId] = (inv.seeds[cropId] || 0) + 1;
  return true;
}

function spendSeed(inv, cropId) {
  if ((inv.seeds[cropId] || 0) <= 0) return false;
  inv.seeds[cropId] -= 1;
  return true;
}

function addHarvest(inv, cropId) {
  inv.harvest[cropId] = (inv.harvest[cropId] || 0) + 1;
}

function harvestCount(inv) {
  return Object.values(inv.harvest).reduce((a, b) => a + b, 0);
}

// Selling converts every harvested crop into coins at its sell price.
function sellHarvest(inv) {
  let total = 0;
  for (const id of Object.keys(inv.harvest)) {
    const n = inv.harvest[id];
    if (n > 0) {
      total += n * CROPS[id].sellPrice;
      inv.harvest[id] = 0;
    }
  }
  inv.coins += total;
  inv.earned += total;
  return total;
}
