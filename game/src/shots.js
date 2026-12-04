// Farlight Salvage: deterministic screenshot setups. `?shot=cover|flight|scan|gate`
// puts the game in a fixed, readable state so the screenshots are reproducible
// renders of the game's own code. Normal play ignores this module entirely.

export const SHOT_NAMES = ['cover', 'flight', 'scan', 'gate'];

// Each setup receives the live game state and arranges it. Times are frozen
// (see main.js) so every capture of the same shot looks the same.
export function applyShot(shot, game) {
  const { sector, ship, log } = game;
  if (shot === 'cover') {
    game.state = 'title';
    ship.x = 1600;
    ship.y = 1420;
    ship.vx = 0;
    ship.vy = 0;
    log.seed([
      ['08:12', 'Launched from Halcyon — the Farlight sector awaits.'],
      ['08:14', 'Long-range sweep: five worlds, one gate, salvage everywhere.'],
    ]);
    return;
  }
  if (shot === 'flight') {
    game.state = 'playing';
    ship.x = 1080;
    ship.y = 620;
    ship.vx = 160;
    ship.vy = 60;
    ship.angle = Math.atan2(ship.vy, ship.vx);
    ship.fuel = 71;
    ship.thrusting = true;
    game.salvage = 34;
    sector.planets[0].scanned = true;
    game.surveyed = 1;
    log.seed([
      ['08:31', 'Scanned Thren — helium lakes under amber cloud. +12 survey'],
      ['08:34', 'Harvested 6 salvage from a drifting rock.'],
      ['08:36', 'Kaveth ahead: crystal reefs sing on the long band.'],
    ]);
    game.particles.push(
      { x: ship.x - 30, y: ship.y + 8, r: 3, color: '#ff9d00', life: 0.6, maxLife: 0.6 },
      { x: ship.x - 44, y: ship.y - 4, r: 2.5, color: '#ffd479', life: 0.5, maxLife: 0.5 },
    );
    return;
  }
  if (shot === 'scan') {
    game.state = 'playing';
    const target = sector.planets[1];
    ship.x = target.x - 150;
    ship.y = target.y + 120;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = Math.atan2(target.y - ship.y, target.x - ship.x);
    ship.fuel = 64;
    game.salvage = 41;
    target.scanProgress = 0.62;
    game.scanTarget = target;
    sector.planets[0].scanned = true;
    game.surveyed = 1;
    log.seed([
      ['08:31', 'Scanned Thren — helium lakes under amber cloud. +12 survey'],
      ['08:40', 'Harvested 7 salvage near the Kaveth approach.'],
      ['08:44', 'Scanning Kaveth — crystal reefs sing on the long band…'],
    ]);
    return;
  }
  if (shot === 'gate') {
    game.state = 'playing';
    sector.gate.active = true;
    sector.planets[0].scanned = true;
    sector.planets[1].scanned = true;
    sector.planets[2].scanned = true;
    game.surveyed = 3;
    game.salvage = 60;
    ship.x = sector.gate.x - 260;
    ship.y = sector.gate.y - 90;
    ship.vx = 150;
    ship.vy = 40;
    ship.angle = Math.atan2(sector.gate.y - ship.y, sector.gate.x - ship.x);
    ship.fuel = 52;
    ship.thrusting = true;
    log.seed([
      ['08:31', 'Scanned Thren — helium lakes under amber cloud. +12 survey'],
      ['08:44', 'Scanned Kaveth — crystal reefs sing on the long band. +14 survey'],
      ['08:57', 'Scanned Mirell — frozen methane seas. +10 survey'],
      ['09:02', 'Cargo full: 60 salvage. Jump drive charged.'],
      ['09:03', 'Farlight Gate is OPEN — fly through to go home.'],
    ]);
    game.particles.push(
      { x: ship.x - 30, y: ship.y + 6, r: 3, color: '#ff9d00', life: 0.6, maxLife: 0.6 },
      { x: ship.x - 46, y: ship.y - 6, r: 2.5, color: '#ffd479', life: 0.5, maxLife: 0.5 },
    );
  }
}
