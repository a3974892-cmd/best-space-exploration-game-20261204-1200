// Farlight Salvage: every tunable number and name of the game in one place.
// Nothing here is read from the network; the sector is generated from a seed.

export const WORLD = { width: 3200, height: 2400 };

export const SHIP = {
  radius: 14,
  thrust: 300,        // px per second squared
  maxSpeed: 330,      // px per second
  drag: 0.55,         // per second
  fuelMax: 100,
  fuelBurn: 7,        // per second of thrust
  scanCost: 2,        // fuel per completed scan
};

export const GOAL = {
  salvageNeeded: 60,
  planetsToSurvey: 3,
};

export const SCAN = { range: 230, seconds: 1.4 };
export const HARVEST = { range: 95 };
export const DOCK = { range: 170, refuelPerSecond: 30 };
export const GATE = { range: 150 };

// Original names for this sector: nothing borrowed from any commercial game.
export const PLANETS = [
  { name: 'Thren',   color: '#e07840', ring: true,  resource: 'helium lakes',    survey: 12, blurb: 'helium lakes under amber cloud' },
  { name: 'Kaveth',  color: '#4fae8c', ring: false, resource: 'crystal reefs',   survey: 14, blurb: 'crystal reefs sing on the long band' },
  { name: 'Mirell',  color: '#7d8fe8', ring: true,  resource: 'frozen methane',  survey: 10, blurb: 'frozen methane seas, old impact scars' },
  { name: 'Ostro',   color: '#d84f6a', ring: false, resource: 'iron dunes',      survey: 16, blurb: 'iron dunes drift across the equator' },
  { name: 'Vey',     color: '#c9a24f', ring: false, resource: 'glass desert',    survey: 11, blurb: 'a glass desert that glints at dawn' },
];

export const STATION_NAME = 'Waystation Halcyon';
export const SHIP_NAME = 'SS Kestrel';
export const GATE_NAME = 'Farlight Gate';

// Fixed layout: planets, station and gate sit at hand-placed spots so the map
// always reads as a place, while asteroids and stars come from the seed.
export const LAYOUT = {
  planets: [
    { x: 620,  y: 520,  r: 92 },
    { x: 1450, y: 380,  r: 70 },
    { x: 2350, y: 640,  r: 110 },
    { x: 900,  y: 1750, r: 78 },
    { x: 2250, y: 1850, r: 96 },
  ],
  station: { x: 1600, y: 1200, r: 46 },
  gate: { x: 2920, y: 2100, r: 60 },
  shipStart: { x: 1600, y: 1420 },
};
