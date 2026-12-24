export interface HistoricalEvent {
  name: string;
  year: number;
  month: number; // 1-12
  day: number;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const EVENT_BANK: HistoricalEvent[] = [
  { name: 'Moon Landing', year: 1969, month: 7, day: 20 },
  { name: 'Fall of the Berlin Wall', year: 1989, month: 11, day: 9 },
  { name: 'Declaration of Independence', year: 1776, month: 7, day: 4 },
  { name: 'Titanic Sank', year: 1912, month: 4, day: 15 },
  { name: 'First iPhone Released', year: 2007, month: 6, day: 29 },
  { name: 'WWI Started', year: 1914, month: 7, day: 28 },
  { name: 'WWII Ended', year: 1945, month: 9, day: 2 },
  { name: 'French Revolution Began', year: 1789, month: 7, day: 14 },
  { name: 'Columbus Reached the Americas', year: 1492, month: 10, day: 12 },
  { name: 'Wright Brothers\' First Flight', year: 1903, month: 12, day: 17 },
  { name: 'Pearl Harbor Attack', year: 1941, month: 12, day: 7 },
  { name: 'D-Day (Normandy Landing)', year: 1944, month: 6, day: 6 },
  { name: 'Assassination of JFK', year: 1963, month: 11, day: 22 },
  { name: 'Martin Luther King Jr. "I Have a Dream"', year: 1963, month: 8, day: 28 },
  { name: 'Hiroshima Atomic Bomb', year: 1945, month: 8, day: 6 },
  { name: 'Chernobyl Disaster', year: 1986, month: 4, day: 26 },
  { name: 'Berlin Blockade Began', year: 1948, month: 6, day: 24 },
  { name: 'Sputnik Launched', year: 1957, month: 10, day: 4 },
  { name: 'Cuban Missile Crisis Began', year: 1962, month: 10, day: 16 },
  { name: 'Assassination of Lincoln', year: 1865, month: 4, day: 14 },
  { name: 'Magna Carta Sealed', year: 1215, month: 6, day: 15 },
  { name: 'Battle of Waterloo', year: 1815, month: 6, day: 18 },
  { name: 'Battle of Hastings', year: 1066, month: 10, day: 14 },
  { name: 'Fall of Constantinople', year: 1453, month: 5, day: 29 },
  { name: 'Luther\'s Ninety-Five Theses', year: 1517, month: 10, day: 31 },
  { name: 'Boston Tea Party', year: 1773, month: 12, day: 16 },
  { name: 'Emancipation Proclamation', year: 1863, month: 1, day: 1 },
  { name: 'Women\'s Suffrage (19th Amendment)', year: 1920, month: 8, day: 18 },
  { name: 'Stock Market Crash (Black Tuesday)', year: 1929, month: 10, day: 29 },
  { name: 'End of WWI (Armistice)', year: 1918, month: 11, day: 11 },
  { name: 'Treaty of Versailles Signed', year: 1919, month: 6, day: 28 },
  { name: 'Bolsheviks Seized Power in Russia', year: 1917, month: 11, day: 7 },
  { name: 'ENIAC Computer Unveiled', year: 1946, month: 2, day: 14 },
  { name: 'DNA Structure Published', year: 1953, month: 4, day: 25 },
  { name: 'Yuri Gagarin First in Space', year: 1961, month: 4, day: 12 },
  { name: 'Nelson Mandela Released', year: 1990, month: 2, day: 11 },
  { name: 'Fall of the Soviet Union', year: 1991, month: 12, day: 26 },
  { name: 'September 11 Attacks', year: 2001, month: 9, day: 11 },
  { name: 'Barack Obama Inaugurated', year: 2009, month: 1, day: 20 },
  { name: 'COVID-19 Pandemic Declared', year: 2020, month: 3, day: 11 },
  { name: 'First ARPANET Message Sent', year: 1969, month: 10, day: 29 },
  { name: 'World Wide Web Proposed', year: 1989, month: 3, day: 12 },
  { name: 'Panama Canal Opened', year: 1914, month: 8, day: 15 },
  { name: 'Suez Canal Opened', year: 1869, month: 11, day: 17 },
  { name: 'Great Fire of London', year: 1666, month: 9, day: 2 },
  { name: 'Krakatoa Eruption', year: 1883, month: 8, day: 27 },
  { name: 'San Francisco Earthquake', year: 1906, month: 4, day: 18 },
  { name: 'Hindenburg Disaster', year: 1937, month: 5, day: 6 },
  { name: 'Lindbergh Landed in Paris', year: 1927, month: 5, day: 21 },
  { name: 'First Heart Transplant', year: 1967, month: 12, day: 3 },
  { name: 'Watergate Break-in', year: 1972, month: 6, day: 17 },
  { name: 'Nixon Resigned', year: 1974, month: 8, day: 9 },
  { name: 'Challenger Disaster', year: 1986, month: 1, day: 28 },
  { name: 'Hubble Telescope Launched', year: 1990, month: 4, day: 24 },
  { name: 'Dolly the Sheep Born', year: 1996, month: 7, day: 5 },
  { name: 'Euro Currency Introduced', year: 1999, month: 1, day: 1 },
  { name: 'Human Genome Project Completed', year: 2003, month: 4, day: 14 },
  { name: 'Indian Independence', year: 1947, month: 8, day: 15 },
  { name: 'State of Israel Founded', year: 1948, month: 5, day: 14 },
  { name: 'Korean War Started', year: 1950, month: 6, day: 25 },
  { name: 'Vietnam War Ended', year: 1975, month: 4, day: 30 },
  { name: 'Magellan Expedition Began', year: 1519, month: 9, day: 20 },
  { name: 'American Civil War Began', year: 1861, month: 4, day: 12 },
  { name: 'Abolition of Slavery (13th Amendment)', year: 1865, month: 12, day: 6 },
  { name: 'First Olympic Games (Modern)', year: 1896, month: 4, day: 6 },
  { name: 'Einstein Published Special Relativity', year: 1905, month: 9, day: 26 },
  { name: 'Penicillin Discovered', year: 1928, month: 9, day: 28 },
  { name: 'United Nations Founded', year: 1945, month: 10, day: 24 },
  { name: 'NATO Established', year: 1949, month: 4, day: 4 },
  { name: 'Rosa Parks Bus Protest', year: 1955, month: 12, day: 1 },
  { name: 'Berlin Wall Construction Began', year: 1961, month: 8, day: 13 },
  { name: 'Apollo 13 Incident', year: 1970, month: 4, day: 13 },
  { name: 'Voyager 1 Launched', year: 1977, month: 9, day: 5 },
  { name: 'First Space Shuttle Launch', year: 1981, month: 4, day: 12 },
  { name: 'Tiananmen Square Crackdown', year: 1989, month: 6, day: 4 },
  { name: 'German Reunification', year: 1990, month: 10, day: 3 },
  { name: 'First Free Election in South Africa', year: 1994, month: 4, day: 27 },
  { name: 'Hong Kong Returned to China', year: 1997, month: 7, day: 1 },
  { name: 'Mars Rover Curiosity Landed', year: 2012, month: 8, day: 6 },
  { name: 'Paris Climate Agreement', year: 2015, month: 12, day: 12 },
  { name: 'SpaceX First Crewed Launch', year: 2020, month: 5, day: 30 },
  { name: 'James Webb Telescope Launched', year: 2021, month: 12, day: 25 },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getRandomEvents(count: number): HistoricalEvent[] {
  return shuffleArray(EVENT_BANK).slice(0, count);
}

type DateFormat = 'year' | 'monthYear' | 'full';

export function formatEventDate(event: HistoricalEvent, format: DateFormat): string {
  switch (format) {
    case 'year':
      return String(event.year);
    case 'monthYear':
      return `${MONTH_NAMES[event.month - 1]} ${event.year}`;
    case 'full':
      return `${MONTH_NAMES[event.month - 1]} ${event.day}, ${event.year}`;
  }
}

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function latestYear(): number {
  return new Date().getFullYear();
}

/** Wrong year up to maxOffset years away, never in the future */
function pickOtherYear(year: number, maxOffset: number): number {
  const after = Math.min(maxOffset, latestYear() - year);
  const goLater = after > 0 && Math.random() < 0.5;
  return goLater ? year + randomInt(1, after) : year - randomInt(1, maxOffset);
}

/** Wrong years where the correct one is equally likely to be 1st, 2nd, 3rd, ... in order */
function pickOtherYears(year: number, count: number, maxOffset: number): number[] {
  const yearsAfter = Math.max(0, Math.min(maxOffset, latestYear() - year));
  const laterCount = Math.min(randomInt(0, count), yearsAfter);
  const offsets = Array.from({ length: maxOffset }, (_, i) => i + 1);
  const later = shuffleArray(offsets.slice(0, yearsAfter)).slice(0, laterCount);
  const earlier = shuffleArray(offsets).slice(0, count - laterCount);
  return [...later.map(o => year + o), ...earlier.map(o => year - o)];
}

/**
 * Three wrong dates for a multiple-choice question.
 * Every part (day, month, year) of the correct date is shared with exactly as many
 * options as the wrong parts are, so the options alone don't reveal the answer.
 */
export function generateDistractorDates(correctEvent: HistoricalEvent, format: DateFormat): string[] {
  const { month, day, year } = correctEvent;

  if (format === 'year') {
    return pickOtherYears(year, 3, 10).map(String);
  }

  // The other month must also contain the correct day (no "February 30")
  const otherMonths = MONTH_NAMES
    .map((_, i) => i + 1)
    .filter(m => m !== month && DAYS_IN_MONTH[m - 1] >= day);
  const otherMonth = otherMonths[randomInt(0, otherMonths.length - 1)];

  const variants: Partial<HistoricalEvent>[] = [];
  if (format === 'monthYear') {
    const otherYear = pickOtherYear(year, 8);
    variants.push({ month: otherMonth }, { year: otherYear }, { month: otherMonth, year: otherYear });
  } else {
    const otherYear = pickOtherYear(year, 5);
    const maxDay = Math.min(DAYS_IN_MONTH[month - 1], DAYS_IN_MONTH[otherMonth - 1]);
    const otherDays = Array.from({ length: maxDay }, (_, i) => i + 1)
      .filter(d => d !== day && Math.abs(d - day) <= 10);
    const otherDay = otherDays[randomInt(0, otherDays.length - 1)];
    variants.push(
      { month: otherMonth, day: otherDay },
      { month: otherMonth, year: otherYear },
      { day: otherDay, year: otherYear }
    );
  }

  return variants.map(v => formatEventDate({ ...correctEvent, ...v }, format));
}

/** Years offered in the dropdown: the correct one can be anywhere in the list */
export function generateYearRange(year: number, length: number = 41): number[] {
  const latestStart = Math.min(year, latestYear() - length + 1);
  const start = randomInt(year - length + 1, latestStart);
  return Array.from({ length }, (_, i) => start + i);
}

/** Parse a formatted date string back into {month, day, year} for comparison */
export function parseDateString(str: string, format: DateFormat): { month?: number; day?: number; year: number } {
  if (format === 'year') {
    return { year: parseInt(str, 10) };
  }
  if (format === 'monthYear') {
    const parts = str.split(' ');
    const month = MONTH_NAMES.indexOf(parts[0]) + 1;
    const year = parseInt(parts[1], 10);
    return { month, year };
  }
  // full: "Month day, year"
  const parts = str.split(' ');
  const month = MONTH_NAMES.indexOf(parts[0]) + 1;
  const day = parseInt(parts[1].replace(',', ''), 10);
  const year = parseInt(parts[2], 10);
  return { month, day, year };
}

export { MONTH_NAMES };
