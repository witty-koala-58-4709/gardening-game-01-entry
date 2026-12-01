// seasons.js — the season calendar: four seasons of seven days each,
// the day counter, and what each season does to the garden.

const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8ecf6e', sky: '#bfe8a8', soil: '#7a5230', blurb: 'Cool soil, quick sprouts.' },
  { id: 'summer', name: 'Summer', color: '#f2b234', sky: '#ffe9a8', soil: '#8a5a30', blurb: 'Hot sun. Water often!' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', sky: '#f6c98f', soil: '#6e4a28', blurb: 'Golden light, heavy harvests.' },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', sky: '#d5e8f5', soil: '#5d4630', blurb: 'Frost bites. Only hardy crops thrive.' },
];

const DAYS_PER_SEASON = 7;
const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON; // 28 days, one full year

function seasonForDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

function seasonProgress(day) {
  return dayInSeason(day) / DAYS_PER_SEASON;
}

// The calendar strip: one cell per day of the current season.
function calendarCells(day) {
  const cells = [];
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    cells.push({
      day: d,
      current: d === dayInSeason(day),
      past: d < dayInSeason(day),
    });
  }
  return cells;
}

function isFinalDay(day) {
  return day >= TOTAL_DAYS;
}
