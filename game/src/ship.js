// Farlight Salvage: the ship — thrust physics, drag, fuel, and what happens
// when the tank runs dry. No rendering here; render.js draws the ship.

import { WORLD, SHIP } from './config.js';

export function makeShip(start) {
  return {
    x: start.x,
    y: start.y,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: SHIP.fuelMax,
    thrusting: false,
    stranded: false,
  };
}

// ax/ay is the thrust direction (-1..1 each); dt is seconds.
export function thrustShip(ship, ax, ay, dt) {
  const mag = Math.hypot(ax, ay);
  if (mag < 0.05 || ship.fuel <= 0) {
    ship.thrusting = false;
    return;
  }
  const nx = ax / (mag || 1);
  const ny = ay / (mag || 1);
  ship.vx += nx * SHIP.thrust * dt;
  ship.vy += ny * SHIP.thrust * dt;
  ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
  ship.thrusting = true;
}

export function driftShip(ship, dt) {
  const damp = Math.exp(-SHIP.drag * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The sector has an edge: bounce softly instead of leaving the map.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD.width - 40) { ship.x = WORLD.width - 40; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD.height - 40) { ship.y = WORLD.height - 40; ship.vy = -Math.abs(ship.vy) * 0.5; }
  if (ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 6) ship.stranded = true;
}

export function refuelShip(ship, dt, rate) {
  ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + rate * dt);
  if (ship.fuel > 1) ship.stranded = false;
}
