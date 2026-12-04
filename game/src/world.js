// Farlight Salvage: builds the sector from a seed — starfield, planets,
// asteroids, the station and the jump gate. Layout is fixed (config.js) so the
// map always reads as a place; stars and asteroids come from the seed.

import { WORLD, PLANETS, LAYOUT } from './config.js';
import { mulberry32, range } from './random.js';

export function buildSector(seed) {
  const rng = mulberry32(seed);

  const stars = [];
  for (let i = 0; i < 260; i++) {
    stars.push({
      x: rng() * WORLD.width,
      y: rng() * WORLD.height,
      r: range(rng, 0.6, 2.2),
      layer: rng() < 0.5 ? 0.35 : 1,
      twinkle: range(rng, 0, Math.PI * 2),
      warm: rng() < 0.25,
    });
  }

  const planets = PLANETS.map((def, i) => {
    const spot = LAYOUT.planets[i];
    return {
      ...def,
      x: spot.x,
      y: spot.y,
      r: spot.r,
      scanned: false,
      scanProgress: 0,
      moons: def.ring ? [{ angle: rng() * Math.PI * 2, dist: spot.r + 34, r: 9 }] : [],
    };
  });

  const asteroids = [];
  for (let i = 0; i < 26; i++) {
    const x = range(rng, 120, WORLD.width - 120);
    const y = range(rng, 120, WORLD.height - 120);
    // Keep asteroids clear of planets, the station and the gate.
    const clear = [...planets, LAYOUT.station, LAYOUT.gate].every(
      (b) => Math.hypot(x - b.x, y - b.y) > (b.r ?? 60) + 130,
    );
    if (!clear) continue;
    asteroids.push({
      x,
      y,
      r: range(rng, 12, 26),
      ore: Math.floor(range(rng, 4, 9)),
      spin: range(rng, -0.4, 0.4),
      angle: range(rng, 0, Math.PI * 2),
      crags: Array.from({ length: 7 }, () => range(rng, 0.75, 1.15)),
    });
  }

  return {
    seed,
    stars,
    planets,
    asteroids,
    station: { ...LAYOUT.station, name: 'Waystation Halcyon' },
    gate: { ...LAYOUT.gate, name: 'Farlight Gate', active: false },
  };
}
