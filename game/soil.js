// soil.js — the garden beds: plots of soil, their moisture, and what is
// planted in them. Moisture carries between days; dry soil stalls growth.

const BED_ROWS = 4;
const BED_COLS = 6;
const BED_COUNT = BED_ROWS * BED_COLS;

function newEmptyBed() {
  return { crop: null, growth: 0, moisture: 55, withered: false };
}

function newBeds() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(newEmptyBed());
  return beds;
}

// Planting a seed spends one seed and starts the crop at growth 0.
function plantSeed(bed, cropId) {
  if (bed.crop) return false;
  bed.crop = cropId;
  bed.growth = 0;
  bed.withered = false;
  return true;
}

// Watering raises moisture; the can holds the water.
function waterBed(bed, amount) {
  bed.moisture = Math.min(100, bed.moisture + amount);
  return bed.moisture;
}

// One night passes for a single bed. Returns a report of what happened.
function growBedOvernight(bed, seasonId) {
  const report = { grew: false, stalled: false, withered: false, ready: false };
  if (!bed.crop) {
    bed.moisture = Math.max(0, bed.moisture - 12);
    return report;
  }
  const crop = CROPS[bed.crop];
  if (bed.withered) {
    bed.moisture = Math.max(0, bed.moisture - 12);
    return report;
  }
  if (bed.moisture <= 25) {
    // Dry soil stalls growth entirely.
    report.stalled = true;
    bed.moisture = Math.max(0, bed.moisture - 8);
    return report;
  }
  let gain = 1 + cropSeasonEffect(bed.crop, seasonId, bed.moisture);
  if (gain < 0) {
    // A wither-season crop left in dry-ish soil withers away.
    bed.withered = true;
    report.withered = true;
    bed.moisture = Math.max(0, bed.moisture - 12);
    return report;
  }
  bed.growth = Math.min(crop.daysToMature, bed.growth + gain);
  bed.moisture = Math.max(0, bed.moisture - 30);
  report.grew = true;
  report.ready = cropIsReady(crop, bed.growth);
  return report;
}

// Harvesting a ready crop clears the bed and returns the crop id.
function harvestBed(bed) {
  if (!bed.crop) return null;
  const crop = CROPS[bed.crop];
  if (!cropIsReady(crop, bed.growth) || bed.withered) return null;
  const id = bed.crop;
  bed.crop = null;
  bed.growth = 0;
  bed.withered = false;
  bed.moisture = Math.max(20, bed.moisture - 10);
  return id;
}

// Clearing a withered or unwanted plant leaves the soil bare.
function clearBed(bed) {
  bed.crop = null;
  bed.growth = 0;
  bed.withered = false;
}
