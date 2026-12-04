// Farlight Salvage: the game loop. States: title → playing → won / stranded.
// Playing: thrust, scan planets, harvest asteroids, dock to refuel, and fly the
// charged Farlight Gate home. `?shot=` freezes a screenshot setup instead.

import { WORLD, SHIP, GOAL, SCAN, HARVEST, DOCK, GATE, LAYOUT, SHIP_NAME } from './config.js';
import { buildSector } from './world.js';
import { makeShip, thrustShip, driftShip, refuelShip } from './ship.js';
import { makeInput, thrustDirection, wasPressed, endFrame } from './input.js';
import { drawScene, makeCamera, followCamera } from './render.js';
import { makeLog } from './log.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const fuelEl = document.getElementById('fuel');
const fuelFill = document.getElementById('fuelfill');
const salvageEl = document.getElementById('salvage');
const surveyEl = document.getElementById('survey');
const gateEl = document.getElementById('gate');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const SEED = Number(params.get('seed') || 7);

const game = {
  state: 'title',
  sector: buildSector(SEED),
  ship: makeShip(LAYOUT.shipStart),
  input: makeInput(),
  log: makeLog(document.getElementById('loglist')),
  particles: [],
  salvage: 0,
  surveyed: 0,
  scanTarget: null,
  scanHeld: false,
  dockedOnce: false,
  won: false,
  time: 0,
  frozen: shot !== null,
};
game.log.add(`Launched from Halcyon — the Farlight sector awaits.`);
drawScene.cam = makeCamera();

if (shot) applyShot(shot, game);
// Screenshot shots other than the cover play mid-game: hide the title card.
if (shot && shot !== 'cover') hideOverlay();

function showOverlay(html) {
  overlay.innerHTML = html;
  overlay.classList.remove('hidden');
}
function hideOverlay() {
  overlay.classList.add('hidden');
}

function nearestPlanet() {
  let best = null;
  let bestD = SCAN.range;
  for (const p of game.sector.planets) {
    if (p.scanned) continue;
    const d = Math.hypot(p.x - game.ship.x, p.y - game.ship.y) - p.r;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

function nearestAsteroid() {
  let best = null;
  let bestD = HARVEST.range;
  for (const a of game.sector.asteroids) {
    if (a.ore <= 0) continue;
    const d = Math.hypot(a.x - game.ship.x, a.y - game.ship.y) - a.r;
    if (d < bestD) {
      bestD = d;
      best = a;
    }
  }
  return best;
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 30 + Math.random() * 90;
    game.particles.push({
      x, y, r: 2 + Math.random() * 2.5, color, life: 0.5, maxLife: 0.5,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
    });
  }
}

function update(dt) {
  const { ship, sector, input } = game;

  if (game.state === 'title') {
    if (wasPressed(input, 'Enter') || input.clicked) {
      game.state = 'playing';
      hideOverlay();
      game.log.add(`${SHIP_NAME} is away — thrust with WASD, scan with SPACE.`);
    }
    return;
  }

  if (game.state === 'won' || game.state === 'stranded') {
    if (wasPressed(input, 'KeyR') || input.clicked) location.reload();
    return;
  }

  // --- playing ---
  const dir = thrustDirection(input);
  thrustShip(ship, dir.x, dir.y, dt);
  driftShip(ship, dt);
  if (ship.thrusting && Math.random() < dt * 30) {
    game.particles.push({
      x: ship.x - Math.cos(ship.angle) * 16,
      y: ship.y - Math.sin(ship.angle) * 16,
      r: 2.5, color: '#ff9d00', life: 0.35, maxLife: 0.35,
      vx: -Math.cos(ship.angle) * 60, vy: -Math.sin(ship.angle) * 60,
    });
  }

  // Scanning: hold SPACE near an unscanned planet.
  const target = nearestPlanet();
  game.scanTarget = target;
  if (target && input.keys.has('Space') && ship.fuel > 0) {
    target.scanProgress += dt / SCAN.seconds;
    if (Math.random() < dt * 6) sfx.scanTick();
    if (target.scanProgress >= 1) {
      target.scanned = true;
      target.scanProgress = 1;
      game.surveyed += 1;
      ship.fuel = Math.max(0, ship.fuel - SCAN.scanCost);
      game.log.add(`Scanned ${target.name} — ${target.blurb}. +${target.survey} survey`);
      burst(target.x, target.y, '#8fd3ff', 14);
      sfx.discovered();
      checkGate();
    }
  } else if (target && target.scanProgress > 0 && target.scanProgress < 1) {
    target.scanProgress = Math.max(0, target.scanProgress - dt * 0.4);
  }

  // Harvesting: press E near an asteroid with ore left.
  if (wasPressed(input, 'KeyE')) {
    const rock = nearestAsteroid();
    if (rock) {
      const take = rock.ore;
      rock.ore = 0;
      game.salvage += take;
      game.log.add(`Harvested ${take} salvage from a drifting rock.`);
      burst(rock.x, rock.y, '#ffd479', 10);
      sfx.harvest();
      checkGate();
    }
  }

  // Docking: rest near Halcyon and the tank refills.
  const dockD = Math.hypot(sector.station.x - ship.x, sector.station.y - ship.y) - sector.station.r;
  if (dockD < DOCK.range) {
    refuelShip(ship, dt, DOCK.refuelPerSecond);
    if (!game.dockedOnce) {
      game.dockedOnce = true;
      game.log.add(`Docked at ${sector.station.name} — tanks refilling.`);
      sfx.docked();
    }
  } else {
    game.dockedOnce = false;
  }

  // The gate: fly through once it is open.
  if (sector.gate.active) {
    const gateD = Math.hypot(sector.gate.x - ship.x, sector.gate.y - ship.y);
    if (gateD < GATE.range) {
      game.state = 'won';
      game.won = true;
      sfx.won();
      showOverlay(`<h1>JUMP COMPLETE</h1>
        <p>${SHIP_NAME} slipped through the Farlight Gate with <b>${game.salvage} salvage</b>
        and <b>${game.surveyed} worlds surveyed</b>.</p>
        <p class="goal">The sector is mapped. The Kestrel flies on.</p>
        <p>Press <span class="key">R</span> or click to fly it again.</p>`);
    }
  }

  if (ship.stranded) {
    game.state = 'stranded';
    showOverlay(`<h1>STRANDED</h1>
      <p>The tanks are dry and the ${SHIP_NAME} is drifting dark between the stars.</p>
      <p class="goal">Tip: dock at Waystation Halcyon before the gauge hits zero.</p>
      <p>Press <span class="key">R</span> or click to try again.</p>`);
  }

  // Particles drift and fade.
  for (const p of game.particles) {
    p.life -= dt;
    p.x += (p.vx || 0) * dt;
    p.y += (p.vy || 0) * dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
}

function checkGate() {
  const { sector } = game;
  if (!sector.gate.active && game.salvage >= GOAL.salvageNeeded && game.surveyed >= GOAL.planetsToSurvey) {
    sector.gate.active = true;
    game.log.add(`Cargo full: ${game.salvage} salvage, ${game.surveyed} worlds. Jump drive charged.`);
    game.log.add(`Farlight Gate is OPEN — fly through to go home.`);
    sfx.gateOpen();
  }
}

function render() {
  followCamera(drawScene.cam, game.ship, canvas.width, canvas.height);
  drawScene(ctx, canvas.width, canvas.height, game.sector, game.ship, game.particles, game.frozen ? 1.5 : game.time, game.scanTarget);
  fuelEl.textContent = Math.round(game.ship.fuel);
  fuelFill.style.width = `${game.ship.fuel}%`;
  salvageEl.textContent = game.salvage;
  surveyEl.textContent = game.surveyed;
  if (game.sector.gate.active) {
    gateEl.textContent = 'FARLIGHT GATE: OPEN — FLY THROUGH';
    gateEl.classList.add('on');
  } else {
    gateEl.textContent = `FARLIGHT GATE: LOCKED (${game.salvage}/${GOAL.salvageNeeded} salvage, ${game.surveyed}/${GOAL.planetsToSurvey} surveyed)`;
    gateEl.classList.remove('on');
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) {
    game.time += dt;
    update(dt);
  }
  render();
  endFrame(game.input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
