// Farlight Salvage: every pixel the game draws — starfield, nebula, planets,
// asteroids, station, gate, ship, particles and the minimap. No DOM here;
// the HUD lives in index.html and log.js owns the log list.

import { WORLD } from './config.js';

export function makeCamera() {
  return { x: WORLD.width / 2, y: WORLD.height / 2 };
}

export function followCamera(cam, ship, viewW, viewH) {
  cam.x = Math.min(Math.max(ship.x, viewW / 2), WORLD.width - viewW / 2);
  cam.y = Math.min(Math.max(ship.y, viewH / 2), WORLD.height - viewH / 2);
  if (WORLD.width < viewW) cam.x = WORLD.width / 2;
  if (WORLD.height < viewH) cam.y = WORLD.height / 2;
}

function toScreen(cam, viewW, viewH, x, y) {
  return { x: x - cam.x + viewW / 2, y: y - cam.y + viewH / 2 };
}

export function drawScene(ctx, viewW, viewH, sector, ship, particles, time, scanTarget) {
  const cam = drawScene.cam;
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, viewW, viewH);

  // Nebula wash: three soft radial blobs, fixed in world space.
  const nebulae = [
    { x: 700, y: 500, r: 700, c: 'rgba(90,60,160,0.16)' },
    { x: 2400, y: 1700, r: 800, c: 'rgba(30,110,140,0.15)' },
    { x: 1500, y: 2100, r: 650, c: 'rgba(160,70,90,0.12)' },
  ];
  for (const n of nebulae) {
    const s = toScreen(cam, viewW, viewH, n.x, n.y);
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, n.r);
    g.addColorStop(0, n.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(s.x - n.r, s.y - n.r, n.r * 2, n.r * 2);
  }

  // Stars, two parallax layers, gently twinkling.
  for (const st of sector.stars) {
    const px = st.x * st.layer + cam.x * (1 - st.layer);
    const py = st.y * st.layer + cam.y * (1 - st.layer);
    const s = toScreen(cam, viewW, viewH, px, py);
    if (s.x < -4 || s.x > viewW + 4 || s.y < -4 || s.y > viewH + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + st.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = st.warm ? '#ffd9a0' : '#cfe0ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Planets: gradient sphere, ring where it has one, moon, name label.
  for (const p of sector.planets) {
    const s = toScreen(cam, viewW, viewH, p.x, p.y);
    if (s.x < -p.r - 80 || s.x > viewW + p.r + 80 || s.y < -p.r - 80 || s.y > viewH + p.r + 80) continue;
    if (p.ring) {
      ctx.strokeStyle = 'rgba(220,225,255,0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, p.r * 1.55, p.r * 0.42, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(s.x - p.r * 0.35, s.y - p.r * 0.4, p.r * 0.1, s.x, s.y, p.r);
    g.addColorStop(0, p.color);
    g.addColorStop(1, '#0a0d1c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    // Surface bands.
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - p.r * 0.25, p.r * 0.85, p.r * 0.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    for (const m of p.moons) {
      const mx = s.x + Math.cos(m.angle + time * 0.05) * m.dist;
      const my = s.y + Math.sin(m.angle + time * 0.05) * m.dist * 0.9;
      ctx.fillStyle = '#b8c4de';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = p.scanned ? '#7dffb0' : '#dfe9ff';
    ctx.textAlign = 'center';
    ctx.fillText(p.scanned ? `${p.name} ✓ ${p.resource}` : p.name, s.x, s.y + p.r + 22);
    if (p.scanProgress > 0 && p.scanProgress < 1) {
      ctx.fillStyle = '#0a1428';
      ctx.fillRect(s.x - 46, s.y + p.r + 30, 92, 8);
      ctx.fillStyle = '#8fd3ff';
      ctx.fillRect(s.x - 46, s.y + p.r + 30, 92 * p.scanProgress, 8);
      ctx.fillStyle = '#dfe9ff';
      ctx.font = '12px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('SCANNING…', s.x, s.y + p.r + 52);
    }
  }

  // Asteroids: craggy grey polygons.
  for (const a of sector.asteroids) {
    if (a.ore <= 0) continue;
    const s = toScreen(cam, viewW, viewH, a.x, a.y);
    if (s.x < -40 || s.x > viewW + 40 || s.y < -40 || s.y > viewH + 40) continue;
    ctx.fillStyle = '#8a7f74';
    ctx.beginPath();
    for (let i = 0; i < a.crags.length; i++) {
      const ang = (i / a.crags.length) * Math.PI * 2 + a.angle;
      const rr = a.r * a.crags[i];
      const px = s.x + Math.cos(ang) * rr;
      const py = s.y + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd479';
    ctx.beginPath();
    ctx.arc(s.x - a.r * 0.3, s.y - a.r * 0.25, 3, 0, Math.PI * 2);
    ctx.arc(s.x + a.r * 0.35, s.y + a.r * 0.3, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Waystation Halcyon: a ring station with a blinking dock light.
  const st = toScreen(cam, viewW, viewH, sector.station.x, sector.station.y);
  ctx.strokeStyle = '#8fd3ff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(st.x, st.y, sector.station.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#2a3a5f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(st.x, st.y, sector.station.r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = Math.sin(time * 4) > 0 ? '#7dffb0' : '#1d5c3a';
  ctx.beginPath();
  ctx.arc(st.x, st.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#dfe9ff';
  ctx.textAlign = 'center';
  ctx.fillText('HALCYON', st.x, st.y + sector.station.r + 22);
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#9fb4dd';
  ctx.fillText('dock to refuel', st.x, st.y + sector.station.r + 38);

  // The Farlight Gate: a double ring, glowing green when the drive is charged.
  const gt = toScreen(cam, viewW, viewH, sector.gate.x, sector.gate.y);
  const gateColor = sector.gate.active ? '#7dffb0' : '#5a6b8f';
  ctx.strokeStyle = gateColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(gt.x, gt.y, sector.gate.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(gt.x, gt.y, sector.gate.r * 0.7, time * 0.4, time * 0.4 + Math.PI * 1.5);
  ctx.stroke();
  if (sector.gate.active) {
    const pulse = 0.25 + 0.2 * Math.sin(time * 3);
    const g = ctx.createRadialGradient(gt.x, gt.y, 0, gt.x, gt.y, sector.gate.r * 1.8);
    g.addColorStop(0, `rgba(125,255,176,${pulse})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(gt.x - sector.gate.r * 2, gt.y - sector.gate.r * 2, sector.gate.r * 4, sector.gate.r * 4);
  }
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = sector.gate.active ? '#7dffb0' : '#9fb4dd';
  ctx.textAlign = 'center';
  ctx.fillText(sector.gate.active ? 'FARLIGHT GATE — OPEN' : 'FARLIGHT GATE', gt.x, gt.y + sector.gate.r + 22);

  // Particles: thrust exhaust, scan rings, harvest sparkles.
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x - cam.x + viewW / 2, p.y - cam.y + viewH / 2, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The ship: a little arrow hull with a flame while thrusting.
  const sh = toScreen(cam, viewW, viewH, ship.x, ship.y);
  ctx.save();
  ctx.translate(sh.x, sh.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const fl = 16 + Math.random() * 10;
    ctx.fillStyle = '#ff9d00';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-12 - fl, 0);
    ctx.lineTo(-12, -6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8f1ff';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-12, 10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#37e0a0';
  ctx.beginPath();
  ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Scan range ring around the current scan target.
  if (scanTarget) {
    const t = toScreen(cam, viewW, viewH, scanTarget.x, scanTarget.y);
    ctx.strokeStyle = 'rgba(143,211,255,0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(t.x, t.y, scanTarget.r + 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Minimap, bottom right: the whole sector at a glance.
  const mw = 190;
  const mh = (mw * WORLD.height) / WORLD.width;
  const mx = viewW - mw - 16;
  const my = viewH - mh - 16;
  ctx.fillStyle = 'rgba(6,10,24,0.75)';
  ctx.fillRect(mx - 6, my - 6, mw + 12, mh + 12);
  ctx.strokeStyle = '#2a3a5f';
  ctx.strokeRect(mx - 6, my - 6, mw + 12, mh + 12);
  const mapX = (x) => mx + (x / WORLD.width) * mw;
  const mapY = (y) => my + (y / WORLD.height) * mh;
  for (const p of sector.planets) {
    ctx.fillStyle = p.scanned ? '#7dffb0' : p.color;
    ctx.beginPath();
    ctx.arc(mapX(p.x), mapY(p.y), p.scanned ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8fd3ff';
  ctx.fillRect(mapX(sector.station.x) - 3, mapY(sector.station.y) - 3, 6, 6);
  ctx.strokeStyle = sector.gate.active ? '#7dffb0' : '#5a6b8f';
  ctx.beginPath();
  ctx.arc(mapX(sector.gate.x), mapY(sector.gate.y), 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mapX(ship.x), mapY(ship.y), 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Viewport rectangle on the minimap.
  ctx.strokeStyle = 'rgba(223,233,255,0.5)';
  ctx.strokeRect(mapX(cam.x - viewW / 2), mapY(cam.y - viewH / 2), (viewW / WORLD.width) * mw, (viewH / WORLD.height) * mh);
}

drawScene.cam = makeCamera();
