// crops.js — every crop Sunnybrook Garden grows: its look, its schedule,
// its payoff, and which season it loves or hates. One job: crop data.

const CROPS = {
  radish: {
    id: 'radish',
    name: 'Radish',
    seedPrice: 2,
    sellPrice: 6,
    daysToMature: 2,
    seasonThrive: 'spring',
    seasonWither: 'summer',
    leaf: '#3fae5a',
    fruit: '#e14b6a',
    shape: 'round',
    blurb: 'Fast and cheap. Two days, pink and peppery.',
  },
  lettuce: {
    id: 'lettuce',
    name: 'Lettuce',
    seedPrice: 3,
    sellPrice: 9,
    daysToMature: 3,
    seasonThrive: 'spring',
    seasonWither: 'winter',
    leaf: '#7cc24a',
    fruit: '#a8d94e',
    shape: 'leafy',
    blurb: 'Crisp spring leaves. Loves cool soil.',
  },
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    seedPrice: 3,
    sellPrice: 10,
    daysToMature: 3,
    seasonThrive: 'winter',
    seasonWither: 'summer',
    leaf: '#4da34a',
    fruit: '#f08a1d',
    shape: 'root',
    blurb: 'Sweetens after frost. The winter crop.',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    seedPrice: 5,
    sellPrice: 16,
    daysToMature: 4,
    seasonThrive: 'summer',
    seasonWither: 'winter',
    leaf: '#2f8f46',
    fruit: '#e23b2e',
    shape: 'round',
    blurb: 'Sun-hungry. Summer doubles its growth.',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    seedPrice: 6,
    sellPrice: 20,
    daysToMature: 5,
    seasonThrive: 'summer',
    seasonWither: 'autumn',
    leaf: '#3f9e4d',
    fruit: '#ffc93c',
    shape: 'tall',
    blurb: 'Tall, golden, and fussy about autumn.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    seedPrice: 8,
    sellPrice: 30,
    daysToMature: 6,
    seasonThrive: 'autumn',
    seasonWither: 'spring',
    leaf: '#3e8f3e',
    fruit: '#ef7d1a',
    shape: 'round',
    blurb: 'Slow and heavy. Autumn pays for patience.',
  },
};

// Growth stages a crop passes through, by fraction of daysToMature.
const GROWTH_STAGES = [
  { id: 'seed', label: 'Seed', until: 0.01 },
  { id: 'sprout', label: 'Sprout', until: 0.34 },
  { id: 'growing', label: 'Growing', until: 0.67 },
  { id: 'mature', label: 'Mature', until: 0.99 },
  { id: 'ready', label: 'Ready to harvest', until: 1.01 },
];

function cropStageOf(crop, growth) {
  const fraction = crop.daysToMature === 0 ? 1 : growth / crop.daysToMature;
  for (const stage of GROWTH_STAGES) {
    if (fraction < stage.until) return stage;
  }
  return GROWTH_STAGES[GROWTH_STAGES.length - 1];
}

function cropIsReady(crop, growth) {
  return growth >= crop.daysToMature;
}

// A crop planted in its thrive season grows one extra day overnight;
// in its wither season it loses a day unless the soil is wet.
function cropSeasonEffect(cropId, seasonId, moisture) {
  const crop = CROPS[cropId];
  if (!crop) return 0;
  if (seasonId === crop.seasonThrive) return 1;
  if (seasonId === crop.seasonWither && moisture < 50) return -1;
  return 0;
}
